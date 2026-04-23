import crypto from "node:crypto"

import { cookies } from "next/headers"

import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth-edge"

type Queryable = {
  query: (text: string, values?: any[]) => Promise<unknown>
}

export async function requireAdminSession() {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value
  const payload = await verifyAdminToken(token)

  if (!payload) {
    const error = new Error("Authentification administrateur requise.") as Error & { status?: number }
    error.status = 401
    throw error
  }

  return {
    email: payload.username,
    issuedAt: payload.iat,
  }
}

export async function insertOrderActivity(
  db: Queryable,
  {
    orderId,
    actorEmail,
    type,
    message,
    metadata,
  }: {
    orderId: string
    actorEmail: string | null
    type: string
    message: string
    metadata?: Record<string, unknown> | null
  }
) {
  await db.query(
    `INSERT INTO order_activity (id, order_id, actor_email, type, message, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [crypto.randomUUID(), orderId, actorEmail, type, message, metadata ? JSON.stringify(metadata) : null]
  )
}
