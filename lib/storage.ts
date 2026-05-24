import fs from "node:fs"
import fsp from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

const DEFAULT_PRODUCTION_UPLOAD_DIR = "/var/www/bureau-immatriculation/shared/uploads"

export function getUploadRootDir() {
  return process.env.UPLOAD_DIR || (process.env.NODE_ENV === "production" ? DEFAULT_PRODUCTION_UPLOAD_DIR : path.join(process.cwd(), ".uploads"))
}

export function resolveStoredFilePath(filePath: string) {
  return path.isAbsolute(filePath) ? filePath : path.join(getUploadRootDir(), filePath)
}

export function ensureOrderUploadDir(orderId: string) {
  const uploadDir = path.join(getUploadRootDir(), orderId)
  fs.mkdirSync(uploadDir, { recursive: true })
  return uploadDir
}

export async function storeUploadedFile({
  orderId,
  documentId,
  originalName,
  file,
  documentKey,
}: {
  orderId: string
  documentId: string
  originalName: string
  file: File
  documentKey?: string
}) {
  ensureOrderUploadDir(orderId)
  const safeName = [documentId, documentKey, originalName].filter(Boolean).join("-")
  const relativePath = path.join(orderId, safeName)
  const absolutePath = resolveStoredFilePath(relativePath)

  await pipeline(Readable.fromWeb(file.stream() as any), fs.createWriteStream(absolutePath))

  return relativePath
}

export async function storeUploadedNodeStream({
  orderId,
  documentId,
  originalName,
  stream,
  documentKey,
}: {
  orderId: string
  documentId: string
  originalName: string
  stream: NodeJS.ReadableStream
  documentKey?: string
}) {
  ensureOrderUploadDir(orderId)
  const safeName = [documentId, documentKey, originalName].filter(Boolean).join("-")
  const relativePath = path.join(orderId, safeName)
  const absolutePath = resolveStoredFilePath(relativePath)

  await pipeline(stream, fs.createWriteStream(absolutePath))

  return relativePath
}

export async function readStoredFile(filePath: string) {
  return fsp.readFile(resolveStoredFilePath(filePath))
}

export async function writeStoredFile(filePath: string, data: Buffer | Uint8Array) {
  const absolutePath = resolveStoredFilePath(filePath)
  await fsp.mkdir(path.dirname(absolutePath), { recursive: true })
  await fsp.writeFile(absolutePath, data)
  return filePath
}

export async function getStoredFileSize(filePath: string) {
  const stats = await fsp.stat(resolveStoredFilePath(filePath))
  return stats.size
}

export async function deleteStoredOrderFiles(orderId: string) {
  await fsp.rm(path.join(getUploadRootDir(), orderId), { recursive: true, force: true })
}
