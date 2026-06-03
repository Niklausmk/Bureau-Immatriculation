import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

import {
  applyDocumentAnalysisHints,
  buildDeepSeekDocumentPrompt,
  extractControleTechniqueDocumentHints,
  formatDocumentAnalysisActivityMessage,
  buildDocumentAnalysisChecklist,
  buildDocumentAnalysisCustomerEmailDraft,
  isControleTechniqueLessThanSixMonthsOld,
  parseDeepSeekExtractionResponse,
  selectDocumentAnalysisCandidates,
  summarizeDocumentTextsForPrompt,
} from "../lib/document-ai-extraction.js"
import {
  extractTextFromStoredDocuments,
  isSupportedDocumentAnalysisMimeType,
  shouldPreferOcrForPdf,
} from "../lib/document-text-extraction.js"
import { requestDeepSeekDocumentAnalysis } from "../lib/deepseek-document-analysis.js"
import { parseDocumentAnalysisStreamText } from "../lib/document-analysis-stream.js"

test("builds a conservative DeepSeek JSON prompt for order documents", () => {
  const prompt = buildDeepSeekDocumentPrompt({
    orderId: "order-123",
    referenceDateIso: "2026-06-02",
    documents: [
      {
        documentId: "doc-1",
        label: "Controle technique",
        originalName: "ct.pdf",
        text: "Date du controle: 15/02/2026\nDefaillances majeures: Neant",
      },
    ],
  })

  assert.match(prompt.system, /json/i)
  assert.match(prompt.system, /n'invente/i)
  assert.match(prompt.system, /DATE DU CONTROLE/i)
  assert.match(prompt.user, /order-123/)
  assert.match(prompt.user, /Controle technique/)
  assert.match(prompt.user, /Date du controle/)
})

test("parses DeepSeek JSON extraction with evidence and deterministic CT age", () => {
  const parsed = parseDeepSeekExtractionResponse(
    JSON.stringify({
      buyer: {
        name: {
          value: "Marie Durand",
          confidence: "high",
          evidence: "Acquereur: Marie Durand",
          sourceDocumentId: "doc-cession",
        },
        fullAddress: {
          value: "12 rue des Lilas, 51100 Reims",
          confidence: "medium",
          evidence: "Adresse: 12 rue des Lilas 51100 Reims",
          sourceDocumentId: "doc-cession",
        },
      },
      controleTechnique: {
        controlDate: {
          value: "2026-02-15",
          confidence: "high",
          evidence: "Date du controle: 15/02/2026",
          sourceDocumentId: "doc-ct",
        },
        hasDefaillanceMajeure: {
          value: false,
          confidence: "high",
          evidence: "Defaillances majeures: Neant",
          sourceDocumentId: "doc-ct",
        },
      },
      warnings: [],
    }),
    { referenceDateIso: "2026-06-02" }
  )

  assert.equal(parsed.buyer.name.value, "Marie Durand")
  assert.equal(parsed.buyer.fullAddress.value, "12 rue des Lilas, 51100 Reims")
  assert.equal(parsed.controleTechnique.controlDate.value, "2026-02-15")
  assert.equal(parsed.controleTechnique.isLessThanSixMonthsOld.value, true)
  assert.equal(parsed.controleTechnique.hasDefaillanceMajeure.value, false)
})

test("builds an actionable checklist and customer email draft from analysis gaps", () => {
  const parsed = parseDeepSeekExtractionResponse(
    JSON.stringify({
      buyer: {
        name: {
          value: "Marie Durand",
          confidence: "high",
          evidence: "Acquereur: Marie Durand",
          sourceDocumentId: "doc-cession",
        },
        fullAddress: {
          value: null,
          confidence: "low",
          evidence: "",
          sourceDocumentId: null,
        },
      },
      vehicle: {
        vin: {
          value: "VF123456789012345",
          confidence: "medium",
          evidence: "VIN VF123456789012345",
          sourceDocumentId: "doc-cg",
        },
        registration: {
          value: "AB-123-CD",
          confidence: "medium",
          evidence: "Immatriculation AB-123-CD",
          sourceDocumentId: "doc-cg",
        },
      },
      controleTechnique: {
        controlDate: {
          value: "2025-11-01",
          confidence: "high",
          evidence: "Date du controle: 01/11/2025",
          sourceDocumentId: "doc-ct",
        },
        hasDefaillanceMajeure: {
          value: true,
          confidence: "high",
          evidence: "Defaillance majeure constatee",
          sourceDocumentId: "doc-ct",
        },
      },
      documentPresence: {
        justificatifDomicile: {
          value: false,
          confidence: "high",
          evidence: "Aucun justificatif de domicile visible",
          sourceDocumentId: null,
        },
      },
      warnings: ["Controle technique a verifier."],
    }),
    { referenceDateIso: "2026-06-03" }
  )

  const checklist = buildDocumentAnalysisChecklist(parsed)
  const draft = buildDocumentAnalysisCustomerEmailDraft({
    customerName: "Marie Durand",
    checklist,
  })

  assert.equal(parsed.vehicle.vin.value, "VF123456789012345")
  assert.equal(parsed.vehicle.registration.value, "AB-123-CD")
  assert.equal(checklist.status, "incoherent")
  assert.ok(checklist.items.some((item) => item.key === "buyer_address" && item.status === "missing"))
  assert.ok(checklist.items.some((item) => item.key === "controle_technique_major_failure" && item.status === "incoherent"))
  assert.equal(draft.recommended, true)
  assert.match(draft.subject, /documents/i)
  assert.match(draft.body, /Marie Durand/)
  assert.match(draft.body, /justificatif de domicile/i)
})

test("computes controle technique six-month validity by calendar month", () => {
  assert.equal(isControleTechniqueLessThanSixMonthsOld("2025-12-02", "2026-06-02"), true)
  assert.equal(isControleTechniqueLessThanSixMonthsOld("2025-12-01", "2026-06-02"), false)
  assert.equal(isControleTechniqueLessThanSixMonthsOld("not-a-date", "2026-06-02"), null)
})

test("extracts controle technique date from the DATE DU CONTROLE field", () => {
  const hints = extractControleTechniqueDocumentHints([
    {
      documentId: "doc-ct",
      label: "Controle technique",
      originalName: "ct.pdf",
      text: [
        "NATURE DU CONTROLE    (3) DATE DU CONTROLE    N DU PROCES-VERBAL",
        "Controle technique periodique    24/12/2025    25036587",
        "LIMITE DE VALIDITE DU CONTROLE REALISE",
        "23/12/2027",
        "Kilometrages releves lors des precedents controles techniques depuis le 20 mai 2018:",
        "29/05/2018 : 109784km / 17/06/2020 : 110253km / 07/07/2022 : 110618km /",
      ].join("\n"),
    },
  ])

  assert.equal(hints.controlDate.value, "2025-12-24")
  assert.equal(hints.controlDate.sourceDocumentId, "doc-ct")
  assert.match(hints.controlDate.evidence, /DATE DU CONTROLE/i)
})

test("applies controle technique date hint over DeepSeek date and recomputes six-month status", () => {
  const corrected = applyDocumentAnalysisHints(
    {
      buyer: {
        name: { value: "GUYON MAXIME", confidence: "high", evidence: "", sourceDocumentId: "doc-cession" },
        fullAddress: { value: "1 rue du Test, 35000 Rennes", confidence: "high", evidence: "", sourceDocumentId: "doc-domicile" },
      },
      controleTechnique: {
        controlDate: {
          value: "2025-11-12",
          confidence: "high",
          evidence: "DATE DU CONTROLE: 12/11/2025",
          sourceDocumentId: "doc-ct",
        },
        isLessThanSixMonthsOld: {
          value: false,
          confidence: "computed",
          evidence: "Calcule avec la date de reference 2026-06-03",
          sourceDocumentId: null,
        },
        hasDefaillanceMajeure: { value: false, confidence: "high", evidence: "Resultat favorable", sourceDocumentId: "doc-ct" },
      },
      warnings: [],
    },
    [
      {
        documentId: "doc-ct",
        label: "Controle technique",
        originalName: "ct.pdf",
        text: "NATURE DU CONTROLE (3) DATE DU CONTROLE N DU PROCES-VERBAL\nControle technique periodique 24/12/2025 25036587\nKilometrages: 29/05/2018 / 04/02/2025",
      },
    ],
    { referenceDateIso: "2026-06-03" }
  )

  assert.equal(corrected.controleTechnique.controlDate.value, "2025-12-24")
  assert.equal(corrected.controleTechnique.isLessThanSixMonthsOld.value, true)
  assert.match(corrected.warnings.join(" "), /corrigee/i)
})

test("removes contradictory controle technique defavorable warning when no major failure is found", () => {
  const corrected = applyDocumentAnalysisHints(
    {
      buyer: {
        name: { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
        fullAddress: { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
      },
      controleTechnique: {
        controlDate: { value: "2025-12-24", confidence: "high", evidence: "", sourceDocumentId: "doc-ct" },
        isLessThanSixMonthsOld: { value: true, confidence: "computed", evidence: "", sourceDocumentId: null },
        hasDefaillanceMajeure: { value: false, confidence: "high", evidence: "Defaillances mineures", sourceDocumentId: "doc-ct" },
      },
      warnings: [
        "Control technique result is DEFAVORABLE (unfavorable) but no defaillance majeure identified; check if any defaillance is majeure.",
        "Buyer address inferred from EDF document.",
      ],
    },
    [
      {
        documentId: "doc-ct",
        label: "Controle technique",
        originalName: "ct.pdf",
        text: "NATURE DU CONTROLE (3) DATE DU CONTROLE\nControle technique periodique 24/12/2025 25036587",
      },
    ],
    { referenceDateIso: "2026-06-03" }
  )

  assert.doesNotMatch(corrected.warnings.join(" "), /defavorable/i)
  assert.match(corrected.warnings.join(" "), /Buyer address/)
})

test("formats admin activity message without pretending AI is authoritative", () => {
  const message = formatDocumentAnalysisActivityMessage({
    buyer: {
      name: { value: "Marie Durand", confidence: "high", evidence: "Acquereur: Marie Durand", sourceDocumentId: "doc-cession" },
      fullAddress: { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
    },
    controleTechnique: {
      controlDate: { value: "2026-02-15", confidence: "high", evidence: "Date du controle: 15/02/2026", sourceDocumentId: "doc-ct" },
      isLessThanSixMonthsOld: { value: true, confidence: "computed", evidence: "Calcule avec la date de reference 2026-06-02", sourceDocumentId: null },
      hasDefaillanceMajeure: { value: false, confidence: "high", evidence: "Defaillances majeures: Neant", sourceDocumentId: "doc-ct" },
    },
    warnings: ["Adresse acheteur non trouvee."],
  })

  assert.match(message, /Analyse IA des documents/)
  assert.match(message, /Acheteur: Marie Durand/)
  assert.match(message, /Adresse acheteur: Non trouvee/)
  assert.match(message, /CT moins de 6 mois: Oui/)
  assert.match(message, /Defaillance majeure: Non/)
  assert.match(message, /verifier manuellement/i)
})

test("summarizes document text and keeps prompt size bounded", () => {
  const summary = summarizeDocumentTextsForPrompt(
    [
      {
        documentId: "doc-large",
        label: "Document long",
        originalName: "long.txt",
        text: "x".repeat(25_000),
      },
    ],
    { maxCharsPerDocument: 500, maxTotalChars: 700 }
  )

  assert.equal(summary.length, 1)
  assert.equal(summary[0].text.length, 500)
  assert.equal(summary[0].truncated, true)
})

test("selects only documents relevant to buyer address and controle technique analysis", () => {
  const documents = [
    { id: "registration", doc_label: "Carte grise barree", original_name: "cg.jpg" },
    { id: "license", doc_label: "Permis de conduire (recto)", original_name: "permis.jpg" },
    { id: "identity", doc_label: "Piece d'identite (recto)", original_name: "identity.jpg" },
    { id: "home", doc_label: "Justificatif de domicile (<6 mois)", original_name: "domicile.pdf" },
    { id: "insurance", doc_label: "Attestation d'assurance", original_name: "assurance.pdf" },
    { id: "ct", doc_label: "Controle technique", original_name: "ct.jpg" },
    { id: "sale", doc_label: "Acte de vente", original_name: "cession.jpg" },
  ]

  const selected = selectDocumentAnalysisCandidates(documents)

  assert.deepEqual(selected.map((document) => document.id), ["identity", "home", "ct", "sale"])
})

test("keeps all documents for analysis when labels are unknown", () => {
  const documents = [
    { id: "unknown-1", doc_label: "Document client", original_name: "scan-1.jpg" },
    { id: "unknown-2", doc_label: null, original_name: "scan-2.jpg" },
  ]

  const selected = selectDocumentAnalysisCandidates(documents)

  assert.deepEqual(selected.map((document) => document.id), ["unknown-1", "unknown-2"])
})

test("extracts plain text documents and reports unsupported files", async () => {
  const result = await extractTextFromStoredDocuments(
    [
      {
        id: "doc-text",
        doc_label: "Acte de vente",
        original_name: "cession.txt",
        mime_type: "text/plain",
        data: Buffer.from("Acquereur: Marie Durand\nAdresse: 12 rue des Lilas 51100 Reims", "utf8"),
      },
      {
        id: "doc-bin",
        doc_label: "Archive inconnue",
        original_name: "raw.bin",
        mime_type: "application/octet-stream",
        data: Buffer.from([0, 1, 2, 3]),
      },
    ],
    { enableOcr: false }
  )

  assert.equal(result.documents.length, 1)
  assert.equal(result.documents[0].documentId, "doc-text")
  assert.match(result.documents[0].text, /Marie Durand/)
  assert.equal(result.warnings.length, 1)
  assert.match(result.warnings[0], /raw\.bin/)
})

test("extracts PDF text with app-level parser when pdftotext is unavailable", async () => {
  const bytes = fs.readFileSync(new URL("../node_modules/pdf-parse/test/data/05-versions-space.pdf", import.meta.url))

  const result = await extractTextFromStoredDocuments(
    [
      {
        id: "doc-pdf",
        doc_label: "Certificat de cession",
        original_name: "fallback-parser-fixture.pdf",
        mime_type: "application/pdf",
        data: Buffer.from(bytes),
      },
    ],
    { enableOcr: false, pdftotextBin: "definitely-missing-pdftotext" }
  )

  assert.equal(result.documents.length, 1)
  assert.match(result.documents[0].text, /Dadfrtfjh/)
})

test("detects analysis-supported mime types", () => {
  assert.equal(isSupportedDocumentAnalysisMimeType("application/pdf"), true)
  assert.equal(isSupportedDocumentAnalysisMimeType("image/jpeg"), true)
  assert.equal(isSupportedDocumentAnalysisMimeType("application/zip"), true)
  assert.equal(isSupportedDocumentAnalysisMimeType("application/octet-stream"), false)
})

test("prefers OCR for controle technique PDFs even when filename has a prefix", () => {
  assert.equal(shouldPreferOcrForPdf("Document client", "IMGCONTROLE_TECHNIQUE_20260602_0001.pdf"), true)
})

test("calls DeepSeek chat completions with JSON mode and parses the result", async () => {
  const calls = []
  const result = await requestDeepSeekDocumentAnalysis({
    orderId: "order-123",
    apiKey: "test-key",
    model: "deepseek-v4-flash",
    referenceDateIso: "2026-06-02",
    documents: [
      {
        documentId: "doc-ct",
        label: "Controle technique",
        originalName: "ct.txt",
        text: "Date du controle: 15/02/2026\nDefaillances majeures: Neant",
      },
    ],
    fetchImpl: async (url, init) => {
      calls.push({ url, init })
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            model: "deepseek-v4-flash",
            usage: { prompt_tokens: 100, completion_tokens: 50 },
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    buyer: {
                      name: { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
                      fullAddress: { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
                    },
                    controleTechnique: {
                      controlDate: {
                        value: "2026-02-15",
                        confidence: "high",
                        evidence: "Date du controle: 15/02/2026",
                        sourceDocumentId: "doc-ct",
                      },
                      hasDefaillanceMajeure: {
                        value: false,
                        confidence: "high",
                        evidence: "Defaillances majeures: Neant",
                        sourceDocumentId: "doc-ct",
                      },
                    },
                    warnings: [],
                  }),
                },
              },
            ],
          }
        },
      }
    },
  })

  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, "https://api.deepseek.com/chat/completions")
  const body = JSON.parse(calls[0].init.body)
  assert.equal(body.model, "deepseek-v4-flash")
  assert.deepEqual(body.response_format, { type: "json_object" })
  assert.deepEqual(body.thinking, { type: "disabled" })
  assert.equal(body.messages.length, 2)
  assert.equal(result.result.controleTechnique.isLessThanSixMonthsOld.value, true)
  assert.equal(result.model, "deepseek-v4-flash")
  assert.equal(result.usage.prompt_tokens, 100)
})

test("parses streamed document analysis result after heartbeat lines", () => {
  const parsed = parseDocumentAnalysisStreamText(
    [
      JSON.stringify({ type: "started" }),
      JSON.stringify({ type: "heartbeat", at: "2026-06-03T08:00:00.000Z" }),
      JSON.stringify({ type: "result", success: true, extractionId: "analysis-123" }),
      "",
    ].join("\n")
  )

  assert.equal(parsed.type, "result")
  assert.equal(parsed.payload.extractionId, "analysis-123")
})

test("parses streamed document analysis errors", () => {
  const parsed = parseDocumentAnalysisStreamText(
    [
      JSON.stringify({ type: "started" }),
      JSON.stringify({ type: "error", error: "OCR timeout" }),
    ].join("\n")
  )

  assert.equal(parsed.type, "error")
  assert.equal(parsed.error, "OCR timeout")
})

test("document extractor includes app-level PDF and OCR fallbacks", () => {
  const source = fs.readFileSync(new URL("../lib/document-text-extraction.js", import.meta.url), "utf8")

  assert.match(source, /pdf-parse/)
  assert.match(source, /tesseract\.js/)
  assert.match(source, /shouldPreferOcrForPdf/)
})
