import crypto from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"

import { PDFDocument } from "pdf-lib"

import { insertOrderActivity } from "@/lib/admin-server"
import { buildCerfaContext, buildDemandeImmatFields, buildMandatFields, CERFA_TEMPLATES } from "@/lib/cerfa/field-maps"
import { fillPdfForm } from "@/lib/cerfa/fill"
import { companyConfig } from "@/lib/config/company"
import { getPool } from "@/lib/db"
import type { DocumentAnalysisResult } from "@/lib/document-ai-extraction"
import { readStoredFile, writeStoredFile } from "@/lib/storage"

export const CERFA_KINDS = {
  mandat: "cerfa_mandat",
  demande: "cerfa_demande_immat",
} as const

export type CerfaKind = (typeof CERFA_KINDS)[keyof typeof CERFA_KINDS]

export type CerfaFormRow = {
  id: string
  order_id: string
  kind: CerfaKind
  filename: string
  file_path: string
  mime_type: string
  page_count: number
  size_bytes: number
  warnings: string[] | null
  generated_at: Date
}

type CerfaFormDefinition = {
  kind: CerfaKind
  template: string
  build: (ctx: ReturnType<typeof buildCerfaContext>) => ReturnType<typeof buildMandatFields>
  filenameLabel: string
}

const CERFA_FORMS: CerfaFormDefinition[] = [
  {
    kind: CERFA_KINDS.demande,
    template: CERFA_TEMPLATES.demandeImmatriculation,
    build: buildDemandeImmatFields,
    filenameLabel: "demande-immatriculation-13750",
  },
  {
    kind: CERFA_KINDS.mandat,
    template: CERFA_TEMPLATES.mandat,
    build: buildMandatFields,
    filenameLabel: "mandat-13757",
  },
]

const CERFA_KIND_LIST: CerfaKind[] = CERFA_FORMS.map((form) => form.kind)

function templatesDir() {
  return process.env.CERFA_TEMPLATES_DIR || path.join(process.cwd(), "lib", "cerfa", "templates")
}

function withStatus(error: Error, status: number) {
  return Object.assign(error, { status })
}

type OrderRow = {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  service_type: string | null
  payment_status: string | null
}

export async function getPreparedOrderCerfaForms(orderId: string): Promise<CerfaFormRow[]> {
  const pool = getPool()
  const { rows } = await pool.query<CerfaFormRow>(
    `SELECT id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes, warnings, generated_at
     FROM order_generated_documents
     WHERE order_id = $1 AND kind = ANY($2)`,
    [orderId, CERFA_KIND_LIST]
  )
  return rows
}

async function getPaidOrder(orderId: string): Promise<OrderRow> {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT id, full_name, email, phone, address, city, postal_code, service_type, payment_status
     FROM orders WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]
  if (!order) throw withStatus(new Error("Commande introuvable."), 404)
  if (order.payment_status !== "paid") {
    throw withStatus(new Error("Les CERFA pre-remplis sont reserves aux commandes payees."), 409)
  }
  return order
}

async function getLatestExtraction(orderId: string): Promise<DocumentAnalysisResult | null> {
  const pool = getPool()
  const { rows } = await pool.query<{ result: DocumentAnalysisResult }>(
    `SELECT result FROM order_document_extractions WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [orderId]
  )
  return rows[0]?.result || null
}

/**
 * Generate (or reuse) the pre-filled CERFA 13750 + 13757 for a paid order from the
 * order row (person) + the latest AI extraction (vehicle). Stored in
 * order_generated_documents (one row per kind), forms left editable for review.
 */
export async function prepareOrderCerfaForms(
  orderId: string,
  options: { force?: boolean; actorEmail?: string | null } = {}
): Promise<{ forms: CerfaFormRow[]; warnings: string[] }> {
  const pool = getPool()

  if (!options.force) {
    const existing = await getPreparedOrderCerfaForms(orderId)
    if (existing.length >= CERFA_FORMS.length) {
      return { forms: existing, warnings: existing.flatMap((form) => form.warnings || []) }
    }
  }

  const order = await getPaidOrder(orderId)
  const extraction = await getLatestExtraction(orderId)
  if (!extraction) {
    throw withStatus(
      new Error("Analysez d'abord les documents (analyse IA) avant de generer les CERFA pre-remplis."),
      409
    )
  }

  const ctx = buildCerfaContext({ order, extraction, company: companyConfig as unknown as Record<string, unknown> })
  const warnings: string[] = []
  const forms: CerfaFormRow[] = []

  for (const form of CERFA_FORMS) {
    const templateBytes = await readFile(path.join(templatesDir(), form.template))
    const filled = await fillPdfForm(templateBytes, form.build(ctx))
    const pageCount = (await PDFDocument.load(filled.bytes, { ignoreEncryption: true })).getPageCount()
    const filename = buildCerfaFilename(order, form.filenameLabel)
    const relativePath = path.join(orderId, "generated", filename)
    await writeStoredFile(relativePath, filled.bytes)

    const { rows } = await pool.query<CerfaFormRow>(
      `INSERT INTO order_generated_documents
         (id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes, warnings, generated_at)
       VALUES ($1, $2, $3, $4, $5, 'application/pdf', $6, $7, $8::jsonb, NOW())
       ON CONFLICT (order_id, kind)
       DO UPDATE SET
         filename = EXCLUDED.filename,
         file_path = EXCLUDED.file_path,
         mime_type = EXCLUDED.mime_type,
         page_count = EXCLUDED.page_count,
         size_bytes = EXCLUDED.size_bytes,
         warnings = EXCLUDED.warnings,
         generated_at = NOW()
       RETURNING id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes, warnings, generated_at`,
      [crypto.randomUUID(), orderId, form.kind, filename, relativePath, pageCount, filled.bytes.length, JSON.stringify(filled.warnings)]
    )
    forms.push(rows[0])
    warnings.push(...filled.warnings)
  }

  await insertOrderActivity(pool, {
    orderId,
    actorEmail: options.actorEmail ?? null,
    type: "cerfa_generated",
    message: "CERFA pre-remplis generes (13750 demande + 13757 mandat). Verification manuelle requise avant envoi.",
    metadata: { kinds: forms.map((form) => form.kind), warnings },
  })

  return { forms, warnings }
}

export async function readCerfaForm(form: CerfaFormRow) {
  return readStoredFile(form.file_path)
}

function buildCerfaFilename(order: OrderRow, label: string) {
  return `${safeFilename(order.full_name || order.id)} - ${label}.pdf`
}

function safeFilename(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "cerfa"
  )
}
