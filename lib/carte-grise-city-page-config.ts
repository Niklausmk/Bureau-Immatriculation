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
  cityNameWithPreposition?: string
  fromCityLabel?: string
  aroundCityLabel?: string
  ofCityLabel?: string
  departmentWithArticle?: string
  departmentSentenceLabel?: string
}

export type CityDisplayConfig = CarteGriseCityPageConfig & {
  cityNameWithPreposition: string
  fromCityLabel: string
  aroundCityLabel: string
  ofCityLabel: string
  departmentWithArticle: string
  departmentSentenceLabel: string
}

export const BUSINESS_NAME = companyConfig.name
export const BUSINESS_URL = siteUrl
export const BUSINESS_EMAIL = companyConfig.email

export const carteGriseCityPageConfigs = cityPageData as Record<string, CarteGriseCityPageConfig>

export const carteGriseCityPageSlugs = Object.keys(carteGriseCityPageConfigs)

const frenchLabelOverrides: Record<string, string> = {
  "Alpes-de-Haute-Provence": "Alpes-de-Haute-Provence",
  "Alpes-Maritimes": "Alpes-Maritimes",
  "Auvergne-Rhone-Alpes": "Auvergne-Rhône-Alpes",
  "Betheny": "Bétheny",
  "Bouches-du-Rhone": "Bouches-du-Rhône",
  "Chamalieres": "Chamalières",
  "Cote-d'Or": "Côte-d'Or",
  "Decines-Charpieu": "Décines-Charpieu",
  "Echirolles": "Échirolles",
  "Ecully": "Écully",
  "Epernay": "Épernay",
  "Eragny": "Éragny",
  "Ile-de-France": "Île-de-France",
  "La Talaudiere": "La Talaudière",
  "La Trinite": "La Trinité",
  "Marne-la-Vallee": "Marne-la-Vallée",
  "Nimes": "Nîmes",
  "Orleans": "Orléans",
  "Oullins-Pierre-Benite": "Oullins-Pierre-Bénite",
  "Provence-Alpes-Cote d'Azur": "Provence-Alpes-Côte d'Azur",
  "Reze": "Rezé",
  "Rhone": "Rhône",
  "Saint-Andre-lez-Lille": "Saint-André-lez-Lille",
  "Saint-Egreve": "Saint-Égrève",
  "Saint-Etienne": "Saint-Étienne",
  "Saint-Martin-d'Heres": "Saint-Martin-d'Hères",
  "Saint-Ouen-l'Aumone": "Saint-Ouen-l’Aumône",
  "Sainte-Foy-les-Lyon": "Sainte-Foy-lès-Lyon",
  "Val-d'Oise": "Val-d’Oise",
  "Vandoeuvre-les-Nancy": "Vandœuvre-lès-Nancy",
  "Vaural": "Vauréal",
  "Venissieux": "Vénissieux",
}

export function formatCityLabel(value: string) {
  return frenchLabelOverrides[value] || value
}

const cityPrepositionOverrides: Record<string, string> = {
  "Le Havre": "au Havre",
}

const aroundCityOverrides: Record<string, string> = {
  "Le Havre": "autour du Havre",
}

const departmentSentenceOverrides: Record<string, string> = {
  "Alpes-Maritimes": "dans les Alpes-Maritimes",
  "Bouches-du-Rhône": "dans les Bouches-du-Rhône",
  "Côte-d'Or": "en Côte-d'Or",
  "Gironde": "en Gironde",
  "Moselle": "en Moselle",
  "Nord": "dans le Nord",
  "Rhône": "dans le Rhône",
  "Seine-Maritime": "en Seine-Maritime",
  "Somme": "dans la Somme",
  "Val-d’Oise": "dans le Val-d’Oise",
}

const departmentArticleOverrides: Record<string, string> = {
  "Alpes-Maritimes": "des Alpes-Maritimes",
  "Bouches-du-Rhône": "des Bouches-du-Rhône",
  "Côte-d'Or": "de la Côte-d'Or",
  "Gironde": "de la Gironde",
  "Moselle": "de la Moselle",
  "Nord": "du Nord",
  "Rhône": "du Rhône",
  "Seine-Maritime": "de la Seine-Maritime",
  "Somme": "de la Somme",
  "Val-d’Oise": "du Val-d’Oise",
}

function buildCityNameWithPreposition(city: string) {
  return cityPrepositionOverrides[city] || `à ${city}`
}

function buildAroundCityLabel(city: string) {
  if (/^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/i.test(city)) {
    return `autour d’${city}`
  }

  return aroundCityOverrides[city] || `autour de ${city}`
}

function buildOfCityLabel(city: string) {
  if (city === "Le Havre") {
    return "du Havre"
  }

  if (/^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/i.test(city)) {
    return `d’${city}`
  }

  return `de ${city}`
}

function buildDepartmentSentenceLabel(department: string) {
  return departmentSentenceOverrides[department] || `dans le département ${department}`
}

function buildDepartmentWithArticle(department: string) {
  return departmentArticleOverrides[department] || `du département ${department}`
}

