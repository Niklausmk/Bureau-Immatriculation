import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { PDFDocument } from "pdf-lib"

import {
  splitFullName,
  parseAddress,
  serviceToNatureOperation,
  buildCerfaContext,
  buildMandatFields,
  buildDemandeImmatFields,
  CERFA_TEMPLATES,
  FIELD_PREFIX,
} from "../lib/cerfa/field-maps.js"
import { fillPdfForm } from "../lib/cerfa/fill.js"

const templatesDir = new URL("../lib/cerfa/templates/", import.meta.url)
const p = (short) => FIELD_PREFIX + short
const findValue = (fields, short) => fields.find((field) => field.name === p(short))?.value

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

test("splitFullName handles caps-family, comma, and ambiguous forms", () => {
  assert.deepEqual(splitFullName("Jean DUPONT"), { firstName: "Jean", lastName: "DUPONT", confident: true })
  assert.deepEqual(splitFullName("DUPONT, Jean"), { firstName: "Jean", lastName: "DUPONT", confident: true })
  const ambiguous = splitFullName("jean dupont")
  assert.equal(ambiguous.lastName, "dupont")
  assert.equal(ambiguous.confident, false)
})

test("parseAddress extracts number, road type, street, and uppercases the city", () => {
  const a = parseAddress({ line: "10 Rue de la Paix", postcode: "75002", city: "Paris", country: "France" })
  assert.equal(a.number, "10")
  assert.equal(a.type, "Rue") // mapped to the RoadType dropdown option
  assert.equal(a.street, "de la Paix")
  assert.equal(a.postcode, "75002")
  assert.equal(a.city, "PARIS")
  assert.equal(a.country, "FRANCE")
})

test("serviceToNatureOperation maps CPI WW imports", () => {
  assert.match(serviceToNatureOperation("CPI WW / véhicule importé"), /importe/i)
  assert.match(serviceToNatureOperation("Changement d'adresse"), /adresse/i)
})

/* -------------------------------------------------------------------------- */
/* Context + field maps                                                       */
/* -------------------------------------------------------------------------- */

const order = {
  full_name: "Jean DUPONT",
  email: "k@example.com",
  phone: "0612345678",
  address: "10 Rue de la Paix",
  postal_code: "75002",
  city: "Paris",
  country: "FRANCE",
  service_type: "CPI WW / véhicule importé",
}
const extraction = {
  vehicle: { vin: { value: "VF1ABCDEF12345678" }, registration: { value: "1ABC234" } },
  vehicleDetails: {
    marque: { value: "VOLKSWAGEN" },
    denominationCommerciale: { value: "GOLF" },
    typeVarianteVersion: { value: "1K ACCAYBX0" },
    genreNational: { value: "Break" },
    couleur: { value: null },
    firstRegistrationDate: { value: "2012-11-19" },
  },
}
const company = { legalName: "Bureau Immatriculation", siret: "", legalAddress: { city: "Reims" } }
const ctx = buildCerfaContext({ order, extraction, company, today: new Date("2026-06-25T12:00:00Z") })

test("buildCerfaContext takes person from order and vehicle from extraction", () => {
  assert.equal(ctx.buyer.firstName, "Jean")
  assert.equal(ctx.buyer.lastName, "DUPONT")
  assert.equal(ctx.vehicle.marque, "VOLKSWAGEN")
  assert.equal(ctx.vehicle.vin, "VF1ABCDEF12345678")
  assert.equal(ctx.date.day, "25")
  assert.equal(ctx.date.month, "06")
})

test("mandat field map fills mandant + vehicle + date and preserves the template mandataire", () => {
  const fields = buildMandatFields(ctx)
  assert.equal(findValue(fields, "txt_IdentitéMandant[0]"), "Jean DUPONT")
  // Mandataire + operation are pre-filled constants in the template -> NOT mapped.
  assert.equal(findValue(fields, "txt_IdentitéMandataire[0]"), undefined)
  assert.equal(findValue(fields, "num_SIRETMandataire[0]"), undefined)
  assert.equal(findValue(fields, "txt_NatureOpération[0]"), undefined)
  assert.equal(findValue(fields, "txt_MarqueVéhicule[0]"), "VOLKSWAGEN")
  assert.equal(findValue(fields, "txt_NumVinVéhicule[0]"), "VF1ABCDEF12345678")
  assert.equal(findValue(fields, "num_DateAnnéeDéclaration[0]"), "2026")
})

test("demande field map splits name and carries the vehicle identity block", () => {
  const fields = buildDemandeImmatFields(ctx)
  assert.equal(findValue(fields, "Name[0]"), "Jean")
  assert.equal(findValue(fields, "FamilyName[0]"), "DUPONT")
  assert.equal(findValue(fields, "Personne[0]"), "PP")
  assert.equal(findValue(fields, "Marque[0]"), "VOLKSWAGEN")
  assert.equal(findValue(fields, "DenominationCommerciale[0]"), "GOLF")
  assert.equal(findValue(fields, "GenreNational[0]"), "Break")
  assert.equal(findValue(fields, "NumeroIdentificationVehicule[0]"), "VF1ABCDEF12345678")
})

/* -------------------------------------------------------------------------- */
/* Integration: fill the real templates and read the values back              */
/* -------------------------------------------------------------------------- */

async function readBackText(bytes, short) {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true })
  return pdf.getForm().getTextField(p(short)).getText()
}

test("fills the real 13757 mandat template with no field errors", async () => {
  const template = readFileSync(new URL(CERFA_TEMPLATES.mandat, templatesDir))
  const { bytes, warnings, filled } = await fillPdfForm(template, buildMandatFields(ctx))
  assert.equal(warnings.length, 0, `unexpected fill warnings: ${warnings.join("; ")}`)
  assert.ok(filled >= 12)
  assert.equal(await readBackText(bytes, "txt_IdentitéMandant[0]"), "Jean DUPONT")
  assert.equal(await readBackText(bytes, "txt_NumVinVéhicule[0]"), "VF1ABCDEF12345678")
  // The template's pre-filled mandataire + operation must be preserved, not overwritten.
  assert.equal(await readBackText(bytes, "txt_IdentitéMandataire[0]"), "SAND SERVICES")
  assert.equal(await readBackText(bytes, "txt_NatureOpération[0]"), "DEMANDE DE CERTIFICAT")
})

test("fills the real 13750 demande template incl. radio + dropdowns", async () => {
  const template = readFileSync(new URL(CERFA_TEMPLATES.demandeImmatriculation, templatesDir))
  const { bytes, warnings, filled } = await fillPdfForm(template, buildDemandeImmatFields(ctx))
  assert.equal(warnings.length, 0, `unexpected fill warnings: ${warnings.join("; ")}`)
  assert.ok(filled >= 18)
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true })
  const form = pdf.getForm()
  assert.equal(form.getTextField(p("Marque[0]")).getText(), "VOLKSWAGEN")
  assert.equal(form.getRadioGroup(p("Personne[0]")).getSelected(), "PP")
  assert.deepEqual(form.getDropdown(p("RoadType[0]")).getSelected(), ["Rue"])
})
