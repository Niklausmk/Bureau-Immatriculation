import { normalizeServiceType } from "@/lib/service-pricing"

export const ORDER_STATUSES = [
  "waiting_payment",
  "paid",
  "sent_to_provider",
  "waiting_tax_payment",
  "document_sent_to_client",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_PRIORITIES = ["low", "normal", "high", "urgent"] as const

export type OrderPriority = (typeof ORDER_PRIORITIES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  waiting_payment: "En attente de paiement",
  paid: "Pay\u00e9e",
  sent_to_provider: "Envoy\u00e9 au prestataire",
  waiting_tax_payment: "En attente du paiement des taxes",
  document_sent_to_client: "Document transmis au client",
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
  switch (value) {
    case "paid":
    case "sent_to_provider":
    case "waiting_tax_payment":
    case "document_sent_to_client":
    case "waiting_payment":
      return value
    case "completed":
      return "document_sent_to_client"
    case "in_progress":
    default:
      return "waiting_payment"
  }
}

export function canUseWaitingTaxPaymentStatus(serviceType: string | null | undefined) {
  const normalizedType = normalizeServiceType(serviceType || "")

  return (
    normalizedType === "carte-grise" ||
    normalizedType === "carte-grise-finale-voiture-importee" ||
    normalizedType === "succession-heritage" ||
    normalizedType === "transformation-2-5-places"
  )
}

export function getOrderStatusesForService(serviceType: string | null | undefined) {
  return ORDER_STATUSES.filter((status) => status !== "waiting_tax_payment" || canUseWaitingTaxPaymentStatus(serviceType))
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
    case "waiting_payment":
      return "border-amber-200 bg-amber-50 text-amber-700"
    case "document_sent_to_client":
      return "border-emerald-200 bg-emerald-50 text-emerald-700"
    case "sent_to_provider":
      return "border-blue-200 bg-blue-50 text-blue-700"
    case "waiting_tax_payment":
      return "border-orange-200 bg-orange-50 text-orange-700"
    case "paid":
    default:
      return "border-cyan-200 bg-cyan-50 text-cyan-700"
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
