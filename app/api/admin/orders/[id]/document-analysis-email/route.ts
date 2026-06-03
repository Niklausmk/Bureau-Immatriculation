import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { insertOrderActivity, requireAdminSession } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { appendMailToSentFolder, createMailRuntime } from "@/lib/order-processing"

export const runtime = "nodejs"

type OrderRow = {
  full_name: string
  email: string | null
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const payload = await req.json().catch(() => ({}))
    const subject = normalizeEmailField(payload?.subject, 180)
    const body = normalizeEmailField(payload?.body, 6000)
    const pool = getPool()
    const order = await getOrder(params.id)

    if (!order.email) {
      return NextResponse.json({ error: "Cette commande n'a pas d'adresse email client." }, { status: 400 })
    }

    if (!subject) {
      return NextResponse.json({ error: "Le sujet de l'email est obligatoire." }, { status: 400 })
    }

    if (!body) {
      return NextResponse.json({ error: "Le message de l'email est obligatoire." }, { status: 400 })
    }

    const { transporter, from, notifyEmail, user, pass } = await createMailRuntime()
    const mailOptions = {
      from,
      to: order.email,
      replyTo: notifyEmail,
      subject,
      text: body,
      html: buildPlainEmailHtml(body),
    }

    await transporter.sendMail(mailOptions)

    let sentCopy: Awaited<ReturnType<typeof appendMailToSentFolder>> | null = null
    try {
      sentCopy = await appendMailToSentFolder(mailOptions, { user, pass })
    } catch (copyError) {
      console.warn(`Document analysis customer email sent copy failed for order ${params.id}:`, copyError)
    }

    await pool.query(
      `UPDATE orders
       SET document_analysis_email_sent_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [params.id],
    )
    await insertOrderActivity(pool, {
      orderId: params.id,
      actorEmail: admin.email,
      type: "document_analysis_customer_email_sent",
      message: sentCopy
        ? `Email client depuis brouillon IA envoye a ${order.email}. Copie ajoutee dans ${sentCopy.mailbox}.`
        : `Email client depuis brouillon IA envoye a ${order.email}. Copie Envoyes Hostinger non confirmee.`,
      metadata: {
        email: order.email,
        subject,
        savedToSent: Boolean(sentCopy),
        sentMailbox: sentCopy?.mailbox || null,
      },
    })

    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({
      success: true,
      email: order.email,
      savedToSent: Boolean(sentCopy),
      sentMailbox: sentCopy?.mailbox || null,
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible d'envoyer l'email client."
    return NextResponse.json({ error: message }, { status })
  }
}

async function getOrder(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT full_name, email
     FROM orders
     WHERE id = $1`,
    [orderId],
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  return order
}

function normalizeEmailField(value: unknown, maxLength: number) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLength)
}

function buildPlainEmailHtml(text: string) {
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
