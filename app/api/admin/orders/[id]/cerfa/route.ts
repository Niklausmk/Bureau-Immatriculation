import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { CERFA_KINDS, prepareOrderCerfaForms, readCerfaForm, type CerfaKind } from "@/lib/cerfa/generate"
import { requireAdminSession } from "@/lib/admin-server"
import { ensureSchema } from "@/lib/db"

export const runtime = "nodejs"

function resolveKind(value: string | null): CerfaKind | null {
  if (value === "mandat") return CERFA_KINDS.mandat
  if (value === "demande") return CERFA_KINDS.demande
  if (value === CERFA_KINDS.mandat || value === CERFA_KINDS.demande) return value
  return null
}

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    const admin = await requireAdminSession()

    const result = await prepareOrderCerfaForms(params.id, { force: true, actorEmail: admin.email })
    revalidatePath("/admin")
    revalidatePath(`/admin/orders/${params.id}`)

    return NextResponse.json({
      success: true,
      forms: result.forms.map((form) => ({
        kind: form.kind,
        filename: form.filename,
        page_count: form.page_count,
        size_bytes: form.size_bytes,
        generated_at: form.generated_at.toISOString(),
        warnings: form.warnings || [],
      })),
      warnings: result.warnings,
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 500
    const message = error instanceof Error ? error.message : "Impossible de generer les CERFA."
    return NextResponse.json({ error: message }, { status })
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureSchema()
    await requireAdminSession()

    const kind = resolveKind(new URL(req.url).searchParams.get("kind"))
    if (!kind) {
      return NextResponse.json({ error: "Type de CERFA invalide (kind=mandat|demande)." }, { status: 400 })
    }

    const { forms } = await prepareOrderCerfaForms(params.id)
    const form = forms.find((item) => item.kind === kind)
    if (!form) {
      return NextResponse.json({ error: "CERFA introuvable." }, { status: 404 })
    }

    const data = await readCerfaForm(form)
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${form.filename}"`,
        "Cache-Control": "private, max-age=0, no-store",
      },
    })
  } catch (error) {
    const status = typeof (error as { status?: number })?.status === "number" ? (error as { status: number }).status : 400
    const message = error instanceof Error ? error.message : "Impossible de telecharger le CERFA."
    return NextResponse.json({ error: message }, { status })
  }
}
