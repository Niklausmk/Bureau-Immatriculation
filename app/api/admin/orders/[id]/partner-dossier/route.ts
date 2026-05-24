import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { insertOrderActivity, requireAdminSession } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { prepareOrderGroupedPdf, GROUPED_ORDER_PDF_KIND } from "@/lib/order-grouped-pdf"
import { appendMailToSentFolder, createMailRuntime } from "@/lib/order-processing"
import { getPartnerDossierEmailTarget } from "@/lib/partner-dossier"
import { readStoredFile } from "@/lib/storage"

export const runtime = "nodejs"

type OrderRow = {
  id: string
  full_name: string
  service_type: string | null
  email: string | null
  phone: string | null
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const pool = getPool()
    const body = await req.json().catch(() => ({}))
    const recipientKey = typeof body?.recipientKey === "string" ? body.recipientKey : null
    const order = await getOrder(params.id)
    const groupedPdf = await prepareOrderGroupedPdf(params.id)
    const pdfData = await readStoredFile(groupedPdf.file_path)
    const target = getPartnerDossierEmailTarget(order.service_type, recipientKey)
    const { transporter, from, notifyEmail, user, pass } = await createMailRuntime()
    const subject = `Dossier ${target.category} - ${order.full_name}`
    const text = buildPartnerDossierText({
      greeting: target.greeting,
      category: target.category,
      order,
    })
    const html = buildPartnerDossierHtml(text)

    const mailOptions = {
      from,
      to: target.to,
      replyTo: notifyEmail,
      subject,
      text,
      html,
      attachments: [
        {
          filename: groupedPdf.filename,
          content: pdfData,
          contentType: "application/pdf",
        },
      ],
    }

    await transporter.sendMail(mailOptions)

    let sentCopy: Awaited<ReturnType<typeof appendMailToSentFolder>> | null = null
    try {
      sentCopy = await appendMailToSentFolder(mailOptions, { user, pass })
    } catch (copyError) {
      console.warn(`Partner dossier sent copy failed for order ${params.id}:`, copyError)
    }

    await pool.query(
      `UPDATE order_generated_documents
       SET sent_at = NOW(), sent_to = $3
       WHERE order_id = $1 AND kind = $2`,
      [params.id, GROUPED_ORDER_PDF_KIND, target.to]
    )
    await pool.query(
      `UPDATE orders
       SET order_status = 'sent_to_provider',
           updated_at = NOW()
       WHERE id = $1`,
      [params.id]
    )
    await insertOrderActivity(pool, {
      orderId: params.id,
      actorEmail: admin.email,
      type: "partner_dossier_sent",
      message: sentCopy
        ? `Dossier ${target.category} envoye a ${target.to}. Copie ajoutee dans ${sentCopy.mailbox}.`
        : `Dossier ${target.category} envoye a ${target.to}. Copie Envoyes Hostinger non confirmee.`,
      metadata: {
        to: target.to,
        category: target.category,
        filename: groupedPdf.filename,
        pageCount: groupedPdf.page_count,
        savedToSent: Boolean(sentCopy),
        sentMailbox: sentCopy?.mailbox || null,
      },
    })

    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({
      success: true,
      to: target.to,
      category: target.category,
      savedToSent: Boolean(sentCopy),
      sentMailbox: sentCopy?.mailbox || null,
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible d'envoyer le dossier partenaire."
    return NextResponse.json({ error: message }, { status })
  }
}

async function getOrder(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT id, full_name, service_type, email, phone
     FROM orders
     WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  return order
}

function buildPartnerDossierText({
  greeting,
  category,
  order,
}: {
  greeting: string
  category: string
  order: OrderRow
}) {
  return [
    greeting,
    "",
    `Merci de traiter ce dossier de : ${category}`,
    "",
    `Client : ${order.full_name}`,
    `Reference commande : ${order.id}`,
    ...(order.email ? [`Email client : ${order.email}`] : []),
    ...(order.phone ? [`Telephone client : ${order.phone}`] : []),
    "",
    "Le dossier regroupe est en piece jointe.",
  ].join("\n")
}

function buildPartnerDossierHtml(text: string) {
  return `<pre style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#111827;white-space:pre-wrap;">${escapeHtml(text)}</pre>`
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}
