import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

import {
  validateVin,
  validateFrenchPlate,
  validateFrenchPostalCode,
  validateNotFutureDate,
  computeVinCheckDigit,
} from "../lib/document-validation.js"
import {
  requestMistralDocumentAnalysis,
  buildMistralOcrRequestBody,
  buildDocumentChunk,
  mergeDocumentAnnotations,
  applyExtractionValidation,
  parseDocumentAnnotation,
  MISTRAL_DOCUMENT_ANNOTATION_SCHEMA,
} from "../lib/mistral-document-extraction.js"

const orchestratorSource = fs.readFileSync(new URL("../lib/order-document-analysis.ts", import.meta.url), "utf8")
const routeSource = fs.readFileSync(
  new URL("../app/api/admin/orders/[id]/document-analysis/route.ts", import.meta.url),
  "utf8",
)
const resultTypeSource = fs.readFileSync(new URL("../lib/document-ai-extraction.d.ts", import.meta.url), "utf8")

/* -------------------------------------------------------------------------- */
/* Validation utilities                                                       */
/* -------------------------------------------------------------------------- */

test("VIN validation: well-formed, charset, and EU soft check-digit flag", () => {
  // NHTSA reference VIN with a valid check digit.
  assert.equal(computeVinCheckDigit("1M8GDM9AXKP042788"), "X")
  const good = validateVin("1M8GDM9AXKP042788")
  assert.equal(good.valid, true)
  assert.equal(good.needsReview, false)

  // I/O/Q are forbidden -> hard fail.
  assert.equal(validateVin("VF3IOQ45678901234").valid, false)
  // Wrong length -> hard fail.
  assert.equal(validateVin("ABC123").valid, false)

  // A typical EU VIN that fails the (optional) check digit must be a SOFT review,
  // never a hard reject.
  const eu = validateVin("VF3ABCDEF12345678")
  assert.equal(eu.valid, true)
  assert.equal(eu.needsReview, true)
})

test("French plate validation: SIV, WW transit, FNI", () => {
  assert.equal(validateFrenchPlate("AB-123-CD").valid, true)
  assert.equal(validateFrenchPlate("ab123cd").normalized, "AB-123-CD")
  // WW transit plate (imports) must be valid, not rejected.
  const ww = validateFrenchPlate("WW-123-AB")
  assert.equal(ww.valid, true)
  assert.equal(ww.needsReview, false)
  assert.equal(validateFrenchPlate("1234 AB 75").valid, true) // old FNI
  assert.equal(validateFrenchPlate("hello").valid, false)
})

test("postal code + future-date validation", () => {
  assert.equal(validateFrenchPostalCode("75001").valid, true)
  assert.equal(validateFrenchPostalCode("2A000").valid, false) // Corsica alpha not allowed in code postal
  assert.equal(validateFrenchPostalCode("1234").valid, false)
  const ref = new Date("2026-06-25T00:00:00Z")
  assert.equal(validateNotFutureDate("15/03/2018", ref).valid, true)
  assert.equal(validateNotFutureDate("01/01/2099", ref).valid, false)
  assert.equal(validateNotFutureDate("31/02/2020", ref).valid, false) // impossible date
})

/* -------------------------------------------------------------------------- */
/* Mistral request building + parsing                                          */
/* -------------------------------------------------------------------------- */

test("OCR request body wraps the annotation JSON schema correctly", () => {
  const chunk = { type: "document_url", document_url: "data:application/pdf;base64,AAAA" }
  const body = buildMistralOcrRequestBody({ chunk, model: "mistral-ocr-latest" })
  assert.equal(body.model, "mistral-ocr-latest")
  assert.deepEqual(body.document, chunk)
  assert.equal(body.document_annotation_format.type, "json_schema")
  assert.equal(body.document_annotation_format.json_schema.name, "bi_vehicle_document")
  assert.equal(body.document_annotation_format.json_schema.schema, MISTRAL_DOCUMENT_ANNOTATION_SCHEMA)
})

