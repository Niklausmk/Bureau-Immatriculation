export type NewsArticleSection = {
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

export type NewsArticleLink = {
  label: string
  href: string
}

export type NewsArticle = {
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  h1: string
  category: string
  dateLabel: string
  datePublished: string
  dateModified: string
  excerpt: string
  intro: string[]
  takeaways: string[]
  sections: NewsArticleSection[]
  internalLinks: NewsArticleLink[]
  sourceLinks: NewsArticleLink[]
}

const independentDisclaimer =
  "Bureau Immatriculation est un service privé indépendant de l'ANTS, de France Titres et de l'administration. Vous pouvez effectuer vos démarches directement auprès des organismes officiels lorsque le téléservice est disponible."

export const newsArticles: NewsArticle[] = [
  {
    slug: "dossier-carte-grise-bloque",
    title: "Dossier carte grise en ligne bloqué : causes fréquentes et vérifications utiles",
    metaTitle: "Dossier carte grise bloqué : causes et vérifications",
    metaDescription:
      "Votre dossier carte grise reste en instruction ? Découvrez les causes fréquentes : pièces, cession, contrôle technique, adresse, paiement et import.",
    h1: "Pourquoi un dossier de carte grise peut rester bloqué ?",
    category: "Carte grise",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les points à contrôler lorsqu'une demande de carte grise reste en instruction ou nécessite une pièce complémentaire.",
    intro: [
      "Un dossier de carte grise peut rester en instruction pour des raisons très différentes : pièce manquante, document illisible, cession non enregistrée, contrôle technique non adapté ou incohérence entre les informations saisies.",
      "L'objectif n'est pas de promettre un délai de validation, mais de comprendre les vérifications utiles avant de relancer, compléter ou redéposer une demande.",
      independentDisclaimer,
    ],
    takeaways: [
      "Un dossier en instruction ne signifie pas forcément qu'il est refusé.",
      "Les causes les plus fréquentes concernent les documents, l'identité, l'adresse, la cession ou le contrôle technique.",
      "Pour un véhicule importé, les justificatifs fiscaux, douaniers ou techniques peuvent allonger l'analyse.",
      "Aucun délai administratif ne doit être présenté comme garanti.",
    ],
    sections: [
      {
        title: "Que signifie un dossier carte grise en instruction ?",
        paragraphs: [
          "L'instruction correspond à l'analyse du dossier par le service compétent. Elle ne doit pas être confondue avec la fabrication du titre ou son envoi postal.",
          "Selon la situation, l'administration peut demander une pièce complémentaire, vérifier une information ou bloquer la suite du traitement tant qu'un document n'est pas conforme.",
        ],
      },
      {
        title: "Les causes fréquentes d'un blocage",
        paragraphs: [
          "Les blocages les plus courants viennent rarement d'un seul élément. Il faut vérifier la cohérence globale du dossier : titulaire, vendeur, véhicule, adresse, documents et paiement.",
        ],
        bullets: [
          "Pièce d'identité ou justificatif de domicile illisible, expiré ou incomplet.",
          "Certificat de cession absent, mal rempli ou incohérent avec l'ancienne carte grise.",
          "Contrôle technique non valide, trop ancien ou non adapté à la catégorie du véhicule.",
          "Adresse incomplète, nom absent de la boîte aux lettres ou justificatif au mauvais nom.",
          "Paiement, taxe régionale ou redevance non finalisé.",
          "Pour un véhicule importé : quitus fiscal, certificat 846 A, COC ou carte grise étrangère incomplet.",
        ],
      },
      {
        title: "Les vérifications à faire avant de redéposer une demande",
        bullets: [
          "Comparer le nom du demandeur avec les documents fournis.",
          "Contrôler le numéro VIN, l'immatriculation et les informations de l'ancienne carte grise.",
          "Vérifier que la cession a bien été déclarée ou que le vendeur peut fournir les éléments nécessaires.",
          "S'assurer que l'adresse est complète : bâtiment, étage, appartement, lieu-dit si nécessaire.",
          "Regrouper les justificatifs spécifiques avant de redémarrer une démarche import.",
        ],
      },
      {
        title: "Que faire si la carte grise comporte une erreur ?",
        paragraphs: [
          "Une erreur sur un titre reçu ne se traite pas comme un simple dossier en attente. Il faut identifier si l'erreur concerne l'identité, l'adresse, le véhicule ou une caractéristique technique.",
          "Certaines informations peuvent demander une correction spécifique, tandis que d'autres nécessitent une nouvelle démarche ou un justificatif complémentaire.",
        ],
      },
      {
        title: "Se faire accompagner sans confondre service privé et site officiel",
        paragraphs: [
          "Bureau Immatriculation peut vous aider à préparer un dossier cohérent, à identifier les pièces manquantes et à déposer une demande complète. Cet accompagnement est payant et distinct des téléservices officiels.",
        ],
      },
    ],
    internalLinks: [
      { label: "Carte grise en ligne", href: "/carte-grise" },
      { label: "Changement d'adresse", href: "/changement-adresse" },
      { label: "Carte grise définitive véhicule importé", href: "/carte-grise-finale-voiture-importee" },
    ],
    sourceLinks: [
      { label: "Service-Public : immatriculer un véhicule d'occasion", href: "https://www.service-public.fr/particuliers/vosdroits/F1050" },
      { label: "Service-Public : carte grise et démarches associées", href: "https://www.service-public.fr/particuliers/vosdroits/N367" },
    ],
  },
  {
    slug: "changement-adresse-etiquette-nouveau-certificat",
    title: "Changement d'adresse carte grise : étiquette ou nouveau certificat ?",
    metaTitle: "Changement d'adresse carte grise : étiquette ou nouveau titre",
    metaDescription:
      "Comprenez quand un changement d'adresse entraîne une simple étiquette ou un nouveau certificat d'immatriculation.",
    h1: "Changement d'adresse : quand reçoit-on une étiquette ou une nouvelle carte grise ?",
    category: "Changement d'adresse",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "SIV, ancien format FNI, 4e changement d'adresse : les cas où l'administration envoie une étiquette ou un nouveau titre.",
    intro: [
      "Après un déménagement, l'adresse du certificat d'immatriculation doit être mise à jour. Selon le format de l'immatriculation et le nombre de changements déjà effectués, l'administration peut envoyer une simple étiquette ou produire un nouveau certificat.",
      "Cette différence est importante pour anticiper les frais éventuels, les délais postaux et les conséquences sur les plaques.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le changement d'adresse doit généralement être effectué dans le mois qui suit le déménagement.",
      "Au format SIV, les trois premiers changements donnent en principe lieu à une étiquette.",
      "Au 4e changement ou pour un ancien format FNI, un nouveau certificat peut être édité.",
      "L'adresse doit être complète et cohérente avec la boîte aux lettres.",
    ],
    sections: [
      {
        title: "Le changement d'adresse est-il obligatoire ?",
        paragraphs: [
          "La carte grise doit indiquer l'adresse actuelle du titulaire principal. En cas de déménagement, le titulaire doit demander la mise à jour dans le délai prévu par les textes officiels.",
          "La démarche peut être réalisée via le téléservice officiel ou avec l'aide d'un professionnel habilité ou d'un service privé d'accompagnement.",
        ],
      },
      {
        title: "Quand reçoit-on une simple étiquette ?",
        paragraphs: [
          "Pour un véhicule immatriculé au format SIV, c'est-à-dire avec une plaque de type AA-123-AA, les premiers changements d'adresse conduisent généralement à l'envoi d'une étiquette à coller sur le certificat d'immatriculation.",
        ],
        bullets: [
          "1er changement d'adresse : étiquette.",
          "2e changement d'adresse : étiquette.",
          "3e changement d'adresse : étiquette.",
          "L'étiquette doit être collée proprement à l'emplacement prévu sur le titre.",
        ],
      },
      {
        title: "Quand reçoit-on une nouvelle carte grise ?",
        paragraphs: [
          "Un nouveau certificat peut être nécessaire au 4e changement d'adresse ou lorsque le véhicule est encore immatriculé dans l'ancien format FNI.",
          "Dans le cas d'un ancien format, la démarche peut aussi entraîner l'attribution d'un nouveau numéro au format SIV, ce qui peut impliquer de nouvelles plaques.",
        ],
      },
      {
        title: "Pourquoi l'adresse doit être très complète ?",
        bullets: [
          "Indiquer le bâtiment, l'étage, l'appartement ou le lieu-dit si ces informations sont nécessaires.",
          "Vérifier que le nom du titulaire figure bien sur la boîte aux lettres.",
          "Éviter les abréviations ou informations incohérentes avec le justificatif de domicile.",
          "Ne pas compter sur un suivi automatique du courrier pour recevoir l'étiquette ou le titre.",
        ],
      },
      {
        title: "Accompagnement par Bureau Immatriculation",
        paragraphs: [
          "Bureau Immatriculation peut vous accompagner dans la préparation de la demande et la vérification des justificatifs. Le service est privé, payant et indépendant des plateformes officielles.",
        ],
      },
    ],
    internalLinks: [
      { label: "Faire un changement d'adresse", href: "/changement-adresse" },
      { label: "Carte grise en ligne", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : changer l'adresse sur son certificat d'immatriculation", href: "https://www.service-public.fr/particuliers/vosdroits/F12118" },
      { label: "Service-Public : choisir son adresse sur la carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F34300" },
    ],
  },
  {
    slug: "carte-grise-perdue-volee-deterioree",
    title: "Carte grise perdue, volée ou abîmée : quelles différences pour le duplicata ?",
    metaTitle: "Carte grise perdue, volée ou abîmée : duplicata",
    metaDescription:
      "Perte, vol ou détérioration de carte grise : comprenez les différences, les documents utiles et les cas particuliers.",
    h1: "Perte, vol ou détérioration : quelle démarche pour un duplicata ?",
    category: "Duplicata",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Le duplicata n'est pas préparé de la même manière selon que la carte grise est perdue, volée ou détériorée.",
    intro: [
      "Une carte grise perdue, volée ou détériorée peut nécessiter une demande de duplicata. Le nouveau titre a la même valeur que l'original, mais les justificatifs varient selon la situation.",
      "La différence entre perte, vol et détérioration est importante, notamment pour la déclaration de vol, le contrôle technique ou le cas d'un véhicule en leasing.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le duplicata a la même valeur que l'original.",
      "En cas de vol, une déclaration auprès des autorités est nécessaire.",
      "Si l'ancienne carte grise est retrouvée après la demande, elle est invalidée.",
      "Pour un véhicule en leasing, l'organisme propriétaire doit être impliqué.",
    ],
    sections: [
      {
        title: "Duplicata de carte grise : définition simple",
        paragraphs: [
          "Le duplicata remplace le certificat d'immatriculation original lorsque celui-ci est perdu, volé ou détérioré. Le nouveau titre porte une mention de duplicata.",
          "Sa validité dure tant qu'aucune modification ne nécessite une nouvelle démarche, par exemple un changement de titulaire ou une modification technique.",
        ],
      },
      {
        title: "Carte grise perdue : que faut-il vérifier ?",
        bullets: [
          "Identifier le titulaire ou le cotitulaire autorisé à effectuer la demande.",
          "Prévoir un justificatif d'identité et, selon le véhicule, un contrôle technique valide.",
          "Vérifier les informations du véhicule avant de valider la demande.",
          "Ne pas utiliser l'ancienne carte grise si elle est retrouvée après lancement du duplicata.",
        ],
      },
      {
        title: "Carte grise volée : la déclaration de vol avant la demande",
        paragraphs: [
          "En cas de vol, la déclaration auprès d'un commissariat ou d'une gendarmerie est une étape essentielle. Le procès-verbal peut être demandé dans le dossier.",
          "Si le vol a eu lieu à l'étranger, il faut le déclarer aux autorités locales puis effectuer les démarches nécessaires au retour en France.",
        ],
      },
      {
        title: "Carte grise détériorée : quand refaire le titre ?",
        paragraphs: [
          "Un certificat abîmé, illisible ou incomplet peut empêcher certaines démarches. La demande de duplicata permet alors d'obtenir un titre lisible et exploitable.",
          "Il est utile de conserver une copie du titre détérioré pendant la préparation du dossier, surtout si certaines informations restent visibles.",
        ],
      },
      {
        title: "Leasing, cotitulaire, mandataire : les cas particuliers",
        bullets: [
          "Pour un véhicule en leasing, l'organisme propriétaire doit être informé.",
          "Un cotitulaire peut être concerné selon les informations figurant sur le titre.",
          "Un mandataire peut agir avec un mandat signé.",
          "Les documents doivent correspondre au titulaire réel du certificat.",
        ],
      },
    ],
    internalLinks: [
      { label: "Demander un duplicata", href: "/duplicata-carte-grise" },
      { label: "Carte grise en ligne", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : perte, vol ou détérioration de la carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F1726" },
      { label: "Service-Public : carte grise perdue puis retrouvée", href: "https://www.service-public.fr/particuliers/vosdroits/F34796" },
    ],
  },
  {
    slug: "code-cession-certificat-cession-simplimmat",
    title: "Code de cession, certificat de cession et Simplimmat : ne pas les confondre",
    metaTitle: "Code de cession, certificat de cession, Simplimmat",
    metaDescription:
      "Comprenez la différence entre code de cession, certificat de cession, déclaration de vente et application Simplimmat.",
    h1: "Code de cession, certificat de cession, Simplimmat : ne pas les confondre",
    category: "Vente et cession",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Un guide clair pour distinguer le document signé, le code transmis, la déclaration administrative et l'application officielle.",
    intro: [
      "Lors d'une vente ou d'un don de véhicule, plusieurs notions se ressemblent : certificat de cession, code de cession, déclaration de cession et Simplimmat. Les confondre peut bloquer l'acheteur au moment de demander sa carte grise.",
      "Chaque élément a un rôle précis dans la chaîne administrative entre le vendeur, l'acheteur et l'administration.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le certificat de cession est le document signé entre vendeur et acheteur.",
      "Le code de cession est généré après la déclaration en ligne par le vendeur.",
      "La déclaration de cession doit être réalisée dans le délai prévu après la vente.",
      "Simplimmat simplifie certains cas, mais ne couvre pas tous les véhicules.",
    ],
    sections: [
      {
        title: "Le certificat de cession : le document signé",
        paragraphs: [
          "Le certificat de cession formalise la vente ou le don du véhicule. Il contient les informations du vendeur, de l'acheteur, du véhicule et la date de la transaction.",
          "Il doit être conservé par les parties, car il peut être demandé en cas de contestation ou de blocage administratif.",
        ],
      },
      {
        title: "Le code de cession : à quoi sert-il ?",
        paragraphs: [
          "Le code de cession est transmis à l'acheteur après la déclaration de cession réalisée par le vendeur sur le téléservice officiel.",
          "Il facilite la demande de nouvelle carte grise, mais l'absence de code ne signifie pas forcément que toute démarche est impossible. Il faut alors vérifier les alternatives prévues par le téléservice ou par un professionnel habilité.",
        ],
      },
      {
        title: "La déclaration de cession : obligation du vendeur",
        paragraphs: [
          "Le vendeur doit déclarer la vente ou le don du véhicule. Cette déclaration protège notamment le vendeur contre les conséquences administratives d'une utilisation du véhicule après la cession.",
          "Si elle n'est pas enregistrée, l'acheteur peut rencontrer des difficultés pour mettre le certificat d'immatriculation à son nom.",
        ],
      },
      {
        title: "Simplimmat : utile, mais pas pour tous les véhicules",
        paragraphs: [
          "Simplimmat permet au vendeur et à l'acheteur de réaliser ensemble certaines démarches depuis l'application officielle. Elle est pratique lorsque le véhicule et la situation entrent dans son périmètre.",
          "L'application ne concerne pas tous les formats d'immatriculation ni toutes les catégories de véhicules. Il faut donc vérifier l'éligibilité avant de compter uniquement sur cette solution.",
        ],
      },
      {
        title: "Acheteur bloqué : les vérifications avant de demander la carte grise",
        bullets: [
          "Carte grise barrée, datée et signée correctement.",
          "Certificat de cession cohérent avec l'identité du vendeur.",
          "Déclaration de cession enregistrée ou justificatifs permettant de poursuivre la démarche.",
          "Certificat de situation administrative remis avant la vente.",
          "Contrôle technique valide si le véhicule y est soumis.",
        ],
      },
    ],
    internalLinks: [
      { label: "Cession de véhicule", href: "/cession-vehicule" },
      { label: "Carte grise changement de titulaire", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : vendre ou donner son véhicule", href: "https://www.service-public.fr/particuliers/vosdroits/F1707" },
      { label: "Service-Public : application Simplimmat", href: "https://www.service-public.fr/particuliers/vosdroits/R66200" },
      { label: "France Titres / ANTS : Simplimmat", href: "https://immatriculation.ants.gouv.fr/" },
    ],
  },
  {
    slug: "cpi-ww-validite-usages-limites",
    title: "CPI WW : validité, usages et limites avant la carte grise définitive",
    metaTitle: "CPI WW : validité, usages et limites",
    metaDescription:
      "Comprenez la durée d'un CPI WW, ses usages, ses limites de circulation et les documents à anticiper avant la carte grise définitive.",
    h1: "CPI WW : dans quels cas l'utiliser et quelles limites connaître ?",
    category: "Import et WW",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "CPI classique, CPI WW, circulation en France ou à l'étranger : les règles à connaître sans promesse de délai.",
    intro: [
      "Le CPI WW est souvent utilisé lorsqu'un véhicule importé ne peut pas encore recevoir sa carte grise définitive, par exemple parce que certains documents sont en cours d'obtention.",
      "Il ne faut pas le confondre avec le CPI classique délivré pendant l'attente d'un certificat d'immatriculation définitif déjà engagé.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le CPI classique permet de circuler en France pendant 1 mois en attendant le titre définitif.",
      "Le CPI WW standard est valable 2 mois selon la fiche Service-Public vérifiée le 1er août 2025.",
      "Le CPI WW peut être prolongé automatiquement une seule fois pour la même durée si le titre définitif n'est pas encore délivré.",
      "La circulation à l'étranger avec un CPI WW dépend de l'accord du pays concerné.",
    ],
    sections: [
      {
        title: "CPI et CPI WW : quelles différences ?",
        paragraphs: [
          "Le CPI classique est fourni lorsqu'une demande d'immatriculation est en cours et que le numéro définitif du véhicule est déjà attribué. Il permet de circuler en France pendant l'attente du certificat définitif.",
          "Le CPI WW concerne notamment certains véhicules achetés à l'étranger, certains véhicules destinés à l'exportation ou des situations où des documents ne sont pas encore disponibles.",
        ],
      },
      {
        title: "Dans quels cas demander un CPI WW ?",
        bullets: [
          "Véhicule neuf ou d'occasion acheté à l'étranger dont le dossier est en cours d'examen.",
          "Justificatif fiscal, technique ou de contrôle pas encore disponible.",
          "Véhicule destiné à l'exportation.",
          "Situation provisoire spécifique prévue par la réglementation.",
        ],
      },
      {
        title: "Quelle est la durée de validité d'un CPI WW ?",
        paragraphs: [
          "La fiche Service-Public indique qu'un CPI WW standard a une durée de validité de 2 mois. Elle précise également qu'il peut être prolongé automatiquement pour la même durée une seule fois si le certificat d'immatriculation définitif n'est pas encore délivré.",
          "Cette information doit être vérifiée régulièrement, car les règles et téléservices peuvent évoluer. Il ne faut pas promettre une obtention immédiate ou un délai administratif garanti.",
        ],
      },
      {
        title: "Peut-on circuler à l'étranger avec un CPI WW ?",
        paragraphs: [
          "Un CPI WW français peut permettre la circulation de certains véhicules en France et à l'étranger, mais sa validité hors de France dépend de l'accord du pays dans lequel vous circulez.",
          "Avant de traverser une frontière, il est prudent de vérifier les règles du pays concerné, notamment auprès des autorités consulaires, douanières ou administratives compétentes.",
        ],
      },
      {
        title: "CPI WW et carte grise définitive : les pièces à anticiper",
        bullets: [
          "Quitus fiscal pour un véhicule acheté dans un autre pays de l'Union européenne.",
          "Certificat 846 A pour certains véhicules importés hors Union européenne.",
          "COC, attestation d'identification ou autre justificatif technique selon la situation.",
          "Contrôle technique valide si le véhicule y est soumis.",
          "Carte grise étrangère complète et cohérente.",
        ],
      },
    ],
    internalLinks: [
      { label: "Demande de CPI WW", href: "/cpi-ww" },
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "Carte grise définitive import", href: "/carte-grise-finale-voiture-importee" },
    ],
    sourceLinks: [
      { label: "Service-Public : qu'est-ce que le CPI ?", href: "https://www.service-public.fr/particuliers/vosdroits/F16542" },
      { label: "France Titres / ANTS : circulation provisoire WW", href: "https://immatriculation.ants.gouv.fr/" },
    ],
  },
  {
    slug: "permis-perdu-vole-deteriore",
    title: "Permis perdu, volé ou détérioré : quelles démarches selon votre situation ?",
    metaTitle: "Permis perdu, volé ou détérioré : démarches",
    metaDescription:
      "Permis de conduire perdu, volé ou détérioré : documents, e-photo, timbre fiscal, ADCS et erreurs fréquentes.",
    h1: "Permis perdu, volé ou détérioré : quelle démarche selon votre situation ?",
    category: "Permis de conduire",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les différences entre perte, vol et détérioration du permis, avec les documents à préparer avant la demande.",
    intro: [
      "La demande de renouvellement d'un permis de conduire ne se prépare pas de la même façon selon qu'il est perdu, volé ou détérioré.",
      "Les justificatifs, le timbre fiscal, l'e-photo et l'attestation de droits à conduire sécurisé peuvent varier selon la situation.",
      independentDisclaimer,
    ],
    takeaways: [
      "En cas de perte ou de vol, un timbre fiscal peut être demandé.",
      "Le vol doit être déclaré auprès des autorités compétentes.",
      "L'e-photo doit être conforme et exploitable par le téléservice.",
      "L'ADCS peut justifier temporairement les droits à conduire dans certaines situations.",
    ],
    sections: [
      {
        title: "Permis perdu, volé, détérioré : choisir la bonne situation",
        paragraphs: [
          "La perte correspond à un titre introuvable. Le vol suppose une déclaration auprès des autorités. La détérioration concerne un titre encore disponible mais abîmé, illisible ou inutilisable.",
          "Choisir la mauvaise situation peut entraîner une demande de complément ou un ralentissement du traitement.",
        ],
      },
      {
        title: "Quels documents préparer ?",
        bullets: [
          "Pièce d'identité en cours de validité.",
          "Justificatif de domicile adapté à la situation.",
          "Photo-signature numérique ou e-photo conforme.",
          "Timbre fiscal en cas de perte ou de vol lorsque demandé.",
          "Permis détérioré recto verso si le titre est encore en votre possession.",
        ],
      },
      {
        title: "ADCS, récépissé, attestation : peut-on conduire en attendant ?",
        paragraphs: [
          "L'attestation de droits à conduire sécurisé, souvent appelée ADCS, peut permettre de justifier temporairement les droits à conduire selon le dossier et les informations affichées dans le téléservice.",
          "Elle ne doit pas être confondue avec le permis définitif. Ses conditions d'utilisation, sa durée et sa validité à l'étranger doivent être vérifiées.",
        ],
      },
      {
        title: "Suivi de la demande et envoi du permis",
        paragraphs: [
          "Après validation, le titre est fabriqué puis envoyé selon les modalités prévues par l'administration. Le délai peut varier selon la conformité du dossier et le volume de demandes.",
          "Une adresse incomplète ou une boîte aux lettres mal identifiée peut compliquer la réception du courrier.",
        ],
      },
      {
        title: "Les erreurs fréquentes qui ralentissent un dossier permis",
        bullets: [
          "E-photo trop ancienne, non conforme ou déjà utilisée dans de mauvaises conditions.",
          "Justificatif de domicile au mauvais nom ou incomplet.",
          "Déclaration de vol absente lorsque la situation l'exige.",
          "Mauvaise catégorie de demande sélectionnée.",
          "Cas particulier d'un permis poids lourd ou soumis à visite médicale non anticipé.",
        ],
      },
    ],
    internalLinks: [
      { label: "Demande de permis de conduire", href: "/permis-de-conduire" },
      { label: "Services Bureau Immatriculation", href: "/services" },
    ],
    sourceLinks: [
      { label: "Service-Public : timbre fiscal pour permis perdu ou volé", href: "https://www.service-public.fr/particuliers/vosdroits/F34118" },
      { label: "Service-Public : renouvellement permis perdu ou volé", href: "https://www.service-public.fr/particuliers/vosdroits/R42947" },
      { label: "France Titres / ANTS : permis de conduire", href: "https://permisdeconduire.ants.gouv.fr/" },
    ],
  },
]

export const publishedNewsArticles = newsArticles

export function getNewsArticle(slug: string) {
  return newsArticles.find((article) => article.slug === slug)
}
