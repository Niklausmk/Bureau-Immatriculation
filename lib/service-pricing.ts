import { serviceConfigs } from "@/lib/config/services"

export type NormalizedServiceType =
  | "cpi-ww-standard"
  | "carte-grise"
  | "changement-adresse"
  | "declaration-achat"
  | "cession"
  | "quitus-fiscal"
  | "carte-grise-finale-voiture-importee"
  | "lever-immobilisation"
  | "duplicata-carte-grise"
  | "succession-heritage"
  | "transformation-2-5-places"

export type ServicePricing = {
  normalizedType: NormalizedServiceType
  label: string
  amountCents: number
}

const servicePricingMap = Object.fromEntries(
  Object.values(serviceConfigs).map((service) => [
    service.normalizedType,
    {
      normalizedType: service.normalizedType,
      label: service.serviceType,
      amountCents: service.amountCents,
    },
  ])
) as Record<NormalizedServiceType, ServicePricing>

export function normalizeServiceType(type: string): NormalizedServiceType | null {
  const normalized = normalizeString(type)

  if (normalized.includes("cpi") && normalized.includes("ww")) return "cpi-ww-standard"
  if (normalized.includes("immobilisation")) return "lever-immobilisation"
  if (normalized.includes("duplicata")) return "duplicata-carte-grise"
  if (normalized.includes("2 places") && normalized.includes("5 places")) return "transformation-2-5-places"
  if (normalized.includes("succession") || normalized.includes("heritage")) return "succession-heritage"
  if (normalized.includes("carte grise finale") || (normalized.includes("voiture importee") && normalized.includes("finale"))) return "carte-grise-finale-voiture-importee"
  if (normalized.includes("carte") && normalized.includes("grise")) return "carte-grise"
  if (normalized.includes("changement") && normalized.includes("adresse")) return "changement-adresse"
  if (normalized.includes("declaration") && normalized.includes("achat")) return "declaration-achat"
  if (normalized.includes("cession")) return "cession"
  if (normalized.includes("quitus")) return "quitus-fiscal"

  return null
}

export function getCheckoutPricing(serviceType: string, simulationSummary?: string): ServicePricing | null {
  const normalizedType = normalizeServiceType(serviceType)
  if (!normalizedType) {
    return null
  }

  const basePricing = servicePricingMap[normalizedType]
  const simulatedAmountCents = parseAmountCentsFromSimulationSummary(simulationSummary)

  if (normalizedType !== "carte-grise" && simulatedAmountCents !== null) {
    return {
      ...basePricing,
      amountCents: simulatedAmountCents,
    }
  }

  return basePricing
}

export function formatAmountForDisplay(amountCents: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amountCents / 100)
}

function parseAmountCentsFromSimulationSummary(simulationSummary?: string) {
  if (!simulationSummary) return null

  const totalEstimateMatch = simulationSummary.match(/Total estime:\s*([0-9\s.,]+)/i)
  const fixedPriceMatch = simulationSummary.match(/Tarif TTC:\s*([0-9\s.,]+)/i)
  const rawAmount = totalEstimateMatch?.[1] || fixedPriceMatch?.[1]
  if (!rawAmount) return null

  const normalizedAmount = rawAmount.replace(/\s/g, "").replace(",", ".")
  const amount = Number.parseFloat(normalizedAmount)
  if (!Number.isFinite(amount) || amount <= 0) return null

  return Math.round(amount * 100)
}

function normalizeString(value: string) {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}
