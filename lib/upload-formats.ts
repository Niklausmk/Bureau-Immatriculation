const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".jfif",
  ".png",
  ".heic",
  ".heif",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
  ".bmp",
  ".zip",
])
const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/avif",
  "image/tiff",
  "image/bmp",
  "image/x-ms-bmp",
  "application/zip",
  "application/x-zip-compressed",
  "multipart/x-zip",
])
const COC_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".heic",
  ".heif",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
  ".bmp",
])
const COC_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/avif",
  "image/tiff",
  "image/bmp",
  "image/x-ms-bmp",
])

export const ORDER_UPLOAD_ACCEPT = ".pdf,.jpg,.jpeg,.jfif,.png,.heic,.heif,.webp,.avif,.tif,.tiff,.bmp,.zip"
export const ORDER_UPLOAD_FORMATS_LABEL = "PDF, JPG, JPEG, JFIF, PNG, HEIC, HEIF, WEBP, AVIF, TIFF, BMP, ZIP"
export const COC_UPLOAD_ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,.avif,.tif,.tiff,.bmp"
export const COC_UPLOAD_FORMATS_LABEL = "PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, TIFF, BMP"

export function getUploadFileExtension(name: string) {
  const lastDotIndex = name.lastIndexOf(".")
  if (lastDotIndex < 0) {
    return ""
  }

  return name.slice(lastDotIndex).toLowerCase()
}

export function isSupportedUploadExtension(name: string) {
  return ALLOWED_UPLOAD_EXTENSIONS.has(getUploadFileExtension(name))
}

export function isSupportedUploadMimeType(mimeType: string) {
  return ALLOWED_UPLOAD_MIME_TYPES.has(mimeType.trim().toLowerCase())
}

export function isSupportedCocUploadExtension(name: string) {
  return COC_UPLOAD_EXTENSIONS.has(getUploadFileExtension(name))
}

export function isSupportedCocUploadMimeType(mimeType: string) {
  return COC_UPLOAD_MIME_TYPES.has(mimeType.trim().toLowerCase())
}

export function validateSelectedUploadFile(file: File) {
  if (file.size <= 0) {
    return "Le fichier selectionne est vide."
  }

  if (!isSupportedUploadExtension(file.name)) {
    return `Formats acceptés: ${ORDER_UPLOAD_FORMATS_LABEL}.`
  }

  if (file.type && !isSupportedUploadMimeType(file.type)) {
    return `Le format détecté n'est pas pris en charge. Formats acceptés: ${ORDER_UPLOAD_FORMATS_LABEL}.`
  }

  return null
}

export function validateSelectedCocUploadFile(file: File) {
  if (file.size <= 0) {
    return "Le fichier sélectionné est vide."
  }

  if (!isSupportedCocUploadExtension(file.name)) {
    return `Formats acceptés pour le COC: ${COC_UPLOAD_FORMATS_LABEL}.`
  }

  if (file.type && !isSupportedCocUploadMimeType(file.type)) {
    return `Le format détecté n'est pas pris en charge pour le COC. Formats acceptés: ${COC_UPLOAD_FORMATS_LABEL}.`
  }

  return null
}
