export type ProductAssistantRole = "user" | "assistant"

export type ProductAssistantMessage = Readonly<{
  role: ProductAssistantRole
  content: string
}>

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

export type ProductAssistantProduct = Readonly<{
  key: ProductAssistantProductKey
  label: string
  url: string
  ctaLabel: string
  summary: string
}>

export type ProductAssistantResult = Readonly<{
  message: string
  recommendedProduct: ProductAssistantProductKey
  confidence: ProductAssistantConfidence
  reason: string
  questions: readonly string[]
  warnings: readonly string[]
  cta: Readonly<{
    label: string
    url: string
  }>
}>

export type ProductAssistantPrompt = Readonly<{
  system: string
  user: string
}>

export const PRODUCT_ASSISTANT_GREETING: string
export const PRODUCT_ASSISTANT_QUICK_REPLIES: readonly string[]
export const PRODUCT_ASSISTANT_PRODUCTS: readonly ProductAssistantProduct[]

export function buildProductAssistantPrompt(messages: readonly ProductAssistantMessage[]): ProductAssistantPrompt
export function containsMojibake(value: unknown): boolean
export function normalizeSearchText(value: unknown): string
export function routeProductAssistantDeterministically(messages: readonly ProductAssistantMessage[]): ProductAssistantResult
export function sanitizeProductAssistantResult(value: unknown): ProductAssistantResult
