import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const simulator = fs.readFileSync(path.join(root, "components/carte-grise-simulator.tsx"), "utf8")
const hero = fs.readFileSync(path.join(root, "components/conversion-hero.tsx"), "utf8")

function assertContains(source, label, expected) {
  if (!source.includes(expected)) {
    throw new Error(`${label} is missing expected code: ${expected}`)
  }
}

function assertNotContains(source, label, unexpected) {
  if (source.includes(unexpected)) {
    throw new Error(`${label} still contains unwanted code: ${unexpected}`)
  }
}

assertContains(simulator, "Homepage simulator", 'const usesCarteGriseSimulator = selectedProduct?.value === "carte-grise" || selectedProduct?.value === "carte-grise-finale-voiture-importee"')
assertContains(simulator, "Homepage simulator", '`${formatServicePrice(serviceConfigs[option.value].amountCents)} + estimation`')
assertContains(simulator, "Homepage simulator", 'function startSelectedProductOrder()')
assertContains(simulator, "Homepage simulator", 'openOrderForm({ serviceType: selectedProduct.serviceType })')
assertContains(simulator, "Homepage simulator", 'onClick={startSelectedProductOrder}')
assertContains(simulator, "Homepage simulator", '{option.description}</span>')
assertNotContains(simulator, "Homepage simulator", 'lg:hidden">{option.description}</span>')
assertContains(simulator, "Homepage simulator", 'lg:min-h-[3.625rem]')
assertContains(simulator, "Homepage simulator", 'selectedProduct ? (usesCarteGriseSimulator ? "Continuer" : "Démarrer mon dossier") : "Continuer"')

assertContains(hero, "Homepage hero", 'const ctaGroupClassName = rightSlot')
assertContains(hero, "Homepage hero", 'lg:items-start')
assertContains(hero, "Homepage hero", 'lg:hidden')

console.log("Homepage simulator verified.")
