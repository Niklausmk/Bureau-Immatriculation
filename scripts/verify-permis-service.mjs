import fs from "node:fs"
import path from "node:path"

const root = process.cwd()

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8")
}

function assertContains(file, expected) {
  const content = read(file)
  if (!content.includes(expected)) {
    throw new Error(`${file} does not contain expected text: ${expected}`)
  }
}

function assertExists(relativePath) {
  const target = path.join(root, relativePath)
  if (!fs.existsSync(target)) {
    throw new Error(`${relativePath} does not exist`)
  }
}

assertContains("lib/service-pricing.ts", '"permis-de-conduire"')
assertContains("lib/config/services.ts", '"permis-de-conduire"')
assertContains("lib/config/services.ts", "amountCents: 4995")
assertContains("lib/service-landing-pages.ts", "permisDeConduire")
assertContains("components/order-form-provider.tsx", "permisScenario")
assertContains("components/order-form-provider.tsx", "permis_scenario")
assertContains("components/order-form-provider.tsx", "Merci de choisir votre situation pour le permis de conduire.")
assertContains("components/carte-grise-simulator.tsx", 'type SimulatorJourney = "achat" | "import" | "perte" | "demenagement" | "vente" | "permis" | "autre"')
assertContains("components/carte-grise-simulator.tsx", 'label: "Permis de conduire"')
assertContains("components/carte-grise-simulator.tsx", '"permis-de-conduire": ["permis"]')
assertContains("lib/order-processing.ts", '"permis_ephoto"')
assertContains("lib/order-processing.ts", '"permis_decision_suspension_annulation"')
assertExists("app/permis-de-conduire/page.tsx")

console.log("Permis de conduire service wiring verified.")
