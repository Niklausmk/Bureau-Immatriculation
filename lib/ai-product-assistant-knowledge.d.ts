export type ProductAssistantRole = "user" | "assistant"

export type ProductAssistantMessage = {
  role: ProductAssistantRole
  content: string
}

export type ProductAssistantProductKey =
  | "carte-grise"
  | "cpi-ww"
  | "quitus-fiscal"
  | "carte-grise-finale-voiture-importee"
  | "certificat-conformite-coc"
  | "duplicata-carte-grise"
  | "changement-adresse"
  | "cession"
  | "declaration-achat"
  | "fiche-identification-vehicule"
  | "succession-heritage"
  | "transformation-2-5-places"
  | "lever-immobilisation"
  | "permis-de-conduire"
  | "autre"

export type ProductAssistantConfidence = "high" | "medium" | "low"

export type ProductAssistantProduct = {
  key: ProductAssistantProductKey
  label: string
  url: string
  ctaLabel: string
  summary: string
}

export type ProductAssistantResult = {
  message: string
  recommendedProduct: ProductAssistantProductKey
  confidence: ProductAssistantConfidence
  reason: string
  questions: string[]
  warnings: string[]
  cta: {
    label: string
    url: string
  }
}

export type ProductAssistantPrompt = {
  system: string
  user: string
}

export const PRODUCT_ASSISTANT_GREETING: string
export const PRODUCT_ASSISTANT_QUICK_REPLIES: string[]
export const PRODUCT_ASSISTANT_PRODUCTS: ProductAssistantProduct[]

export function buildProductAssistantPrompt(messages: ProductAssistantMessage[]): ProductAssistantPrompt
export function containsMojibake(value: unknown): boolean
export function normalizeSearchText(value: unknown): string
export function routeProductAssistantDeterministically(messages: ProductAssistantMessage[]): ProductAssistantResult
export function sanitizeProductAssistantResult(value: unknown): ProductAssistantResult
