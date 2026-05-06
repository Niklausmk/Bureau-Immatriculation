import { NextResponse } from "next/server"

import { sendOrderFailureDiagnosticEmail } from "@/lib/order-processing"

export const runtime = "nodejs"

const MAX_TEXT_LENGTH = 800
const MAX_STACK_LENGTH = 2000

function trimText(value: unknown, maxLength = MAX_TEXT_LENGTH) {
  if (typeof value !== "string") return undefined
  return value.slice(0, maxLength)
}

function cleanDetails(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined

  const safeDetails: Record<string, unknown> = {}
  for (const [key, detailValue] of Object.entries(value)) {
    if (typeof detailValue === "string") {
      safeDetails[key] = trimText(detailValue, 240)
      continue
    }

    if (typeof detailValue === "number" || typeof detailValue === "boolean") {
      safeDetails[key] = detailValue
      continue
    }

    if (Array.isArray(detailValue)) {
      safeDetails[key] = detailValue
        .slice(0, 20)
        .map((item) => (typeof item === "string" ? trimText(item, 80) : typeof item === "number" || typeof item === "boolean" ? item : undefined))
        .filter((item) => item !== undefined)
    }
  }

  return safeDetails
}

function shouldNotifyOrderFailure(diagnostic: {
  kind?: string
  details?: Record<string, unknown>
}) {
  if (diagnostic.kind === "order_form_submit_blocked" || diagnostic.kind === "order_form_submit_error") {
    return true
  }

  if (diagnostic.kind === "window_error" || diagnostic.kind === "unhandled_rejection") {
    return Boolean(diagnostic.details?.lastOrderSubmitAttemptAt)
  }

  return false
}

export async function POST(req: Request) {
  let body: Record<string, unknown> = {}

  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    body = {}
  }

  const diagnostic = {
    kind: trimText(body.kind, 80),
    message: trimText(body.message),
    stack: trimText(body.stack, MAX_STACK_LENGTH),
    source: trimText(body.source, 240),
    url: trimText(body.url, 300),
    userAgent: trimText(req.headers.get("user-agent") || body.userAgent, 300),
    ip: trimText(req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"), 120),
    details: cleanDetails(body.details),
  }

  console.error("Client diagnostic:", JSON.stringify(diagnostic))

  if (shouldNotifyOrderFailure(diagnostic)) {
    try {
      await sendOrderFailureDiagnosticEmail(diagnostic)
    } catch (error) {
      console.error("Client diagnostic email failed:", error)
    }
  }

  return NextResponse.json({ ok: true })
}