test("buildDocumentChunk produces the right chunk type per mime", async () => {
  const pdf = await buildDocumentChunk({ id: "a", original_name: "cg.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF-1.4") })
  assert.equal(pdf.chunk.type, "document_url")
  assert.match(pdf.chunk.document_url, /^data:application\/pdf;base64,/)

  const jpg = await buildDocumentChunk({ id: "b", original_name: "p.jpg", mime_type: "image/jpeg", data: Buffer.from([0xff, 0xd8, 0xff]) })
  assert.equal(jpg.chunk.type, "image_url")
  assert.match(jpg.chunk.image_url, /^data:image\/jpeg;base64,/)

  const empty = await buildDocumentChunk({ id: "c", original_name: "x.pdf", mime_type: "application/pdf", data: Buffer.alloc(0) })
  assert.equal(empty.chunk, undefined)
  assert.match(empty.warning, /vide/)
})

test("parseDocumentAnnotation tolerates raw JSON, fenced JSON and objects", () => {
  assert.deepEqual(parseDocumentAnnotation('{"a":1}'), { a: 1 })
  assert.deepEqual(parseDocumentAnnotation("```json\n{\"a\":2}\n```"), { a: 2 })
  assert.deepEqual(parseDocumentAnnotation({ a: 3 }), { a: 3 })
  assert.equal(parseDocumentAnnotation("not json"), null)
  assert.equal(parseDocumentAnnotation(null), null)
})

test("mergeDocumentAnnotations picks best-confidence values and aggregates presence", () => {
  const merged = mergeDocumentAnnotations([
    {
      documentId: "doc-cg",
      annotation: {
        documentType: "carte_grise",
        vehicle: { vin: { value: "VF3ABCDEF12345678", confidence: "high", evidence: "E" }, registration: { value: "AB-123-CD", confidence: "high", evidence: "A" } },
        vehicleDetails: { marque: { value: "PEUGEOT", confidence: "high", evidence: "D.1" }, firstRegistrationDate: { value: "15/03/2018", confidence: "high", evidence: "B" } },
      },
    },
    {
      documentId: "doc-low",
      annotation: {
        documentType: "autre",
        vehicle: { vin: { value: "WRONGVIN000000000", confidence: "low", evidence: "?" }, registration: { value: null, confidence: "low", evidence: "" } },
      },
    },
  ])
  assert.equal(merged.branches.vehicle.vin.value, "VF3ABCDEF12345678") // high beats low
  assert.equal(merged.branches.vehicle.vin.sourceDocumentId, "doc-cg")
  assert.equal(merged.branches.vehicleDetails.marque.value, "PEUGEOT")
  assert.equal(merged.branches.vehicleDetails.firstRegistrationDate.value, "2018-03-15") // normalized to ISO
  assert.equal(merged.documentPresence.carteGrise.value, true)
  // Undetected types stay null (OCR asserts presence, not absence) so they are
  // never falsely reported "missing" to the customer.
  assert.equal(merged.documentPresence.certificatCession.value, null)
  assert.equal(merged.documentPresence.assurance.value, null)
})

test("applyExtractionValidation flags an invalid plate and out-of-format VIN", () => {
  const branches = {
    vehicle: { vin: { value: "SHORT", confidence: "high" }, registration: { value: "INVALID!!", confidence: "high" } },
    vehicleDetails: { firstRegistrationDate: { value: null } },
    controleTechnique: { controlDate: { value: null } },
  }
  const warnings = applyExtractionValidation(branches, "2026-06-25")
  assert.equal(branches.vehicle.vin.confidence, "low")
  assert.ok(warnings.some((w) => /VIN/.test(w)))
  assert.ok(warnings.some((w) => /Immatriculation/.test(w)))
})

/* -------------------------------------------------------------------------- */
/* End-to-end with a mocked Mistral OCR endpoint (no real API key)            */
/* -------------------------------------------------------------------------- */

