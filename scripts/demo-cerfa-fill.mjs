/**
 * Demo: fill both CERFAs from a sample order + the real VW Golf extraction, then
 * stamp a signature using the production helpers. Outputs to the OS temp dir.
 */
import os from "node:os"
import path from "node:path"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { PDFDocument } from "pdf-lib"

import {
  buildCerfaContext,
  buildMandatFields,
  buildDemandeImmatFields,
  CERFA_TEMPLATES,
} from "../lib/cerfa/field-maps.js"
import { fillPdfForm } from "../lib/cerfa/fill.js"
import { makeTransparentSignature, stampSignatureOnPdf, SIGNATURE_PLACEMENTS } from "../lib/cerfa/signature.js"

const templatesDir = new URL("../lib/cerfa/templates/", import.meta.url)
const OUT_DIR = os.tmpdir()

// Customer-entered order data (reliable person info) — the new titulaire.
const order = {
  full_name: "Jean DUPONT",
  email: "jean.dupont@example.com",
  phone: "0612345678",
  address: "10 Rue de la Paix",
  postal_code: "75002",
  city: "Paris",
  country: "FRANCE",
  service_type: "CPI WW / véhicule importé",
}

// Extraction as produced by Mistral from the real docs (vehicle + dates exactly as
// the live run returned; buyer DOB/birthplace/sexe are the CNI values).
const extraction = {
  buyer: {
    name: { value: "Jean Paul DUPONT" },
    dateOfBirth: { value: "1985-03-15" },
    birthPlace: { value: "LYON" },
    sexe: { value: "M" },
  },
  seller: { name: { value: "Marc DURAND" } },
  vehicle: { vin: { value: "VF1ABCDEF12345678" }, registration: { value: "1ABC234" } },
  vehicleDetails: {
    marque: { value: "VOLKSWAGEN" },
    denominationCommerciale: { value: "GOLF" },
    typeVarianteVersion: { value: "1K ACCAYBX0 FMSFMSA4051N7MGN1" },
    genreNational: { value: "Break" },
    couleur: { value: null },
    firstRegistrationDate: { value: "2012-11-19" },
    dateCertificatActuel: { value: "2023-11-06" },
    numeroFormule: { value: "2018AB12345" },
  },
  transaction: { dateAchat: { value: "2026-06-19" } },
}

const company = { legalName: "Bureau Immatriculation", siret: "", legalAddress: { city: "Reims" } }
const ctx = buildCerfaContext({ order, extraction, company, today: new Date("2026-06-25T12:00:00Z") })

// A signature region previously extracted from an ID via Mistral OCR (if present).
const SIG_SRC = "/tmp/idimg-3-p0-0.png"
const sigPng = existsSync(SIG_SRC) ? await makeTransparentSignature(readFileSync(SIG_SRC)) : null

const jobs = [
  { kind: "cerfa_mandat", template: CERFA_TEMPLATES.mandat, fields: buildMandatFields(ctx), out: "MANDAT-DUPONT-rempli.pdf" },
  { kind: "cerfa_demande_immat", template: CERFA_TEMPLATES.demandeImmatriculation, fields: buildDemandeImmatFields(ctx), out: "DEMANDE-IMMAT-DUPONT-rempli.pdf" },
]

for (const job of jobs) {
  const templateBytes = readFileSync(new URL(job.template, templatesDir))
  const { bytes, warnings, filled } = await fillPdfForm(templateBytes, job.fields)

  let outBytes = bytes
  if (sigPng) outBytes = await stampSignatureOnPdf(bytes, sigPng, SIGNATURE_PLACEMENTS[job.kind])

  writeFileSync(path.join(OUT_DIR, job.out), outBytes)
  console.log(`[${job.kind}] filled ${filled}/${job.fields.length} -> ${path.join(OUT_DIR, job.out)}`)
  for (const w of warnings) console.log(`   ! ${w}`)
}

// Read back the maxLen-8 date fields to confirm they persisted untruncated.
const demande = await PDFDocument.load(readFileSync(path.join(OUT_DIR, "DEMANDE-IMMAT-DUPONT-rempli.pdf")), { ignoreEncryption: true })
const form = demande.getForm()
const P = "topmostSubform[0].Page1[0]."
for (const n of ["Jour1[0]", "Jour2[0]", "Jour3[0]", "Jour4[0]", "Newformatimma[0]"]) {
  console.log(`   ${n} = ${JSON.stringify(form.getTextField(P + n).getText())}`)
}
