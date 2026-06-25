import crypto from "node:crypto"

import { requestDeepSeekDocumentAnalysis } from "@/lib/deepseek-document-analysis"
import { requestMistralDocumentAnalysis } from "@/lib/mistral-document-extraction"
import { ensureSchema, getPool } from "@/lib/db"
import {
  applyDocumentAnalysisHints,
  formatDocumentAnalysisActivityMessage,
  selectDocumentAnalysisCandidates,
  type DocumentAnalysisResult,
} from "@/lib/document-ai-extraction"
import { extractTextFromStoredDocuments } from "@/lib/document-text-extraction"
import { readStoredFile } from "@/lib/storage"

export type ExtractionProvider = "mistral" | "deepseek"

/**
 * Resolve which document-extraction provider to use. Controlled by
 * DOCUMENT_EXTRACTION_PROVIDER ("mistral" | "deepseek"); otherwise defaults to
 * Mistral when MISTRAL_API_KEY is set, else the legacy DeepSeek/Tesseract path.
 * This is the cost/quality escape hatch: flip the env var to revert instantly.
 */
export function getConfiguredExtractionProvider(): ExtractionProvider {
  const explicit = process.env.DOCUMENT_EXTRACTION_PROVIDER?.trim().toLowerCase()
  if (explicit === "mistral" || explicit === "deepseek") return explicit
  if (process.env.MISTRAL_API_KEY?.trim()) return "mistral"
  return "deepseek"
}

function getExtractionApiKey(provider: ExtractionProvider): string | undefined {
  return provider === "mistral"
    ? process.env.MISTRAL_API_KEY?.trim()
    : process.env.DEEPSEEK_API_KEY?.trim()
}

function extractionApiKeyEnvName(provider: ExtractionProvider): string {
  return provider === "mistral" ? "MISTRAL_API_KEY" : "DEEPSEEK_API_KEY"
}

/** Shared shape of an extracted text document (DeepSeek/Tesseract and Mistral paths). */
type ExtractedAnalysisText = {
  documentId: string
  label: string
  originalName: string | null
  text: string
}

type OrderRow = {
  id: string
  payment_status: string | null
}

type DocumentRow = {
  id: string
  doc_label: string | null
  original_name: string | null
  mime_type: string | null
  file_path: string | null
  file_bytes: Buffer | null
}

type ExistingAnalysisRow = {
  id: string
  result: DocumentAnalysisResult
  warnings: unknown
}

type DueAnalysisOrderRow = {
  id: string
}

export type OrderDocumentAnalysisRunResult = {
  success: true
  extractionId: string
  result: DocumentAnalysisResult
  warnings: string[]
  skippedExisting?: boolean
}

export const MAX_DOCUMENT_ANALYSIS_ATTEMPTS = 3

export async function analyzePaidOrderDocuments(
  orderId: string,
  options: {
    actorEmail?: string | null
    apiKey?: string
    force?: boolean
  } = {},
) {
  await enqueuePaidOrderDocumentAnalysis(orderId, {
    actorEmail: options.actorEmail ?? "system:payment",
    trigger: "paid_order",
  })

  return runOrderDocumentAnalysis({
    orderId,
    actorEmail: options.actorEmail ?? "system:payment",
    apiKey: options.apiKey,
    force: options.force ?? false,
    requirePaid: true,
  })
}

export async function enqueuePaidOrderDocumentAnalysis(
  orderId: string,
  options: {
    actorEmail?: string | null
    trigger?: string
  } = {},
) {
  await ensureSchema()
  const pool = getPool()

  await pool.query(
    `UPDATE orders
     SET document_analysis_status = CASE
           WHEN document_analysis_status IN ('succeeded', 'running') THEN document_analysis_status
           ELSE 'queued'
         END,
         document_analysis_next_attempt_at = CASE
           WHEN document_analysis_status IN ('succeeded', 'running') THEN document_analysis_next_attempt_at
           ELSE NOW()
         END,
         document_analysis_last_error = CASE
           WHEN document_analysis_status IN ('succeeded', 'running') THEN document_analysis_last_error
           ELSE NULL
         END,
         updated_at = NOW()
     WHERE id = $1
       AND payment_status = 'paid'`,
    [orderId],
  )

  await pool.query(
    `INSERT INTO order_activity (id, order_id, actor_email, type, message, metadata)
     SELECT $1, $2, $3, $4, $5, $6::jsonb
     WHERE EXISTS (SELECT 1 FROM orders WHERE id = $2 AND payment_status = 'paid')`,
    [
      crypto.randomUUID(),
      orderId,
      options.actorEmail ?? null,
      "document_analysis_queued",
      "Analyse IA des documents mise en file d'attente.",
      JSON.stringify({ trigger: options.trigger || "manual" }),
    ],
  )
}