function mockMistralFetch() {
  const responses = [
    {
      pages: [{ index: 0, markdown: "CERTIFICAT D'IMMATRICULATION\nD.1 PEUGEOT\nE VF3ABCDEF12345678" }],
      model: "mistral-ocr-2503-completion",
      document_annotation: JSON.stringify({
        documentType: "carte_grise",
        // The carte grise titulaire is the SELLER (the model may even mislabel it
        // as "buyer"); the merge must reinterpret it as the seller, not the buyer.
        buyer: { name: { value: "Marc DURAND", confidence: "high", evidence: "titulaire" }, fullAddress: { value: "5 Rue du Centre, 13000 Marseille", confidence: "high", evidence: "C.3" } },
        vehicle: { vin: { value: "VF3ABCDEF12345678", confidence: "high", evidence: "E" }, registration: { value: "AB-123-CD", confidence: "high", evidence: "A" } },
        vehicleDetails: {
          marque: { value: "PEUGEOT", confidence: "high", evidence: "D.1" },
          denominationCommerciale: { value: "308", confidence: "high", evidence: "D.3" },
          typeVarianteVersion: { value: "ABC/DEF/GHI", confidence: "medium", evidence: "D.2" },
          genreNational: { value: "VP", confidence: "high", evidence: "J.1" },
          couleur: { value: "GRIS", confidence: "low", evidence: "" },
          firstRegistrationDate: { value: "15/03/2018", confidence: "high", evidence: "B" },
          energie: { value: "GO", confidence: "medium", evidence: "P.3" },
          puissanceFiscale: { value: "6", confidence: "medium", evidence: "P.6" },
        },
        controleTechnique: { controlDate: { value: null, confidence: "low", evidence: "" }, hasDefaillanceMajeure: { value: null, confidence: "low", evidence: "" } },
        warnings: [],
      }),
      usage_info: { pages_processed: 1 },
    },
    {
      pages: [{ index: 0, markdown: "CONTROLE TECHNIQUE\nDATE DU CONTROLE 12/01/2026\nRESULTAT FAVORABLE" }],
      model: "mistral-ocr-2503-completion",
      document_annotation: JSON.stringify({
        documentType: "controle_technique",
        buyer: { name: { value: null, confidence: "low", evidence: "" }, fullAddress: { value: null, confidence: "low", evidence: "" } },
        vehicle: { vin: { value: "VF3ABCDEF12345678", confidence: "medium", evidence: "VIN" }, registration: { value: null, confidence: "low", evidence: "" } },
        vehicleDetails: {
          marque: { value: null, confidence: "low", evidence: "" }, denominationCommerciale: { value: null, confidence: "low", evidence: "" },
          typeVarianteVersion: { value: null, confidence: "low", evidence: "" }, genreNational: { value: null, confidence: "low", evidence: "" },
          couleur: { value: null, confidence: "low", evidence: "" }, firstRegistrationDate: { value: null, confidence: "low", evidence: "" },
          energie: { value: null, confidence: "low", evidence: "" }, puissanceFiscale: { value: null, confidence: "low", evidence: "" },
        },
        controleTechnique: { controlDate: { value: "12/01/2026", confidence: "high", evidence: "DATE DU CONTROLE" }, hasDefaillanceMajeure: { value: false, confidence: "high", evidence: "FAVORABLE" } },
        warnings: [],
      }),
      usage_info: { pages_processed: 1 },
    },
    {
      pages: [{ index: 0, markdown: "REPUBLIQUE FRANCAISE CARTE NATIONALE D'IDENTITE DUPONT Jean" }],
      model: "mistral-ocr-2503-completion",
      document_annotation: JSON.stringify({
        documentType: "piece_identite",
        // The NEW owner (buyer) comes from the ID, not the foreign carte grise.
        buyer: { name: { value: "Jean DUPONT", confidence: "high", evidence: "NOM/Prenom" }, fullAddress: { value: "10 RUE DE LA PAIX 75002 PARIS", confidence: "medium", evidence: "Adresse" } },
        vehicle: { vin: { value: null, confidence: "low", evidence: "" }, registration: { value: null, confidence: "low", evidence: "" } },
        vehicleDetails: { marque: { value: null, confidence: "low", evidence: "" }, denominationCommerciale: { value: null, confidence: "low", evidence: "" }, typeVarianteVersion: { value: null, confidence: "low", evidence: "" }, genreNational: { value: null, confidence: "low", evidence: "" }, couleur: { value: null, confidence: "low", evidence: "" }, firstRegistrationDate: { value: null, confidence: "low", evidence: "" }, energie: { value: null, confidence: "low", evidence: "" }, puissanceFiscale: { value: null, confidence: "low", evidence: "" } },
        controleTechnique: { controlDate: { value: null, confidence: "low", evidence: "" }, hasDefaillanceMajeure: { value: null, confidence: "low", evidence: "" } },
        warnings: [],
      }),
      usage_info: { pages_processed: 1 },
    },
  ]
  let call = 0
  return async () => {
    const body = responses[Math.min(call, responses.length - 1)]
    call += 1
    return { ok: true, status: 200, json: async () => body }
  }
}

