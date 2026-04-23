import path from "node:path"

import { NextResponse } from "next/server"

import { requireAdminSession } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { readStoredFile } from "@/lib/storage"
import { createZipArchive } from "@/lib/zip"

export const runtime = "nodejs"

type DocumentRow = {
  id: string
  doc_label: string | null
  original_name: string | null
  file_path: string | null
  file_bytes: Buffer | null
  uploaded_at: Date
}

type OrderRow = {
  id: string
  full_name: string
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    await requireAdminSession()

    const pool = getPool()
    const [{ rows: orderRows }, { rows: documents }] = await Promise.all([
      pool.query<OrderRow>(`SELECT id, full_name FROM orders WHERE id = $1`, [params.id]),
      pool.query<DocumentRow>(
        `SELECT id, doc_label, original_name, file_path, file_bytes, uploaded_at
         FROM order_documents
         WHERE order_id = $1 AND (original_name IS NOT NULL OR file_bytes IS NOT NULL OR file_path IS NOT NULL)
         ORDER BY uploaded_at ASC`,
        [params.id]
      ),
    ])

    const order = orderRows[0]
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 })
    }

    const usedNames = new Set<string>()
    const entries = []

    for (const document of documents) {
      const data = await readDocumentBytes(document)
      if (!data) continue

      entries.push({
        name: uniqueFilename(buildDocumentFilename(document), usedNames),
        data,
        date: document.uploaded_at ? new Date(document.uploaded_at) : new Date(),
      })
    }

    if (!entries.length) {
      return NextResponse.json({ error: "Aucun document telechargeable pour cette commande." }, { status: 404 })
    }

    const archive = createZipArchive(entries)
    const archiveName = `${safeFilename(`commande-${order.full_name || order.id}`)}-documents.zip`

    return new Response(new Uint8Array(archive), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${archiveName}"`,
        "Cache-Control": "private, max-age=0, no-store",
      },
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 500
    const message = error instanceof Error ? error.message : "Impossible de telecharger les documents."
    return NextResponse.json({ error: message }, { status })
  }
}

async function readDocumentBytes(document: DocumentRow) {
  if (document.file_path) {
    try {
      return await readStoredFile(document.file_path)
    } catch (error) {
      console.error(`Failed to read stored document at ${document.file_path}:`, error)
    }
  }

  return document.file_bytes && document.file_bytes.length > 0 ? Buffer.from(document.file_bytes) : null
}

function buildDocumentFilename(document: DocumentRow) {
  const fallbackName = document.file_path ? path.basename(document.file_path) : `document-${document.id}`
  const originalName = document.original_name || fallbackName
  const extension = path.extname(originalName)
  const baseName = path.basename(originalName, extension)
  const label = document.doc_label ? `${document.doc_label} - ` : ""

  return safeFilename(`${label}${baseName}${extension}`)
}

function safeFilename(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "document"
  )
}

function uniqueFilename(name: string, usedNames: Set<string>) {
  if (!usedNames.has(name)) {
    usedNames.add(name)
    return name
  }

  const extension = path.extname(name)
  const baseName = path.basename(name, extension)

  for (let index = 2; index < 1000; index += 1) {
    const nextName = `${baseName}-${index}${extension}`
    if (!usedNames.has(nextName)) {
      usedNames.add(nextName)
      return nextName
    }
  }

  const nextName = `${baseName}-${Date.now()}${extension}`
  usedNames.add(nextName)
  return nextName
}
