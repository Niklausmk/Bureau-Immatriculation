/**
 * One-off real-document benchmark for the Mistral OCR extractor.
 * Requires MISTRAL_API_KEY (loaded from .env.local). NOT part of the test suite.
 *
 * Usage:
 *   node scripts/benchmark-mistral-extraction.mjs <file1.pdf> [file2.pdf ...]
 * Pass the order's documents (carte grise, contrôle technique, pièce d'identité,
 * justificatif de domicile, etc.) as arguments.
 */
import { config } from "dotenv"
import { readFileSync, existsSync } from "node:fs"
import path from "node:path"

config({ path: ".env.local" })

const { requestMistralDocumentAnalysis } = await import("../lib/mistral-document-extraction.js")

const cliFiles = process.argv.slice(2)
if (!cliFiles.length) {
  console.error("Usage: node scripts/benchmark-mistral-extraction.mjs <file1.pdf> [file2.pdf ...]")
  process.exit(1)
}
const fileList = cliFiles.map((f) => [f, path.basename(f)])

const apiKey = process.env.MISTRAL_API_KEY
if (!apiKey) {
  console.error("MISTRAL_API_KEY missing (expected in .env.local).")
  process.exit(1)
}

const documents = []
for (const [filePath, label] of fileList) {
  if (!existsSync(filePath)) {
    console.warn(`! skipping missing file: ${filePath}`)
    continue
  }
  documents.push({
    id: path.basename(filePath),
    doc_label: label,
    original_name: path.basename(filePath),
    mime_type: "application/pdf",
    data: readFileSync(filePath),
  })
}

console.log(`Sending ${documents.length} document(s) to Mistral OCR (provider=${process.env.DOCUMENT_EXTRACTION_PROVIDER || "?"})...\n`)
const started = Date.now()

const out = await requestMistralDocumentAnalysis({
  orderId: "benchmark",
  documents,
  apiKey,
  referenceDateIso: "2026-06-25",
})

const elapsed = ((Date.now() - started) / 1000).toFixed(1)

function field(f) {
  if (!f) return "—"
  const v = f.value === null || f.value === undefined ? "∅ (null)" : JSON.stringify(f.value)
  const ev = f.evidence ? `  « ${String(f.evidence).slice(0, 60)} »` : ""
  return `${v}   [${f.confidence}${f.sourceDocumentId ? ` · ${f.sourceDocumentId}` : ""}]${ev}`
}

const r = out.result
console.log("================= EXTRACTION RESULT =================")
console.log(`model: ${out.model}   pages: ${out.usage.pages_processed}   annotated docs: ${out.usage.documents}   ${elapsed}s\n`)

console.log("ACHETEUR / NOUVEAU TITULAIRE")
console.log("  nom        :", field(r.buyer.name))
console.log("  adresse    :", field(r.buyer.fullAddress))

if (r.seller) {
  console.log("\nVENDEUR / TITULAIRE ACTUEL")
  console.log("  nom        :", field(r.seller.name))
  console.log("  adresse    :", field(r.seller.fullAddress))
}

console.log("\nVEHICULE")
console.log("  VIN (E)    :", field(r.vehicle.vin))
console.log("  immat (A)  :", field(r.vehicle.registration))
if (r.vehicleDetails) {
  console.log("  marque D.1 :", field(r.vehicleDetails.marque))
  console.log("  modele D.3 :", field(r.vehicleDetails.denominationCommerciale))
  console.log("  type  D.2  :", field(r.vehicleDetails.typeVarianteVersion))
  console.log("  genre J.1  :", field(r.vehicleDetails.genreNational))
  console.log("  1re immat B:", field(r.vehicleDetails.firstRegistrationDate))
  console.log("  couleur    :", field(r.vehicleDetails.couleur))
  console.log("  energie P.3:", field(r.vehicleDetails.energie))
  console.log("  P fiscale  :", field(r.vehicleDetails.puissanceFiscale))
}

console.log("\nCONTROLE TECHNIQUE")
console.log("  date       :", field(r.controleTechnique.controlDate))
console.log("  < 6 mois   :", field(r.controleTechnique.isLessThanSixMonthsOld))
console.log("  defaill.maj:", field(r.controleTechnique.hasDefaillanceMajeure))

console.log("\nPRESENCE DES PIECES")
for (const [k, v] of Object.entries(r.documentPresence)) {
  console.log(`  ${k.padEnd(20)}:`, v.value === null ? "? (non determine)" : v.value ? "✓ present" : "✗ manquant")
}

console.log("\nCHECKLIST:", r.checklist.status)
console.log("EMAIL CLIENT recommande:", r.customerEmailDraft.recommended, r.customerEmailDraft.reasons.length ? `(${r.customerEmailDraft.reasons.length} raisons)` : "")

console.log("\nWARNINGS (analyse):")
for (const w of r.warnings) console.log("  -", w)
console.log("\nWARNINGS (documents):")
for (const w of out.warnings) console.log("  -", w)

console.log("\nTEXTE OCR par document:")
for (const d of out.textDocuments) {
  console.log(`  • ${d.originalName || d.label}: ${d.text.length} chars`)
}
