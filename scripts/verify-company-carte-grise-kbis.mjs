import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { test } from "node:test"

const root = process.cwd()
const orderFormSource = readFileSync(resolve(root, "components/order-form-provider.tsx"), "utf8")
const draftRouteSource = readFileSync(resolve(root, "app/api/order-drafts/route.ts"), "utf8")

test("carte grise services ask whether the request is for a company", () => {
  assert.match(orderFormSource, /isCompanyCarteGriseOrder/)
  assert.match(orderFormSource, /Faites-vous la d(?:é|\\u00e9)marche au nom d(?:'|’)une entreprise \?/)
  assert.match(orderFormSource, /entreprise_demande/)
})

test("company carte grise requests require a Kbis or equivalent business document", () => {
  assert.match(orderFormSource, /withCompanyApplicantDocument/)
  assert.match(orderFormSource, /companyApplicant !== "oui"[\s\S]*justificatif_professionnel_automobile/)
  assert.match(orderFormSource, /Extrait Kbis r(?:é|\\u00e9)cent ou avis SIRENE\/RNE de l'entreprise/)
  assert.match(orderFormSource, /isCompanyCarteGriseOrder && !companyApplicant/)
})

test("company answer is persisted into submitted and draft notes", () => {
  assert.match(orderFormSource, /formData\.set\("entreprise_demande", companyApplicant\)/)
  assert.match(orderFormSource, /D(?:é|\\u00e9)marche au nom d'une entreprise/)
  assert.match(draftRouteSource, /entreprise_demande/)
  assert.match(draftRouteSource, /D(?:é|\\u00e9)marche au nom d'une entreprise/)
})
