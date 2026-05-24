export const COC_SERVICE_TYPE = "Certificat de conformité européen COC"
export const COC_NON_ORDERABLE_MESSAGE = "Ce véhicule n’est pas disponible en commande immédiate."

export type CocOriginEuAnswer = "oui" | "non" | ""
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

export const cocModelsByBrand: Record<keyof typeof cocPublicBrandConfig, string[]> = {
  audi: ["A1", "A3", "A4", "A5", "A6", "A7", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "TT", "R8", "e-tron"],
  volkswagen: ["Polo", "Golf", "Golf Plus", "Golf Sportsvan", "Jetta", "Passat", "Arteon", "Touran", "Sharan", "T-Cross", "T-Roc", "Tiguan", "Touareg", "Caddy", "Transporter", "Multivan", "Crafter", "ID.3", "ID.4", "ID.5"],
  bmw: ["Serie 1", "Serie 2", "Serie 3", "Serie 4", "Serie 5", "Serie 6", "Serie 7", "Serie 8", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "Z4", "i3", "i4", "iX", "iX3"],
  mini: ["Mini 3 portes", "Mini 5 portes", "Cabrio", "Clubman", "Countryman", "Coupe", "Roadster", "Paceman"],
  seat: ["Mii", "Ibiza", "Cordoba", "Leon", "Toledo", "Altea", "Alhambra", "Arona", "Ateca", "Tarraco"],
  skoda: ["Citigo", "Fabia", "Scala", "Rapid", "Octavia", "Superb", "Roomster", "Kamiq", "Karoq", "Kodiaq", "Yeti", "Enyaq"],
  ford: ["Fiesta", "Focus", "Mondeo", "Ka", "B-Max", "C-Max", "S-Max", "Galaxy", "Puma", "EcoSport", "Kuga", "Edge", "Mustang", "Transit", "Transit Custom", "Ranger"],
  kia: ["Picanto", "Rio", "Ceed", "ProCeed", "Stonic", "Niro", "XCeed", "Sportage", "Sorento", "Soul", "Optima", "Stinger", "EV6", "EV9"],
  toyota: ["Aygo", "Yaris", "Corolla", "Auris", "Avensis", "Prius", "C-HR", "RAV4", "Land Cruiser", "Hilux", "Proace", "Verso", "Camry", "GT86", "Supra"],
  volvo: ["C30", "C40", "S40", "S60", "S80", "S90", "V40", "V50", "V60", "V70", "V90", "XC40", "XC60", "XC70", "XC90"],
  peugeot: ["106", "107", "108", "206", "207", "208", "306", "307", "308", "406", "407", "508", "2008", "3008", "4007", "4008", "5008", "Partner", "Rifter", "Expert", "Boxer", "Traveller"],
  citroen: ["C1", "C2", "C3", "C3 Aircross", "C4", "C4 Cactus", "C4 Picasso", "C4 SpaceTourer", "C5", "C5 Aircross", "C6", "Berlingo", "Jumpy", "Jumper", "DS3", "DS4", "DS5"],
  renault: ["Twingo", "Clio", "Megane", "Scenic", "Grand Scenic", "Laguna", "Talisman", "Espace", "Captur", "Kadjar", "Koleos", "Austral", "Kangoo", "Trafic", "Master", "Zoe"],
  fiat: ["500", "500C", "500L", "500X", "Panda", "Punto", "Grande Punto", "Tipo", "Bravo", "Stilo", "Idea", "Doblo", "Qubo", "Fiorino", "Talento", "Ducato"],
  opel: ["Adam", "Karl", "Corsa", "Astra", "Insignia", "Meriva", "Zafira", "Mokka", "Crossland", "Grandland", "Antara", "Combo", "Vivaro", "Movano"],
  mercedes: ["Classe A", "Classe B", "Classe C", "Classe E", "Classe S", "CLA", "CLS", "CLK", "SLK", "SLC", "GLA", "GLB", "GLC", "GLE", "GLS", "Vito", "Viano", "Classe V", "Sprinter"],
  iveco: ["Daily", "Eurocargo", "Massif"],
  nissan: ["Micra", "Note", "Pulsar", "Juke", "Qashqai", "X-Trail", "Murano", "Leaf", "Navara", "NV200", "NV300", "NV400", "Townstar"],
  hyundai: ["i10", "i20", "i30", "i40", "IONIQ", "IONIQ 5", "IONIQ 6", "Kona", "Tucson", "Santa Fe", "Bayon", "ix20", "ix35", "H-1"],
  mazda: ["Mazda2", "Mazda3", "Mazda5", "Mazda6", "CX-3", "CX-30", "CX-5", "CX-7", "CX-9", "MX-5", "RX-8"],
  honda: ["Jazz", "Civic", "Accord", "Insight", "CR-Z", "HR-V", "CR-V", "FR-V", "S2000"],
  porsche: ["718 Boxster", "718 Cayman", "911", "Cayenne", "Macan", "Panamera", "Taycan"],
  jaguar: ["XE", "XF", "XJ", "F-Type", "E-Pace", "F-Pace", "I-Pace", "X-Type", "S-Type"],
  "land-rover": ["Defender", "Discovery", "Discovery Sport", "Freelander", "Range Rover", "Range Rover Evoque", "Range Rover Sport", "Range Rover Velar"],
  bentley: ["Continental GT", "Continental GTC", "Flying Spur", "Bentayga", "Mulsanne", "Arnage", "Azure"],
  maserati: ["Ghibli", "Quattroporte", "GranTurismo", "GranCabrio", "Levante", "Grecale", "MC20"],
  jeep: ["Renegade", "Compass", "Cherokee", "Grand Cherokee", "Wrangler", "Patriot", "Commander"],
  lexus: ["CT", "IS", "ES", "GS", "LS", "UX", "NX", "RX", "RC", "LC"],
  tesla: ["Model S", "Model 3", "Model X", "Model Y", "Roadster"],
  subaru: ["Justy", "Impreza", "Legacy", "Levorg", "Outback", "Forester", "XV", "BRZ", "Tribeca"],
  suzuki: ["Alto", "Swift", "Baleno", "Ignis", "Splash", "SX4", "S-Cross", "Vitara", "Grand Vitara", "Jimny", "Celerio"],
}

export function getCocModelOptions(brandValue: string) {
  const brandKey = normalizeCocBrand(brandValue) as keyof typeof cocPublicBrandConfig
  return cocModelsByBrand[brandKey] || []
}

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
