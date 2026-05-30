import { readFileSync } from "node:fs"

const files = {
  uploadFormats: readFileSync("lib/upload-formats.ts", "utf8"),
  orderProcessing: readFileSync("lib/order-processing.ts", "utf8"),
  ordersRoute: readFileSync("app/api/orders/route.ts", "utf8"),
  orderFormProvider: readFileSync("components/order-form-provider.tsx", "utf8"),
}

const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

function getStringConstant(source, name) {
  const match = source.match(new RegExp(`export const ${name} = "([^"]+)"`))
  return match?.[1] || ""
}

const cocAccept = getStringConstant(files.uploadFormats, "COC_UPLOAD_ACCEPT")
const cocFormatsLabel = getStringConstant(files.uploadFormats, "COC_UPLOAD_FORMATS_LABEL")

for (const token of [".pdf", ".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp", ".avif", ".tif", ".tiff", ".bmp"]) {
  assert(cocAccept.includes(token), `COC_UPLOAD_ACCEPT should include ${token}`)
}

assert(!cocAccept.includes(".zip"), "COC_UPLOAD_ACCEPT should not include .zip")

for (const token of ["PDF", "JPG", "JPEG", "PNG", "HEIC", "HEIF", "WEBP", "AVIF", "TIFF", "BMP"]) {
  assert(cocFormatsLabel.includes(token), `COC_UPLOAD_FORMATS_LABEL should include ${token}`)
}

assert(!cocFormatsLabel.includes("ZIP"), "COC_UPLOAD_FORMATS_LABEL should not include ZIP")
assert(files.uploadFormats.includes("export function validateSelectedCocUploadFile"), "Missing validateSelectedCocUploadFile export")
assert(files.uploadFormats.includes("export function isSupportedCocUploadMimeType"), "Missing isSupportedCocUploadMimeType export")
assert(files.orderProcessing.includes("isSupportedCocUploadMimeType"), "order-processing should use the shared COC MIME helper")
assert(!files.orderProcessing.includes('return mimeType === "application/pdf" || mimeType === "image/jpeg" || mimeType === "image/png"'), "Old COC MIME-only whitelist should be removed")
assert(files.ordersRoute.includes("COC_UPLOAD_FORMATS_LABEL"), "orders route should use the shared COC formats label")
assert(!files.ordersRoute.includes("Formats acceptés pour le COC: PDF, JPG, JPEG, PNG."), "Old COC API error should be removed")
assert(files.orderFormProvider.includes("COC_UPLOAD_ACCEPT"), "order form should use COC_UPLOAD_ACCEPT")
assert(files.orderFormProvider.includes("validateSelectedCocUploadFile"), "order form should use COC-specific selected-file validation")
assert(!files.orderFormProvider.includes('accept={doc.name.startsWith("coc_") ? ".pdf,.jpg,.jpeg,.png" : ORDER_UPLOAD_ACCEPT}'), "Hard-coded COC accept list should be removed")
assert(!files.orderFormProvider.includes("Ajouter un fichier"), "Upload copy should use document-friendly wording")
assert(!files.orderFormProvider.includes("Fichier prêt"), "Selected copy should say Document prêt")
assert(!/<input[\s\S]{0,280}\bcapture\b/.test(files.orderFormProvider), "Upload inputs should not add capture")

if (failures.length > 0) {
  console.error("Upload camera support verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("Upload camera support verification passed.")
