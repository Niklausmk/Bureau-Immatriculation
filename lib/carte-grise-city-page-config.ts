import type { Metadata } from "next"

import cityPageData from "@/lib/carte-grise-city-pages.json"

export type CarteGriseCityPageConfig = {
  slug: string
  city: string
  department_name: string
  department_code: string
  region: string
  nearby_towns: string[]
  target_queries: string[]
  has_physical_office?: true
  office_address?: string
  office_postal_code?: string
  office_city?: string
  office_phone?: string
}

export const BUSINESS_NAME = "Bureau Immatriculation"
export const BUSINESS_URL = "https://bureau-immatriculation.fr"
export const BUSINESS_EMAIL = "contact@bureau-immatriculation.fr"

export const carteGriseCityPageConfigs = cityPageData as Record<string, CarteGriseCityPageConfig>

export const carteGriseCityPageSlugs = Object.keys(carteGriseCityPageConfigs)

export const popularCarteGriseLinks = [
  {
    title: "Changement de titulaire",
    anchor: "Faire un changement de titulaire en ligne",
    description: "Pour une vente, un achat d'occasion ou un dossier à régulariser.",
    simulatorProduct: "carte-grise" as const,
    simulatorDemarche: "used-france" as const,
  },
  {
    title: "Duplicata de carte grise",
    anchor: "Demander un duplicata de carte grise",
    description: "En cas de perte, vol ou détérioration du certificat d'immatriculation.",
    simulatorProduct: "duplicata-carte-grise" as const,
  },
  {
    title: "Certificat provisoire",
    anchor: "Obtenir un certificat provisoire d'immatriculation",
    description: "Pour rouler légalement pendant le traitement du dossier.",
    simulatorProduct: "cpi-ww" as const,
  },
  {
    title: "Véhicule importé",
    anchor: "Immatriculer un véhicule importé",
    description: "Accompagnement pour les formalités liées à un véhicule venant de l'étranger.",
    simulatorProduct: "carte-grise" as const,
  },
]

export function hasVerifiedOffice(config: CarteGriseCityPageConfig) {
  return Boolean(
    config.has_physical_office ||
      (config.office_address && config.office_postal_code && config.office_city && config.office_phone),
  )
}

export function getCarteGriseCityPageConfig(slug: string) {
  return carteGriseCityPageConfigs[slug]
}

export function buildCityPageTitle(config: CarteGriseCityPageConfig) {
  return `Carte grise ${config.city} en ligne`
}

export function buildCityPageDescription(config: CarteGriseCityPageConfig) {
  return `${config.target_queries[0]} : changement de titulaire, duplicata, certificat provisoire et accompagnement en ligne dans le ${config.department_name} (${config.department_code}).`
}

export function buildCityPageH1(config: CarteGriseCityPageConfig) {
  return `Carte grise ${config.city}`
}

export function buildCityPageIntro(config: CarteGriseCityPageConfig) {
  const officeSentence = hasVerifiedOffice(config) && config.office_city
    ? ` Une adresse vérifiée sur Google Maps est disponible à ${config.office_city} pour orienter les automobilistes qui souhaitent un repérage local.`
    : " Le dossier se prépare en ligne et l'accompagnement reste disponible à distance pour tout le secteur."

  return `${BUSINESS_NAME} accompagne les automobilistes de ${config.city}, du ${config.department_name} et de toute la région ${config.region} pour les démarches de carte grise les plus courantes : changement de titulaire, duplicata et certificat provisoire. Vous transmettez vos pièces en ligne, votre dossier est vérifié avant dépôt et vous gardez un suivi clair du début à la fin.${officeSentence}`
}

export function buildCityPageFaqs(config: CarteGriseCityPageConfig) {
  const nearbyPrimary = config.nearby_towns.slice(0, 6).join(", ")
  const nearbyExtended = config.nearby_towns.slice(6).join(", ")

  return [
    {
      question: `Comment faire une carte grise depuis ${config.city} ?`,
      answer: `Depuis ${config.city}, vous pouvez lancer votre dossier en ligne, envoyer les pièces demandées et faire vérifier la conformité des documents avant traitement. Le service couvre tout le ${config.department_name}.`,
    },
    {
      question: `Quels documents faut-il pour une carte grise à ${config.city} ?`,
      answer: `Les pièces varient selon la démarche, mais il faut généralement une pièce d'identité, un justificatif de domicile, l'ancienne carte grise, un certificat de cession et, selon le cas, un contrôle technique valide.`,
    },
    {
      question: `Avez-vous un bureau carte grise à ${config.city} ?`,
      answer: hasVerifiedOffice(config) && config.office_address && config.office_postal_code && config.office_city && config.office_phone
        ? `Oui. Une adresse vérifiée sur Google Maps est disponible au ${config.office_address}, ${config.office_postal_code} ${config.office_city}. Vous pouvez aussi joindre l'équipe au ${config.office_phone}.`
        : `Le service pour ${config.city} fonctionne principalement en ligne avec un accompagnement à distance et un suivi de dossier clair pour tout le ${config.department_name}.`,
    },
    {
      question: `Intervenez-vous aussi autour de ${config.city} ?`,
      answer: `Oui, les demandes peuvent aussi être accompagnées pour les automobilistes de ${config.nearby_towns.join(", ")} et des communes voisines du ${config.department_name}.`,
    },
    {
      question: "Y a-t-il un service de carte grise autour de moi ?",
      answer: nearbyExtended
        ? `Oui. Si vous êtes à ${config.city}, le service couvre ${config.city} même, y compris autour du centre-ville, ainsi que des communes proches comme ${nearbyPrimary} et un rayon plus large incluant ${nearbyExtended}.`
        : `Oui. Si vous êtes à ${config.city}, le service couvre ${config.city} même, y compris autour du centre-ville, ainsi que des communes proches comme ${nearbyPrimary}.`,
    },
  ]
}

export function buildCityPageMetadata(config: CarteGriseCityPageConfig): Metadata {
  const title = buildCityPageTitle(config)
  const description = buildCityPageDescription(config)
  const url = `${BUSINESS_URL}/carte-grise-${config.slug}`

  return {
    title,
    description,
    keywords: config.target_queries,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: BUSINESS_NAME,
      type: "website",
      locale: "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export function buildCityPageSchemas(config: CarteGriseCityPageConfig) {
  const pageUrl = `${BUSINESS_URL}/carte-grise-${config.slug}`
  const faqs = buildCityPageFaqs(config)

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: BUSINESS_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Carte grise",
        item: `${BUSINESS_URL}/carte-grise`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Carte grise ${config.city}`,
        item: pageUrl,
      },
    ],
  }

  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BUSINESS_NAME,
    url: BUSINESS_URL,
    email: BUSINESS_EMAIL,
    areaServed: `${config.city}, ${config.department_name}, ${config.region}`,
  }

  if (hasVerifiedOffice(config) && config.office_address && config.office_postal_code && config.office_city) {
    organizationSchema.address = {
      "@type": "PostalAddress",
      streetAddress: config.office_address,
      postalCode: config.office_postal_code,
      addressLocality: config.office_city,
      addressCountry: "FR",
    }
  }

  if (hasVerifiedOffice(config) && config.office_phone) {
    organizationSchema.telephone = config.office_phone
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }

  return [breadcrumbSchema, organizationSchema, faqSchema]
}
