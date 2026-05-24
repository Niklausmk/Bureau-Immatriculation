import { NextResponse } from "next/server"

import { requireAdminSession } from "@/lib/admin-server"
import { ensureSchema } from "@/lib/db"
import { prepareOrderGroupedPdf } from "@/lib/order-grouped-pdf"
import { readStoredFile } from "@/lib/storage"

export const runtime = "nodejs"

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    await requireAdminSession()

    const groupedPdf = await prepareOrderGroupedPdf(params.id)
    const data = await readStoredFile(groupedPdf.file_path)

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${groupedPdf.filename}"`,
        "Cache-Control": "private, max-age=0, no-store",
      },
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible de telecharger le PDF regroupe."
    return NextResponse.json({ error: message }, { status })
  }
}
