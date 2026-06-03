import { NextResponse } from "next/server"

import {
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  routeProductAssistantDeterministically,
  type ProductAssistantMessage,
  type ProductAssistantResult,
} from "@/lib/ai-product-assistant-knowledge"
import { requestDeepSeekProductAssistant } from "@/lib/deepseek-product-assistant"

export const runtime = "nodejs"

const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_REQUESTS = 20
const MAX_MESSAGES = 8
const MAX_MESSAGE_LENGTH = 800
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>()

type ProductAssistantPayload = {
  messages?: Array<{
    role?: string
    content?: string
  }>
}

export async function POST(req: Request) {
  const rateLimit = checkRateLimit(req)
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Trop de demandes. Merci de réessayer dans un instant." }, { status: 429 })
  }

  let payload: ProductAssistantPayload
  try {
    payload = (await req.json()) as ProductAssistantPayload
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 })
  }

  const messages = normalizeMessages(payload.messages)
  if (!messages.length) {
    return NextResponse.json({ error: "Message manquant." }, { status: 400 })
  }

  const fallback = routeProductAssistantDeterministically(messages)
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim()

  if (!apiKey) {
    return NextResponse.json(buildAssistantResponse(fallback, true))
  }

  try {
    const deepseek = await requestDeepSeekProductAssistant({ messages, apiKey })

    return NextResponse.json({
      ...buildAssistantResponse(deepseek.result, false),
      model: deepseek.model,
    })
  } catch (error) {
    console.error("Product assistant DeepSeek request failed:", error)
    return NextResponse.json(buildAssistantResponse(fallback, true))
  }
}

function buildAssistantResponse(recommendation: ProductAssistantResult, fallback: boolean) {
  return {
    message: recommendation.message,
    recommendation,
    quickReplies: PRODUCT_ASSISTANT_QUICK_REPLIES,
    fallback,
  }
}

function normalizeMessages(value: ProductAssistantPayload["messages"]): ProductAssistantMessage[] {
  return (Array.isArray(value) ? value : [])
    .slice(-MAX_MESSAGES)
    .map((message) => {
      const role: ProductAssistantMessage["role"] = message?.role === "assistant" ? "assistant" : "user"

      return {
        role,
        content: String(message?.content || "").trim().slice(0, MAX_MESSAGE_LENGTH),
      }
    })
    .filter((message) => message.content.length > 0)
}

function checkRateLimit(req: Request) {
  pruneExpiredRateLimitBuckets()

  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const ip = forwardedFor || req.headers.get("x-real-ip") || "anonymous"
  const now = Date.now()
  const bucket = rateLimitBuckets.get(ip)

  if (!bucket || bucket.resetAt <= now) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true }
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false }
  }

  bucket.count += 1
  return { allowed: true }
}

function pruneExpiredRateLimitBuckets() {
  const now = Date.now()

  for (const [ip, bucket] of rateLimitBuckets.entries()) {
    if (bucket.resetAt <= now) rateLimitBuckets.delete(ip)
  }
}
