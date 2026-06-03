import type { ReactNode } from "react"
import Link from "next/link"
import { CheckCircle2, CircleDollarSign, Clock3, Layers3, Search, Send, Wallet } from "lucide-react"

import { AdminOrderRowActions } from "@/components/admin/order-row-actions"
import { AdminOrderStatusSelect } from "@/components/admin/order-status-select"
import { OrdersTrendChart } from "@/components/admin/orders-trend-chart"
import { AdminNav } from "@/components/admin-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  ORDER_PRIORITIES,
  ORDER_PRIORITY_LABELS,
  ORDER_STATUSES,
  formatAdminDate,
  formatCurrencyAmount,
  getDocumentAnalysisUiState,
  getPriorityBadgeClass,
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
  ORDER_STATUS_LABELS,
} from "@/lib/admin"
import { requireAdminSession } from "@/lib/admin-server"
import { ensureSchema, getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

const PAGE_SIZE = 25

type OrderRow = {
  id: string
  service_type: string | null
  full_name: string
  email: string | null
  phone: string | null
  city: string | null
  created_at: string
  updated_at: string | null
  payment_status: string | null
  amount_total: number | null
  currency: string | null
  order_status: string | null
  priority: string | null
  is_draft: boolean
  document_count: number
  document_analysis_status: string | null
  document_analysis_last_error: string | null
  document_analysis_checklist_status: string | null
  filtered_count: string
}

type QuickFilterKey =
  | "all"
  | "drafts"
  | "unpaid"
  | "waiting_payment"
  | "paid"
  | "sent_to_provider"
  | "waiting_tax_payment"
  | "document_sent_to_client"

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] || "" : value || ""
}

