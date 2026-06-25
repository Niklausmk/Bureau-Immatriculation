/**
 * Demo: fill both CERFAs from a sample order + the real VW Golf extraction,
 * then stamp a signature. Outputs to ~/Downloads for visual verification.
 */
import sharp from "sharp"
import os from "node:os"
import path from "node:path"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { PDFDocument } from "pdf-lib"

const OUT_DIR = os.tmpdir()

import {
  buildCerfaContext,
  buildMandatFields,
  buildDemandeImmatFields,
  CERFA_TEMPLATES,
} from "../lib/cerfa/field-maps.js"
import { fillPdfForm } from "../lib/cerfa/fill.js"

const templatesDir = new URL("../lib/cerfa/templates/", import.meta.url)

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

// Extraction as produced by Mistral from the real docs. Vehicle + transaction +
// dates are exactly what the live run returned; buyer DOB/birthplace/sexe are the
// CNI values (the CNI is the real signature/identity source in production).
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

// --- Prepare a transparent signature (from the OCR-extracted region) ---------
async function transparentSignature() {
  const src = "/tmp/idimg-3-p0-0.png"
  if (!existsSync(src)) return null
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < info.width * info.height; i++) {
    const o = i * 4
    if (data[o] > 175 && data[o + 1] > 175 && data[o + 2] > 175) data[o + 3] = 0
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).trim().png().toBuffer()
}
const sigPng = await transparentSignature()

const jobs = [
  { key: "mandat", template: CERFA_TEMPLATES.mandat, fields: buildMandatFields(ctx), out: "MANDAT-DUPONT-rempli.pdf", sig: { x: 430, y: 105, w: 115 } },
  { key: "demande", template: CERFA_TEMPLATES.demandeImmatriculation, fields: buildDemandeImmatFields(ctx), out: "DEMANDE-IMMAT-DUPONT-rempli.pdf", sig: { x: 56, y: 58, w: 85 } },
]

for (const job of jobs) {
  const templateBytes = readFileSync(new URL(job.template, templatesDir))
  const { bytes, warnings, filled } = await fillPdfForm(templateBytes, job.fields)

  // Stamp the signature image into the signature box.
  let outBytes = bytes
  if (sigPng) {
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true })
    const png = await pdf.embedPng(sigPng)
    const h = job.sig.w * (png.height / png.width)
    pdf.getPages()[0].drawImage(png, { x: job.sig.x, y: job.sig.y, width: job.sig.w, height: h })
    outBytes = await pdf.save()
  }

  writeFileSync(path.join(OUT_DIR, job.out), outBytes)
  console.log(`[${job.key}] filled ${filled}/${job.fields.length} -> ${path.join(OUT_DIR, job.out)}`)
  for (const w of warnings) console.log(`   ! ${w}`)
}

// Read back the maxLen-8 date fields to confirm they persisted untruncated.
const demande = await PDFDocument.load(readFileSync(path.join(OUT_DIR, "DEMANDE-IMMAT-DUPONT-rempli.pdf")), { ignoreEncryption: true })
const form = demande.getForm()
const P = "topmostSubform[0].Page1[0]."
for (const n of ["Jour1[0]", "Jour2[0]", "Jour3[0]", "Jour4[0]", "Newformatimma[0]"]) {
  console.log(`   ${n} = ${JSON.stringify(form.getTextField(P + n).getText())}`)
}
