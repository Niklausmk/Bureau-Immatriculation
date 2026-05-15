import type { NormalizedServiceType } from "@/lib/service-pricing"

export type ServiceIntent = "achat" | "perte" | "demenagement" | "import" | "autre"

export type ServiceConfig = {
  normalizedType: NormalizedServiceType
  title: string
  shortTitle: string
  serviceType: string
  slug: string
  amountCents: number
  intent: ServiceIntent
  description: string
  documentsPath: string
}

export const serviceConfigs: Record<NormalizedServiceType, ServiceConfig> = {
  "carte-grise": {
    normalizedType: "carte-grise",
    title: "Carte grise / changement de titulaire",
    shortTitle: "Carte grise",
    serviceType: "Carte grise",
    slug: "carte-grise",
    amountCents: 3995,
    intent: "achat",
    description: "Changement de titulaire, achat d'occasion et démarches courantes de certificat d'immatriculation.",
    documentsPath: "/carte-grise#documents",
  },
  "permis-de-conduire": {
    normalizedType: "permis-de-conduire",
    title: "Permis de conduire",
    shortTitle: "Permis de conduire",
    serviceType: "Permis de conduire",
    slug: "permis-de-conduire",
    amountCents: 4995,
    intent: "autre",
    description: "Accompagnement pour une demande, un renouvellement, un duplicata ou une mise a jour de permis de conduire.",
    documentsPath: "/permis-de-conduire#documents",
  },
  "certificat-conformite-coc": {
    normalizedType: "certificat-conformite-coc",
    title: "Certificat de conformité européen COC",
    shortTitle: "COC européen",
    serviceType: "Certificat de conformité européen COC",
    slug: "certificat-de-conformite-vehicule",
    amountCents: 13900,
    intent: "import",
    description: "Tarif immédiat selon la marque, le type de véhicule, l’année et le pays d’origine.",
    documentsPath: "/certificat-de-conformite-vehicule#documents",
  },
  "duplicata-carte-grise": {
    normalizedType: "duplicata-carte-grise",
    title: "Duplicata de carte grise",
    shortTitle: "Duplicata",
    serviceType: "Duplicata de carte grise",
    slug: "duplicata-carte-grise",
    amountCents: 6395,
    intent: "perte",
    description: "Remplacement de votre carte grise en cas de perte, vol ou détérioration.",
    documentsPath: "/duplicata-carte-grise#documents",
  },
  "fiche-identification-vehicule": {
    normalizedType: "fiche-identification-vehicule",
    title: "FIV - fiche d'identification du véhicule",
    shortTitle: "FIV",
    serviceType: "FIV - fiche d'identification du véhicule",
    slug: "fiche-identification-vehicule",
    amountCents: 1995,
    intent: "perte",
    description: "Obtention d'une fiche d'identification du véhicule lorsque la carte grise est perdue, volée ou indisponible.",
    documentsPath: "/fiche-identification-vehicule#documents",
  },
  "changement-adresse": {
    normalizedType: "changement-adresse",
    title: "Changement d'adresse",
    shortTitle: "Changement d'adresse",
    serviceType: "Changement d'adresse",
    slug: "changement-adresse",
    amountCents: 2995,
    intent: "demenagement",
    description: "Mise à jour de votre adresse sur le certificat d'immatriculation.",
    documentsPath: "/changement-adresse#documents",
  },
  "cpi-ww-standard": {
    normalizedType: "cpi-ww-standard",
    title: "CPI WW / véhicule importé",
    shortTitle: "CPI WW",
    serviceType: "CPI WW Standard",
    slug: "cpi-ww",
    amountCents: 9995,
    intent: "import",
    description: "Certificat provisoire WW pour véhicule importé ou en attente d'immatriculation définitive.",
    documentsPath: "/cpi-ww#documents",
  },
  "quitus-fiscal": {
    normalizedType: "quitus-fiscal",
    title: "Quitus fiscal",
    shortTitle: "Quitus fiscal",
    serviceType: "Quitus fiscal",
    slug: "quitus-fiscal",
    amountCents: 3995,
    intent: "import",
    description: "Préparation du dossier de quitus fiscal pour un véhicule acheté à l'étranger.",
    documentsPath: "/quitus-fiscal#documents",
  },
  "carte-grise-finale-voiture-importee": {
    normalizedType: "carte-grise-finale-voiture-importee",
    title: "Carte grise définitive",
    shortTitle: "Carte grise définitive",
    serviceType: "Carte grise définitive",
    slug: "carte-grise-finale-voiture-importee",
    amountCents: 4995,
    intent: "import",
    description: "Immatriculation définitive après certificat WW provisoire pour votre voiture importée.",
    documentsPath: "/carte-grise-finale-voiture-importee#documents",
  },
  "declaration-achat": {
    normalizedType: "declaration-achat",
    title: "Déclaration d'achat",
    shortTitle: "Déclaration d'achat",
    serviceType: "Déclaration d'achat",
    slug: "declaration-achat",
    amountCents: 1995,
    intent: "achat",
    description: "Déclaration d'achat de véhicule avec contrôle des informations transmises.",
    documentsPath: "/declaration-achat#documents",
  },
  cession: {
    normalizedType: "cession",
    title: "Cession de véhicule",
    shortTitle: "Cession",
    serviceType: "Cession de véhicule",
    slug: "cession-vehicule",
    amountCents: 1995,
    intent: "achat",
    description: "Formalités de cession pour vendre ou transmettre un véhicule.",
    documentsPath: "/cession-vehicule#documents",
  },
  "lever-immobilisation": {
    normalizedType: "lever-immobilisation",
    title: "Lever d'immobilisation",
    shortTitle: "Lever d'immobilisation",
    serviceType: "Lever d'immobilisation",
    slug: "lever-immobilisation",
    amountCents: 6995,
    intent: "autre",
    description: "Accompagnement pour une demande de levée d'immobilisation administrative.",
    documentsPath: "/lever-immobilisation#documents",
  },
  "succession-heritage": {
    normalizedType: "succession-heritage",
    title: "Succession - héritage",
    shortTitle: "Succession",
    serviceType: "Succession - héritage",
    slug: "succession-heritage",
    amountCents: 4995,
    intent: "autre",
    description: "Mise à jour du certificat d'immatriculation après succession ou héritage.",
    documentsPath: "/succession-heritage#documents",
  },
  "transformation-2-5-places": {
    normalizedType: "transformation-2-5-places",
    title: "Transformation 2 places à 5 places",
    shortTitle: "2 à 5 places",
    serviceType: "2 places à 5 places",
    slug: "transformation-2-5-places",
    amountCents: 5995,
    intent: "autre",
    description: "Modification du nombre de places et mise à jour de la carte grise.",
    documentsPath: "/transformation-2-5-places#documents",
  },
}

export const serviceConfigList = Object.values(serviceConfigs)

export function formatServicePrice(amountCents: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amountCents / 100)
}

export function getServiceConfig(type: NormalizedServiceType) {
  return serviceConfigs[type]
}
