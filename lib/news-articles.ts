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
]

export const publishedNewsArticles = newsArticles

export function getNewsArticle(slug: string) {
  return newsArticles.find((article) => article.slug === slug)
}