export async function processDueOrderDocumentAnalysisJobs(
  options: {
    actorEmail?: string | null
    apiKey?: string
    limit?: number
    referenceDateIso?: string
  } = {},
) {
  await ensureSchema()
  const pool = getPool()
  const limit = Math.max(1, Math.min(25, Number(options.limit || 5)))
  const { rows } = await pool.query<DueAnalysisOrderRow>(
    `SELECT o.id
     FROM orders o
     WHERE o.payment_status = 'paid'
       AND COALESCE(o.is_draft, FALSE) = FALSE
       AND EXISTS (
         SELECT 1
         FROM order_documents d
         WHERE d.order_id = o.id
           AND (d.original_name IS NOT NULL OR d.file_bytes IS NOT NULL OR d.file_path IS NOT NULL)
       )
       AND NOT EXISTS (
         SELECT 1
         FROM order_document_extractions e
         WHERE e.order_id = o.id
       )
       AND (
         COALESCE(o.document_analysis_status, 'not_started') IN ('not_started', 'queued')
         OR (
           o.document_analysis_status = 'failed'
           AND COALESCE(o.document_analysis_attempts, 0) < $2
         )
       )
       AND (
         o.document_analysis_next_attempt_at IS NULL
         OR document_analysis_next_attempt_at <= NOW()
       )
     ORDER BY COALESCE(o.document_analysis_next_attempt_at, o.paid_at, o.created_at) ASC
     LIMIT $1`,
    [limit, MAX_DOCUMENT_ANALYSIS_ATTEMPTS],
  )
  const results: Array<{ orderId: string; success: boolean; extractionId?: string; error?: string }> = []

  for (const row of rows) {
    try {
      const result = await runOrderDocumentAnalysis({
        orderId: row.id,
        actorEmail: options.actorEmail ?? "system:document-analysis-retry",
        apiKey: options.apiKey,
        force: false,
        requirePaid: true,
        referenceDateIso: options.referenceDateIso,
      })
      results.push({ orderId: row.id, success: true, extractionId: result.extractionId })
    } catch (error) {
      results.push({
        orderId: row.id,
        success: false,
        error: error instanceof Error ? error.message : "Analyse IA impossible.",
      })
    }
  }

  return {
    processed: results.length,
    succeeded: results.filter((result) => result.success).length,
    failed: results.filter((result) => !result.success).length,
    results,
  }
}

