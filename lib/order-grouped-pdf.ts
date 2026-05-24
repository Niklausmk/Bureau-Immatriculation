import crypto from "node:crypto"
import path from "node:path"

import { createGroupedOrderPdf } from "@/lib/order-document-bundle"
import { getPool } from "@/lib/db"
import { readStoredFile, writeStoredFile } from "@/lib/storage"

export const GROUPED_ORDER_PDF_KIND = "grouped_pdf"

type OrderRow = {
  id: string
  full_name: string
  service_type: string | null
  payment_status: string | null
}

type DocumentRow = {
  id: string
  original_name: string | null
  doc_label: string | null
  mime_type: string | null
  file_path: string | null
  file_bytes: Buffer | null
}

export type GroupedPdfRow = {
  id: string
  order_id: string
  kind: string
  filename: string
  file_path: string
  mime_type: string
  page_count: number
  size_bytes: number
  warnings: string[] | null
  generated_at: Date
  sent_at: Date | null
  sent_to: string | null
}

export async function getPreparedGroupedPdf(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<GroupedPdfRow>(
    `SELECT id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes,
            warnings, generated_at, sent_at, sent_to
     FROM order_generated_documents
     WHERE order_id = $1 AND kind = $2`,
    [orderId, GROUPED_ORDER_PDF_KIND]
  )

  return rows[0] || null
}

export async function prepareOrderGroupedPdf(orderId: string, options: { force?: boolean } = {}) {
  const pool = getPool()
  const order = await getPaidOrder(orderId)

  if (!options.force) {
    const existing = await getPreparedGroupedPdf(orderId)
    if (existing) return existing
  }

  const documents = await getOrderDocuments(orderId)

  if (!documents.length) {
    throw new Error("Aucun document disponible pour preparer le PDF regroupe.")
  }

  const result = await createGroupedOrderPdf({
    documents: await Promise.all(documents.map(readDocumentInput)),
  })
  const filename = buildGroupedPdfFilename(order)
  const relativePath = path.join(orderId, "generated", filename)

  await writeStoredFile(relativePath, result.data)

  const { rows } = await pool.query<GroupedPdfRow>(
    `INSERT INTO order_generated_documents
       (id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes, warnings, generated_at)
     VALUES ($1, $2, $3, $4, $5, 'application/pdf', $6, $7, $8::jsonb, NOW())
     ON CONFLICT (order_id, kind)
     DO UPDATE SET
       filename = EXCLUDED.filename,
       file_path = EXCLUDED.file_path,
       mime_type = EXCLUDED.mime_type,
       page_count = EXCLUDED.page_count,
       size_bytes = EXCLUDED.size_bytes,
       warnings = EXCLUDED.warnings,
       generated_at = NOW()
     RETURNING id, order_id, kind, filename, file_path, mime_type, page_count, size_bytes,
               warnings, generated_at, sent_at, sent_to`,
    [
      crypto.randomUUID(),
      orderId,
      GROUPED_ORDER_PDF_KIND,
      filename,
      relativePath,
      result.pageCount,
      result.data.length,
      JSON.stringify(result.warnings),
    ]
  )

  return rows[0]
}

async function getPaidOrder(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT id, full_name, service_type, payment_status
     FROM orders
     WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  if (order.payment_status !== "paid") {
    throw new Error("Le PDF regroupe est reserve aux commandes payees.")
  }

  return order
}

async function getOrderDocuments(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<DocumentRow>(
    `SELECT id, original_name, doc_label, mime_type, file_path, file_bytes
     FROM order_documents
     WHERE order_id = $1 AND (original_name IS NOT NULL OR file_bytes IS NOT NULL OR file_path IS NOT NULL)
     ORDER BY uploaded_at ASC`,
    [orderId]
  )

  return rows
}

async function readDocumentInput(document: DocumentRow) {
  const data = document.file_path ? await readStoredFile(document.file_path) : document.file_bytes

  if (!data || data.length === 0) {
    throw new Error(`Document vide ou introuvable: ${document.original_name || document.doc_label || document.id}`)
  }

  return {
    originalName: document.original_name || document.doc_label || `document-${document.id}`,
    mimeType: document.mime_type,
    data: Buffer.from(data),
  }
}

function buildGroupedPdfFilename(order: OrderRow) {
  return `${safeFilename(`${order.full_name || order.id} - dossier regroupe`)}.pdf`
}

function safeFilename(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "dossier-regroupe"
  )
}
