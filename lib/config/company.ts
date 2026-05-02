export const siteUrl = "https://bureau-immatriculation.fr"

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
    street: "83 ter rue Ernest Renan",
    postalCode: "51100",
    city: "Reims",
    country: "France",
  },
  hours: "Horaires : 08:00-20:00, tous les jours",
  trustpilotProfileUrl:
    process.env.NEXT_PUBLIC_TRUSTPILOT_PROFILE_URL || "https://fr.trustpilot.com/review/www.bureau-immatriculation.fr",
  trustpilotFallbackRating: "4,2",
  trustpilotFallbackReviewCount: 7,
  legalDisclaimer: "Service privé indépendant, non affilié à l'ANTS.",
  pricingDisclaimer:
    "Nos tarifs correspondent aux frais de prestation Bureau Immatriculation. Selon votre démarche, des taxes et redevances officielles peuvent s'ajouter au coût final du certificat d'immatriculation. Le montant est affiché avant validation.",
  pricingHelpPath: "/guide",
  // TODO verification business/legal: fill this value before showing “Agréé SIV” as a verified claim.
  sivHabilitationNumber: null as string | null,
}

export const isSivApprovalVerified = Boolean(companyConfig.sivHabilitationNumber)

export function getCurrentYear() {
  return new Date().getFullYear()
}

export function formatCompanyAddress() {
  const { street, postalCode, city, country } = companyConfig.legalAddress
  return `${street}, ${postalCode} ${city}, ${country}`
}