export async function runOrderDocumentAnalysis({
  orderId,
  actorEmail,
  apiKey,
  force = true,
  requirePaid = false,
  referenceDateIso = new Date().toISOString().slice(0, 10),
}: {
  orderId: string
  actorEmail: string | null
  apiKey?: string
  force?: boolean
  requirePaid?: boolean
  referenceDateIso?: string
}): Promise<OrderDocumentAnalysisRunResult> {
  await ensureSchema()
  const pool = getPool()

  const [{ rows: orderRows }, { rows: documents }] = await Promise.all([
    pool.query<OrderRow>(`SELECT id, payment_status FROM orders WHERE id = $1`, [orderId]),
    pool.query<DocumentRow>(
      `SELECT id, doc_label, original_name, mime_type, file_path, file_bytes
       FROM order_documents
       WHERE order_id = $1 AND (original_name IS NOT NULL OR file_bytes IS NOT NULL OR file_path IS NOT NULL)
       ORDER BY uploaded_at ASC`,
      [orderId],
    ),
  ])
  const order = orderRows[0]

  if (!order) {
    throw withStatus(new Error("Commande introuvable."), 404)
  }

  if (requirePaid && order.payment_status !== "paid") {
    throw withStatus(new Error("Analyse IA automatique reservee aux commandes payees."), 409)
  }

  if (!force) {
    const existing = await getLatestOrderDocumentAnalysis(orderId)
    if (existing) {
      await markDocumentAnalysisSucceeded(pool, orderId, existing.id)
      return {
        success: true,
        extractionId: existing.id,
        result: existing.result,
        warnings: normalizeWarnings(existing.warnings),
        skippedExisting: true,
      }
    }
  }

  const provider = getConfiguredExtractionProvider()
  const resolvedApiKey = apiKey?.trim() || getExtractionApiKey(provider)

  await markDocumentAnalysisStarted(pool, orderId)

  try {
    // Inside the try (after markStarted) so a missing key is recorded by
    // markDocumentAnalysisFailed with attempt/backoff bookkeeping, keeping the
    // cron retry self-limiting instead of hot-looping on a server misconfig.
    if (!resolvedApiKey) {
      throw withStatus(new Error(`${extractionApiKeyEnvName(provider)} manquant cote serveur.`), 400)
    }

    if (!documents.length) {
      throw withStatus(new Error("Aucun document a analyser pour cette commande."), 404)
    }

    let extractionDocuments: ExtractedAnalysisText[]
    let analysisResult: DocumentAnalysisResult
    let analysisModel: string
    let analysisUsage: unknown
    let promptDocuments: unknown
    let baseWarnings: string[]

    if (provider === "mistral") {
      // Analyze ALL documents: the carte grise carries the vehicle identity block
      // (D.1/D.2/D.3/J.1) required for CERFA autofill, and it is excluded by the
      // legacy candidate filter used only on the DeepSeek/Tesseract path below.
      const readableDocuments = await Promise.all(documents.map(readDocumentForAnalysis))
      const mistral = await requestMistralDocumentAnalysis({
        orderId,
        documents: readableDocuments,
        apiKey: resolvedApiKey,
        referenceDateIso,
      })
      extractionDocuments = mistral.textDocuments
      if (!extractionDocuments.length) {
        throw withStatus(new Error("Aucun texte exploitable n'a ete extrait des documents."), 422)
      }
      analysisResult = mistral.result
      analysisModel = mistral.model
      analysisUsage = mistral.usage
      promptDocuments = mistral.promptDocuments
      baseWarnings = mistral.warnings
    } else {
      const candidateDocuments = selectDocumentAnalysisCandidates(documents)
      const readableDocuments = await Promise.all(candidateDocuments.map(readDocumentForAnalysis))
      const extraction = await extractTextFromStoredDocuments(readableDocuments, { maxPdfOcrPages: 2 })
      if (!extraction.documents.length) {
        throw withStatus(new Error("Aucun texte exploitable n'a ete extrait des documents."), 422)
      }
      const analysis = await requestDeepSeekDocumentAnalysis({
        orderId,
        documents: extraction.documents,
        apiKey: resolvedApiKey,
        referenceDateIso,
      })
      extractionDocuments = extraction.documents
      analysisResult = analysis.result
      analysisModel = analysis.model
      analysisUsage = analysis.usage
      promptDocuments = analysis.promptDocuments
      baseWarnings = extraction.warnings
    }

    // applyDocumentAnalysisHints rebuilds a FIXED-shape result (CT-date OCR hint,
    // isLessThanSixMonthsOld, checklist, customer email) and drops the richer
    // branches. Start from the full extraction result so vehicleDetails, seller,
    // transaction and the buyer extras survive, then overlay the recomputed parts.
    const hintedResult = applyDocumentAnalysisHints(analysisResult, extractionDocuments, { referenceDateIso })
    const result: DocumentAnalysisResult = {
      ...analysisResult,
      controleTechnique: hintedResult.controleTechnique,
      documentPresence: hintedResult.documentPresence,
      checklist: hintedResult.checklist,
      customerEmailDraft: hintedResult.customerEmailDraft,
      warnings: Array.from(new Set([...baseWarnings, ...hintedResult.warnings])),
    }
    const combinedWarnings = result.warnings
    const extractionId = crypto.randomUUID()

    await pool.query(
      `INSERT INTO order_document_extractions
         (id, order_id, result, documents, warnings, model, usage, created_by)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7::jsonb, $8)`,
      [
        extractionId,
        orderId,
        JSON.stringify(result),
        JSON.stringify(promptDocuments),
        JSON.stringify(combinedWarnings),
        analysisModel,
        analysisUsage ? JSON.stringify(analysisUsage) : null,
        actorEmail,
      ],
    )

    await markDocumentAnalysisSucceeded(pool, orderId, extractionId)
    await pool.query(
      `INSERT INTO order_activity (id, order_id, actor_email, type, message, metadata)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        crypto.randomUUID(),
        orderId,
        actorEmail,
        "document_analysis_created",
        formatDocumentAnalysisActivityMessage(result),
        JSON.stringify({
          extractionId,
          provider,
          model: analysisModel,
          warnings: combinedWarnings,
          checklistStatus: result.checklist?.status || null,
        }),
      ],
    )

    return {
      success: true,
      extractionId,
      result,
      warnings: combinedWarnings,
    }
  } catch (error) {
    await markDocumentAnalysisFailed(pool, orderId, error, {
      allowRetry: requirePaid && !force,
    })
    throw error
  }
}

async function getLatestOrderDocumentAnalysis(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<ExistingAnalysisRow>(
    `SELECT id, result, warnings
     FROM order_document_extractions
     WHERE order_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [orderId],
  )

  return rows[0] || null
}

async function readDocumentForAnalysis(document: DocumentRow) {
  let data: Buffer | null = null

  if (document.file_path) {
    try {
      data = await readStoredFile(document.file_path)
    } catch (error) {
      console.warn(`Failed to read document for AI analysis at ${document.file_path}:`, error)
    }
  }

  if (!data && document.file_bytes) {
    data = Buffer.from(document.file_bytes)
  }

  return {
    id: document.id,
    doc_label: document.doc_label,
    original_name: document.original_name,
    mime_type: document.mime_type,
    data,
  }
}

function normalizeWarnings(value: unknown) {
  return Array.isArray(value) ? value.map((warning) => String(warning)).filter(Boolean) : []
}

async function markDocumentAnalysisStarted(pool: ReturnType<typeof getPool>, orderId: string) {
  await pool.query(
    `UPDATE orders
     SET document_analysis_status = 'running',
         document_analysis_attempts = COALESCE(document_analysis_attempts, 0) + 1,
         document_analysis_last_error = NULL,
         document_analysis_next_attempt_at = NULL,
         document_analysis_started_at = NOW(),
         updated_at = NOW()
     WHERE id = $1`,
    [orderId],
  )
}

async function markDocumentAnalysisSucceeded(
  pool: ReturnType<typeof getPool>,
  orderId: string,
  extractionId: string,
) {
  await pool.query(
    `UPDATE orders
     SET document_analysis_status = 'succeeded',
         document_analysis_last_error = NULL,
         document_analysis_next_attempt_at = NULL,
         document_analysis_completed_at = NOW(),
         document_analysis_extraction_id = $2,
         updated_at = NOW()
     WHERE id = $1`,
    [orderId, extractionId],
  )
}

async function markDocumentAnalysisFailed(
  pool: ReturnType<typeof getPool>,
  orderId: string,
  error: unknown,
  options: { allowRetry: boolean },
) {
  const { rows } = await pool.query<{ document_analysis_attempts: number | null }>(
    `SELECT document_analysis_attempts
     FROM orders
     WHERE id = $1`,
    [orderId],
  )
  const attempts = Number(rows[0]?.document_analysis_attempts || 0)
  const shouldRetry = options.allowRetry && attempts < MAX_DOCUMENT_ANALYSIS_ATTEMPTS
  const nextAttemptAt = shouldRetry ? new Date(Date.now() + retryDelayMs(attempts)) : null
  const message = error instanceof Error ? error.message : "Analyse IA impossible."

  await pool.query(
    `UPDATE orders
     SET document_analysis_status = $2,
         document_analysis_last_error = $3,
         document_analysis_next_attempt_at = $4,
         updated_at = NOW()
     WHERE id = $1`,
    [orderId, shouldRetry ? "queued" : "failed", message.slice(0, 1000), nextAttemptAt],
  )
}

function retryDelayMs(attempts: number) {
  const minutesByAttempt = [5, 15, 60]
  const minutes = minutesByAttempt[Math.max(0, Math.min(minutesByAttempt.length - 1, attempts - 1))] || 60

  return minutes * 60 * 1000
}

function withStatus(error: Error, status: number) {
  return Object.assign(error, { status })
}
