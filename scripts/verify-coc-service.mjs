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

function assertNotContains(source, forbidden, message) {
  if (source.includes(forbidden)) {
    throw new Error(message || `Forbidden code found: ${forbidden}`)
  }
}

const services = read("lib/config/services.ts")
const pricing = read("lib/service-pricing.ts")
const publicCoc = read("lib/coc-pricing.ts")
const supplierCoc = read("lib/coc-supplier-config.ts")
const orderProvider = read("components/order-form-provider.tsx")
const orderProcessing = read("lib/order-processing.ts")
const orderEmail = read("lib/order-email.ts")
const adminWorkspace = read("components/admin/order-detail-workspace.tsx")
const documentRoute = read("app/api/documents/[id]/route.ts")
const page = read("app/certificat-de-conformite-vehicule/page.tsx")
const simulator = read("components/carte-grise-simulator.tsx")

assertContains(services, '"certificat-conformite-coc"', "Service config must include COC.")
assertContains(pricing, '"certificat-conformite-coc"', "Checkout pricing must normalize COC.")
assertContains(services, 'slug: "certificat-de-conformite-vehicule"', "COC public slug must use the SEO page.")
assertContains(page, "Commencer ma demande de COC", "COC page must have the expected CTA.")
assertContains(orderProvider, "evaluateCocEligibility", "Client form must display instant COC pricing.")
assertContains(orderProvider, "COC_NON_ORDERABLE_MESSAGE", "Client form must show the required non-orderable message.")
assertContains(orderProvider, "hasExistingCoc", "Quitus fiscal and carte grise definitive must ask whether the customer already has the COC.")
assertContains(orderProvider, "hasExistingWw", "Carte grise definitive must ask whether the customer already has the WW.")
assertContains(orderProvider, "wantsBundledWw", "Quitus fiscal must be able to offer the 90 EUR WW bundle.")
assertContains(orderProvider, "COC - Certificat de conformité", "Client wording must use the requested COC label.")
assertContains(orderProvider, "WW - Immatriculation provisoire", "Client wording must use the requested WW label.")
assertContains(orderProvider, 'accept={doc.name.startsWith("coc_") ? ".pdf,.jpg,.jpeg,.png"', "COC uploads must restrict client accepted formats.")
assertContains(simulator, "CPI WW, quitus fiscal, certificat de conformité ou carte grise définitive.", "Import journey must mention the COC service.")
assertContains(orderProcessing, "buildCocOrderData", "Server must recalculate COC order data.")
assertContains(orderProcessing, "COC_MAX_UPLOAD_BYTES", "Server must enforce the COC upload size limit.")
assertContains(orderProcessing, "getCocInternalSupplierData", "Server must attach internal supplier data.")
assertContains(orderProcessing, "WW_BUNDLE_PRICE_CENTS = 9000", "Server must price bundled WW at 90 EUR.")
assertContains(orderProcessing, "buildImportAddOnOrderData", "Server must recalculate import add-ons.")
assertContains(orderEmail, "Action fournisseur COC", "Admin email must include the COC supplier block.")
assertContains(adminWorkspace, "Dossier COC", "Admin order page must include a COC block.")
assertContains(documentRoute, "requireAdminSession", "Document downloads must require admin authentication.")

assertContains(supplierCoc, "supplierUrl", "Internal supplier config must contain supplier URLs.")
assertNotContains(publicCoc, "supplierUrl", "Public COC pricing must not expose supplier URLs.")
assertNotContains(publicCoc, "estimatedSupplierCost", "Public COC pricing must not expose supplier costs.")
assertNotContains(orderProvider, "moncoc.fr", "Client bundle must not contain supplier URLs.")
assertNotContains(orderProvider, "flashcoc.com", "Client bundle must not contain supplier URLs.")
assertNotContains(orderProvider, "cocautomoto.com", "Client bundle must not contain supplier URLs.")
assertNotContains(page.toLowerCase(), "sur devis", "COC page must not say sur devis.")
assertNotContains(orderProvider.toLowerCase(), "sur devis", "COC form must not say sur devis.")

console.log("COC service verified.")
