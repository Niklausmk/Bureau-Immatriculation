import fs from "node:fs"
import path from "node:path"

const root = process.cwd()

function read(filePath) {
  return fs.readFileSync(path.join(root, filePath), "utf8")
}

function assertContains(source, expected, message) {
  if (!source.includes(expected)) {
    throw new Error(message || `Missing expected code: ${expected}`)
  }
}

const serviceConfig = read("lib/config/services.ts")
const landingPages = read("lib/service-landing-pages.ts")
const simulator = read("components/carte-grise-simulator.tsx")
const simulation = read("lib/carte-grise-simulation.ts")
const servicePricing = read("lib/service-pricing.ts")
const orderProcessing = read("lib/order-processing.ts")
const successPage = read("app/commande/succes/page.tsx")
const orderFormProvider = read("components/order-form-provider.tsx")
const footer = read("components/footer.tsx")

assertContains(serviceConfig, 'title: "Carte grise définitive"', "Service card must use the new product name.")
assertContains(serviceConfig, 'shortTitle: "Carte grise définitive"', "Service short title must use the new product name.")
assertContains(serviceConfig, 'serviceType: "Carte grise définitive"', "Order service type must use the new product name.")
assertContains(landingPages, 'title: "Carte grise définitive"', "Landing page title must use the new product name.")
assertContains(footer, '"Carte grise définitive"', "Footer link must use the new product name.")

assertContains(
  simulator,
  'const usesCarteGriseSimulator = selectedProduct?.value === "carte-grise" || selectedProduct?.value === "carte-grise-finale-voiture-importee"',
  "Homepage simulator must route carte grise définitive through the vehicle simulator.",
)
assertContains(
  simulator,
  'key === "carte-grise" || key === "carte-grise-finale-voiture-importee" ? undefined : config.amountCents / 100',
  "Carte grise définitive must not be treated as a fixed-price step 2 product.",
)
assertContains(
  simulator,
  "serviceFee: serviceConfigs[selectedProduct.value].amountCents / 100",
  "Carte grise définitive estimate must use its 49,95 EUR service fee.",
)
assertContains(
  simulator,
  '`${formatServicePrice(serviceConfigs[option.value].amountCents)} + estimation`',
  "Each simulated carte grise product must display its own service fee plus estimation.",
)

assertContains(simulation, "serviceFee?: number", "Carte grise estimate input must allow a service fee override.")
assertContains(simulation, "input.serviceFee ?? CARTE_GRISE_SERVICE_FEE", "Estimate must default to normal carte grise fee.")

assertContains(servicePricing, 'normalized.includes("carte grise definitive")', "Pricing must normalize the new definitive label.")
assertContains(
  servicePricing,
  'normalizedType !== "carte-grise" && normalizedType !== "carte-grise-finale-voiture-importee"',
  "Checkout must not charge estimated official taxes for carte grise définitive.",
)
assertContains(orderProcessing, "isCarteGriseTaxEstimateOrder", "Order emails and Stripe descriptions must identify simulated carte grise orders.")
assertContains(successPage, '=== "carte-grise-finale-voiture-importee"', "Success page must show tax-later note for carte grise définitive.")
assertContains(orderFormProvider, 't.includes("carte grise definitive")', "Order form documents must recognize the new definitive label.")

console.log("Carte grise definitive verified.")
