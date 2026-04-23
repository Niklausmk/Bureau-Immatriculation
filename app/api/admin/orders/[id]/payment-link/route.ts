import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { requireAdminSession, insertOrderActivity } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { createCheckoutSessionForExistingOrder } from "@/lib/order-processing"

export const runtime = "nodejs"

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const checkoutUrl = await createCheckoutSessionForExistingOrder(params.id)
    const pool = getPool()

    await pool.query(`UPDATE orders SET updated_at = NOW() WHERE id = $1`, [params.id])
    await insertOrderActivity(pool, {
      orderId: params.id,
      actorEmail: admin.email,
      type: "payment_link_generated",
      message: "Lien de paiement genere depuis l'administration.",
    })

    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({ success: true, checkoutUrl })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible de generer le lien de paiement."
    return NextResponse.json({ error: message }, { status })
  }
}
