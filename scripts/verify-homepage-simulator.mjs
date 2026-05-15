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
assertContains('onClick={usesCarteGriseSimulator ? goToStep3 : handleSubmit}')
assertContains('selectedProduct ? (usesCarteGriseSimulator ? "Continuer" : "Voir mon tarif") : "Continuer"')
assertContains('selectedProduct && !usesCarteGriseSimulator && result ?')

console.log("Homepage simulator verified.")
