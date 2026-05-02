import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { requireAdminSession, insertOrderActivity } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { sendPendingOrderPaymentReminder } from "@/lib/order-processing"

export const runtime = "nodejs"

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const pool = getPool()
    const result = await sendPendingOrderPaymentReminder(params.id)

    await insertOrderActivity(pool, {
      orderId: params.id,
      actorEmail: admin.email,
      type: "pending_payment_email_sent",
      message: result.savedToSent
        ? `Email de relance paiement envoyé à ${result.email} et copié dans ${result.sentMailbox}.`
        : `Email de relance paiement envoyé à ${result.email}. Copie Envoyés Hostinger non confirmée.`,
      metadata: {
        checkoutUrl: result.checkoutUrl,
        savedToSent: result.savedToSent,
        sentMailbox: result.sentMailbox,
      },
    })

    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({
      success: true,
      email: result.email,
      savedToSent: result.savedToSent,
      sentMailbox: result.sentMailbox,
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible d'envoyer l'email de relance."
    return NextResponse.json({ error: message }, { status })
  }
}