test("requestMistralDocumentAnalysis merges carte grise + CT + ID, splitting buyer vs seller", async () => {
  const documents = [
    { id: "doc-cg", doc_label: "Carte grise", original_name: "cg.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF-1.4 cg") },
    { id: "doc-ct", doc_label: "Controle technique", original_name: "ct.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF-1.4 ct") },
    { id: "doc-id", doc_label: "Piece identite", original_name: "id.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF-1.4 id") },
  ]

  const out = await requestMistralDocumentAnalysis({
    orderId: "order-1",
    documents,
    apiKey: "test-key",
    referenceDateIso: "2026-06-25",
    fetchImpl: mockMistralFetch(),
  })

  // Buyer (new owner) comes from the ID, NOT the carte grise titulaire.
  assert.equal(out.result.buyer.name.value, "Jean DUPONT")
  assert.equal(out.result.buyer.fullAddress.value, "10 RUE DE LA PAIX 75002 PARIS")
  // Seller (current titulaire) comes from the carte grise.
  assert.equal(out.result.seller.name.value, "Marc DURAND")
  assert.equal(out.result.vehicle.vin.value, "VF3ABCDEF12345678")
  assert.equal(out.result.vehicle.registration.value, "AB-123-CD")

  // Richer vehicle block for CERFA autofill
  assert.equal(out.result.vehicleDetails.marque.value, "PEUGEOT")
  assert.equal(out.result.vehicleDetails.denominationCommerciale.value, "308")
  assert.equal(out.result.vehicleDetails.genreNational.value, "VP")
  assert.equal(out.result.vehicleDetails.firstRegistrationDate.value, "2018-03-15")

  // Contrôle technique merged from the second document
  assert.equal(out.result.controleTechnique.controlDate.value, "2026-01-12")
  assert.equal(out.result.controleTechnique.isLessThanSixMonthsOld.value, true)
  assert.equal(out.result.controleTechnique.hasDefaillanceMajeure.value, false)

  // Presence: detected docs are true; undetected stay null (never false-missing).
  assert.equal(out.result.documentPresence.carteGrise.value, true)
  assert.equal(out.result.documentPresence.controleTechnique.value, true)
  assert.equal(out.result.documentPresence.pieceIdentite.value, true)
  assert.equal(out.result.documentPresence.certificatCession.value, null)
  assert.equal(out.result.documentPresence.justificatifDomicile.value, null)

  // Regression guard: a complete-enough dossier must NOT trigger a false
  // "documents manquants" customer email for docs we simply did not auto-classify.
  assert.ok(out.result.customerEmailDraft)
  assert.equal(out.result.customerEmailDraft.recommended, false)
  assert.equal(out.result.customerEmailDraft.reasons.length, 0)
  assert.ok(out.result.checklist)

  // Telemetry / contract
  assert.equal(out.model, "mistral-ocr-2503-completion")
  assert.equal(out.usage.pages_processed, 3)
  assert.equal(out.textDocuments.length, 3)
  assert.ok(Array.isArray(out.promptDocuments))
})

