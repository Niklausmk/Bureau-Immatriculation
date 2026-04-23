import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { requireAdminSession, insertOrderActivity } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"

export const runtime = "nodejs"

function normalizeNote(value: unknown) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, 5000)
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const payload = await req.json().catch(() => null)
    const note = normalizeNote(payload?.note)

    if (!note) {
      return NextResponse.json({ error: "La note interne est vide." }, { status: 400 })
    }

    const pool = getPool()
    const client = await pool.connect()

    try {
      await client.query("BEGIN")

      const { rowCount } = await client.query(`UPDATE orders SET updated_at = NOW() WHERE id = $1`, [params.id])
      if (!rowCount) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Commande introuvable." }, { status: 404 })
      }

      await insertOrderActivity(client, {
        orderId: params.id,
        actorEmail: admin.email,
        type: "note_added",
        message: note,
      })

      await client.query("COMMIT")
    } catch (error) {
      await client.query("ROLLBACK")
      throw error
    } finally {
      client.release()
    }

    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({ success: true })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 500
    const message = error instanceof Error ? error.message : "Impossible d'ajouter la note."
    return NextResponse.json({ error: message }, { status })
  }
}
