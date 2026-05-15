import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()

const sources = {
  pricing: read("lib/service-pricing.ts"),
  services: read("lib/config/services.ts"),
  landingPages: read("lib/service-landing-pages.ts"),
  simulator: read("components/carte-grise-simulator.tsx"),
  orderForm: read("components/order-form-provider.tsx"),
  homepageServices: read("components/homepage-services-section.tsx"),
}

const fivRoute = resolve(root, "app/fiche-identification-vehicule/page.tsx")
const failures = []

function read(path) {
  return readFileSync(resolve(root, path), "utf8")
}

function assert(condition, message) {
  if (!condition) failures.push(message)
}

function inOrder(source, before, after) {
  const beforeIndex = source.indexOf(before)
  const afterIndex = source.indexOf(after)
  return beforeIndex !== -1 && afterIndex !== -1 && beforeIndex < afterIndex
}

function sliceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker)
  if (start === -1) return ""
  const end = source.indexOf(endMarker, start + startMarker.length)
  return end === -1 ? source.slice(start) : source.slice(start, end)
}

const fivOrderDocumentsBlock = sliceBetween(
  sources.orderForm,
  "const ficheIdentificationVehicule = [",
  "\n    ]"
)
const fivServiceConfigBlock = sliceBetween(
  sources.services,
  '"fiche-identification-vehicule": {',
  '\n  "changement-adresse":'
)
const fivLandingBlock = sliceBetween(sources.landingPages, "ficheIdentificationVehicule: {", "\n  quitusFiscal:")

assert(
  sources.pricing.includes('"fiche-identification-vehicule"'),
  "FIV must be part of the shared NormalizedServiceType union."
)

assert(
  sources.pricing.includes('normalized.includes("fiv")') &&
    sources.pricing.includes('normalized.includes("fiche")') &&
    sources.pricing.includes('normalized.includes("identification")') &&
    sources.pricing.includes('normalized.includes("vehicule")'),
  "normalizeServiceType must recognize FIV and fiche d'identification du vehicule labels."
)

assert(
  inOrder(sources.pricing, 'return "fiche-identification-vehicule"', 'return "carte-grise"'),
  "FIV normalization must run before the generic carte grise fallback."
)

assert(
  fivServiceConfigBlock &&
    fivServiceConfigBlock.includes('normalizedType: "fiche-identification-vehicule"') &&
    fivServiceConfigBlock.includes('slug: "fiche-identification-vehicule"') &&
    fivServiceConfigBlock.includes('amountCents: 1995') &&
    fivServiceConfigBlock.includes('intent: "perte"'),
  "FIV must be configured as a 19,95 EUR service under the perte intent."
)

assert(
  fivLandingBlock &&
    fivLandingBlock.includes('slug: "fiche-identification-vehicule"') &&
    fivLandingBlock.includes("FIV - fiche d'identification du véhicule") &&
    fivLandingBlock.includes('price: "19,95 EUR TTC"'),
  "FIV must have a dedicated service landing page config."
)

assert(
  existsSync(fivRoute) && readFileSync(fivRoute, "utf8").includes("serviceLandingPages.ficheIdentificationVehicule"),
  "FIV must have an app route using the service landing page component."
)

assert(
  sources.simulator.includes('"fiche-identification-vehicule"') &&
    sources.simulator.includes('"fiche-identification-vehicule": ["perte"]'),
  "FIV must be available in the simulator under the perte journey."
)

assert(
  sources.orderForm.includes('"fiche-identification-vehicule"') &&
    sources.orderForm.includes("const ficheIdentificationVehicule") &&
    sources.orderForm.includes('case "fiche-identification-vehicule"') &&
    sources.orderForm.includes("declaration_perte_ou_vol"),
  "FIV must use a specific upload document list in the order form."
)

assert(
  fivOrderDocumentsBlock && !fivOrderDocumentsBlock.includes("controle_technique"),
  "FIV upload documents must not ask for controle technique."
)

assert(
  fivLandingBlock && !fivLandingBlock.includes("Contrôle technique si disponible"),
  "FIV landing page documents must not mention controle technique."
)

assert(
  sources.homepageServices.includes('"fiche-identification-vehicule"'),
  "Homepage services should define an icon for the FIV service card."
)

if (failures.length > 0) {
  console.error("FIV service verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("FIV service verification passed.")
