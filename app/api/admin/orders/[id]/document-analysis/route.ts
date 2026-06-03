import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { requireAdminSession } from "@/lib/admin-server"
import { runOrderDocumentAnalysis } from "@/lib/order-document-analysis"

export const runtime = "nodejs"

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdminSession()
    const apiKey = process.env.DEEPSEEK_API_KEY?.trim()

    if (!apiKey) {
      return NextResponse.json({ error: "DEEPSEEK_API_KEY manquant cote serveur." }, { status: 400 })
    }

    const wantsStream = new URL(_req.url).searchParams.get("stream") === "1"

    if (wantsStream) {
      return streamDocumentAnalysis({
        orderId: params.id,
        actorEmail: admin.email,
        apiKey,
      })
    }

    return NextResponse.json(
      await runManualDocumentAnalysis({
        orderId: params.id,
        actorEmail: admin.email,
        apiKey,
      })
    )
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 500
    const message = error instanceof Error ? error.message : "Impossible d'analyser les documents."
    return NextResponse.json({ error: message }, { status })
  }
}

async function runManualDocumentAnalysis(input: { orderId: string; actorEmail: string | null; apiKey: string }) {
  const payload = await runOrderDocumentAnalysis({
    ...input,
    force: true,
  })

  revalidateAnalysisPaths(input.orderId)

  return payload
}

function streamDocumentAnalysis(input: { orderId: string; actorEmail: string | null; apiKey: string }) {
  const encoder = new TextEncoder()
  let closed = false
  let heartbeat: ReturnType<typeof setInterval> | null = null
  const stream = new ReadableStream({
    start(controller) {
      const send = (event: Record<string, unknown>) => {
        if (!closed) {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
        }
      }

      send({ type: "started" })
      heartbeat = setInterval(() => {
        send({ type: "heartbeat", at: new Date().toISOString() })
      }, 15_000)

      runManualDocumentAnalysis(input)
        .then((payload) => {
          send({ type: "result", ...payload })
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Impossible d'analyser les documents."
          send({ type: "error", error: message })
        })
        .finally(() => {
          if (heartbeat) clearInterval(heartbeat)
          if (!closed) {
            closed = true
            controller.close()
          }
        })
    },
    cancel() {
      closed = true
      if (heartbeat) clearInterval(heartbeat)
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  })
}

function revalidateAnalysisPaths(orderId: string) {
  revalidatePath("/admin")
  revalidatePath(`/admin/orders/${orderId}`)
}
