import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { requireAdminSession } from "@/lib/admin-server"
import { processDueOrderDocumentAnalysisJobs } from "@/lib/order-document-analysis"

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    const admin = await requireAdminSession()
    const url = new URL(req.url)
    const limit = Number(url.searchParams.get("limit") || 5)
    const result = await processDueOrderDocumentAnalysisJobs({
      actorEmail: admin.email,
      limit,
    })

    revalidatePath("/admin")

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible de relancer les analyses IA."
    return NextResponse.json({ error: message }, { status })
  }
}
