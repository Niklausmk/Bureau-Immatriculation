import Link from "next/link"
import { notFound } from "next/navigation"

import { AdminOrderDetailWorkspace } from "@/components/admin/order-detail-workspace"
import { AdminNav } from "@/components/admin-nav"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  formatAdminDate,
  formatCurrencyAmount,
  getPriorityBadgeClass,
  getOrderPriorityLabel,
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
} from "@/lib/admin"
import { requireAdminSession } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"
import { getPreparedGroupedPdf, type GroupedPdfRow } from "@/lib/order-grouped-pdf"
import { getPartnerDossierEmailTarget, getPartnerDossierRecipients } from "@/lib/partner-dossier"

export const dynamic = "force-dynamic"

type OrderDetail = {
  id: string
  service_type: string | null
  full_name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  notes: string | null
  created_at: string
  updated_at: string | null
  payment_status: string | null
  paid_at: string | null
  amount_total: number | null
  currency: string | null
  stripe_checkout_session_id: string | null
  stripe_payment_intent_id: string | null
  order_status: string | null
  priority: string | null
  coc_status: string | null
  coc_metadata: Record<string, unknown> | null
  coc_internal_notes: string | null
}

type DocRow = {
  id: string
  doc_label: string
  original_name: string | null
  uploaded_at: string
}

type ActivityRow = {
  id: string
  type: string
  actor_email: string | null
  message: string
  created_at: string
}

export default async function AdminOrderPage({ params }: { params: { id: string } }) {
  await ensureSchema()
  const admin = await requireAdminSession()
  const pool = getPool()

  const [{ rows }, { rows: docs }, { rows: activity }] = await Promise.all([
    pool.query<OrderDetail>(`SELECT * FROM orders WHERE id = $1`, [params.id]),
    pool.query<DocRow>(
      `SELECT id, doc_label, original_name, uploaded_at
       FROM order_documents
       WHERE order_id = $1 AND (original_name IS NOT NULL OR file_bytes IS NOT NULL OR file_path IS NOT NULL)
       ORDER BY uploaded_at DESC`,
      [params.id]
    ),
    pool.query<ActivityRow>(
      `SELECT id, type, actor_email, message, created_at
       FROM order_activity
       WHERE order_id = $1
       ORDER BY created_at DESC`,
      [params.id]
    ),
  ])

  const order = rows[0]
  if (!order) notFound()

  const groupedPdf: GroupedPdfRow | null =
    order.payment_status === "paid" && docs.length > 0 ? await getPreparedGroupedPdf(params.id) : null
  const partnerTarget = getPartnerDossierEmailTarget(order.service_type)
  const partnerRecipients = getPartnerDossierRecipients()
  const groupedPdfForClient = groupedPdf
    ? {
        filename: groupedPdf.filename,
        page_count: groupedPdf.page_count,
        size_bytes: groupedPdf.size_bytes,
        generated_at: groupedPdf.generated_at.toISOString(),
        sent_at: groupedPdf.sent_at ? groupedPdf.sent_at.toISOString() : null,
        sent_to: groupedPdf.sent_to,
        warnings: groupedPdf.warnings,
      }
    : null

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f5f8fc_0%,#eef3f9_40%,#f8fafc_100%)]">
      <AdminNav adminEmail={admin.email} />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <Card className="overflow-hidden border-slate-200 bg-white shadow-[0_24px_60px_rgba(17,67,142,0.08)]">
          <CardContent className="flex flex-col gap-6 px-6 py-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <Link href="/admin" className="text-sm font-medium text-[#11438e] hover:underline">
                  Retour au hub admin
                </Link>
                <div>
                  <h1 className="text-3xl font-black tracking-tight text-[#0f2f63]">{order.full_name}</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Commande #{order.id} • {order.service_type || "Service non renseigné"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className={getOrderStatusBadgeClass(order.order_status)}>{getOrderStatusLabel(order.order_status)}</Badge>
                <Badge className={getPaymentStatusBadgeClass(order.payment_status)}>{getPaymentStatusLabel(order.payment_status)}</Badge>
                <Badge className={getPriorityBadgeClass(order.priority)}>{getOrderPriorityLabel(order.priority)}</Badge>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <SummaryMiniCard label="Montant" value={formatCurrencyAmount(order.amount_total, order.currency || "eur")} />
              <SummaryMiniCard label="Créée le" value={formatAdminDate(order.created_at)} />
              <SummaryMiniCard label="Paiement confirmé" value={formatAdminDate(order.paid_at)} />
            </div>
          </CardContent>
        </Card>

        <AdminOrderDetailWorkspace
          order={order}
          documents={docs}
          activity={activity}
          groupedPdf={groupedPdfForClient}
          partnerTarget={partnerTarget}
          partnerRecipients={partnerRecipients}
        />
      </div>
    </div>
  )
}

function SummaryMiniCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}