export function getCityDisplayConfig(config: CarteGriseCityPageConfig): CityDisplayConfig {
  const city = formatCityLabel(config.city)
  const departmentName = formatCityLabel(config.department_name)

  return {
    ...config,
    city,
    department_name: departmentName,
    region: formatCityLabel(config.region),
    nearby_towns: config.nearby_towns.map(formatCityLabel),
    target_queries: config.target_queries.map(formatCityLabel),
    office_city: config.office_city ? formatCityLabel(config.office_city) : config.office_city,
    cityNameWithPreposition: config.cityNameWithPreposition || buildCityNameWithPreposition(city),
    fromCityLabel: config.fromCityLabel || `depuis ${city}`,
    aroundCityLabel: config.aroundCityLabel || buildAroundCityLabel(city),
    ofCityLabel: config.ofCityLabel || buildOfCityLabel(city),
    departmentWithArticle: config.departmentWithArticle || buildDepartmentWithArticle(departmentName),
    departmentSentenceLabel: config.departmentSentenceLabel || buildDepartmentSentenceLabel(departmentName),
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
    label: `Adresse ${display.cityNameWithPreposition}`,
    line1: config.office_address!,
    postalCode: config.office_postal_code!,
    city: display.office_city!,
    country: "France",
  }
}

export function buildCityCanonicalPath(config: CarteGriseCityPageConfig) {
  return `/carte-grise-${config.slug}`
}

const majorCitySlugs = [
  "paris",
  "lyon",
  "marseille",
  "toulouse",
  "nice",
  "nantes",
  "bordeaux",
  "lille",
  "strasbourg",
  "montpellier",
]

export function getRelatedCityConfigs(config: CarteGriseCityPageConfig, limit = 6): CarteGriseCityPageConfig[] {
  const sameRegion = carteGriseCityPageSlugs
    .filter((slug) => slug !== config.slug && carteGriseCityPageConfigs[slug].region === config.region)
    .sort((a, b) => carteGriseCityPageConfigs[a].city.localeCompare(carteGriseCityPageConfigs[b].city, "fr"))

  const majors = majorCitySlugs.filter((slug) => slug !== config.slug && !sameRegion.includes(slug))

  return [...sameRegion, ...majors].slice(0, limit).map((slug) => carteGriseCityPageConfigs[slug])
}

export function buildCityPageTitle(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  return `Carte grise ${display.city} en ligne`
}

export function buildCityPageDescription(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  return `Carte grise ${display.cityNameWithPreposition} et dans les environs : changement de titulaire, duplicata, adresse, CPI WW et véhicule importé. Démarche en ligne, accompagnement téléphone et WhatsApp.`
}

export function buildCityPageH1(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  return `Carte grise ${display.cityNameWithPreposition} : faites votre démarche en ligne`
}

export function buildNearbyIntro(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  const nearby = display.nearby_towns.slice(0, 4)
  if (!nearby.length) return `Vous habitez ${display.city} ou les environs ?`
  return `Vous habitez ${display.city}, ${nearby.join(", ")} ou ${display.departmentSentenceLabel} ?`
}

export function buildCityPageIntro(config: CarteGriseCityPageConfig) {
  return `${buildNearbyIntro(config)} ${BUSINESS_NAME} vous accompagne à distance pour vos démarches d'immatriculation : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, accompagnement par téléphone ou WhatsApp.`
}

export function buildCityPageFaqs(config: CarteGriseCityPageConfig) {
  const display = getCityDisplayConfig(config)
  return [
    {
      question: `Puis-je faire ma carte grise ${display.cityNameWithPreposition} sans me déplacer ?`,
      answer: `Oui. La démarche peut être préparée en ligne. ${BUSINESS_NAME} vous accompagne à distance pour constituer votre dossier.`,
    },
    {
      question: `Le service couvre-t-il ${display.city} et les environs ?`,
      answer: `Oui. Le service est accessible aux habitants ${display.ofCityLabel}${display.nearby_towns.length ? `, ${display.nearby_towns.slice(0, 6).join(", ")}` : ""} et des communes voisines, selon les informations de votre dossier.`,
    },
    {
      question: `Quels documents préparer pour un véhicule acheté d'occasion ${display.cityNameWithPreposition} ?`,
      answer:
        "Il faut généralement l'ancienne carte grise, le certificat de cession, une pièce d'identité, un justificatif de domicile, le contrôle technique si applicable et le mandat d'immatriculation.",
    },
    {
      question: `Combien coûte une carte grise ${display.cityNameWithPreposition} ?`,
      answer:
        "Le coût dépend du véhicule, de la démarche, du département et des taxes applicables. Les frais de prestation Bureau Immatriculation sont affichés séparément avant validation.",
    },
    {
      question: `Puis-je faire un CPI WW pour un véhicule importé ${display.cityNameWithPreposition} ?`,
      answer:
        "Oui, Bureau Immatriculation peut vous accompagner pour une demande de CPI WW ou une démarche liée à un véhicule importé, sous réserve d'un dossier complet.",
    },
    {
      question: `${BUSINESS_NAME} a-t-il une adresse ${display.cityNameWithPreposition} ?`,
      answer: hasVerifiedOffice(config)
        ? `Oui, une adresse ${display.cityNameWithPreposition} est indiquée sur cette page. Pour votre démarche, vous pouvez aussi être accompagné à distance par téléphone, WhatsApp ou formulaire de rappel.`
        : `Cette page présente un service en ligne accessible depuis ${display.city}. L'accompagnement peut se faire à distance par téléphone, WhatsApp ou formulaire de rappel.`,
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
