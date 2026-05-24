export const siteUrl = "https://bureau-immatriculation.fr"

export type AddressConfig = {
  label: string
  line1: string
  postalCode: string
  city: string
  country: string
}

export const companyConfig = {
  name: "Bureau Immatriculation",
  legalName: "Bureau Immatriculation",
  phoneDisplay: "+33 7 56 89 89 50",
  phoneHref: "tel:+33756898950",
  whatsappUrl:
    "https://wa.me/33756898950?text=Bonjour%2C%20je%20souhaite%20%C3%AAtre%20accompagn%C3%A9(e)%20pour%20une%20d%C3%A9marche%20d'immatriculation.",
  email: "contact@bureau-immatriculation.fr",
  legalAddress: {
    label: "Adresse de l'entreprise",
    line1: "83 ter rue Ernest Renan",
    postalCode: "51100",
    city: "Reims",
    country: "France",
  } satisfies AddressConfig,
  hours: "Horaires : 08:00-20:00, tous les jours",
  trustpilot: {
    domain: process.env.TRUSTPILOT_DOMAIN || "www.bureau-immatriculation.fr",
    profileUrl:
      process.env.NEXT_PUBLIC_TRUSTPILOT_PROFILE_URL || "https://www.trustpilot.com/review/www.bureau-immatriculation.fr",
    businessUnitId: process.env.TRUSTPILOT_BUSINESS_UNIT_ID,
    displayMode: "fiveStarReviews",
    // Last-resort display fallback. The Trustpilot API is used when TRUSTPILOT_API_KEY is configured.
    fallback: {
      reviewCount: 31,
      trustScore: 4.7,
      starRating: 4.5,
      starDistribution: {
        one: 0,
        two: 0,
        three: 0,
        four: 0,
        five: 31,
      },
      source: "config",
    },
  },
  legalDisclaimer: "Service privé indépendant.",
  pricingDisclaimer:
    "Nos tarifs correspondent aux frais de prestation Bureau Immatriculation. Selon votre démarche, des taxes et redevances officielles peuvent s'ajouter au coût final du certificat d'immatriculation. Le montant est affiché avant validation.",
  pricingLastReviewed: "24 mai 2026",
  pricingHelpPath: "/guide",
  // TODO verification business/legal: fill this value before showing “Agréé SIV” as a verified claim.
  sivHabilitationNumber: null as string | null,
}

export const isSivApprovalVerified = Boolean(companyConfig.sivHabilitationNumber)

export function getCurrentYear() {
  return new Date().getFullYear()
}

export function formatCompanyAddress() {
  return formatAddress(companyConfig.legalAddress)
}

export function formatAddress(address: AddressConfig) {
  return `${address.line1}, ${address.postalCode} ${address.city}, ${address.country}`
}

export function formatAddressWithoutCountry(address: AddressConfig) {
  return `${address.line1}, ${address.postalCode} ${address.city}`
}
