export const COC_SERVICE_TYPE = "Certificat de conformité européen COC"
export const COC_NON_ORDERABLE_MESSAGE = "Ce véhicule n’est pas disponible en commande immédiate."

export type CocOriginEuAnswer = "oui" | "non" | "unknown" | ""
export type CocModifiedAnswer = "oui" | "non" | ""
export type CocVehicleType = "voiture" | "utilitaire" | "moto" | "autre" | ""
export type CocDocumentKey = "coc_foreign_registration" | "coc_identity_document" | "coc_invoice_or_sale_certificate"

export type CocEligibilityInput = {
  brand: string
  model?: string
  year: number | string
  country: string
  vehicleType: CocVehicleType
  originEu: CocOriginEuAnswer
  modified: CocModifiedAnswer
}

export type CocDocumentRequirement = {
  key: CocDocumentKey
  label: string
  required: boolean
  help?: string
}

type CocGroup = "A" | "B" | "C" | "D" | "E" | "F"

type CocPublicBrandConfig = {
  label: string
  aliases?: string[]
  group: CocGroup
  publicPriceCents: number
  processingDaysMin: number
  processingDaysMax: number
  shippingDaysMin: number
  shippingDaysMax: number
  requiredDocuments: CocDocumentKey[]
  conditionalDocuments?: CocDocumentKey[]
}

const groupDelays: Record<CocGroup, Pick<CocPublicBrandConfig, "processingDaysMin" | "processingDaysMax" | "shippingDaysMin" | "shippingDaysMax">> = {
  A: { processingDaysMin: 4, processingDaysMax: 6, shippingDaysMin: 1, shippingDaysMax: 5 },
  B: { processingDaysMin: 5, processingDaysMax: 10, shippingDaysMin: 1, shippingDaysMax: 5 },
  C: { processingDaysMin: 6, processingDaysMax: 12, shippingDaysMin: 1, shippingDaysMax: 5 },
  D: { processingDaysMin: 5, processingDaysMax: 12, shippingDaysMin: 1, shippingDaysMax: 5 },
  E: { processingDaysMin: 5, processingDaysMax: 12, shippingDaysMin: 1, shippingDaysMax: 5 },
  F: { processingDaysMin: 8, processingDaysMax: 15, shippingDaysMin: 1, shippingDaysMax: 5 },
}

function brand(label: string, group: CocGroup, publicPriceCents: number, extra?: Partial<CocPublicBrandConfig>): CocPublicBrandConfig {
  return {
    label,
    group,
    publicPriceCents,
    requiredDocuments: ["coc_foreign_registration"],
    ...groupDelays[group],
    ...extra,
  }
}

export const cocPublicBrandConfig = {
  audi: brand("Audi", "A", 13900),
  volkswagen: brand("Volkswagen", "A", 13900, { aliases: ["vw"] }),
  bmw: brand("BMW", "A", 13900),
  mini: brand("Mini", "A", 13900),
  seat: brand("Seat", "A", 13900),
  skoda: brand("Skoda", "A", 13900, { aliases: ["škoda"] }),
  ford: brand("Ford", "B", 20900),
  kia: brand("Kia", "B", 20900),
  toyota: brand("Toyota", "B", 20900),
  volvo: brand("Volvo", "B", 20900),
  peugeot: brand("Peugeot", "C", 25900, { conditionalDocuments: ["coc_invoice_or_sale_certificate"] }),
  citroen: brand("Citroën", "C", 25900, { aliases: ["citroën"] }),
  renault: brand("Renault", "C", 25900),
  fiat: brand("Fiat", "C", 25900, { requiredDocuments: ["coc_foreign_registration", "coc_identity_document"] }),
  opel: brand("Opel", "C", 25900),
  mercedes: brand("Mercedes-Benz", "C", 25900, {
    aliases: ["mercedes-benz", "mercedes benz"],
    requiredDocuments: ["coc_foreign_registration", "coc_identity_document"],
  }),
  iveco: brand("Iveco", "C", 25900, { conditionalDocuments: ["coc_invoice_or_sale_certificate"] }),
  nissan: brand("Nissan", "D", 27900),
  hyundai: brand("Hyundai", "D", 27900),
  mazda: brand("Mazda", "D", 27900),
  honda: brand("Honda", "D", 27900),
  porsche: brand("Porsche", "E", 49900, {
    requiredDocuments: ["coc_foreign_registration", "coc_identity_document", "coc_invoice_or_sale_certificate"],
  }),
  jaguar: brand("Jaguar", "F", 54900),
  "land-rover": brand("Land Rover", "F", 54900, { aliases: ["land rover", "rangerover", "range rover"] }),
  bentley: brand("Bentley", "F", 54900),
  maserati: brand("Maserati", "F", 54900),
  jeep: brand("Jeep", "F", 54900),
  lexus: brand("Lexus", "F", 54900),
  tesla: brand("Tesla", "F", 54900),
  subaru: brand("Subaru", "F", 54900),
  suzuki: brand("Suzuki", "F", 54900),
} satisfies Record<string, CocPublicBrandConfig>

