export const ORDER_STATUSES = ["in_progress", "completed"] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_PRIORITIES = ["low", "normal", "high", "urgent"] as const

export type OrderPriority = (typeof ORDER_PRIORITIES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  in_progress: "En cours",
  completed: "Termin\u00e9",
}

export const ORDER_PRIORITY_LABELS: Record<OrderPriority, string> = {
  low: "Basse",
  normal: "Normale",
  high: "Haute",
  urgent: "Urgente",
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  pending: "En attente",
  paid: "Pay\u00e9e",
  failed: "\u00c9chou\u00e9e",
  expired: "Expir\u00e9e",
}

export const FRANCE_TIME_ZONE = "Europe/Paris"

export function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus)
}

export function normalizeOrderStatus(value: string | null | undefined): OrderStatus {
  return value === "completed" ? "completed" : "in_progress"
}

export function isOrderPriority(value: string): value is OrderPriority {
  return ORDER_PRIORITIES.includes(value as OrderPriority)
}

export function getOrderStatusLabel(value: string | null | undefined) {
  return ORDER_STATUS_LABELS[normalizeOrderStatus(value)]
}

export function getOrderPriorityLabel(value: string | null | undefined) {
  return (value && ORDER_PRIORITY_LABELS[value as OrderPriority]) || "Normale"
}

export function getPaymentStatusLabel(value: string | null | undefined) {
  if (!value) return "En attente"
  return PAYMENT_STATUS_LABELS[value] || value
}

export function canSendPaymentReminderForStatus(value: string | null | undefined) {
  return !value || value === "pending" || value === "draft"
}

export function getOrderStatusBadgeClass(value: string | null | undefined) {
  switch (normalizeOrderStatus(value)) {
    case "completed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700"
    case "in_progress":
    default:
      return "border-blue-200 bg-blue-50 text-blue-700"
  }
}

export function getPriorityBadgeClass(value: string | null | undefined) {
  switch (value) {
    case "low":
      return "border-slate-200 bg-slate-100 text-slate-700"
    case "normal":
      return "border-blue-200 bg-blue-50 text-blue-700"
    case "high":
      return "border-amber-200 bg-amber-50 text-amber-700"
    case "urgent":
      return "border-rose-200 bg-rose-50 text-rose-700"
    default:
      return "border-slate-200 bg-slate-100 text-slate-700"
  }
}

export function getPaymentStatusBadgeClass(value: string | null | undefined) {
  switch (value) {
    case "draft":
      return "border-slate-200 bg-slate-100 text-slate-700"
    case "paid":
      return "border-emerald-200 bg-emerald-50 text-emerald-700"
    case "failed":
      return "border-rose-200 bg-rose-50 text-rose-700"
    case "expired":
      return "border-slate-200 bg-slate-100 text-slate-700"
    default:
      return "border-amber-200 bg-amber-50 text-amber-700"
  }
}

export function formatAdminDate(value: string | Date | null | undefined) {
  if (!value) return "-"

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: FRANCE_TIME_ZONE,
  }).format(typeof value === "string" ? new Date(value) : value)
}

export function formatCurrencyAmount(amountInCents: number | null | undefined, currency = "eur") {
  if (typeof amountInCents !== "number") return "-"

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100)
}

export function formatRelativeDayLabel(day: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    timeZone: FRANCE_TIME_ZONE,
  }).format(new Date(day))
}
