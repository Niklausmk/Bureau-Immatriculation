import assert from "node:assert/strict"
import { test } from "node:test"

import {
  getPartnerDossierEmailTarget,
  getPartnerDossierRecipients,
  getPartnerDossierServiceCategory,
} from "../lib/partner-dossier.js"

test("routes declaration d'achat and cession dossiers to Garage Culeux with Sabrina greeting", () => {
  for (const [serviceType, expectedCategory] of [
    ["Déclaration d'achat", "DA"],
    ["Cession de véhicule", "cession"],
  ]) {
    const category = getPartnerDossierServiceCategory(serviceType)
    const target = getPartnerDossierEmailTarget(serviceType)

    assert.equal(target.to, "garageculeux@yahoo.fr")
    assert.equal(target.greeting, "Bonjour Sabrina,")
    assert.equal(category, expectedCategory)
    assert.equal(target.key, "garage-culeux")
  }
})

test("routes supported non DA/cession dossiers to Carte Grise Center with Quentin greeting", () => {
  const cases = [
    ["Carte grise", "Carte grise"],
    ["Carte grise définitive", "Carte grise"],
    ["Succession - héritage", "Carte grise"],
    ["2 places à 5 places", "Carte grise"],
    ["CPI WW Standard", "WW"],
    ["Quitus fiscal", "Quitus fiscal"],
    ["Duplicata de carte grise", "Duplicata"],
    ["FIV - fiche d'identification du véhicule", "FIV"],
    ["Changement d'adresse", "changement d'adresse"],
  ]

  for (const [serviceType, expectedCategory] of cases) {
    const target = getPartnerDossierEmailTarget(serviceType)

    assert.equal(getPartnerDossierServiceCategory(serviceType), expectedCategory)
    assert.equal(target.to, "contact@cartegrisecenter.fr")
    assert.equal(target.greeting, "Salut Quentin,")
    assert.equal(target.key, "carte-grise-center")
  }
})

test("allows overriding the automatically selected partner recipient with a known recipient", () => {
  const target = getPartnerDossierEmailTarget("Carte grise", "garage-culeux")

  assert.equal(target.key, "garage-culeux")
  assert.equal(target.to, "garageculeux@yahoo.fr")
  assert.equal(target.greeting, "Bonjour Sabrina,")
  assert.equal(target.category, "Carte grise")
})

test("exposes known recipients and rejects unknown recipient keys", () => {
  const recipients = getPartnerDossierRecipients()

  assert.deepEqual(
    recipients.map((recipient) => recipient.key),
    ["carte-grise-center", "garage-culeux"]
  )
  assert.throws(
    () => getPartnerDossierEmailTarget("Carte grise", "unknown-recipient"),
    /Destinataire partenaire inconnu/
  )
})
