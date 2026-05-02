import type { Metadata } from "next"

import cityPageData from "@/lib/carte-grise-city-pages.json"
import { type AddressConfig, companyConfig, siteUrl } from "@/lib/config/company"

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
  footerAddress?: AddressConfig
}

export const BUSINESS_NAME = companyConfig.name
export const BUSINESS_URL = siteUrl
export const BUSINESS_EMAIL = companyConfig.email

export const carteGriseCityPageConfigs = cityPageData as Record<string, CarteGriseCityPageConfig>

export const carteGriseCityPageSlugs = Object.keys(carteGriseCityPageConfigs)

const frenchLabelOverrides: Record<string, string> = {
  "Alpes-de-Haute-Provence": "Alpes-de-Haute-Provence",
  "Auvergne-Rhone-Alpes": "Auvergne-Rhône-Alpes",
  "Bouches-du-Rhone": "Bouches-du-Rhône",
  "Chamalieres": "Chamalières",
  "Cote-d'Or": "Côte-d'Or",
  "Decines-Charpieu": "Décines-Charpieu",
  "Echirolles": "Échirolles",
  "Ecully": "Écully",
  "Epernay": "Épernay",
  "Ile-de-France": "Île-de-France",
  "La Talaudiere": "La Talaudière",
  "Marne-la-Vallee": "Marne-la-Vallée",
  "Nimes": "Nîmes",
  "Orleans": "Orléans",
  "Oullins-Pierre-Benite": "Oullins-Pierre-Bénite",
  "Provence-Alpes-Cote d'Azur": "Provence-Alpes-Côte d'Azur",
  "Rhone": "Rhône",
  "Saint-Egreve": "Saint-Égrève",
  "Saint-Etienne": "Saint-Étienne",
  "Saint-Martin-d'Heres": "Saint-Martin-d'Hères",
  "Sainte-Foy-les-Lyon": "Sainte-Foy-lès-Lyon",
  "Venissieux": "Vénissieux",
}

export function formatCityLabel(value: string) {
  return frenchLabelOverrides[value] || value
}

export function getCityDisplayConfig(config: CarteGriseCityPageConfig): CarteGriseCityPageConfig {
  return {
    ...config,
    city: formatCityLabel(config.city),
    department_name: formatCityLabel(config.department_name),
    region: formatCityLabel(config.region),
    nearby_towns: config.nearby_towns.map(formatCityLabel),
    target_queries: config.target_queries.map(formatCityLabel),
    office_city: config.office_city ? formatCityLabel(config.office_city) : config.office_city,
    footerAddress: config.footerAddress
      ? {
          ...config.footerAddress,
          city: formatCityLabel(config.footerAddress.city),
        }
      : undefined,
  }
}

export function hasVerifiedOffice(config: CarteGriseCityPageConfig) {
  return Boolean(
    config.has_physical_office &&
      config.office_address &&
      config.office_postal_code &&
      config.office_city
  )
}

export function getCarteGriseCityPageConfig(slug: string) {
  return carteGriseCityPageConfigs[slug]
}

export function getCityFooterAddress(config: CarteGriseCityPageConfig): AddressConfig | undefined {
  const display = getCityDisplayConfig(config)

  if (display.footerAddress) {
    return display.footerAddress
  }

  if (!hasVerifiedOffice(config)) {
    return undefined
  }

  return {
    label: `Adresse à ${display.city}`,
    line1: config.office_address!,
    postalCode: config.office_postal_code!,
    city: display.office_city!,
    country: "France",
  }
}

export function buildCityCanonicalPath(config: CarteGriseCityPageConfig) {
  return `/carte-grise-${config.slug}`
}

export function buildCityPageTitle(config: CarteGriseCityPageConfig) {
  const city = formatCityLabel(config.city)
  return `Carte grise ${city} en ligne`
}

export function buildCityPageDescription(config: CarteGriseCityPageConfig) {
  const city = formatCityLabel(config.city)
  return `Carte grise à ${city} et dans les environs : changement de titulaire, duplicata, adresse, CPI WW et véhicule importé. Démarche en ligne, accompagnement téléphone et WhatsApp.`
}

export function buildCityPageH1(config: CarteGriseCityPageConfig) {
  const city = formatCityLabel(config.city)
  return `Carte grise à ${city} : faites votre démarche en ligne`
}

