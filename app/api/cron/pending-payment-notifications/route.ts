import { NextResponse } from "next/server"

import { processDueOrderDocumentAnalysisJobs } from "@/lib/order-document-analysis"
import { sendDuePendingOrderInternalNotifications } from "@/lib/order-processing"

export const runtime = "nodejs"

function isAuthorized(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    return false
  }

  return req.headers.get("authorization") === `Bearer ${secret}`
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = await sendDuePendingOrderInternalNotifications()
  const documentAnalysis = await processDueOrderDocumentAnalysisJobs({
    actorEmail: "system:cron",
    limit: 5,
  })

  return NextResponse.json({ success: true, ...result, documentAnalysis })
}

export async function POST(req: Request) {
  return GET(req)
}