test("a CG-only upload does not demand cession/domicile/identite from the customer", async () => {
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      pages: [{ index: 0, markdown: "CERTIFICAT D'IMMATRICULATION" }],
      model: "mistral-ocr-2503-completion",
      document_annotation: JSON.stringify({
        documentType: "carte_grise",
        buyer: { name: { value: "Jean DUPONT", confidence: "high", evidence: "C.1" }, fullAddress: { value: "10 RUE DE LA PAIX 75002 PARIS", confidence: "high", evidence: "C.3" } },
        vehicle: { vin: { value: "VF1ABCDEF12345678", confidence: "high", evidence: "E" }, registration: { value: "1-ABC-234", confidence: "medium", evidence: "A" } },
        vehicleDetails: {
          marque: { value: "VOLKSWAGEN", confidence: "high", evidence: "D.1" }, denominationCommerciale: { value: "GOLF", confidence: "high", evidence: "D.3" },
          typeVarianteVersion: { value: "1K", confidence: "medium", evidence: "D.2" }, genreNational: { value: "Break", confidence: "high", evidence: "J.1" },
          couleur: { value: null, confidence: "low", evidence: "" }, firstRegistrationDate: { value: "19/11/2012", confidence: "high", evidence: "B" },
          energie: { value: "Gasoil", confidence: "medium", evidence: "P.3" }, puissanceFiscale: { value: null, confidence: "low", evidence: "" },
        },
        controleTechnique: { controlDate: { value: null, confidence: "low", evidence: "" }, hasDefaillanceMajeure: { value: null, confidence: "low", evidence: "" } },
        warnings: [],
      }),
      usage_info: { pages_processed: 1 },
    }),
  })

  const out = await requestMistralDocumentAnalysis({
    orderId: "order-cg",
    documents: [{ id: "cg", doc_label: "Carte grise", original_name: "cg.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF cg") }],
    apiKey: "test-key",
    referenceDateIso: "2026-06-25",
    fetchImpl,
  })

  // No undetected document type may be reported "manquant ou non exploitable"
  // (the false-missing regression). Missing buyer *fields* are still legitimate.
  const reasonsBlob = out.result.customerEmailDraft.reasons.join(" ").toLowerCase()
  assert.doesNotMatch(reasonsBlob, /manquant ou non exploitable/)
  assert.doesNotMatch(reasonsBlob, /cession/)
  // The CG titulaire is captured as the seller, never the buyer.
  assert.equal(out.result.seller.name.value, "Jean DUPONT")
  assert.equal(out.result.buyer.name.value, null)
})

test("requestMistralDocumentAnalysis throws a 400 when the API key is missing", async () => {
  await assert.rejects(
    () => requestMistralDocumentAnalysis({ orderId: "x", documents: [], apiKey: "" }),
    /MISTRAL_API_KEY manquant/,
  )
})

/* -------------------------------------------------------------------------- */
/* Wiring (source assertions on the TS integration points)                    */
/* -------------------------------------------------------------------------- */

test("orchestrator selects the provider and wires the Mistral path", () => {
  assert.match(orchestratorSource, /requestMistralDocumentAnalysis/)
  assert.match(orchestratorSource, /getConfiguredExtractionProvider/)
  assert.match(orchestratorSource, /DOCUMENT_EXTRACTION_PROVIDER/)
  assert.match(orchestratorSource, /provider === "mistral"/)
  assert.match(orchestratorSource, /MISTRAL_API_KEY/)
  // Result is built by spreading the full extraction result then overlaying the
  // hint-recomputed parts, so the richer branches (vehicleDetails/seller/transaction) survive.
  assert.match(orchestratorSource, /\.\.\.analysisResult/)
  assert.match(orchestratorSource, /customerEmailDraft: hintedResult\.customerEmailDraft/)
})

test("admin route no longer hard-requires DEEPSEEK_API_KEY", () => {
  assert.doesNotMatch(routeSource, /DEEPSEEK_API_KEY manquant/)
  assert.match(routeSource, /runOrderDocumentAnalysis/)
})

test("result type exposes the optional vehicleDetails block", () => {
  assert.match(resultTypeSource, /vehicleDetails\?/)
  assert.match(resultTypeSource, /denominationCommerciale/)
  assert.match(resultTypeSource, /genreNational/)
})
