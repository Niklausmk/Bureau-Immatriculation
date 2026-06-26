import type { DocumentAnalysisResult } from "../document-ai-extraction"
import type { CerfaFillInstruction } from "./fill"

export const FIELD_PREFIX: string
export const CERFA_TEMPLATES: { mandat: string; demandeImmatriculation: string }

export type CerfaOrderInput = {
  full_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  city?: string | null
  postal_code?: string | null
  country?: string | null
  service_type?: string | null
}

export type CerfaAddress = {
  number: string
  extension: string
  type: string
  street: string
  postcode: string
  city: string
  country: string
}

export type CerfaContext = {
  buyer: {
    fullName: string
    firstName: string
    lastName: string
    nameConfident: boolean
    email: string
    phone: string
    address: CerfaAddress
    dateOfBirth: string
    birthPlace: string
    sexe: string
  }
  vehicle: Record<string, string>
  transaction: { dateAchat: string }
  service: { type: string; nature: string }
  company: { name: string; siret: string; city: string }
  date: { day: string; month: string; year: string; short: string }
}

export function splitFullName(fullName: string): { firstName: string; lastName: string; confident: boolean }

export function parseAddress(input: {
  line?: string | null
  postcode?: string | null
  city?: string | null
  country?: string | null
}): CerfaAddress

export function serviceToNatureOperation(serviceType?: string | null): string

export function buildCerfaContext(input: {
  order?: CerfaOrderInput
  extraction?: Partial<DocumentAnalysisResult>
  company?: Record<string, unknown>
  today?: Date
}): CerfaContext

export function buildMandatFields(ctx: CerfaContext): CerfaFillInstruction[]

export function buildDemandeImmatFields(ctx: CerfaContext): CerfaFillInstruction[]
