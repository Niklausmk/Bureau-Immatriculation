import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const orderFormSource = readFileSync(resolve(root, "components/order-form-provider.tsx"), "utf8")
const orderProcessingSource = readFileSync(resolve(root, "lib/order-processing.ts"), "utf8")

const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

const uploadSummaryIndex = orderFormSource.indexOf("summarizeSelectedUploads(formData, docsByService)")
const requiredValidationIndex = orderFormSource.indexOf("validateRequiredUploadGroups(formData, docsByService)")

assert(
  uploadSummaryIndex !== -1 && requiredValidationIndex !== -1 && uploadSummaryIndex < requiredValidationIndex,
  "Selected upload count must be calculated before missing-document blocking diagnostics."
)

assert(
  orderFormSource.includes("clientName: getFormText(formData, \"full_name\")") &&
    orderFormSource.includes("clientEmail: getFormText(formData, \"email\")") &&
    orderFormSource.includes("clientPhone: getFormText(formData, \"phone\")"),
  "Order diagnostics must include client name, email, and phone from the form."
)

assert(
  orderFormSource.includes("missingDocumentLabel") && orderFormSource.includes("missingDocumentHelp"),
  "Missing-document diagnostics must include the blocked document label and help text."
)

assert(
  orderFormSource.includes("submitError") &&
    orderFormSource.includes('role="alert"') &&
    orderFormSource.includes("submitErrorRef"),
  "Blocking form errors must render in the submit footer instead of only using a toast."
)

assert(
  orderFormSource.includes("border-red-500") &&
    orderFormSource.includes("submitError?.target?.id") &&
    orderFormSource.includes("missingUpload.documentGroupKey"),
  "The missing field or document card must receive a red outline keyed to the blocked target."
)

assert(
  orderFormSource.includes("validateRequiredUploadGroups(formData, docsByService)") &&
    orderFormSource.includes("\"missing_required_document\"") &&
    orderFormSource.includes("documentGroupKey") &&
    orderFormSource.includes("missing_required_document_group"),
  "Required recto/verso document groups must be validated as a group with a documentGroupKey diagnostic."
)

assert(
  orderFormSource.includes("Merci d'ajouter au moins un fichier pour") &&
    orderFormSource.includes("recto et le verso sont dans le meme PDF/scan"),
  "Grouped recto/verso missing-document copy must explain that one combined PDF/scan is accepted."
)

assert(
  !orderFormSource.includes("optionnel pour moto"),
  "The upload UI must not display optional wording for permis recto/verso slots."
)

assert(
  orderProcessingSource.includes("[\"Nom client\", diagnosticDetailText(diagnostic.details, \"clientName\")]") &&
    orderProcessingSource.includes("[\"Email client\", diagnosticDetailText(diagnostic.details, \"clientEmail\")]") &&
    orderProcessingSource.includes("[\"Telephone client\", diagnosticDetailText(diagnostic.details, \"clientPhone\")]"),
  "Failure diagnostic email must promote client contact details into dedicated rows."
)

if (failures.length > 0) {
  console.error("Order form diagnostic verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("Order form diagnostic verification passed.")
