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
  {
    slug: "changement-adresse-carte-grise-impossible",
    title: "Changement d'adresse carte grise impossible : que vérifier ?",
    metaTitle: "Changement d'adresse carte grise impossible : vérifications",
    metaDescription:
      "Votre changement d'adresse carte grise ne passe pas ? Vérifiez adresse, justificatif, boîte aux lettres, format d'immatriculation et titulaire.",
    h1: "Changement d'adresse carte grise impossible : les causes fréquentes",
    category: "Changement d'adresse",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les points à contrôler lorsqu'une demande de changement d'adresse est bloquée ou demande une correction.",
    intro: [
      "Un changement d'adresse de carte grise peut être refusé, bloqué ou retardé si l'adresse, le justificatif de domicile ou les informations du titulaire ne sont pas cohérents.",
      "Avant de relancer une demande, il est utile de vérifier les éléments simples qui provoquent le plus souvent une demande de complément.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le changement d'adresse doit être demandé dans le délai prévu après le déménagement.",
      "L'adresse saisie doit correspondre au justificatif de domicile.",
      "Le nom du titulaire doit permettre la bonne distribution du courrier.",
      "Un ancien format d'immatriculation ou un 4e changement peut entraîner un nouveau certificat.",
    ],
    sections: [
      {
        title: "Vérifier l'adresse saisie",
        paragraphs: [
          "Une adresse trop courte ou différente du justificatif peut bloquer la demande. Il faut saisir l'adresse complète, sans oublier les compléments indispensables à la distribution.",
        ],
        bullets: [
          "Numéro, voie, bâtiment, étage ou appartement si nécessaire.",
          "Lieu-dit ou complément d'adresse quand il figure sur le justificatif.",
          "Code postal et commune exacts.",
          "Nom du titulaire visible sur la boîte aux lettres.",
        ],
      },
      {
        title: "Contrôler le justificatif de domicile",
        paragraphs: [
          "Le justificatif doit être lisible, récent et cohérent avec le titulaire ou la situation d'hébergement. Un document au mauvais nom peut nécessiter des pièces complémentaires.",
        ],
        bullets: [
          "Adresse identique ou clairement compatible avec celle saisie.",
          "Nom et prénom cohérents avec le demandeur.",
          "Document complet, non coupé et lisible.",
          "Attestation d'hébergement et pièce de l'hébergeant si la situation l'exige.",
        ],
      },
      {
        title: "Comprendre le format de l'immatriculation",
        paragraphs: [
          "Pour un véhicule au format SIV, les premiers changements d'adresse donnent généralement lieu à une étiquette. Pour un ancien format FNI ou un 4e changement, un nouveau certificat peut être nécessaire.",
          "Cette différence peut créer une confusion si l'utilisateur attend une simple étiquette alors que la démarche déclenche une édition de titre.",
        ],
      },
      {
        title: "Les erreurs qui ralentissent souvent la demande",
        bullets: [
          "Adresse saisie avec une abréviation différente du justificatif.",
          "Justificatif au nom d'un conjoint, parent ou hébergeant sans document complémentaire.",
          "Titulaire différent de la personne qui réalise la démarche.",
          "Carte grise déjà concernée par plusieurs changements d'adresse.",
          "Ancienne immatriculation nécessitant une bascule au format SIV.",
        ],
      },
      {
        title: "Quand demander de l'aide ?",
        paragraphs: [
          "Si la demande bloque malgré des documents corrects, un accompagnement peut aider à identifier l'incohérence avant un nouveau dépôt. Bureau Immatriculation intervient comme service privé d'accompagnement, distinct des téléservices officiels.",
        ],
      },
    ],
    internalLinks: [
      { label: "Changement d'adresse carte grise", href: "/changement-adresse" },
      { label: "Étiquette ou nouveau certificat", href: "/actualites/changement-adresse-etiquette-nouveau-certificat" },
      { label: "Carte grise en ligne", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : changer l'adresse sur son certificat d'immatriculation", href: "https://www.service-public.fr/particuliers/vosdroits/F12118" },
      { label: "Service-Public : choisir son adresse sur la carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F34300" },
    ],
  },
  {
    slug: "duplicata-carte-grise-leasing-cotitulaire-mandat",
    title: "Duplicata carte grise : leasing, cotitulaire, mandat",
    metaTitle: "Duplicata carte grise : leasing, cotitulaire, mandat",
    metaDescription:
      "Qui peut demander un duplicata de carte grise ? Comprendre titulaire, cotitulaire, leasing, organisme propriétaire et mandat.",
    h1: "Qui peut demander un duplicata de carte grise ?",
    category: "Duplicata",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Titulaire, cotitulaire, leasing, mandataire : les cas particuliers à vérifier avant une demande de duplicata.",
    intro: [
      "Une demande de duplicata ne peut pas être faite par n'importe qui. Le demandeur doit avoir un lien avec le certificat d'immatriculation ou disposer d'un mandat adapté.",
      "Les cas de leasing, de cotitulaire ou de mandataire sont fréquents et peuvent bloquer une demande si les documents ne sont pas préparés correctement.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le titulaire ou le cotitulaire peut demander un duplicata.",
      "Un mandataire peut intervenir avec un mandat signé.",
      "En leasing, l'organisme propriétaire doit être informé ou impliqué.",
      "Les justificatifs doivent correspondre au titulaire indiqué sur le certificat.",
    ],
    sections: [
      {
        title: "Le cas simple : titulaire ou cotitulaire",
        paragraphs: [
          "Lorsque la carte grise est perdue, volée ou détériorée, la demande est en principe réalisée par le titulaire ou par un cotitulaire figurant sur le certificat d'immatriculation.",
          "Il faut donc vérifier l'identité exacte indiquée sur le titre avant de préparer les justificatifs.",
        ],
      },
      {
        title: "Le cas du leasing ou de la LOA",
        paragraphs: [
          "Pour un véhicule acheté en leasing ou en location avec option d'achat, la carte grise peut être au nom de l'organisme propriétaire. L'utilisateur du véhicule ne peut pas toujours agir seul.",
          "Il faut généralement signaler la perte, le vol ou la détérioration à l'organisme concerné. Celui-ci peut effectuer la démarche ou fournir un mandat permettant de la réaliser.",
        ],
      },
      {
        title: "Le mandat : quand un tiers intervient",
        paragraphs: [
          "Un professionnel ou un tiers peut être mandaté pour effectuer certaines formalités d'immatriculation. Le mandat doit être signé et cohérent avec le dossier.",
          "Le formulaire Cerfa 13757 est le mandat administratif utilisé pour les formalités d'immatriculation auprès d'un professionnel habilité.",
        ],
      },
      {
        title: "Documents à vérifier avant de commencer",
        bullets: [
          "Identité du titulaire ou du cotitulaire.",
          "Justificatif d'identité lisible.",
          "Contrôle technique valide si le véhicule y est soumis.",
          "Déclaration de vol lorsque le titre a été volé.",
          "Mandat signé si un tiers ou un professionnel intervient.",
          "Accord ou mandat de l'organisme propriétaire en cas de leasing.",
        ],
      },
      {
        title: "Erreurs fréquentes",
        bullets: [
          "Demande réalisée par l'utilisateur du véhicule alors que le propriétaire est un organisme de financement.",
          "Mandat absent, incomplet ou signé par la mauvaise personne.",
          "Justificatif au nom d'une personne qui ne figure pas sur la carte grise.",
          "Confusion entre perte, vol et détérioration.",
        ],
      },
    ],
    internalLinks: [
      { label: "Demander un duplicata", href: "/duplicata-carte-grise" },
      { label: "Perte, vol ou détérioration", href: "/actualites/carte-grise-perdue-volee-deterioree" },
    ],
    sourceLinks: [
      { label: "Service-Public : perte, vol ou détérioration de la carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F1726" },
      { label: "Service-Public : mandat Cerfa 13757*03", href: "https://www.service-public.fr/particuliers/vosdroits/R1137" },
    ],
  },
  {
    slug: "declaration-cession-oubliee-bloquee",
    title: "Déclaration de cession oubliée ou bloquée : que faire ?",
    metaTitle: "Déclaration de cession oubliée ou bloquée : que faire",
    metaDescription:
      "Vendeur absent, code de cession perdu, cession non enregistrée : les vérifications utiles quand une vente de véhicule bloque.",
    h1: "Cession non déclarée : conséquences pour le vendeur et l'acheteur",
    category: "Vente et cession",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Que vérifier lorsqu'une déclaration de cession n'a pas été enregistrée ou bloque la carte grise de l'acheteur.",
    intro: [
      "Après la vente ou le don d'un véhicule, la déclaration de cession est une étape importante. Si elle est oubliée ou mal enregistrée, le vendeur et l'acheteur peuvent tous les deux rencontrer des difficultés.",
      "L'acheteur peut être bloqué pour demander la carte grise, tandis que le vendeur peut rester associé administrativement au véhicule.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le vendeur doit déclarer la cession dans le délai prévu après la vente.",
      "Le code de cession facilite la démarche de l'acheteur, mais il n'est pas le certificat de cession.",
      "Une carte grise mal barrée ou une cession incohérente peut ralentir le dossier.",
      "Simplimmat peut éviter certaines erreurs lorsque la situation est éligible.",
    ],
    sections: [
      {
        title: "Pourquoi la déclaration de cession est importante",
        paragraphs: [
          "La déclaration de cession informe l'administration que le véhicule a été vendu ou donné. Elle permet de dater la transaction et de sécuriser la situation du vendeur.",
          "Pour l'acheteur, elle facilite la demande de certificat d'immatriculation à son nom.",
        ],
      },
      {
        title: "Conséquences pour le vendeur",
        bullets: [
          "Risque de rester associé au véhicule dans les fichiers administratifs.",
          "Difficulté à prouver rapidement la date de cession en cas de litige.",
          "Besoin de retrouver les informations de l'acheteur pour régulariser la déclaration.",
        ],
      },
      {
        title: "Conséquences pour l'acheteur",
        bullets: [
          "Demande de carte grise impossible ou plus longue.",
          "Code de cession absent ou expiré.",
          "Certificat de cession incomplet ou incohérent avec l'ancienne carte grise.",
          "Besoin de recontacter le vendeur pour compléter le dossier.",
        ],
      },
      {
        title: "Que vérifier avant de relancer la démarche ?",
        bullets: [
          "Certificat de cession signé par les bonnes personnes.",
          "Carte grise barrée, datée, signée et remise à l'acheteur.",
          "Présence de tous les cotitulaires lorsque leur signature est nécessaire.",
          "Contrôle technique valide si le véhicule y est soumis.",
          "Certificat de situation administrative remis avant la vente.",
        ],
      },
      {
        title: "Simplimmat peut-il aider ?",
        paragraphs: [
          "Simplimmat permet au vendeur et à l'acheteur de réaliser certaines démarches ensemble depuis l'application officielle. Elle peut limiter les erreurs de saisie lorsque la vente est réalisée en présence des deux parties.",
          "Elle ne couvre toutefois pas tous les véhicules ni toutes les situations. Si le dossier sort de son périmètre, il faut utiliser une autre voie de déclaration ou demander un accompagnement adapté.",
        ],
      },
    ],
    internalLinks: [
      { label: "Cession de véhicule", href: "/cession-vehicule" },
      { label: "Code de cession et Simplimmat", href: "/actualites/code-cession-certificat-cession-simplimmat" },
      { label: "Carte grise changement de titulaire", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : vendre ou donner son véhicule", href: "https://www.service-public.fr/particuliers/vosdroits/F1707" },
      { label: "Service-Public : déclarer la vente ou le don", href: "https://www.service-public.fr/particuliers/vosdroits/R41137" },
      { label: "Service-Public : application Simplimmat", href: "https://www.service-public.fr/particuliers/vosdroits/R66200" },
    ],
  },
  {
    slug: "succession-carte-grise-vehicule-herite",
    title: "Carte grise après décès : vendre ou conserver le véhicule",
    metaTitle: "Carte grise succession : vendre ou conserver un véhicule",
    metaDescription:
      "Vous héritez d'un véhicule ? Comprenez les cas où il faut modifier la carte grise, vendre le véhicule ou fournir des documents de succession.",
    h1: "Succession : que faire de la carte grise d'un véhicule hérité ?",
    category: "Succession",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les options possibles après le décès du titulaire : conserver, vendre, donner ou faire détruire le véhicule hérité.",
    intro: [
      "Après le décès du titulaire d'une carte grise, les héritiers doivent choisir ce qu'ils veulent faire du véhicule : le conserver, le vendre, le donner ou le faire détruire.",
      "La démarche dépend notamment de l'utilisation du véhicule depuis le décès, de la présence de plusieurs héritiers et des documents de succession disponibles.",
      independentDisclaimer,
    ],
    takeaways: [
      "Si les héritiers ne conservent pas le véhicule, la carte grise n'a pas toujours besoin d'être modifiée avant vente ou don.",
      "Les signatures et documents de succession sont essentiels.",
      "La carte grise doit être barrée, datée et signée selon la situation.",
      "Si un héritier conserve le véhicule, une demande de carte grise à son nom peut être nécessaire.",
    ],
    sections: [
      {
        title: "Première question : conserver ou céder le véhicule ?",
        paragraphs: [
          "La première étape consiste à décider si le véhicule reste dans la succession ou s'il est vendu, donné ou détruit. Les pièces à fournir ne sont pas les mêmes selon cette décision.",
          "Si un héritier souhaite conserver le véhicule, la situation se rapproche d'un changement de titulaire lié à un héritage.",
        ],
      },
      {
        title: "Si les héritiers vendent ou donnent le véhicule",
        paragraphs: [
          "Service-Public indique que lorsque les héritiers ne conservent pas le véhicule, ils n'ont pas nécessairement à faire modifier la carte grise avant de vendre ou donner le véhicule, sous certaines conditions.",
          "Le dossier de vente doit toutefois être complet : certificat de cession, carte grise, certificat de situation administrative et document lié à la succession.",
        ],
        bullets: [
          "Certificat de cession au nom du ou des héritiers.",
          "Carte grise barrée avec la mention de vente ou de cession, datée et signée.",
          "Certificat de situation administrative récent.",
          "Attestation du notaire, acte de notoriété ou justificatif successoral adapté.",
        ],
      },
      {
        title: "Si un héritier conserve le véhicule",
        paragraphs: [
          "Lorsque le véhicule est conservé par un héritier, une demande de carte grise liée à l'héritage peut être nécessaire. L'objectif est de mettre le certificat d'immatriculation au nom du nouveau titulaire.",
          "Il faut alors préparer les justificatifs habituels et les documents prouvant la qualité d'héritier ou la répartition du véhicule.",
        ],
      },
      {
        title: "Les points de blocage fréquents",
        bullets: [
          "Tous les héritiers ne sont pas d'accord ou n'ont pas signé les documents nécessaires.",
          "La carte grise originale est absente ou illisible.",
          "Le véhicule a circulé après le décès alors que le dossier n'est pas régularisé.",
          "Le contrôle technique n'est pas adapté à la vente ou à la nouvelle demande.",
          "Le document successoral ne mentionne pas clairement le véhicule ou les héritiers.",
        ],
      },
      {
        title: "Quand se faire accompagner ?",
        paragraphs: [
          "Les dossiers de succession peuvent être sensibles car ils touchent à la fois l'état civil, la propriété du véhicule et les signatures des héritiers. Un accompagnement peut aider à vérifier la cohérence des pièces avant le dépôt.",
        ],
      },
    ],
    internalLinks: [
      { label: "Succession et héritage", href: "/succession-heritage" },
      { label: "Cession de véhicule", href: "/cession-vehicule" },
      { label: "Carte grise en ligne", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : hériter d'un véhicule immatriculé en France", href: "https://www.service-public.fr/particuliers/vosdroits/F1480" },
      { label: "Service-Public : les héritiers ne conservent pas le véhicule", href: "https://www.service-public.fr/particuliers/vosdroits/F36517/0_0_1_0_0?idFicheParent=F1480" },
      { label: "Service-Public : demander une carte grise d'un véhicule faisant l'objet d'un héritage", href: "https://www.service-public.fr/particuliers/vosdroits/R49259" },
    ],
  },
  {
    slug: "quitus-fiscal-incomplet-refuse",
    title: "Quitus fiscal incomplet ou refusé : les points à contrôler",
    metaTitle: "Quitus fiscal refusé : documents à vérifier",
    metaDescription:
      "Quitus fiscal incomplet, refusé ou retardé : vérifiez facture, carte grise étrangère, identité, TVA, mandat et département compétent.",
    h1: "Quitus fiscal incomplet ou refusé : les points à contrôler",
    category: "Import et fiscalité",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les erreurs fréquentes qui retardent une demande de quitus fiscal pour un véhicule acheté dans l'Union européenne.",
    intro: [
      "Le quitus fiscal permet de justifier la situation du véhicule au regard de la TVA lorsqu'il a été acheté dans un autre pays de l'Union européenne.",
      "Un dossier incomplet, une facture incohérente ou une mauvaise voie de dépôt peut retarder l'immatriculation française du véhicule.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le quitus fiscal concerne les véhicules achetés dans un pays de l'Union européenne autre que la France.",
      "Les départements 57, 59, 62 et 67 utilisent une téléprocédure liée à l'ANTS pour les particuliers.",
      "La facture, la carte grise étrangère et l'identité de l'acheteur doivent être cohérentes.",
      "Un véhicule neuf au sens fiscal peut entraîner une analyse spécifique de la TVA.",
    ],
    sections: [
      {
        title: "À quoi sert le quitus fiscal ?",
        paragraphs: [
          "Le quitus fiscal est un certificat d'acquisition intracommunautaire. Il indique que le véhicule est en situation régulière au regard de la TVA pour pouvoir demander une carte grise française.",
          "Il ne remplace pas les autres justificatifs nécessaires à l'immatriculation, comme le certificat de conformité ou la carte grise étrangère.",
        ],
      },
      {
        title: "Les documents qui bloquent souvent",
        bullets: [
          "Facture ou certificat de cession absent, incomplet ou au mauvais nom.",
          "Carte grise étrangère illisible, incomplète ou en plusieurs parties non fournies.",
          "Justificatif d'identité ou de domicile non cohérent avec l'acheteur.",
          "Mandat absent si une personne agit pour le compte de l'acheteur.",
          "Informations du vendeur étranger incomplètes.",
        ],
      },
      {
        title: "Attention au véhicule neuf au sens fiscal",
        paragraphs: [
          "Un véhicule peut être considéré comme neuf au sens fiscal même s'il a déjà roulé. Les règles tiennent notamment compte de l'âge du véhicule et de son kilométrage.",
          "Cette situation peut entraîner une vérification particulière de la TVA. Il faut donc éviter de se baser uniquement sur l'expression commerciale véhicule neuf ou véhicule d'occasion.",
        ],
      },
      {
        title: "Département compétent et téléprocédure",
        paragraphs: [
          "Les modalités de demande varient selon le département du domicile de l'acheteur. impots.gouv.fr précise notamment une téléprocédure spécifique pour les particuliers domiciliés dans le Nord, le Pas-de-Calais, la Moselle et le Bas-Rhin.",
          "Dans les autres départements, la demande est généralement transmise au service des impôts compétent selon les modalités publiées par l'administration fiscale.",
        ],
      },
      {
        title: "Lien avec la carte grise définitive",
        paragraphs: [
          "Sans numéro de quitus ou preuve fiscale adaptée, la demande de carte grise française peut rester bloquée. Il est donc préférable de préparer ce document avant de lancer la demande définitive.",
        ],
      },
    ],
    internalLinks: [
      { label: "Quitus fiscal", href: "/quitus-fiscal" },
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "Carte grise définitive import", href: "/carte-grise-finale-voiture-importee" },
    ],
    sourceLinks: [
      { label: "Service-Public : obtenir un quitus fiscal", href: "https://www.service-public.fr/particuliers/vosdroits/F179" },
      { label: "impots.gouv.fr : obtenir un quitus fiscal", href: "https://www.impots.gouv.fr/vous-etes-un-particulier-et-vous-souhaitez-obtenir-un-quitus-fiscal" },
      { label: "impots.gouv.fr : FAQ quitus fiscal", href: "https://www.impots.gouv.fr/foire-aux-questions-sur-le-quitus-fiscal" },
    ],
  },
  {
    slug: "vehicule-ue-hors-ue-quitus-846a-coc",
    title: "Véhicule UE ou hors UE : quitus, 846 A, COC, comment s'y retrouver ?",
    metaTitle: "Véhicule UE ou hors UE : quitus, 846 A, COC",
    metaDescription:
      "Import véhicule UE ou hors UE : comprendre la différence entre quitus fiscal, certificat 846 A et justificatif de conformité COC.",
    h1: "Véhicule UE ou hors UE : quitus, 846 A, COC, comment s'y retrouver ?",
    category: "Import et fiscalité",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Un guide simple pour distinguer les justificatifs fiscaux, douaniers et techniques selon l'origine du véhicule.",
    intro: [
      "Lorsqu'un véhicule arrive de l'étranger, trois familles de justificatifs peuvent être confondues : le fiscal, le douanier et le technique.",
      "Le quitus fiscal, le certificat 846 A et le COC ne répondent pas au même besoin. Les mélanger peut créer un dossier incomplet ou incohérent.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le quitus fiscal concerne les véhicules acquis dans l'Union européenne.",
      "Le certificat 846 A concerne le dédouanement de véhicules importés hors Union européenne dans certains cas.",
      "Le COC ou un justificatif équivalent concerne la conformité technique du véhicule.",
      "Un dossier de carte grise définitive peut demander plusieurs de ces pièces en même temps.",
    ],
    sections: [
      {
        title: "Quitus fiscal : le justificatif fiscal UE",
        paragraphs: [
          "Le quitus fiscal indique que le véhicule acheté dans un autre pays de l'Union européenne est en situation régulière au regard de la TVA.",
          "Il est demandé pour l'immatriculation française de nombreux véhicules acquis dans l'UE, qu'ils soient neufs ou d'occasion selon la situation.",
        ],
      },
      {
        title: "Certificat 846 A : le justificatif douanier hors UE",
        paragraphs: [
          "Le certificat 846 A est lié au dédouanement. La Douane indique qu'il justifie le paiement des droits et taxes lorsque le véhicule a été importé hors Union européenne dans les situations concernées.",
          "Il ne remplace pas le certificat de conformité ni les autres pièces administratives du dossier.",
        ],
      },
      {
        title: "COC ou justificatif de conformité : le volet technique",
        paragraphs: [
          "Le certificat de conformité européen, souvent appelé COC, permet d'identifier techniquement le véhicule et sa conformité à un type homologué.",
          "Selon le véhicule, un autre justificatif peut être demandé : attestation d'identification, réception à titre isolé ou document technique spécifique.",
        ],
      },
      {
        title: "Tableau de lecture rapide",
        bullets: [
          "Véhicule acheté dans l'UE : vérifier le quitus fiscal et le justificatif de conformité.",
          "Véhicule acheté hors UE : vérifier le dédouanement, le certificat 846 A et la conformité technique.",
          "Véhicule modifié : vérifier si un COC suffit ou si une procédure DREAL/RTI est nécessaire.",
          "Carte grise étrangère incomplète : anticiper une demande de pièce complémentaire.",
        ],
      },
      {
        title: "Pourquoi l'ordre de préparation compte",
        paragraphs: [
          "Lancer une carte grise définitive sans avoir clarifié l'origine fiscale, douanière et technique du véhicule peut entraîner une demande complémentaire. Préparer les justificatifs dans le bon ordre limite ce risque.",
        ],
      },
    ],
    internalLinks: [
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "Quitus fiscal", href: "/quitus-fiscal" },
      { label: "Certificat de conformité COC", href: "/certificat-de-conformite-vehicule" },
    ],
    sourceLinks: [
      { label: "Service-Public : véhicule acheté à l'étranger", href: "https://www.service-public.fr/particuliers/vosdroits/F20992" },
      { label: "Douane : achat d'un véhicule à l'étranger", href: "https://www.douane.gouv.fr/fiche/importation-par-un-particulier-dun-vehicule-achete-letranger-generalites" },
      { label: "Douane : certificat de dédouanement 846 A", href: "https://www.douane.gouv.fr/articles/a10757-introduction-d-un-vehicule-achete-dans-l-union-europeenne" },
    ],
  },
  {
    slug: "coc-attestation-identification-rti",
    title: "COC, attestation d'identification ou RTI : quel justificatif de conformité ?",
    metaTitle: "COC, attestation d'identification ou RTI",
    metaDescription:
      "Comprendre la différence entre certificat de conformité COC, attestation d'identification et réception à titre isolé pour un véhicule importé.",
    h1: "COC, attestation d'identification ou RTI : quel justificatif de conformité ?",
    category: "Conformité véhicule",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les différences entre COC, attestation d'identification et RTI pour préparer un dossier de véhicule importé.",
    intro: [
      "Pour immatriculer certains véhicules importés, il faut prouver que le véhicule peut être identifié techniquement et qu'il respecte les règles applicables.",
      "Selon le véhicule, le justificatif attendu peut être un certificat de conformité européen, une attestation d'identification ou une réception à titre isolé.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le COC est lié à la conformité européenne du véhicule.",
      "L'attestation d'identification peut être utile lorsque le COC n'est pas disponible ou pas suffisant.",
      "La RTI concerne un véhicule donné et passe par le réseau DREAL/DRIEAT/DEAL selon la région.",
      "Un véhicule modifié ou non européen peut sortir du parcours COC standard.",
    ],
    sections: [
      {
        title: "Le certificat de conformité européen COC",
        paragraphs: [
          "Le COC est un document technique lié au véhicule et à son homologation européenne. Il permet d'identifier des informations nécessaires à l'immatriculation.",
          "Il est souvent adapté aux véhicules européens non modifiés, lorsque les données techniques sont cohérentes avec la carte grise étrangère.",
        ],
      },
      {
        title: "L'attestation d'identification",
        paragraphs: [
          "L'attestation d'identification au type communautaire peut être utilisée dans certains dossiers lorsque le COC n'est pas disponible ou lorsque l'administration demande un document technique alternatif.",
          "Elle ne doit pas être confondue avec une simple attestation commerciale. Sa valeur dépend de l'organisme qui la délivre et du dossier.",
        ],
      },
      {
        title: "La réception à titre isolé RTI",
        paragraphs: [
          "La réception à titre isolé concerne un véhicule donné. Le ministère chargé de l'homologation précise qu'elle peut concerner un véhicule neuf, transformé, importé ou démuni de certificat d'immatriculation.",
          "Elle est réalisée par les services compétents du réseau DRIEAT, DREAL, DEAL, DEALM ou DGTM selon la région.",
        ],
      },
      {
        title: "Quand le COC peut ne pas suffire",
        bullets: [
          "Véhicule modifié ou transformé.",
          "Véhicule hors Union européenne ou homologation non européenne.",
          "Carte grise étrangère incomplète ou incohérente.",
          "Données techniques manquantes pour l'immatriculation.",
          "Véhicule nécessitant une vérification spécifique par l'administration.",
        ],
      },
      {
        title: "Comment éviter un mauvais choix de justificatif ?",
        paragraphs: [
          "Avant de commander un document, il faut vérifier l'origine du véhicule, son année, sa marque, sa carte grise étrangère, son état technique et l'existence d'éventuelles modifications.",
        ],
      },
    ],
    internalLinks: [
      { label: "Certificat de conformité COC", href: "/certificat-de-conformite-vehicule" },
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "Véhicule transformé", href: "/transformation-2-5-places" },
    ],
    sourceLinks: [
      { label: "Ministère Écologie : homologation des véhicules", href: "https://www.ecologie.gouv.fr/politiques-publiques/homologation-vehicules" },
      { label: "Service-Public : immatriculer un véhicule d'occasion", href: "https://www.service-public.fr/particuliers/vosdroits/F1050" },
      { label: "Service-Public : véhicule modifié", href: "https://www.service-public.fr/particuliers/vosdroits/F1478" },
    ],
  },
  {
    slug: "vehicule-transforme-modifier-carte-grise",
    title: "Véhicule transformé : quand faut-il modifier la carte grise ?",
    metaTitle: "Véhicule transformé : modifier la carte grise",
    metaDescription:
      "Transformation de véhicule : carrosserie, énergie, places, poids, débridage. Comprendre quand actualiser la carte grise.",
    h1: "Véhicule transformé : quand faut-il modifier le certificat d'immatriculation ?",
    category: "Cas particuliers",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les transformations qui peuvent nécessiter une mise à jour de la carte grise et parfois une RTI.",
    intro: [
      "Une modification technique du véhicule peut rendre la carte grise inexacte. Dans ce cas, le titulaire doit demander l'actualisation des caractéristiques du certificat d'immatriculation.",
      "Toutes les modifications ne se traitent pas de la même façon : certaines nécessitent un certificat du transformateur, d'autres une réception à titre isolé.",
      independentDisclaimer,
    ],
    takeaways: [
      "Une modification des caractéristiques techniques inscrites sur la carte grise doit être déclarée.",
      "Le délai officiel indiqué par Service-Public est d'un mois pour demander l'actualisation.",
      "Les documents varient selon la transformation : carrosserie, énergie, poids, places, débridage.",
      "Une RTI DREAL peut être nécessaire selon le cas.",
    ],
    sections: [
      {
        title: "Quelles transformations sont concernées ?",
        paragraphs: [
          "Service-Public vise les transformations qui entraînent un changement des caractéristiques techniques inscrites sur la carte grise.",
          "Cela peut concerner la carrosserie, le nombre de places, l'énergie, le poids, les dimensions, certaines caractéristiques de sécurité ou le débridage d'une moto dans les conditions prévues.",
        ],
      },
      {
        title: "Exemples de situations fréquentes",
        bullets: [
          "Transformation d'un utilitaire en véhicule particulier.",
          "Passage de 2 à 5 places ou modification inverse.",
          "Aménagement en camping-car ou changement de carrosserie.",
          "Modification du poids à vide ou des masses.",
          "Débridage d'une moto lorsque le cas est prévu par la réglementation.",
        ],
      },
      {
        title: "Quels justificatifs prévoir ?",
        paragraphs: [
          "Les pièces dépendent de la transformation. Elles peuvent inclure la carte grise, le formulaire de demande, un justificatif d'identité, un justificatif de domicile, un contrôle technique valide, un certificat du professionnel ou un procès-verbal de RTI.",
          "Il est important de ne pas supposer qu'un simple courrier ou une facture suffit pour modifier les données techniques du titre.",
        ],
      },
      {
        title: "Lien avec le COC et la RTI",
        paragraphs: [
          "Un véhicule transformé peut sortir du cadre d'un COC standard, car le COC décrit le véhicule tel qu'il correspond au type homologué.",
          "Si la transformation change les caractéristiques techniques, une réception à titre isolé ou un document spécifique peut être demandé.",
        ],
      },
      {
        title: "Erreurs à éviter",
        bullets: [
          "Vendre un véhicule transformé sans mettre à jour les caractéristiques.",
          "Demander une carte grise classique alors que le genre ou la carrosserie a changé.",
          "Fournir un contrôle technique non cohérent avec la nouvelle configuration.",
          "Confondre facture d'aménagement et justificatif d'homologation.",
        ],
      },
    ],
    internalLinks: [
      { label: "Transformation 2 à 5 places", href: "/transformation-2-5-places" },
      { label: "Certificat de conformité COC", href: "/certificat-de-conformite-vehicule" },
      { label: "Carte grise en ligne", href: "/carte-grise" },
    ],
    sourceLinks: [
      { label: "Service-Public : véhicule modifié et carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F1478" },
      { label: "Ministère Écologie : homologation des véhicules", href: "https://www.ecologie.gouv.fr/politiques-publiques/homologation-vehicules" },
      { label: "France Titres / ANTS : signaler un changement sur le véhicule", href: "https://immatriculation.ants.gouv.fr/demarches-en-ligne/signaler-un-changement-sur-la-situation-de-votre-vehicule" },
    ],
  },
  {
    slug: "ordre-pieces-carte-grise-definitive-vehicule-importe",
    title: "Carte grise définitive véhicule importé : ordre des pièces",
    metaTitle: "Carte grise définitive véhicule importé : ordre des documents",
    metaDescription:
      "Véhicule importé : dans quel ordre préparer quitus fiscal, 846 A, COC, contrôle technique et carte grise définitive.",
    h1: "Véhicule importé : dans quel ordre préparer la carte grise définitive ?",
    category: "Import véhicule",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Un ordre pratique pour préparer les justificatifs d'un véhicule importé avant la demande de carte grise définitive.",
    intro: [
      "L'immatriculation définitive d'un véhicule importé se prépare rarement en une seule pièce. Il faut souvent réunir des justificatifs fiscaux, douaniers, techniques et administratifs.",
      "Préparer les documents dans le bon ordre limite les blocages et évite de payer ou commander une pièce qui ne correspond pas à la situation réelle du véhicule.",
      independentDisclaimer,
    ],
    takeaways: [
      "La carte grise étrangère complète est le point de départ du dossier.",
      "Le document fiscal dépend de l'origine UE ou hors UE du véhicule.",
      "Le justificatif technique peut être un COC, une attestation ou une RTI selon le cas.",
      "Le contrôle technique doit être cohérent avec l'âge, la catégorie et l'origine du véhicule.",
    ],
    sections: [
      {
        title: "Étape 1 : vérifier les documents étrangers",
        bullets: [
          "Carte grise étrangère complète, recto verso ou toutes les parties disponibles.",
          "Identité du vendeur et de l'acheteur cohérente avec facture ou certificat de cession.",
          "VIN lisible et identique sur les documents.",
          "Plaques, radiation ou document de circulation selon le pays d'origine.",
        ],
      },
      {
        title: "Étape 2 : clarifier le volet fiscal ou douanier",
        paragraphs: [
          "Pour un véhicule acheté dans l'Union européenne, il faut vérifier le quitus fiscal. Pour un véhicule hors Union européenne, le dédouanement et le certificat 846 A peuvent être nécessaires.",
          "Cette étape doit être clarifiée avant la demande définitive, car elle conditionne l'acceptation du dossier.",
        ],
      },
      {
        title: "Étape 3 : préparer le justificatif de conformité",
        paragraphs: [
          "Le certificat de conformité européen peut suffire pour certains véhicules européens non modifiés. Dans d'autres cas, une attestation d'identification ou une réception à titre isolé peut être nécessaire.",
        ],
      },
      {
        title: "Étape 4 : vérifier le contrôle technique",
        paragraphs: [
          "Le contrôle technique dépend de l'âge du véhicule, de sa catégorie et des règles applicables. Un contrôle étranger peut parfois être accepté dans certaines conditions, mais il doit être cohérent avec le dossier.",
        ],
      },
      {
        title: "Étape 5 : déposer la demande définitive",
        bullets: [
          "Identité et domicile du demandeur.",
          "Assurance et permis correspondant à la catégorie du véhicule.",
          "Ancien certificat d'immatriculation étranger.",
          "Justificatif fiscal ou douanier.",
          "Justificatif technique de conformité.",
          "Contrôle technique si nécessaire.",
        ],
      },
    ],
    internalLinks: [
      { label: "Carte grise définitive import", href: "/carte-grise-finale-voiture-importee" },
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "CPI WW", href: "/cpi-ww" },
    ],
    sourceLinks: [
      { label: "Service-Public : immatriculer un véhicule d'occasion", href: "https://www.service-public.fr/particuliers/vosdroits/F1050" },
      { label: "Service-Public : véhicule acheté à l'étranger", href: "https://www.service-public.fr/particuliers/vosdroits/F20992" },
      { label: "France Titres / ANTS : immatriculation", href: "https://immatriculation.ants.gouv.fr/" },
    ],
  },
  {
    slug: "achat-vehicule-etranger-documents-vigilance",
    title: "Acheter un véhicule étranger : les documents à vérifier avant paiement",
    metaTitle: "Achat véhicule étranger : documents à vérifier",
    metaDescription:
      "Avant d'acheter un véhicule étranger, vérifiez carte grise, VIN, facture, plaques, fiscalité, douane, conformité et contrôle technique.",
    h1: "Achat d'un véhicule étranger : points de vigilance avant de déposer un dossier",
    category: "Import véhicule",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les vérifications utiles avant d'acheter un véhicule étranger et de préparer son immatriculation française.",
    intro: [
      "Avant de payer un véhicule immatriculé à l'étranger, il est utile de vérifier les documents disponibles. Certaines erreurs ne se découvrent qu'au moment de la carte grise française, quand il est déjà difficile de corriger le dossier.",
      "Cette checklist aide à repérer les points de vigilance avant la demande de quitus, de COC, de CPI WW ou de carte grise définitive.",
      independentDisclaimer,
    ],
    takeaways: [
      "La carte grise étrangère complète est indispensable dans la plupart des dossiers.",
      "Le VIN doit être cohérent entre véhicule, carte grise et facture.",
      "L'origine UE ou hors UE change les justificatifs fiscaux ou douaniers.",
      "Un véhicule modifié peut nécessiter une procédure de conformité plus lourde.",
    ],
    sections: [
      {
        title: "Vérifier la carte grise étrangère",
        bullets: [
          "Toutes les parties du certificat étranger sont disponibles.",
          "Le vendeur est cohérent avec le document de propriété.",
          "Le VIN et l'immatriculation correspondent au véhicule.",
          "Aucune mention bloquante n'est visible sans explication.",
        ],
      },
      {
        title: "Contrôler la facture ou le certificat de cession",
        paragraphs: [
          "Le document d'achat doit identifier clairement le vendeur, l'acheteur, le véhicule, le prix et la date. Il doit être cohérent avec la carte grise étrangère.",
          "Une facture au mauvais nom ou un vendeur différent du titulaire étranger peut entraîner des demandes de justificatifs complémentaires.",
        ],
      },
      {
        title: "Clarifier l'origine fiscale et douanière",
        bullets: [
          "Pays de l'Union européenne : vérifier la nécessité du quitus fiscal.",
          "Pays hors Union européenne : vérifier le dédouanement et le certificat 846 A.",
          "Suisse et Royaume-Uni : anticiper les différences fiscales, douanières et techniques.",
          "DOM-COM : vérifier les règles de douane applicables selon la situation.",
        ],
      },
      {
        title: "Anticiper la conformité technique",
        paragraphs: [
          "Un véhicule européen non modifié peut être éligible à un COC standard. Un véhicule modifié, transformé ou importé hors UE peut nécessiter une attestation ou une RTI.",
          "Il vaut mieux vérifier ce point avant l'achat lorsque le véhicule présente une transformation, une origine complexe ou une carte grise étrangère incomplète.",
        ],
      },
      {
        title: "Questions à poser avant paiement",
        bullets: [
          "Le vendeur dispose-t-il de la carte grise complète ?",
          "Le véhicule a-t-il été modifié techniquement ?",
          "Le contrôle technique est-il disponible et cohérent ?",
          "Les plaques étrangères sont-elles encore valides pour circuler ?",
          "Le vendeur peut-il fournir une facture ou un certificat de cession complet ?",
        ],
      },
    ],
    internalLinks: [
      { label: "Véhicules importés", href: "/vehicules-importes" },
      { label: "Certificat de conformité COC", href: "/certificat-de-conformite-vehicule" },
      { label: "Carte grise définitive import", href: "/carte-grise-finale-voiture-importee" },
    ],
    sourceLinks: [
      { label: "Service-Public : véhicule acheté à l'étranger", href: "https://www.service-public.fr/particuliers/vosdroits/F20992" },
      { label: "Douane : importer un véhicule acheté à l'étranger", href: "https://www.douane.gouv.fr/fiche/importation-par-un-particulier-dun-vehicule-achete-letranger-generalites" },
      { label: "Service-Public : immatriculer un véhicule d'occasion", href: "https://www.service-public.fr/particuliers/vosdroits/F1050" },
    ],
  },
  {
    slug: "declaration-achat-recepisse-professionnel",
    title: "Déclaration d'achat : à quoi sert le récépissé pour un professionnel ?",
    metaTitle: "Déclaration d'achat véhicule : rôle du récépissé",
    metaDescription:
      "Professionnels auto : comprendre la déclaration d'achat, le rôle du récépissé, la chaîne de propriété et les erreurs à éviter.",
    h1: "Déclaration d'achat : à quoi sert le récépissé pour un professionnel ?",
    category: "Professionnels auto",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Pourquoi la déclaration d'achat sécurise la reprise ou l'achat d'un véhicule par un professionnel avant revente.",
    intro: [
      "La déclaration d'achat concerne les professionnels de l'automobile lorsqu'ils achètent ou reprennent un véhicule destiné à être revendu.",
      "Elle permet d'inscrire l'achat dans la chaîne administrative sans demander immédiatement une carte grise au nom du professionnel, lorsque la situation le permet.",
      independentDisclaimer,
    ],
    takeaways: [
      "La déclaration d'achat concerne principalement les professionnels de l'automobile.",
      "Le récépissé sert à justifier l'enregistrement administratif de l'achat.",
      "La chaîne vendeur professionnel acquéreur final doit rester cohérente.",
      "Une erreur dans la déclaration peut bloquer la carte grise du futur acheteur.",
    ],
    sections: [
      {
        title: "Qu'est-ce qu'une déclaration d'achat ?",
        paragraphs: [
          "La déclaration d'achat est une formalité utilisée lorsqu'un professionnel achète un véhicule, notamment dans le cadre d'une reprise, d'un achat en stock ou d'une revente.",
          "Elle ne doit pas être confondue avec une déclaration de cession classique entre particuliers ni avec une demande de carte grise au nom de l'acquéreur final.",
        ],
      },
      {
        title: "À quoi sert le récépissé ?",
        paragraphs: [
          "Le récépissé permet de matérialiser l'enregistrement de la déclaration d'achat. Il peut être utile pour prouver que le professionnel est intervenu dans la chaîne de propriété du véhicule.",
          "Lors de la revente, les informations doivent permettre de relier correctement l'ancien titulaire, le professionnel et le nouvel acquéreur.",
        ],
      },
      {
        title: "Les documents à vérifier",
        bullets: [
          "Ancienne carte grise barrée, datée et signée selon la situation.",
          "Certificat de cession ou document d'achat cohérent avec le vendeur.",
          "Identité ou informations professionnelles du vendeur et de l'acheteur professionnel.",
          "Numéro VIN et immatriculation identiques sur les documents.",
          "Certificat de situation administrative lorsque nécessaire.",
        ],
      },
      {
        title: "Les erreurs qui bloquent la revente",
        bullets: [
          "Déclaration réalisée au mauvais nom professionnel.",
          "Informations du véhicule mal saisies.",
          "Vendeur différent de celui figurant sur la carte grise sans justificatif.",
          "Absence de continuité entre achat professionnel et revente.",
          "Confusion entre déclaration d'achat, déclaration de cession et destruction VHU.",
        ],
      },
      {
        title: "Professionnel habilité et accompagnement",
        paragraphs: [
          "Service-Public rappelle qu'un professionnel de l'automobile habilité peut se charger de certaines démarches liées à la carte grise, dont la déclaration de l'achat ou de la cession d'un véhicule.",
          "Bureau Immatriculation peut accompagner la préparation de ces dossiers, mais ne se substitue pas aux obligations propres aux professionnels.",
        ],
      },
    ],
    internalLinks: [
      { label: "Déclaration d'achat", href: "/declaration-achat" },
      { label: "Cession de véhicule", href: "/cession-vehicule" },
      { label: "Code de cession et Simplimmat", href: "/actualites/code-cession-certificat-cession-simplimmat" },
    ],
    sourceLinks: [
      { label: "Service-Public : professionnel automobile et carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F20324" },
      { label: "Service-Public : vendre ou donner son véhicule", href: "https://www.service-public.fr/particuliers/vosdroits/F1707" },
      { label: "France Titres / ANTS : immatriculation", href: "https://immatriculation.ants.gouv.fr/" },
    ],
  },
  {
    slug: "renouvellement-permis-points-bloquants",
    title: "Renouvellement du permis : les points qui bloquent souvent un dossier",
    metaTitle: "Renouvellement permis : e-photo, ADCS, suivi",
    metaDescription:
      "Renouvellement du permis : e-photo, justificatif, adresse, erreur sur titre, ADCS, suivi d'envoi et cas de visite médicale.",
    h1: "Renouvellement du permis : les points qui bloquent souvent un dossier",
    category: "Permis de conduire",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Les erreurs fréquentes qui ralentissent une demande de renouvellement de permis de conduire.",
    intro: [
      "Une demande de renouvellement de permis peut être ralentie par une e-photo non conforme, un justificatif incomplet, une adresse imprécise ou une situation mal sélectionnée.",
      "Selon le motif du renouvellement, les pièces et les contrôles ne sont pas les mêmes : perte, vol, détérioration, erreur sur titre ou catégorie nécessitant une visite médicale.",
      independentDisclaimer,
    ],
    takeaways: [
      "L'e-photo doit être récente, conforme et liée à une signature exploitable.",
      "L'adresse doit permettre l'expédition du titre.",
      "Une erreur sur un permis reçu récemment ne se traite pas comme une détérioration ancienne.",
      "Certains permis ou catégories peuvent nécessiter un avis médical.",
    ],
    sections: [
      {
        title: "L'e-photo ou photo-signature",
        paragraphs: [
          "La photo-signature numérique est souvent un point de blocage. Si le code e-photo est incorrect, expiré, déjà utilisé de manière incompatible ou si la photo n'est pas conforme, la demande peut être retardée.",
          "Il faut conserver le code exact remis par le photographe ou la cabine agréée, et vérifier que la signature est bien associée.",
        ],
      },
      {
        title: "Adresse et suivi d'envoi",
        paragraphs: [
          "Le permis est envoyé à l'adresse indiquée dans la demande. Une adresse incomplète, un nom absent de la boîte aux lettres ou une erreur de saisie peuvent compliquer la réception.",
          "Service-Public propose des informations pour suivre l'avancement d'une demande et l'envoi du permis.",
        ],
      },
      {
        title: "Erreur sur un permis reçu",
        paragraphs: [
          "Une erreur constatée sur un permis reçu récemment peut relever d'une démarche de signalement spécifique. Service-Public précise que ce téléservice ne s'applique pas à toutes les situations.",
          "Si le permis est ancien, détérioré ou si le délai prévu est dépassé, il peut falloir utiliser une autre démarche.",
        ],
      },
      {
        title: "ADCS et droit à conduire",
        paragraphs: [
          "L'attestation de droits à conduire sécurisé peut être utile pendant certaines démarches, mais elle ne remplace pas le permis définitif.",
          "Ses conditions d'utilisation et sa validité doivent être vérifiées selon le motif de la demande et le pays dans lequel vous conduisez.",
        ],
      },
      {
        title: "Cas avec visite médicale ou catégorie spécifique",
        bullets: [
          "Permis poids lourd ou catégorie soumise à renouvellement périodique.",
          "Suspension, annulation ou invalidation selon la situation.",
          "Avis médical ou formulaire spécifique incomplet.",
          "Documents médicaux non signés ou non cachetés lorsque requis.",
        ],
      },
    ],
    internalLinks: [
      { label: "Permis de conduire", href: "/permis-de-conduire" },
      { label: "Permis perdu, volé ou détérioré", href: "/actualites/permis-perdu-vole-deteriore" },
    ],
    sourceLinks: [
      { label: "Service-Public : suivre une demande de permis", href: "https://www.service-public.fr/particuliers/vosdroits/F33352" },
      { label: "Service-Public : signaler une erreur sur un permis", href: "https://www.service-public.fr/particuliers/vosdroits/F173" },
      { label: "France Titres / ANTS : permis de conduire", href: "https://permisdeconduire.ants.gouv.fr/" },
    ],
  },
  {
    slug: "documents-carte-grise-verifications-avant-depot",
    title: "Documents carte grise : les vérifications avant dépôt",
    metaTitle: "Documents carte grise : vérifications avant dépôt",
    metaDescription:
      "Avant de déposer une demande de carte grise, vérifiez identité, domicile, cession, contrôle technique, assurance, permis et mandat.",
    h1: "Carte grise d'occasion : les documents à vérifier avant de déposer le dossier",
    category: "Carte grise",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Une checklist utile pour préparer un dossier de carte grise avant dépôt et réduire le risque de demande complémentaire.",
    intro: [
      "La plupart des blocages de carte grise viennent d'un document absent, illisible ou incohérent avec les autres pièces du dossier.",
      "Avant de déposer une demande, il est utile de vérifier chaque justificatif : identité, domicile, cession, contrôle technique, assurance, permis et mandat.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le demandeur doit pouvoir justifier son identité et son domicile.",
      "La cession doit être cohérente avec l'ancienne carte grise.",
      "Le contrôle technique doit être valide lorsque le véhicule y est soumis.",
      "Un professionnel doit être mandaté avec le Cerfa adapté.",
    ],
    sections: [
      {
        title: "Identité et domicile",
        bullets: [
          "Pièce d'identité lisible et en cours de validité selon les règles applicables.",
          "Justificatif de domicile de moins de 6 mois lorsque requis.",
          "Attestation d'hébergement si le justificatif n'est pas au nom du demandeur.",
          "Adresse complète avec bâtiment, étage ou complément si nécessaire.",
        ],
      },
      {
        title: "Cession et ancienne carte grise",
        paragraphs: [
          "Le certificat de cession doit correspondre à l'ancienne carte grise : identité du vendeur, informations du véhicule, date de vente et signatures.",
          "La carte grise doit être barrée, datée et signée selon la situation. Toute incohérence peut ralentir la demande.",
        ],
      },
      {
        title: "Contrôle technique",
        paragraphs: [
          "Pour les véhicules soumis au contrôle technique, la validité du contrôle est vérifiée au moment du dépôt. Le délai applicable dépend du véhicule et de la présence éventuelle d'une contre-visite.",
          "Il faut aussi vérifier que le contrôle correspond au véhicule concerné et que le numéro d'immatriculation ou VIN ne crée pas d'incohérence.",
        ],
      },
      {
        title: "Assurance et permis",
        paragraphs: [
          "Service-Public indique que le demandeur doit certifier sur l'honneur avoir une assurance du véhicule et un permis de conduire correspondant à la catégorie du véhicule immatriculé.",
          "Ces éléments ne remplacent pas les autres justificatifs, mais ils font partie des conditions déclarées au moment de la demande.",
        ],
      },
      {
        title: "Mandat à un professionnel",
        paragraphs: [
          "Lorsqu'un professionnel réalise la démarche pour l'usager, un mandat est nécessaire. Le formulaire Cerfa 13757 permet de mandater un professionnel habilité pour les formalités d'immatriculation.",
        ],
      },
    ],
    internalLinks: [
      { label: "Carte grise en ligne", href: "/carte-grise" },
      { label: "Dossier carte grise bloqué", href: "/actualites/dossier-carte-grise-bloque" },
      { label: "Cession de véhicule", href: "/cession-vehicule" },
    ],
    sourceLinks: [
      { label: "Service-Public : immatriculer un véhicule d'occasion", href: "https://www.service-public.fr/particuliers/vosdroits/F1050" },
      { label: "Service-Public : mandat Cerfa 13757", href: "https://www.service-public.fr/particuliers/vosdroits/R1137" },
      { label: "Service-Public : professionnel habilité carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F20324" },
    ],
  },
  {
    slug: "titulaire-cotitulaire-mandataire-carte-grise",
    title: "Qui peut demander une carte grise : titulaire, cotitulaire, mandataire ?",
    metaTitle: "Carte grise : titulaire, cotitulaire, mandataire",
    metaDescription:
      "Comprendre qui peut demander une carte grise ou un duplicata : titulaire, cotitulaire, mandataire, professionnel habilité, leasing.",
    h1: "Qui peut demander une carte grise ou un duplicata : titulaire, cotitulaire, mandataire ?",
    category: "Carte grise",
    dateLabel: "Mis à jour le 16 mai 2026",
    datePublished: "2026-05-16",
    dateModified: "2026-05-16",
    excerpt:
      "Un article pour comprendre les rôles du titulaire, du cotitulaire, du mandataire et du professionnel habilité.",
    intro: [
      "Une demande de carte grise ou de duplicata peut être bloquée si elle est réalisée par la mauvaise personne ou sans mandat adapté.",
      "La distinction entre titulaire, cotitulaire, mandataire, professionnel habilité et organisme propriétaire est donc essentielle avant de préparer le dossier.",
      independentDisclaimer,
    ],
    takeaways: [
      "Le titulaire principal est la personne principalement associée au certificat d'immatriculation.",
      "Un cotitulaire peut être concerné selon la démarche et les signatures nécessaires.",
      "Un mandataire agit pour le compte du demandeur avec un mandat.",
      "Un véhicule en leasing peut impliquer l'organisme propriétaire.",
    ],
    sections: [
      {
        title: "Le titulaire principal",
        paragraphs: [
          "Le titulaire principal est la personne dont le nom figure comme titulaire sur le certificat d'immatriculation. C'est généralement lui qui est au centre des démarches liées au véhicule.",
          "Lors d'un changement de titulaire, les documents doivent permettre de relier l'ancien titulaire au nouvel acquéreur.",
        ],
      },
      {
        title: "Le cotitulaire",
        paragraphs: [
          "Un cotitulaire peut figurer sur la carte grise. Selon la démarche, sa signature ou ses justificatifs peuvent être nécessaires, notamment lorsqu'une cession ou une modification touche la situation du véhicule.",
          "L'oubli d'un cotitulaire peut créer une incohérence entre la carte grise et les documents de cession.",
        ],
      },
      {
        title: "Le mandataire",
        paragraphs: [
          "Un mandataire agit pour le compte du demandeur. Lorsqu'il s'agit d'un professionnel habilité, le mandat Cerfa 13757 permet d'effectuer les formalités d'immatriculation.",
          "Le mandat doit être signé par la bonne personne et correspondre à la démarche réellement effectuée.",
        ],
      },
      {
        title: "Le professionnel habilité",
        paragraphs: [
          "Service-Public précise qu'un professionnel de l'automobile habilité peut se charger de certaines démarches de carte grise. En plus des taxes officielles, il facture librement sa prestation.",
          "Cette intervention ne rend pas le professionnel officiel : il agit comme intermédiaire ou prestataire habilité selon le cadre applicable.",
        ],
      },
      {
        title: "Le cas du leasing",
        paragraphs: [
          "Lorsque le véhicule est en leasing ou en location avec option d'achat, l'organisme propriétaire peut être impliqué dans certaines démarches.",
          "Avant de demander un duplicata, une cession ou une modification, il faut vérifier qui est réellement propriétaire ou titulaire du certificat.",
        ],
      },
    ],
    internalLinks: [
      { label: "Carte grise en ligne", href: "/carte-grise" },
      { label: "Duplicata carte grise", href: "/duplicata-carte-grise" },
      { label: "Duplicata, leasing et mandat", href: "/actualites/duplicata-carte-grise-leasing-cotitulaire-mandat" },
    ],
    sourceLinks: [
      { label: "Service-Public : professionnel automobile et carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F20324" },
      { label: "Service-Public : mandat Cerfa 13757", href: "https://www.service-public.fr/particuliers/vosdroits/R1137" },
      { label: "Service-Public : perte, vol ou détérioration de carte grise", href: "https://www.service-public.fr/particuliers/vosdroits/F1726" },
    ],
  },
]

export const publishedNewsArticles = newsArticles

export function getNewsArticle(slug: string) {
  return newsArticles.find((article) => article.slug === slug)
}
