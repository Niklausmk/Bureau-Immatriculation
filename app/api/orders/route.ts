import crypto from "node:crypto"
import { Readable } from "node:stream"

import Busboy from "busboy"
import { NextResponse } from "next/server"

import {
  COC_MAX_UPLOAD_BYTES,
  createPendingOrderFromSubmission,
  extractSubmissionFields,
  isAllowedCocMimeType,
  isCocDocumentKey,
  isOrderDocumentKey,
  type DocKey,
  type StoredDocumentInput,
} from "@/lib/order-processing"
import { deleteStoredOrderFiles, ensureOrderUploadDir, storeUploadedNodeStream } from "@/lib/storage"
import { COC_UPLOAD_FORMATS_LABEL } from "@/lib/upload-formats"
import { validateStoredUpload } from "@/lib/upload-validation"

export const runtime = "nodejs"

const MAX_TOTAL_UPLOAD_BYTES = 45 * 1024 * 1024

function normalizeDraftOrderId(value: string | null) {
  if (!value) return ""
  const normalized = value.trim()
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)
    ? normalized
    : ""
}

function normalizeDraftSessionId(value: unknown) {
  if (typeof value !== "string") return ""
  const normalized = value.trim().slice(0, 120)
  return /^[a-zA-Z0-9_-]{16,120}$/.test(normalized) ? normalized : ""
}

export async function POST(req: Request) {
  const orderId = normalizeDraftOrderId(req.headers.get("x-draft-order-id")) || crypto.randomUUID()

  try {
    const parsed = await parseOrderRequest(req, orderId)
    const result = await createPendingOrderFromSubmission({
      orderId,
      fields: extractSubmissionFields(parsed.fields),
      documents: parsed.documents,
      draftSessionId: normalizeDraftSessionId(parsed.fields.draft_session_id),
      rawFields: parsed.fields,
    })

    return NextResponse.json({
      success: true,
      orderId: result.orderId,
    })
  } catch (err: any) {
    await deleteStoredOrderFiles(orderId)
    console.error("Order submission failed:", err)
    const message = err instanceof Error ? err.message : "Erreur serveur lors de l'envoi."
    return NextResponse.json({ error: message }, { status: Number(err?.status) || 500 })
  }
}

async function parseOrderRequest(req: Request, orderId: string) {
  const contentType = req.headers.get("content-type") || ""
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    const error = new Error("Type de requête invalide pour l'envoi des documents.")
    ;(error as Error & { status?: number }).status = 400
    throw error
  }

  if (!req.body) {
    const error = new Error("Corps de requête vide.")
    ;(error as Error & { status?: number }).status = 400
    throw error
  }

  const headers = Object.fromEntries(req.headers.entries())
  const fields: Record<string, string> = {}
  const documents: StoredDocumentInput[] = []
  const pendingWrites: Promise<void>[] = []
  let totalUploadBytes = 0

  // Create the order upload directory before file streams start flowing.
  ensureOrderUploadDir(orderId)

  await new Promise<void>((resolve, reject) => {
    const busboy = Busboy({
      headers,
      limits: {
        files: 20,
        fields: 50,
      },
    })

    const fail = (error: Error & { status?: number }) => {
      reject(error)
    }

    busboy.on("field", (name, value) => {
      fields[name] = value
    })

    busboy.on("file", (name, file, info) => {
      if (!isOrderDocumentKey(name) || !info.filename) {
        file.resume()
        return
      }

      let fileSize = 0
      const documentId = crypto.randomUUID()
      const originalName = info.filename.replace(/[^a-zA-Z0-9_.-]/g, "_")

      file.on("data", (chunk: Buffer) => {
        fileSize += chunk.length
        totalUploadBytes += chunk.length
        if (isCocDocumentKey(name) && fileSize > COC_MAX_UPLOAD_BYTES) {
          const error = new Error("Un document COC dépasse 10 Mo.") as Error & { status?: number }
          error.status = 413
          busboy.destroy(error)
        }
        if (totalUploadBytes > MAX_TOTAL_UPLOAD_BYTES) {
          const error = new Error("La taille totale des documents depasse 45 Mo.") as Error & { status?: number }
          error.status = 413
          busboy.destroy(error)
        }
      })

      file.on("limit", () => {
        const error = new Error("Un document depasse la taille autorisee.") as Error & { status?: number }
        error.status = 413
        busboy.destroy(error)
      })

      pendingWrites.push(
        storeUploadedNodeStream({
          orderId,
          documentId,
          originalName,
          documentKey: name,
          stream: file,
        }).then(async (filePath) => {
          const validatedFile = await validateStoredUpload({
            filePath,
            originalName,
          })

          if (fileSize > 0 && validatedFile.sizeBytes > 0) {
            if (isCocDocumentKey(name) && !isAllowedCocMimeType(validatedFile.mimeType)) {
              throw new Error(`Formats acceptés pour le COC: ${COC_UPLOAD_FORMATS_LABEL}.`)
            }

            documents.push({
              documentId,
              key: name as DocKey,
              originalName,
              mimeType: validatedFile.mimeType,
              filePath,
            })
          }
        })
      )
    })

    busboy.on("error", (error) => {
      fail(error as Error & { status?: number })
    })

    busboy.on("finish", () => {
      Promise.all(pendingWrites).then(() => resolve()).catch((error) => fail(error))
    })

    Readable.fromWeb(req.body as any).pipe(busboy)
  })

  return { fields, documents }
}