function normalizePage(value: string) {
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed) || parsed < 1) return 1
  return parsed
}

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  await ensureSchema()
  const admin = await requireAdminSession()
  const pool = getPool()

  const filters = {
    q: firstValue(searchParams.q),
    status: firstValue(searchParams.status),
    payment: firstValue(searchParams.payment),
    priority: firstValue(searchParams.priority),
    service: firstValue(searchParams.service),
    date_from: firstValue(searchParams.date_from),
    date_to: firstValue(searchParams.date_to),
    page: normalizePage(firstValue(searchParams.page)),
  }

  const franceCreatedAtDateSql = `timezone('Europe/Paris', o.created_at)::date`
  const franceTodaySql = `timezone('Europe/Paris', NOW())::date`
  const normalizedOrderStatusSql = `CASE
    WHEN COALESCE(o.payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
    WHEN o.order_status = 'completed' THEN 'document_sent_to_client'
    WHEN o.order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN o.order_status
    ELSE 'waiting_payment'
  END`

  const whereParts: string[] = []
  const values: Array<string | number> = []

  function pushValue(value: string | number) {
    values.push(value)
    return `$${values.length}`
  }

  if (filters.q) {
    const token = `%${filters.q}%`
    const placeholder = pushValue(token)
    whereParts.push(`(
      o.id::text ILIKE ${placeholder}
      OR o.full_name ILIKE ${placeholder}
      OR COALESCE(o.email, '') ILIKE ${placeholder}
      OR COALESCE(o.phone, '') ILIKE ${placeholder}
    )`)
  }

  if (filters.status) {
    whereParts.push(`${normalizedOrderStatusSql} = ${pushValue(filters.status)}`)
  }

  if (filters.payment) {
    if (filters.payment === "unpaid") {
      whereParts.push(`COALESCE(o.payment_status, 'pending') <> 'paid'`)
    } else {
      whereParts.push(`COALESCE(o.payment_status, 'pending') = ${pushValue(filters.payment)}`)
    }
  }

  if (filters.priority) {
    whereParts.push(`o.priority = ${pushValue(filters.priority)}`)
  }

  if (filters.service) {
    whereParts.push(`COALESCE(o.service_type, '') = ${pushValue(filters.service)}`)
  }

  if (filters.date_from) {
    whereParts.push(`${franceCreatedAtDateSql} >= ${pushValue(filters.date_from)}::date`)
  }

  if (filters.date_to) {
    whereParts.push(`${franceCreatedAtDateSql} <= ${pushValue(filters.date_to)}::date`)
  }

  const whereSql = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : ""
  const offset = (filters.page - 1) * PAGE_SIZE
  const listValues = [...values]
  const listLimitPlaceholder = `$${listValues.length + 1}`
  const listOffsetPlaceholder = `$${listValues.length + 2}`

  const [{ rows: statRows }, { rows: serviceRows }, { rows: trendRows }, { rows }] = await Promise.all([
    pool.query<{
      total_orders: string
      draft_orders: string
      unpaid_orders: string
      waiting_payment_orders: string
      paid_orders: string
      sent_to_provider_orders: string
      waiting_tax_payment_orders: string
      document_sent_to_client_orders: string
      revenue_last_30_days: string
    }>(`
      SELECT
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE)::text AS total_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = TRUE)::text AS draft_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND COALESCE(payment_status, 'pending') <> 'paid')::text AS unpaid_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND CASE
          WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
          WHEN order_status = 'completed' THEN 'document_sent_to_client'
          WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
          ELSE 'waiting_payment'
        END = 'waiting_payment')::text AS waiting_payment_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND CASE
          WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
          WHEN order_status = 'completed' THEN 'document_sent_to_client'
          WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
          ELSE 'waiting_payment'
        END = 'paid')::text AS paid_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND CASE
          WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
          WHEN order_status = 'completed' THEN 'document_sent_to_client'
          WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
          ELSE 'waiting_payment'
        END = 'sent_to_provider')::text AS sent_to_provider_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND CASE
          WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
          WHEN order_status = 'completed' THEN 'document_sent_to_client'
          WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
          ELSE 'waiting_payment'
        END = 'waiting_tax_payment')::text AS waiting_tax_payment_orders,
        COUNT(*) FILTER (WHERE COALESCE(is_draft, FALSE) = FALSE AND CASE
          WHEN COALESCE(payment_status, 'pending') <> 'paid' THEN 'waiting_payment'
          WHEN order_status = 'completed' THEN 'document_sent_to_client'
          WHEN order_status IN ('waiting_payment', 'paid', 'sent_to_provider', 'waiting_tax_payment', 'document_sent_to_client') THEN order_status
          ELSE 'waiting_payment'
        END = 'document_sent_to_client')::text AS document_sent_to_client_orders,
        COALESCE(SUM(amount_total) FILTER (
          WHERE payment_status = 'paid'
            AND COALESCE(is_draft, FALSE) = FALSE
            AND paid_at >= NOW() - INTERVAL '30 days'
        ), 0)::text AS revenue_last_30_days
      FROM orders
    `),
    pool.query<{ service_type: string }>(
      `SELECT DISTINCT service_type
       FROM orders
       WHERE COALESCE(service_type, '') <> ''
       ORDER BY service_type ASC`
    ),
    pool.query<{ day: string; orders: string }>(`
      SELECT
        series.day::date::text AS day,
        COUNT(o.id)::text AS orders
      FROM generate_series(
        ${franceTodaySql} - INTERVAL '13 days',
        ${franceTodaySql},
        INTERVAL '1 day'
      ) AS series(day)
      LEFT JOIN orders o ON ${franceCreatedAtDateSql} = series.day::date
      GROUP BY series.day
      ORDER BY series.day ASC
    `),
    pool.query<OrderRow>(
      `
        SELECT
          o.id,
          o.service_type,
          o.full_name,
          o.email,
          o.phone,
          o.city,
          o.created_at,
          o.updated_at,
          o.payment_status,
          o.amount_total,
          o.currency,
          o.order_status,
          o.priority,
          o.is_draft,
          CASE
            WHEN o.document_analysis_status = 'not_started' AND latest_analysis.result IS NOT NULL THEN 'succeeded'
            ELSE o.document_analysis_status
          END AS document_analysis_status,
          o.document_analysis_last_error,
          latest_analysis.result #>> '{checklist,status}' AS document_analysis_checklist_status,
          COALESCE(documents.document_count, 0) AS document_count,
          COUNT(*) OVER()::text AS filtered_count
        FROM orders o
        LEFT JOIN LATERAL (
          SELECT COUNT(*)::int AS document_count
          FROM order_documents d
          WHERE d.order_id = o.id
        ) documents ON TRUE
        LEFT JOIN LATERAL (
          SELECT e.result
          FROM order_document_extractions e
          WHERE e.order_id = o.id
          ORDER BY e.created_at DESC
          LIMIT 1
        ) latest_analysis ON TRUE
        ${whereSql}
        ORDER BY o.created_at DESC
        LIMIT ${listLimitPlaceholder}
        OFFSET ${listOffsetPlaceholder}
      `,
      [...listValues, PAGE_SIZE, offset]
    ),
  ])

  const stats = statRows[0]
  const filteredTotal = Number(rows[0]?.filtered_count || 0)
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE))
  const trendData = trendRows.map((row) => ({
    day: row.day,
    orders: Number(row.orders),
  }))

  const quickFilters: Array<{ key: QuickFilterKey; label: string }> = [
    { key: "all", label: "Toutes" },
    { key: "drafts", label: "Brouillons" },
    { key: "unpaid", label: "Impayées" },
    { key: "waiting_payment", label: "Attente paiement" },
    { key: "paid", label: "Payées" },
    { key: "sent_to_provider", label: "Prestataire" },
    { key: "waiting_tax_payment", label: "Taxes" },
    { key: "document_sent_to_client", label: "Transmis client" },
  ]

  function buildHref(overrides: Partial<Record<keyof typeof filters, string | number | null>>) {
    const params = new URLSearchParams()

    for (const [key, value] of Object.entries(filters)) {
      if (key === "page") continue
      if (value) params.set(key, String(value))
    }

    params.set("page", "1")

    for (const [key, value] of Object.entries(overrides)) {
      if (value === null || value === "") {
        params.delete(key)
      } else {
        params.set(key, String(value))
      }
    }

    const query = params.toString()
    return query ? `/admin?${query}` : "/admin"
  }

  function quickFilterHref(key: QuickFilterKey) {
    switch (key) {
      case "all":
        return buildHref({ status: null, payment: null })
      case "drafts":
        return buildHref({ payment: "draft", status: null })
      case "unpaid":
        return buildHref({ payment: "unpaid", status: null })
      case "waiting_payment":
      case "paid":
      case "sent_to_provider":
      case "waiting_tax_payment":
      case "document_sent_to_client":
        return buildHref({ status: key, payment: null })
      default:
        return "/admin"
    }
  }

  const currentQuickFilter: QuickFilterKey =
    filters.payment === "draft"
      ? "drafts"
      : filters.payment === "unpaid"
        ? "unpaid"
        : filters.status === "waiting_payment" ||
            filters.status === "paid" ||
            filters.status === "sent_to_provider" ||
            filters.status === "waiting_tax_payment" ||
            filters.status === "document_sent_to_client"
          ? (filters.status as QuickFilterKey)
          : "all"

  const pageNumbers = buildPageNumbers(filters.page, totalPages)

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f5f8fc_0%,#eef3f9_40%,#f8fafc_100%)]">
      <AdminNav adminEmail={admin.email} />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(17,67,142,0.08)]">
          <div className="grid gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.85fr)] lg:px-8">
            <div className="space-y-5">
              <Badge className="border-blue-200 bg-blue-50 px-3 py-1 text-blue-700">Pilotage des commandes</Badge>
              <div className="space-y-3">
                <h1 className="text-3xl font-black tracking-tight text-[#0f2f63] sm:text-4xl">
                  Panneau d'administration
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Suivez les commandes, filtrez rapidement les dossiers à traiter et gardez un historique clair des
                  actions menées depuis le back-office.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {quickFilters.map((item) => (
                  <Button
                    key={item.key}
                    asChild
                    variant={currentQuickFilter === item.key ? "default" : "outline"}
                    className={
                      currentQuickFilter === item.key
                        ? "bg-[#11438e] text-white hover:bg-[#0d3571]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }
                  >
                    <Link href={quickFilterHref(item.key)}>{item.label}</Link>
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <KpiCard
                icon={<Layers3 className="h-5 w-5 text-[#11438e]" />}
                label="Commandes totales"
                value={stats.total_orders}
                accent="bg-blue-50"
              />
              <KpiCard
                icon={<Layers3 className="h-5 w-5 text-slate-600" />}
                label="Brouillons"
                value={stats.draft_orders}
                accent="bg-slate-50"
              />
              <KpiCard
                icon={<Wallet className="h-5 w-5 text-[#c97900]" />}
                label="Impayées"
                value={stats.unpaid_orders}
                accent="bg-amber-50"
              />
              <KpiCard
                icon={<Clock3 className="h-5 w-5 text-[#d97706]" />}
                label="Attente paiement"
                value={stats.waiting_payment_orders}
                accent="bg-orange-50"
              />
              <KpiCard
                icon={<CircleDollarSign className="h-5 w-5 text-cyan-600" />}
                label="Payées"
                value={stats.paid_orders}
                accent="bg-cyan-50"
              />
              <KpiCard
                icon={<Send className="h-5 w-5 text-blue-600" />}
                label="Envoyées prestataire"
                value={stats.sent_to_provider_orders}
                accent="bg-blue-50"
              />
              <KpiCard
                icon={<Clock3 className="h-5 w-5 text-[#d97706]" />}
                label="Attente taxes"
                value={stats.waiting_tax_payment_orders}
                accent="bg-orange-50"
              />
              <KpiCard
                icon={<CircleDollarSign className="h-5 w-5 text-emerald-600" />}
                label="CA 30 jours"
                value={formatCurrencyAmount(Number(stats.revenue_last_30_days), "eur")}
                accent="bg-emerald-50"
              />
              <div className="sm:col-span-2">
                <KpiCard
                  icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  label="Docs transmis client"
                  value={stats.document_sent_to_client_orders}
                  accent="bg-emerald-50"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.85fr)]">
          <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
            <CardHeader className="border-b border-slate-100">
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>Volume des commandes sur les 14 derniers jours.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <OrdersTrendChart data={trendData} />
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
            <CardHeader className="border-b border-slate-100">
              <CardTitle>Filtres</CardTitle>
              <CardDescription>Les filtres sont persistants dans l'URL pour partager ou retrouver une vue.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form method="GET" className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <FilterField label="Recherche" icon={<Search className="h-4 w-4 text-slate-400" />}>
                    <Input name="q" defaultValue={filters.q} placeholder="Nom, email, téléphone, id..." />
                  </FilterField>
                  <FilterField label="Service">
                    <select
                      name="service"
                      defaultValue={filters.service}
                      className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-[#8ab6ff]"
                    >
                      <option value="">Tous les services</option>
                      {serviceRows.map((service) => (
                        <option key={service.service_type} value={service.service_type}>
                          {service.service_type}
                        </option>
                      ))}
                    </select>
                  </FilterField>
                  <FilterField label="Statut interne">
                    <select
                      name="status"
                      defaultValue={filters.status}
                      className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-[#8ab6ff]"
                    >
                      <option value="">Tous les statuts</option>
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </FilterField>
                  <FilterField label="Paiement">
                    <select
                      name="payment"
                      defaultValue={filters.payment}
                      className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-[#8ab6ff]"
                    >
                      <option value="">Tous les paiements</option>
                      <option value="draft">Brouillons</option>
                      <option value="unpaid">Impayées</option>
                      <option value="pending">En attente</option>
                      <option value="paid">Payées</option>
                      <option value="failed">Échouées</option>
                      <option value="expired">Expirées</option>
                    </select>
                  </FilterField>
                  <FilterField label="Priorité">
                    <select
                      name="priority"
                      defaultValue={filters.priority}
                      className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-[#8ab6ff]"
                    >
                      <option value="">Toutes les priorités</option>
                      {ORDER_PRIORITIES.map((priority) => (
                        <option key={priority} value={priority}>
                          {ORDER_PRIORITY_LABELS[priority]}
                        </option>
                      ))}
                    </select>
                  </FilterField>
                  <FilterField label="Date du">
                    <Input type="date" name="date_from" defaultValue={filters.date_from} />
                  </FilterField>
                  <FilterField label="Date au">
                    <Input type="date" name="date_to" defaultValue={filters.date_to} />
                  </FilterField>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                  <Button type="submit" className="bg-[#11438e] text-white hover:bg-[#0d3571]">
                    Appliquer les filtres
                  </Button>
                  <Button asChild type="button" variant="outline" className="border-slate-200 bg-white text-slate-700">
                    <Link href="/admin">Réinitialiser</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        <Card className="border-slate-200 bg-white/95 shadow-[0_24px_60px_rgba(17,67,142,0.08)]">
          <CardHeader className="border-b border-slate-100">
            <CardTitle>Commandes</CardTitle>
            <CardDescription>
              {filteredTotal
                ? `${filteredTotal} commande${filteredTotal > 1 ? "s" : ""} correspondent aux filtres actifs.`
                : "Aucune commande ne correspond aux filtres actifs."}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="max-h-[740px] overflow-auto">
                <Table className="min-w-[980px]">
                  <TableHeader className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                    <TableRow>
                      <TableHead>Créée le</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Paiement</TableHead>
                      <TableHead>Priorité</TableHead>
                      <TableHead>Documents</TableHead>
                      <TableHead>Analyse IA</TableHead>
                      <TableHead>Ville</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="py-14 text-center text-sm text-slate-500">
                          Aucun résultat pour ces critères.
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((order) => {
                        const documentAnalysisUi = getDocumentAnalysisUiState({
                          paymentStatus: order.payment_status,
                          documentCount: order.document_count,
                          analysisStatus: order.document_analysis_status,
                          checklistStatus: order.document_analysis_checklist_status,
                          lastError: order.document_analysis_last_error,
                        })

                        return (
                        <TableRow key={order.id} className="hover:bg-slate-50/80">
                          <TableCell className="align-top">
                            <div className="space-y-1">
                              <div className="font-medium text-slate-900">{formatAdminDate(order.created_at)}</div>
                              <div className="text-xs text-slate-500">Maj {formatAdminDate(order.updated_at)}</div>
                            </div>
                          </TableCell>
                          <TableCell className="align-top">
                            <div className="space-y-1">
                              <div className="font-semibold text-slate-900">{order.full_name}</div>
                              <div className="text-sm text-slate-500">{order.email || "Aucun email"}</div>
                              <div className="text-sm text-slate-500">{order.phone || "Aucun téléphone"}</div>
                            </div>
                          </TableCell>
                          <TableCell className="align-top">
                            <div className="max-w-[220px] text-sm text-slate-700">{order.service_type || "-"}</div>
                          </TableCell>
                          <TableCell className="align-top">
                            <AdminOrderStatusSelect
                              orderId={order.id}
                              status={order.order_status}
                              serviceType={order.service_type}
                            />
                          </TableCell>
                          <TableCell className="align-top">
                            <div className="space-y-2">
                              <Badge className={getPaymentStatusBadgeClass(order.payment_status)}>
                                {getPaymentStatusLabel(order.payment_status)}
                              </Badge>
                              <div className="text-xs text-slate-500">{formatCurrencyAmount(order.amount_total, order.currency || "eur")}</div>
                            </div>
                          </TableCell>
                          <TableCell className="align-top">
                            <Badge className={getPriorityBadgeClass(order.priority)}>
                              {order.priority ? ORDER_PRIORITY_LABELS[order.priority as keyof typeof ORDER_PRIORITY_LABELS] : "Normale"}
                            </Badge>
                          </TableCell>
                          <TableCell className="align-top">
                            <span className="font-semibold text-slate-900">{order.document_count}</span>
                          </TableCell>
                          <TableCell className="align-top">
                            {documentAnalysisUi.visible ? (
                              <Badge className={documentAnalysisUi.className} title={documentAnalysisUi.title}>
                                {documentAnalysisUi.label}
                              </Badge>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top text-sm text-slate-600">{order.city || "-"}</TableCell>
                          <TableCell className="text-right align-top">
                            <AdminOrderRowActions
                              orderId={order.id}
                              paymentStatus={order.payment_status}
                              customerName={order.full_name}
                              customerEmail={order.email}
                            />
                          </TableCell>
                        </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            {totalPages > 1 ? (
              <div className="pt-6">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href={filters.page > 1 ? buildHref({ page: filters.page - 1 }) : undefined}
                        className={filters.page <= 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                    {pageNumbers.map((pageNumber, index) => (
                      <PaginationItem key={`${pageNumber}-${index}`}>
                        {pageNumber === "ellipsis" ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink href={buildHref({ page: pageNumber })} isActive={filters.page === pageNumber}>
                            {pageNumber}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        href={filters.page < totalPages ? buildHref({ page: filters.page + 1 }) : undefined}
                        className={filters.page >= totalPages ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function KpiCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: ReactNode
  label: string
  value: string
  accent: string
}) {
  return (
    <div className={`rounded-3xl border border-slate-200 ${accent} p-5 shadow-sm`}>
      <div className="mb-4 inline-flex rounded-2xl bg-white p-3 shadow-sm">{icon}</div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-black tracking-tight text-slate-900">{value}</p>
    </div>
  )
}

function FilterField({
  label,
  children,
  icon,
}: {
  label: string
  children: ReactNode
  icon?: ReactNode
}) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</span>
      <div className="relative">
        {icon ? <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">{icon}</div> : null}
        <div className={icon ? "[&_input]:pl-9" : ""}>{children}</div>
      </div>
    </label>
  )
}

function buildPageNumbers(page: number, totalPages: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (page <= 3) {
    return [1, 2, 3, 4, "ellipsis", totalPages] as const
  }

  if (page >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages] as const
  }

  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages] as const
}
