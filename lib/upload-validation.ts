import { readStoredFile, getStoredFileSize } from "@/lib/storage"
import { getUploadFileExtension, ORDER_UPLOAD_FORMATS_LABEL } from "@/lib/upload-formats"

type SupportedUploadMimeType =
  | "application/pdf"
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif"
  | "image/tiff"
  | "image/bmp"
  | "image/heic"
  | "image/heif"
  | "application/zip"

export async function validateStoredUpload({
  filePath,
  originalName,
}: {
  filePath: string
  originalName: string
}) {
  const sizeBytes = await getStoredFileSize(filePath)
  if (sizeBytes <= 0) {
    throw new Error(`Le document "${originalName}" est vide.`)
  }

  const bytes = await readStoredFile(filePath)
  const inferredMimeType = inferMimeTypeFromBytes(bytes)
  if (!inferredMimeType) {
    throw new Error(`Le document "${originalName}" est corrompu ou dans un format non pris en charge. Formats acceptés: ${ORDER_UPLOAD_FORMATS_LABEL}.`)
  }

  const extension = getUploadFileExtension(originalName)
  if (!extension) {
    throw new Error(`Le document "${originalName}" n'a pas d'extension exploitable.`)
  }

  if (!extensionMatchesMimeType(extension, inferredMimeType)) {
    throw new Error(`Le document "${originalName}" ne correspond pas à son format réel. Formats acceptés: ${ORDER_UPLOAD_FORMATS_LABEL}.`)
  }

  return {
    sizeBytes,
    mimeType: inferredMimeType,
  }
}

function inferMimeTypeFromBytes(bytes: Uint8Array): SupportedUploadMimeType | null {
  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return "application/pdf"
  }

  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg"
  }

  if (startsWithBytes(bytes, [0x42, 0x4d])) {
    return "image/bmp"
  }

  if (startsWithBytes(bytes, [0x49, 0x49, 0x2a, 0x00]) || startsWithBytes(bytes, [0x4d, 0x4d, 0x00, 0x2a])) {
    return "image/tiff"
  }

  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png"
  }

  if (startsWithAsciiAt(bytes, 0, "RIFF") && startsWithAsciiAt(bytes, 8, "WEBP")) {
    return "image/webp"
  }

  if (startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]) || startsWithBytes(bytes, [0x50, 0x4b, 0x07, 0x08])) {
    return "application/zip"
  }

  const isoBrand = getIsoBmffBrand(bytes)
  if (isoBrand === "avif" || isoBrand === "avis") {
    return "image/avif"
  }

  if (["heic", "heix", "hevc", "hevx", "heim", "heis"].includes(isoBrand)) {
    return "image/heic"
  }

  if (["heif", "mif1", "msf1"].includes(isoBrand)) {
    return "image/heif"
  }

  return null
}

function startsWithBytes(bytes: Uint8Array, signature: number[]) {
  if (bytes.length < signature.length) {
    return false
  }

  return signature.every((value, index) => bytes[index] === value)
}

function startsWithAsciiAt(bytes: Uint8Array, offset: number, value: string) {
  if (bytes.length < offset + value.length) {
    return false
  }

  return value.split("").every((char, index) => bytes[offset + index] === char.charCodeAt(0))
}

function getIsoBmffBrand(bytes: Uint8Array) {
  if (!startsWithAsciiAt(bytes, 4, "ftyp") || bytes.length < 12) {
    return ""
  }

  return String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase()
}

function extensionMatchesMimeType(extension: string, mimeType: SupportedUploadMimeType) {
  switch (mimeType) {
    case "application/pdf":
      return extension === ".pdf"
    case "image/jpeg":
      return extension === ".jpg" || extension === ".jpeg" || extension === ".jfif"
    case "image/png":
      return extension === ".png"
    case "image/webp":
      return extension === ".webp"
    case "image/avif":
      return extension === ".avif"
    case "image/tiff":
      return extension === ".tif" || extension === ".tiff"
    case "image/bmp":
      return extension === ".bmp"
    case "image/heic":
      return extension === ".heic"
    case "image/heif":
      return extension === ".heif"
    case "application/zip":
      return extension === ".zip"
    default:
      return false
  }
}
