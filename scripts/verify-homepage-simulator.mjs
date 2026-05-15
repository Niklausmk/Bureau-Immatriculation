import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const simulator = fs.readFileSync(path.join(root, "components/carte-grise-simulator.tsx"), "utf8")

function assertContains(expected) {
  if (!simulator.includes(expected)) {
    throw new Error(`Homepage simulator is missing expected code: ${expected}`)
  }
}

assertContains('const usesCarteGriseSimulator = selectedProduct?.value === "carte-grise" || selectedProduct?.value === "carte-grise-finale-voiture-importee"')
assertContains('`${formatServicePrice(serviceConfigs[option.value].amountCents)} + estimation`')
assertContains('function startSelectedProductOrder()')
assertContains('openOrderForm({ serviceType: selectedProduct.serviceType })')
assertContains('onClick={startSelectedProductOrder}')
assertContains('selectedProduct ? (usesCarteGriseSimulator ? "Continuer" : "Démarrer mon dossier") : "Continuer"')

console.log("Homepage simulator verified.")
