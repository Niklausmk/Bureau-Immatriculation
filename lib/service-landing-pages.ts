import type { Metadata } from "next"

export type ServiceLandingPageConfig = {
  slug: string
  title: string
  shortTitle: string
  eyebrow: string
  description: string
  serviceType: string
  price: string
  image: string
  highlights: string[]
  included: string[]
  documents: string[]
}

const siteUrl = "https://bureau-immatriculation.fr"

export const serviceLandingPages = {
  cpiWw: {
    slug: "cpi-ww",
    title: "CPI WW provisoire en ligne",
    shortTitle: "CPI WW",
    eyebrow: "Immatriculation temporaire WW",
    description:
      "Obtenez un certificat provisoire d'immatriculation WW pour circuler legalement avec un vehicule importe ou en attente d'immatriculation definitive.",
    serviceType: "CPI WW Standard",
    price: "99,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Traitement rapide", "Dossier verifie", "Vehicules importes", "Suivi par email"],
    included: [
      "Controle des documents avant depot",
      "Preparation du dossier CPI WW",
      "Accompagnement jusqu'a la confirmation",
      "Information claire sur les pieces manquantes",
    ],
    documents: [
      "Carte grise ou justificatif du vehicule",
      "Acte de vente",
      "Piece d'identite",
      "Permis de conduire",
      "Justificatif de domicile",
    ],
  },
  changementAdresse: {
    slug: "changement-adresse",
    title: "Changement d'adresse carte grise",
    shortTitle: "Changement d'adresse",
    eyebrow: "Mise a jour carte grise",
    description:
      "Declarez votre nouvelle adresse sur la carte grise avec un dossier simple, controle et traite en ligne.",
    serviceType: "Changement d'adresse",
    price: "19,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Demarche en ligne", "Adresse mise a jour", "Controle dossier", "Assistance incluse"],
    included: [
      "Verification du justificatif de domicile",
      "Controle de la carte grise",
      "Depot de la demande de changement d'adresse",
      "Suivi de l'avancement du dossier",
    ],
    documents: ["Piece d'identite", "Carte grise", "Justificatif de domicile recent"],
  },
  declarationAchat: {
    slug: "declaration-achat",
    title: "Declaration d'achat de vehicule",
    shortTitle: "Declaration d'achat",
    eyebrow: "Formalite professionnelle",
    description:
      "Realisez la declaration d'achat d'un vehicule avec un accompagnement clair pour securiser la transaction.",
    serviceType: "Declaration d'achat",
    price: "19,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Declaration officielle", "Dossier controle", "Rapide", "Suivi simple"],
    included: [
      "Controle des informations vendeur et acheteur",
      "Verification des pieces du vehicule",
      "Preparation de la declaration",
      "Confirmation apres traitement",
    ],
    documents: ["Carte grise", "Certificat de cession", "Piece d'identite", "Justificatif professionnel si besoin"],
  },
  cessionVehicule: {
    slug: "cession-vehicule",
    title: "Cession de vehicule en ligne",
    shortTitle: "Cession de vehicule",
    eyebrow: "Vente ou transfert",
    description:
      "Confiez les formalites de cession de votre vehicule pour obtenir un dossier propre et conforme.",
    serviceType: "Cessions de vehicule",
    price: "19,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Vente securisee", "Formalites guidees", "Controle vendeur", "Dossier conforme"],
    included: [
      "Controle de la carte grise",
      "Verification du certificat de cession",
      "Aide a la constitution du dossier",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Acte de vente ou certificat de cession", "Piece d'identite du vendeur"],
  },
  duplicataCarteGrise: {
    slug: "duplicata-carte-grise",
    title: "Duplicata de carte grise",
    shortTitle: "Duplicata carte grise",
    eyebrow: "Perte, vol ou deterioration",
    description:
      "Demandez un duplicata de carte grise lorsque votre certificat est perdu, vole ou deteriore.",
    serviceType: "Duplicata de carte grise",
    price: "63,95 EUR TTC",
    image: "/CPI WW-carte grise.png",
    highlights: ["Carte perdue", "Carte volee", "Carte deterioree", "Dossier verifie"],
    included: [
      "Verification du motif de duplicata",
      "Controle des justificatifs",
      "Preparation de la demande",
      "Accompagnement jusqu'a validation",
    ],
    documents: ["Piece d'identite", "Justificatif de domicile", "Controle technique si concerne", "Depot de plainte ou carte deterioree si disponible"],
  },
  quitusFiscal: {
    slug: "quitus-fiscal",
    title: "Quitus fiscal vehicule importe",
    shortTitle: "Quitus fiscal",
    eyebrow: "Vehicule achete a l'etranger",
    description:
      "Preparez votre dossier de quitus fiscal pour un vehicule importe depuis l'Union europeenne.",
    serviceType: "Quitus Fiscal",
    price: "39,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Import UE", "Dossier fiscal", "Documents controles", "Accompagnement"],
    included: [
      "Liste claire des justificatifs attendus",
      "Controle de la facture ou acte de vente",
      "Verification des informations du vehicule",
      "Suivi du dossier jusqu'a obtention",
    ],
    documents: ["Carte grise etrangere", "Facture ou acte de vente", "Piece d'identite", "Justificatif de domicile", "Certificat de conformite si disponible"],
  },
  carteGriseFinaleVoitureImportee: {
    slug: "carte-grise-finale-voiture-importee",
    title: "Carte grise finale - voiture importée",
    shortTitle: "Carte grise finale importée",
    eyebrow: "Immatriculation définitive",
    description:
      "Finalisez l'immatriculation française de votre voiture importée après le WW provisoire avec un dossier contrôlé et accompagné.",
    serviceType: "Carte grise finale - voiture importée",
    price: "49,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Voiture importée", "Après WW provisoire", "Dossier vérifié", "Accompagnement complet"],
    included: [
      "Contrôle des pièces avant dépôt",
      "Vérification du quitus fiscal et du certificat de conformité",
      "Préparation du dossier de carte grise finale",
      "Suivi de la demande jusqu'à validation",
    ],
    documents: [
      "Pièce d'identité",
      "Permis de conduire",
      "Quitus fiscal",
      "Certificat WW provisoire",
      "Contrôle technique français de moins de 6 mois",
      "Assurance",
      "Justificatif de domicile",
      "Certificat de conformité",
    ],
  },
  leverImmobilisation: {
    slug: "lever-immobilisation",
    title: "Lever d'immobilisation de vehicule",
    shortTitle: "Lever d'immobilisation",
    eyebrow: "Vehicule immobilise",
    description:
      "Faites accompagner votre demande de levee d'immobilisation avec un dossier verifie et structure.",
    serviceType: "Lever d'immobilisation",
    price: "69,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Dossier sensible", "Verification des pieces", "Suivi humain", "Traitement clair"],
    included: [
      "Analyse de la fiche d'immobilisation",
      "Controle des documents du vehicule",
      "Preparation de la demande",
      "Conseils sur les elements bloquants",
    ],
    documents: ["Carte grise", "Fiche d'immobilisation", "Piece d'identite", "Justificatifs demandes selon le cas"],
  },
  successionHeritage: {
    slug: "succession-heritage",
    title: "Carte grise succession et heritage",
    shortTitle: "Succession heritage",
    eyebrow: "Changement apres succession",
    description:
      "Realisez le changement de titulaire apres succession ou heritage avec un accompagnement adapte aux dossiers familiaux.",
    serviceType: "Succession - heritage",
    price: "49,95 EUR TTC",
    image: "/CPI WW-carte grise.png",
    highlights: ["Succession", "Heritage", "Changement titulaire", "Dossier accompagne"],
    included: [
      "Verification des documents de succession",
      "Controle des pieces du nouveau titulaire",
      "Preparation du changement de carte grise",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Acte notarial ou justificatif de succession", "Acte de deces", "Piece d'identite", "Justificatif de domicile"],
  },
  transformationDeuxCinqPlaces: {
    slug: "transformation-2-5-places",
    title: "Transformation 2 places a 5 places",
    shortTitle: "2 places a 5 places",
    eyebrow: "Modification carte grise",
    description:
      "Mettez a jour la carte grise apres transformation du nombre de places assises de votre vehicule.",
    serviceType: "2 places a 5 places",
    price: "59,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Transformation vehicule", "Mise a jour carte grise", "Pieces techniques", "Dossier controle"],
    included: [
      "Controle des justificatifs techniques",
      "Verification de la carte grise actuelle",
      "Preparation du dossier de modification",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Cerfa 13750", "Controle technique", "Attestation de conformite", "Proces-verbal RTI si requis"],
  },
} satisfies Record<string, ServiceLandingPageConfig>

export const serviceLandingPageList = Object.values(serviceLandingPages)

export function buildServiceMetadata(config: ServiceLandingPageConfig): Metadata {
  const url = `${siteUrl}/${config.slug}`

  return {
    title: `${config.shortTitle} - Service en ligne`,
    description: config.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${config.shortTitle} | Bureau Immatriculation`,
      description: config.description,
      url,
      siteName: "Bureau Immatriculation",
      locale: "fr_FR",
      type: "article",
      images: [
        {
          url: config.image,
          width: 1200,
          height: 630,
          alt: config.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${config.shortTitle} | Bureau Immatriculation`,
      description: config.description,
      images: [config.image],
    },
  }
}