export function buildNearbyIntro(config: CarteGriseCityPageConfig) {
  const city = formatCityLabel(config.city)
  const department = formatCityLabel(config.department_name)
  const nearby = config.nearby_towns.slice(0, 4).map(formatCityLabel)
  if (!nearby.length) return `Vous habitez ${city} ou les environs ?`
  return `Vous habitez ${city}, ${nearby.join(", ")} ou le département ${department} ?`
}

export function buildCityPageIntro(config: CarteGriseCityPageConfig) {
  return `${buildNearbyIntro(config)} ${BUSINESS_NAME} vous accompagne à distance pour votre carte grise, duplicata, changement d'adresse, véhicule importé et CPI WW.`
}

export function buildCityPageFaqs(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  const cityAddress = getCityFooterAddress(config)
  return [
    {
      question: `Puis-je faire ma carte grise à ${display.city} sans me déplacer ?`,
      answer: `Oui. La démarche peut être préparée en ligne. ${BUSINESS_NAME} vous accompagne à distance pour constituer votre dossier.`,
    },
    {
      question: `Le service couvre-t-il ${display.city} et les environs ?`,
      answer: `Oui. Le service est accessible aux habitants de ${display.city}${display.nearby_towns.length ? `, ${display.nearby_towns.slice(0, 6).join(", ")}` : ""} et des communes voisines, selon les informations de votre dossier.`,
    },
    {
      question: `Quels documents préparer pour un véhicule acheté d'occasion à ${display.city} ?`,
      answer:
        "Il faut généralement l'ancienne carte grise, le certificat de cession, une pièce d'identité, un justificatif de domicile, le contrôle technique si applicable et le mandat d'immatriculation.",
    },
    {
      question: `Combien coûte une carte grise à ${display.city} ?`,
      answer:
        "Le coût dépend du véhicule, de la démarche, du département et des taxes applicables. Les frais de prestation Bureau Immatriculation sont affichés séparément avant validation.",
    },
    {
      question: `Puis-je faire un CPI WW pour un véhicule importé à ${display.city} ?`,
      answer:
        "Oui, Bureau Immatriculation peut vous accompagner pour une demande de CPI WW ou une démarche liée à un véhicule importé, sous réserve d'un dossier complet.",
    },
    {
      question: `${BUSINESS_NAME} a-t-il une agence à ${display.city} ?`,
      answer: hasVerifiedOffice(config)
        ? `Une adresse vérifiée est renseignée comme repère professionnel : ${cityAddress?.line1}, ${cityAddress?.postalCode} ${cityAddress?.city}. Cette mention ne crée pas de promesse de guichet administratif.`
        : `Non, cette page présente un service privé en ligne accessible depuis ${display.city}. Aucun guichet physique à ${display.city} n'est revendiqué sur cette page.`,
    },
  ]
}

export function buildCityPageMetadata(config: CarteGriseCityPageConfig): Metadata {
  const title = buildCityPageTitle(config)
  const description = buildCityPageDescription(config)
  const url = `${BUSINESS_URL}${buildCityCanonicalPath(config)}`

  return {
    title,
    description,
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
      images: [
        {
          url: "/CPI WW-carte grise.png",
          width: 1200,
          height: 630,
          alt: "Bureau Immatriculation",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/CPI WW-carte grise.png"],
    },
  }
}

export function buildCityPageSchemas(config: CarteGriseCityPageConfig) {
  const pageUrl = `${BUSINESS_URL}${buildCityCanonicalPath(config)}`
  const faqs = buildCityPageFaqs(config)
  const display = getCityDisplayConfig(config)

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: BUSINESS_URL },
      { "@type": "ListItem", position: 2, name: "Carte grise", item: `${BUSINESS_URL}/carte-grise` },
      { "@type": "ListItem", position: 3, name: `Carte grise ${display.city}`, item: pageUrl },
    ],
  }

  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: BUSINESS_NAME,
    url: BUSINESS_URL,
    email: BUSINESS_EMAIL,
    telephone: companyConfig.phoneDisplay,
    areaServed: {
      "@type": "AdministrativeArea",
      name: `${display.city}, ${display.department_name}, ${display.region}`,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: companyConfig.legalAddress.line1,
      postalCode: companyConfig.legalAddress.postalCode,
      addressLocality: companyConfig.legalAddress.city,
      addressCountry: "FR",
    },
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
