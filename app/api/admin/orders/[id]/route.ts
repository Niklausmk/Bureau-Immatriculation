import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import {
  canUseWaitingTaxPaymentStatus,
  getOrderPriorityLabel,
  getOrderStatusLabel,
  isOrderPriority,
  isOrderStatus,
  normalizeOrderStatus,
} from "@/lib/admin"
import { requireAdminSession, insertOrderActivity } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { deleteStoredOrderFiles } from "@/lib/storage"

export const runtime = "nodejs"

type EditableOrderRow = {
  id: string
  service_type: string | null
  full_name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  notes: string | null
  order_status: string | null
  priority: string | null
  coc_status: string | null
  coc_internal_notes: string | null
}

const FIELD_LABELS: Record<string, string> = {
  service_type: "service",
  full_name: "nom complet",
  email: "email",
  phone: "telephone",
  address: "adresse",
  city: "ville",
  postal_code: "code postal",
  notes: "notes client",
  coc_status: "statut COC",
  coc_internal_notes: "notes internes COC",
}

function normalizeOptionalText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLength)
}

function hasOwn(payload: Record<string, unknown>, key: keyof EditableOrderRow) {
  return Object.prototype.hasOwnProperty.call(payload, key)
}

function nextOptionalText(
  payload: Record<string, unknown>,
  key: keyof EditableOrderRow,
  currentValue: string | null,
  maxLength: number
) {
  if (!hasOwn(payload, key)) {
    return currentValue || ""
  }

  return normalizeOptionalText(payload[key], maxLength)
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()
    const payload = await req.json().catch(() => null)

    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 })
    }
    const patch = payload as Record<string, unknown>

    const pool = getPool()
    const client = await pool.connect()

    try {
      await client.query("BEGIN")

      const { rows } = await client.query<EditableOrderRow>(
        `SELECT id, service_type, full_name, email, phone, address, city, postal_code, notes, order_status, priority, coc_status, coc_internal_notes
         FROM orders
         WHERE id = $1
         FOR UPDATE`,
        [params.id]
      )

      const currentOrder = rows[0]

      if (!currentOrder) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Commande introuvable." }, { status: 404 })
      }

      const nextOrder = {
        service_type: nextOptionalText(patch, "service_type", currentOrder.service_type, 200),
        full_name: nextOptionalText(patch, "full_name", currentOrder.full_name, 200),
        email: nextOptionalText(patch, "email", currentOrder.email, 200),
        phone: nextOptionalText(patch, "phone", currentOrder.phone, 80),
        address: nextOptionalText(patch, "address", currentOrder.address, 300),
        city: nextOptionalText(patch, "city", currentOrder.city, 120),
        postal_code: nextOptionalText(patch, "postal_code", currentOrder.postal_code, 20),
        notes: nextOptionalText(patch, "notes", currentOrder.notes, 4000),
        coc_status: hasOwn(patch, "coc_status") ? normalizeOptionalText(patch.coc_status, 80) : currentOrder.coc_status || "not_applicable",
        coc_internal_notes: nextOptionalText(patch, "coc_internal_notes", currentOrder.coc_internal_notes, 4000),
        order_status: hasOwn(patch, "order_status")
          ? normalizeOptionalText(patch.order_status, 40)
          : normalizeOrderStatus(currentOrder.order_status),
        priority: hasOwn(patch, "priority") ? normalizeOptionalText(patch.priority, 40) : currentOrder.priority || "normal",
      }

      if (!nextOrder.full_name) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Le nom complet est requis." }, { status: 400 })
      }

      if (!isOrderStatus(nextOrder.order_status)) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Statut interne invalide." }, { status: 400 })
      }

      if (
        nextOrder.order_status === "waiting_tax_payment" &&
        !canUseWaitingTaxPaymentStatus(nextOrder.service_type || currentOrder.service_type)
      ) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Ce statut est reserve aux dossiers carte grise." }, { status: 400 })
      }

      if (!isOrderPriority(nextOrder.priority)) {
        await client.query("ROLLBACK")
        return NextResponse.json({ error: "Priorite invalide." }, { status: 400 })
      }

      const editedFields = Object.entries(FIELD_LABELS)
        .filter(([fieldName]) => {
          const currentValue = String(currentOrder[fieldName as keyof EditableOrderRow] || "")
          return currentValue !== nextOrder[fieldName as keyof typeof nextOrder]
        })
        .map(([, label]) => label)

      const currentOrderStatus = normalizeOrderStatus(currentOrder.order_status)
      const statusChanged = currentOrderStatus !== nextOrder.order_status
      const priorityChanged = (currentOrder.priority || "normal") !== nextOrder.priority

      if (!editedFields.length && !statusChanged && !priorityChanged) {
        await client.query("ROLLBACK")
        return NextResponse.json({ success: true, unchanged: true })
      }

      await client.query(
        `UPDATE orders
         SET service_type = $2,
             full_name = $3,
             email = $4,
             phone = $5,
             address = $6,
             city = $7,
             postal_code = $8,
             notes = $9,
             order_status = $10,
             priority = $11,
             coc_status = $12,
             coc_internal_notes = $13,
             updated_at = NOW()
         WHERE id = $1`,
        [
          params.id,
          nextOrder.service_type,
          nextOrder.full_name,
          nextOrder.email,
          nextOrder.phone,
          nextOrder.address,
          nextOrder.city,
          nextOrder.postal_code,
          nextOrder.notes,
          nextOrder.order_status,
          nextOrder.priority,
          nextOrder.coc_status,
          nextOrder.coc_internal_notes,
        ]
      )

      if (statusChanged) {
        await insertOrderActivity(client, {
          orderId: params.id,
          actorEmail: admin.email,
          type: "status_changed",
          message: `Statut interne modifie : ${getOrderStatusLabel(currentOrderStatus)} -> ${getOrderStatusLabel(nextOrder.order_status)}.`,
          metadata: {
            previous: currentOrderStatus,
            next: nextOrder.order_status,
          },
        })
      }

      if (priorityChanged) {
        await insertOrderActivity(client, {
          orderId: params.id,
          actorEmail: admin.email,
          type: "priority_changed",
          message: `Priorite modifiee : ${getOrderPriorityLabel(currentOrder.priority)} -> ${getOrderPriorityLabel(nextOrder.priority)}.`,
          metadata: {
            previous: currentOrder.priority,
            next: nextOrder.priority,
          },
        })
      }

      if (editedFields.length) {
        await insertOrderActivity(client, {
          orderId: params.id,
          actorEmail: admin.email,
          type: "order_edited",
          message: `Commande modifiee : ${editedFields.join(", ")}.`,
          metadata: {
            fields: editedFields,
          },
        })
      }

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
    const message = error instanceof Error ? error.message : "Impossible de mettre à jour la commande."
    return NextResponse.json({ error: message }, { status })
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    await requireAdminSession()
    const pool = getPool()

    const { rowCount } = await pool.query(`DELETE FROM orders WHERE id = $1`, [params.id])

    if (!rowCount) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 })
    }

    await deleteStoredOrderFiles(params.id)

    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({ success: true })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 500
    const message = error instanceof Error ? error.message : "Impossible de supprimer la commande."
    return NextResponse.json({ error: message }, { status })
  }
}
