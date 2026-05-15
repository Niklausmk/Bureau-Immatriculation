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
      "Obtenez un certificat provisoire d'immatriculation WW pour circuler légalement avec un véhicule importé ou en attente d'immatriculation définitive.",
    serviceType: "CPI WW Standard",
    price: "99,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Traitement rapide", "Dossier vérifié", "Véhicules importés", "Suivi par email"],
    included: [
      "Contrôle des documents avant dépôt",
      "Préparation du dossier CPI WW",
      "Accompagnement jusqu'à la confirmation",
      "Information claire sur les pièces manquantes",
    ],
    documents: [
      "Carte grise ou justificatif du véhicule",
      "Facture d'achat si le véhicule a été acheté chez un professionnel",
      "Acte de vente ou certificat de cession si le véhicule a été acheté à un particulier",
      "Pièce d'identité",
      "Permis de conduire",
      "Justificatif de domicile",
    ],
  },
  changementAdresse: {
    slug: "changement-adresse",
    title: "Changement d'adresse carte grise",
    shortTitle: "Changement d'adresse",
    eyebrow: "Mise à jour carte grise",
    description:
      "Déclarez votre nouvelle adresse sur la carte grise avec un dossier simple, contrôlé et traité en ligne.",
    serviceType: "Changement d'adresse",
    price: "29,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Démarche en ligne", "Adresse mise à jour", "Contrôle dossier", "Assistance incluse"],
    included: [
      "Vérification du justificatif de domicile",
      "Contrôle de la carte grise",
      "Dépôt de la demande de changement d'adresse",
      "Suivi de l'avancement du dossier",
    ],
    documents: ["Pièce d'identité", "Carte grise", "Justificatif de domicile récent"],
  },
  declarationAchat: {
    slug: "declaration-achat",
    title: "Déclaration d'achat de véhicule",
    shortTitle: "Déclaration d'achat",
    eyebrow: "Formalité professionnelle",
    description:
      "Réalisez la déclaration d'achat d'un véhicule avec un accompagnement clair pour sécuriser la transaction.",
    serviceType: "Déclaration d'achat",
    price: "19,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Déclaration officielle", "Dossier contrôlé", "Rapide", "Suivi simple"],
    included: [
      "Contrôle des informations vendeur et acheteur",
      "Vérification des pièces du véhicule",
      "Préparation de la déclaration",
      "Confirmation après traitement",
    ],
    documents: [
      "Carte grise barrée, datée et signée",
      "Déclaration d'achat Cerfa n°13751",
      "Pièce d'identité du dirigeant",
      "Extrait Kbis récent ou avis SIRENE/RNE mentionnant l'activité automobile",
    ],
  },
  cessionVehicule: {
    slug: "cession-vehicule",
    title: "Cession de véhicule en ligne",
    shortTitle: "Cession de véhicule",
    eyebrow: "Vente ou transfert",
    description:
      "Confiez les formalités de cession de votre véhicule pour obtenir un dossier propre et conforme.",
    serviceType: "Cessions de véhicule",
    price: "19,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Vente sécurisée", "Formalités guidées", "Contrôle vendeur", "Dossier conforme"],
    included: [
      "Contrôle de la carte grise",
      "Vérification du certificat de cession",
      "Aide à la constitution du dossier",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Acte de vente ou certificat de cession", "Pièce d'identité du vendeur"],
  },
  duplicataCarteGrise: {
    slug: "duplicata-carte-grise",
    title: "Duplicata de carte grise",
    shortTitle: "Duplicata carte grise",
    eyebrow: "Perte, vol ou détérioration",
    description:
      "Demandez un duplicata de carte grise lorsque votre certificat est perdu, volé ou détérioré.",
    serviceType: "Duplicata de carte grise",
    price: "63,95 EUR TTC",
    image: "/CPI WW-carte grise.png",
    highlights: ["Carte perdue", "Carte volée", "Carte détériorée", "Dossier vérifié"],
    included: [
      "Vérification du motif de duplicata",
      "Contrôle des justificatifs",
      "Préparation de la demande",
      "Accompagnement jusqu'à validation",
    ],
    documents: ["Pièce d'identité", "Justificatif de domicile", "Contrôle technique si concerné", "Dépôt de plainte ou carte détériorée si disponible"],
  },
  permisDeConduire: {
    slug: "permis-de-conduire",
    title: "Demande de permis de conduire en ligne",
    shortTitle: "Permis de conduire",
    eyebrow: "Demande, duplicata ou renouvellement",
    description:
      "Bureau Immatriculation vous accompagne dans la constitution et le depôt de votre dossier de permis de conduire en ligne, selon votre situation.",
    serviceType: "Permis de conduire",
    price: "49,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["5 situations guidees", "Dossier saisi sous 48h", "Pieces controlees", "Service prive independant"],
    included: [
      "Identification de la demarche adaptee a votre situation",
      "Liste des pieces a fournir selon le dossier",
      "Controle de coherence des documents transmis",
      "Saisie et depot de votre demande apres reception des pieces completes",
    ],
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Photo d'identite numerique avec code e-photo",
      "Justificatif lie a votre situation: CEPC, declaration de perte ou de vol, ancien permis, acte d'etat civil, decision administrative ou judiciaire",
      "Avis medical, tests psychotechniques, ASSR, recensement ou JAPD si necessaire",
      "Timbre fiscal de 25 EUR en cas de duplicata si applicable",
    ],
  },
  certificatConformiteCoc: {
    slug: "certificat-de-conformite-vehicule",
    title: "Certificat de conformité européen pour véhicule importé",
    shortTitle: "Certificat COC européen",
    eyebrow: "Véhicule importé UE / EEE",
    description:
      "Obtenez votre tarif immédiatement selon la marque, le type de véhicule, l’année et le pays d’origine.",
    serviceType: "Certificat de conformité européen COC",
    price: "À partir de 139 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Tarif immédiat", "Dossier éligible uniquement", "Délai estimé affiché", "Documents adaptés"],
    included: [
      "Calcul du prix public Bureau Immatriculation selon la marque",
      "Contrôle des critères d'éligibilité avant commande",
      "Liste dynamique des pièces à transmettre",
      "Commande du certificat après réception d'un dossier complet et conforme",
    ],
    documents: [
      "Carte grise étrangère complète",
      "VIN / numéro de châssis renseigné dans le formulaire",
      "Pièce d'identité selon la marque",
      "Facture d'achat ou certificat de cession selon la marque ou le type de véhicule",
    ],
  },
  ficheIdentificationVehicule: {
    slug: "fiche-identification-vehicule",
    title: "FIV - fiche d'identification du véhicule",
    shortTitle: "FIV",
    eyebrow: "Carte grise perdue ou indisponible",
    description:
      "Demandez une fiche d'identification du véhicule lorsque la carte grise est perdue, volée ou indisponible et qu'un justificatif technique est nécessaire.",
    serviceType: "FIV - fiche d'identification du véhicule",
    price: "19,95 EUR TTC",
    image: "/CPI WW-carte grise.png",
    highlights: ["Carte grise perdue", "Fiche véhicule", "Dossier vérifié", "Demande guidée"],
    included: [
      "Vérification de l'identité du demandeur",
      "Contrôle des justificatifs transmis",
      "Préparation de la demande de fiche d'identification",
      "Accompagnement jusqu'à l'obtention du document",
    ],
    documents: [
      "Pièce d'identité",
      "Justificatif de domicile",
      "Déclaration de perte ou de vol si disponible",
    ],
  },
  quitusFiscal: {
    slug: "quitus-fiscal",
    title: "Quitus fiscal véhicule importé",
    shortTitle: "Quitus fiscal",
    eyebrow: "Véhicule acheté à l'étranger",
    description:
      "Préparez votre dossier de quitus fiscal pour un véhicule importé depuis l'Union européenne.",
    serviceType: "Quitus Fiscal",
    price: "39,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Import UE", "Dossier fiscal", "Documents contrôlés", "Accompagnement"],
    included: [
      "Liste claire des justificatifs attendus",
      "Contrôle de la facture ou acte de vente",
      "Vérification des informations du véhicule",
      "Suivi du dossier jusqu'à obtention",
    ],
    documents: ["Carte grise étrangère", "Facture ou acte de vente", "Pièce d'identité", "Justificatif de domicile", "Certificat de conformité si disponible"],
  },
  carteGriseFinaleVoitureImportee: {
    slug: "carte-grise-finale-voiture-importee",
    title: "Carte grise définitive",
    shortTitle: "Carte grise définitive",
    eyebrow: "Immatriculation définitive",
    description:
      "Finalisez l'immatriculation française de votre voiture importée après le WW provisoire avec un dossier contrôlé et accompagné.",
    serviceType: "Carte grise définitive",
    price: "49,95 EUR TTC",
    image: "/european-car-registration-office-professional.jpg",
    highlights: ["Voiture importée", "Après WW provisoire", "Dossier vérifié", "Accompagnement complet"],
    included: [
      "Contrôle des pièces avant dépôt",
      "Vérification du quitus fiscal et du certificat de conformité",
      "Préparation du dossier de carte grise définitive",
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
    title: "Lever d'immobilisation de véhicule",
    shortTitle: "Lever d'immobilisation",
    eyebrow: "Véhicule immobilisé",
    description:
      "Faites accompagner votre demande de levée d'immobilisation avec un dossier vérifié et structuré.",
    serviceType: "Lever d'immobilisation",
    price: "69,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Dossier sensible", "Vérification des pièces", "Suivi humain", "Traitement clair"],
    included: [
      "Analyse de la fiche d'immobilisation",
      "Contrôle des documents du véhicule",
      "Préparation de la demande",
      "Conseils sur les éléments bloquants",
    ],
    documents: ["Carte grise", "Fiche d'immobilisation", "Pièce d'identité", "Justificatifs demandés selon le cas"],
  },
  successionHeritage: {
    slug: "succession-heritage",
    title: "Carte grise succession et héritage",
    shortTitle: "Succession héritage",
    eyebrow: "Changement après succession",
    description:
      "Réalisez le changement de titulaire après succession ou héritage avec un accompagnement adapté aux dossiers familiaux.",
    serviceType: "Succession - héritage",
    price: "49,95 EUR TTC",
    image: "/CPI WW-carte grise.png",
    highlights: ["Succession", "Héritage", "Changement titulaire", "Dossier accompagné"],
    included: [
      "Vérification des documents de succession",
      "Contrôle des pièces du nouveau titulaire",
      "Préparation du changement de carte grise",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Acte notarial ou justificatif de succession", "Acte de décès", "Pièce d'identité", "Justificatif de domicile"],
  },
  transformationDeuxCinqPlaces: {
    slug: "transformation-2-5-places",
    title: "Transformation 2 places à 5 places",
    shortTitle: "2 places à 5 places",
    eyebrow: "Modification carte grise",
    description:
      "Mettez à jour la carte grise après transformation du nombre de places assises de votre véhicule.",
    serviceType: "2 places à 5 places",
    price: "59,95 EUR TTC",
    image: "/elegant-modern-car-registration-office-with-profes.jpg",
    highlights: ["Transformation véhicule", "Mise à jour carte grise", "Pièces techniques", "Dossier contrôlé"],
    included: [
      "Contrôle des justificatifs techniques",
      "Vérification de la carte grise actuelle",
      "Préparation du dossier de modification",
      "Suivi de la demande",
    ],
    documents: ["Carte grise", "Cerfa 13750", "Contrôle technique", "Attestation de conformité", "Procès-verbal RTI si requis"],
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
