import nodemailer from "nodemailer"
import { NextResponse } from "next/server"

import { companyConfig } from "@/lib/config/company"

export const runtime = "nodejs"

type CallbackPayload = {
  source?: string
  firstName?: string
  phone?: string
  city?: string
  service?: string
  message?: string
}

const phonePattern = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/

export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as CallbackPayload
    const firstName = String(payload.firstName || "").trim()
    const phone = String(payload.phone || "").trim()

    if (!firstName || !phonePattern.test(phone)) {
      return NextResponse.json({ error: "Champs invalides." }, { status: 400 })
    }

    await sendCallbackEmail({
      source: String(payload.source || "unknown").trim(),
      firstName,
      phone,
      city: String(payload.city || "").trim(),
      service: String(payload.service || "").trim(),
      message: String(payload.message || "").trim(),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Callback request failed:", error)
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 })
  }
}

async function sendCallbackEmail(payload: Required<CallbackPayload>) {
  const user = process.env.SMTP_USER || companyConfig.email
  const pass = process.env.SMTP_PASS || ""
  const notifyEmail = process.env.NOTIFY_EMAIL || user
  const host = process.env.SMTP_HOST || "smtp.hostinger.com"
  const port = Number(process.env.SMTP_PORT || 465)
  const secure = String(process.env.SMTP_SECURE || "true") === "true"

  if (!pass) {
    // Backend wiring note: production must provide SMTP_PASS or this real callback endpoint cannot send notifications.
    throw new Error("SMTP_PASS manquant pour envoyer la demande de rappel.")
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  const rows = [
    ["Source", payload.source],
    ["Prénom", payload.firstName],
    ["Téléphone", payload.phone],
    ["Ville", payload.city || "Non renseignée"],
    ["Démarche", payload.service || "Non renseignée"],
    ["Message", payload.message || "Non renseigné"],
  ]

  await transporter.sendMail({
    from: `${companyConfig.name} <${process.env.SMTP_FROM_EMAIL || user}>`,
    to: notifyEmail,
    replyTo: notifyEmail,
    subject: `${companyConfig.name} - Demande de rappel - ${payload.firstName}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
        <h1>Nouvelle demande de rappel</h1>
        <table style="border-collapse:collapse;width:100%;max-width:640px">
          ${rows
            .map(
              ([label, value]) => `
                <tr>
                  <td style="border:1px solid #e2e8f0;padding:10px;font-weight:700;background:#f8fafc">${escapeHtml(label)}</td>
                  <td style="border:1px solid #e2e8f0;padding:10px">${escapeHtml(value)}</td>
                </tr>
              `
            )
            .join("")}
        </table>
      </div>
    `,
  })
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}
