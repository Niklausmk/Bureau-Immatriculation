import path from "node:path"

import { ensureSchema, getPool } from "@/lib/db"
import { readStoredFile } from "@/lib/storage"
import { requireAdminSession } from "@/lib/admin-server"

export const runtime = "nodejs"

const INLINE_DOCUMENT_MIME_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "image/avif"])

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    await requireAdminSession()
    const pool = getPool()
    const id = params.id
    const { rows } = await pool.query(
      `SELECT file_path, file_bytes, mime_type, original_name FROM order_documents WHERE id = $1`,
      [id]
    )
    const row = rows[0]
    if (!row) {
      return new Response("Not Found", { status: 404 })
    }

    let bytes: Buffer | null = null
    if (row.file_path) {
      try {
        bytes = await readStoredFile(row.file_path)
      } catch (err) {
        console.error(`Failed to read stored document at ${row.file_path}:`, err)
      }
    }

    if (!bytes && row.file_bytes) {
      bytes = row.file_bytes as Buffer
    }

    if (!bytes) {
      return new Response("Not Found", { status: 404 })
    }

    const mime: string = row.mime_type || "application/octet-stream"
    const inferredName = row.file_path ? path.basename(String(row.file_path)) : `document-${id}`
    const name: string = row.original_name || inferredName

    // Convert Buffer to Uint8Array to satisfy the Response BodyInit type
    const data = new Uint8Array(bytes)
    return new Response(data, {
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `${INLINE_DOCUMENT_MIME_TYPES.has(mime) ? "inline" : "attachment"}; filename="${name}"`,
        "Cache-Control": "private, max-age=0, no-store",
      },
    })
  } catch (err) {
    console.error("Document download failed:", err)
    return new Response("Server Error", { status: 500 })
  }
}