export const cocBrandOptions = Object.entries(cocPublicBrandConfig).map(([value, config]) => ({
  value,
  label: config.label,
}))

export const cocCountryOptions = [
  "Allemagne",
  "Belgique",
  "Espagne",
  "Italie",
  "Luxembourg",
  "Pays-Bas",
  "Autriche",
  "Portugal",
  "Pologne",
  "République tchèque",
  "Slovaquie",
  "Slovénie",
  "Hongrie",
  "Roumanie",
  "Bulgarie",
  "Grèce",
  "Croatie",
  "Danemark",
  "Suède",
  "Finlande",
  "Norvège",
  "Islande",
  "Irlande",
  "Lituanie",
  "Lettonie",
  "Estonie",
  "Malte",
  "Chypre",
  "Suisse",
  "Royaume-Uni",
]

const allowedCountries = new Set(cocCountryOptions.slice(0, 28).map(normalizeText))

export function normalizeCocBrand(value: string) {
  const normalized = normalizeText(value)
  if (!normalized) return ""

  for (const [key, config] of Object.entries(cocPublicBrandConfig)) {
    const aliases = [key, config.label, ...(config.aliases || [])]
    if (aliases.some((alias) => normalizeText(alias) === normalized)) {
      return key
    }
  }

  return normalized
}

export function isCocCountryAllowed(country: string) {
  return allowedCountries.has(normalizeText(country))
}

export function getCocPublicBrandConfig(brandValue: string) {
  const key = normalizeCocBrand(brandValue)
  return cocPublicBrandConfig[key as keyof typeof cocPublicBrandConfig] || null
}

export function getCocPublicDelayLabel(brandValue: string) {
  const config = getCocPublicBrandConfig(brandValue)
  if (!config) return ""

  const min = config.processingDaysMin + config.shippingDaysMin
  const max = config.processingDaysMax + config.shippingDaysMax

  return `Délai estimé : ${min} à ${max} jours ouvrés`
}

export function getCocRequiredDocuments(brandValue: string, vehicleType: CocVehicleType): CocDocumentRequirement[] {
  const config = getCocPublicBrandConfig(brandValue)
  const requirements = new Map<CocDocumentKey, boolean>()
  requirements.set("coc_foreign_registration", true)

  for (const key of config?.requiredDocuments || []) {
    requirements.set(key, true)
  }

  for (const key of config?.conditionalDocuments || []) {
    const required = key === "coc_invoice_or_sale_certificate" && vehicleType === "utilitaire"
    requirements.set(key, required)
  }

  return Array.from(requirements.entries()).map(([key, required]) => ({
    key,
    label: required ? cocDocumentLabels[key] : `${cocDocumentLabels[key]} recommandé`,
    required,
    help: cocDocumentHelp[key],
  }))
}

export function evaluateCocEligibility(input: CocEligibilityInput) {
  const config = getCocPublicBrandConfig(input.brand)
  const year = Number(input.year)

  if (!config) {
    return nonOrderable("Marque non disponible.")
  }

  if (!Number.isFinite(year) || year < 1997) {
    return nonOrderable("Année non disponible.")
  }

  if (!isCocCountryAllowed(input.country)) {
    return nonOrderable("Pays non disponible.")
  }

  if (input.originEu !== "oui") {
    return nonOrderable("Origine UE / EEE non confirmée.")
  }

  if (input.modified !== "non") {
    return nonOrderable("Véhicule modifié.")
  }

  return {
    orderable: true as const,
    brandKey: normalizeCocBrand(input.brand),
    brandLabel: config.label,
    group: config.group,
    priceCents: config.publicPriceCents,
    delayLabel: getCocPublicDelayLabel(input.brand),
    documents: getCocRequiredDocuments(input.brand, input.vehicleType),
  }
}

function nonOrderable(reason: string) {
  return {
    orderable: false as const,
    message: COC_NON_ORDERABLE_MESSAGE,
    reason,
  }
}

export function formatCocPrice(amountCents: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amountCents / 100)
}

const cocDocumentLabels: Record<CocDocumentKey, string> = {
  coc_foreign_registration: "Carte grise étrangère complète",
  coc_identity_document: "Pièce d’identité",
  coc_invoice_or_sale_certificate: "Facture d’achat ou certificat de cession",
}

const cocDocumentHelp: Record<CocDocumentKey, string> = {
  coc_foreign_registration: "Recto / verso ou toutes les parties disponibles du certificat étranger.",
  coc_identity_document: "Document demandé pour certaines marques.",
  coc_invoice_or_sale_certificate: "Document demandé selon la marque ou le type de véhicule.",
}

function normalizeText(value: string) {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " et ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}
