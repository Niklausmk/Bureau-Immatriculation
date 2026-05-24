export type PartnerDossierCategory =
  | "Carte grise"
  | "DA"
  | "cession"
  | "WW"
  | "Quitus fiscal"
  | "Duplicata"
  | "FIV"
  | "changement d'adresse"

export type PartnerDossierEmailTarget = {
  key: string
  label: string
  to: string
  greeting: string
  category: PartnerDossierCategory
}

export type PartnerDossierRecipient = {
  key: string
  label: string
  to: string
  greeting: string
}

export function getPartnerDossierServiceCategory(serviceType: string | null | undefined): PartnerDossierCategory
export function getPartnerDossierEmailTarget(
  serviceType: string | null | undefined,
  recipientKey?: string | null
): PartnerDossierEmailTarget
export function getPartnerDossierRecipients(): PartnerDossierRecipient[]
