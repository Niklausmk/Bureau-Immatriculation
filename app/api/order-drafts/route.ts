import crypto from "node:crypto"

import { NextResponse } from "next/server"

import { ensureSchema, getPool } from "@/lib/db"
import { getCheckoutPricing } from "@/lib/service-pricing"

export const runtime = "nodejs"

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

function nullableText(value: unknown, maxLength: number) {
  const normalized = text(value, maxLength)
  return normalized || null
}

function normalizeDraftSessionId(value: unknown) {
  const normalized = text(value, 120)
  return /^[a-zA-Z0-9_-]{16,120}$/.test(normalized) ? normalized : ""
}

function buildDraftNotes(payload: Record<string, unknown>) {
  const notes = text(payload.notes, 4000)
  const simulationSummary = text(payload.simulation_summary, 1500)
  const hostedByThirdParty = text(payload.heberge_tiers, 12)
  const vehicleBoughtFromProfessional = text(payload.achat_professionnel, 12)
  const isAutomotiveProfessional = text(payload.professionnel_auto, 12)
  const companyApplicant = text(payload.entreprise_demande, 12)
  const permisScenario = text(payload.permis_scenario, 80)

  const metadataNotes = [
    hostedByThirdParty ? `Heberge chez un tiers: ${hostedByThirdParty === "oui" ? "Oui" : "Non"}` : "",
    vehicleBoughtFromProfessional ? `Vehicule achete chez un professionnel: ${vehicleBoughtFromProfessional === "oui" ? "Oui" : "Non"}` : "",
    isAutomotiveProfessional ? `Professionnel de l'automobile: ${isAutomotiveProfessional === "oui" ? "Oui" : "Non"}` : "",
    companyApplicant ? `Démarche au nom d'une entreprise: ${companyApplicant === "oui" ? "Oui" : "Non"}` : "",
    permisScenario ? `Situation permis de conduire: ${permisScenario}` : "",
    simulationSummary,
  ].filter(Boolean)

  return [notes, ...metadataNotes].filter(Boolean).join("\n\n").slice(0, 4000)
}

export async function POST(req: Request) {
  try {
    await ensureSchema()

    const payload = (await req.json().catch(() => null)) as Record<string, unknown> | null
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Requete invalide." }, { status: 400 })
    }

    const draftSessionId = normalizeDraftSessionId(payload.draftSessionId)
    if (!draftSessionId) {
      return NextResponse.json({ error: "Identifiant de brouillon invalide." }, { status: 400 })
    }

    const fullName = text(payload.full_name, 200)
    const email = text(payload.email, 200)
    const phone = text(payload.phone, 80)

    if (!fullName && !email && !phone) {
      return NextResponse.json({ saved: false })
    }

    const serviceType = text(payload.service_type, 200)
    const simulationSummary = text(payload.simulation_summary, 1500)
    const pricing = getCheckoutPricing(serviceType, simulationSummary)
    const amountTotal = pricing?.amountCents ?? null
    const pool = getPool()
    const { rows } = await pool.query<{ id: string }>(
      `INSERT INTO orders (
        id,
        draft_session_id,
        is_draft,
        service_type,
        full_name,
        email,
        phone,
        address,
        city,
        postal_code,
        notes,
        payment_status,
        order_status,
        amount_total,
        currency,
        draft_source_path,
        draft_user_agent,
        last_autosaved_at,
        updated_at
      )
       VALUES ($1, $2, TRUE, $3, $4, $5, $6, $7, $8, $9, $10, 'draft', 'waiting_payment', $11, 'eur', $12, $13, NOW(), NOW())
       ON CONFLICT (draft_session_id) WHERE draft_session_id IS NOT NULL DO UPDATE
       SET service_type = EXCLUDED.service_type,
           full_name = EXCLUDED.full_name,
           email = EXCLUDED.email,
           phone = EXCLUDED.phone,
           address = EXCLUDED.address,
           city = EXCLUDED.city,
           postal_code = EXCLUDED.postal_code,
           notes = EXCLUDED.notes,
           payment_status = 'draft',
           order_status = 'waiting_payment',
           amount_total = EXCLUDED.amount_total,
           currency = EXCLUDED.currency,
           draft_source_path = EXCLUDED.draft_source_path,
           draft_user_agent = EXCLUDED.draft_user_agent,
           last_autosaved_at = NOW(),
           updated_at = NOW()
       WHERE orders.is_draft = TRUE
       RETURNING id`,
      [
        crypto.randomUUID(),
        draftSessionId,
        serviceType || null,
        fullName || "Brouillon sans nom",
        email || null,
        phone || null,
        nullableText(payload.address, 300),
        nullableText(payload.city, 120),
        nullableText(payload.postal_code, 20),
        buildDraftNotes(payload),
        amountTotal,
        nullableText(payload.sourcePath, 300),
        text(req.headers.get("user-agent") || payload.userAgent, 300) || null,
      ]
    )

    const orderId = rows[0]?.id
    if (!orderId) {
      return NextResponse.json({ saved: false })
    }

    return NextResponse.json({ saved: true, orderId })
  } catch (error) {
    console.error("Order draft autosave failed:", error)
    return NextResponse.json({ error: "Impossible de sauvegarder le brouillon." }, { status: 500 })
  }
}
