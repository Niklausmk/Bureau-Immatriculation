const SITE_ORIGIN = "https://bureau-immatriculation.fr"

const PRODUCT_ASSISTANT_GREETING =
  "Bonjour, Je suis l'assistant IA de Bureau Immatriculation, merci d'expliquer votre besoin, je saurai vous guider."

const PRODUCT_ASSISTANT_QUICK_REPLIES = [
  "J'ai acheté un véhicule",
  "Véhicule importé",
  "Carte grise perdue",
  "Je vends un véhicule",
  "Je suis professionnel auto",
  "Je change d'adresse",
]

const PRODUCT_ASSISTANT_PRODUCTS = [
  {
    key: "carte-grise",
    label: "Carte grise / changement de titulaire",
    url: "/carte-grise",
    ctaLabel: "Démarrer ma demande",
    summary: "Pour mettre une carte grise à votre nom après l'achat d'un véhicule déjà immatriculé en France.",
  },
  {
    key: "cpi-ww",
    label: "CPI WW",
    url: "/cpi-ww",
    ctaLabel: "Démarrer mon CPI WW",
    summary: "Pour un véhicule importé ou en attente d'immatriculation définitive, sous réserve de vérification du dossier.",
  },
  {
    key: "quitus-fiscal",
    label: "Quitus fiscal",
    url: "/quitus-fiscal",
    ctaLabel: "Préparer mon quitus",
    summary: "Pour préparer le dossier fiscal d'un véhicule acheté dans un autre pays de l'Union européenne.",
  },
  {
    key: "carte-grise-finale-voiture-importee",
    label: "Carte grise définitive véhicule importé",
    url: "/carte-grise-finale-voiture-importee",
    ctaLabel: "Démarrer ma carte grise définitive",
    summary: "Pour finaliser l'immatriculation française d'un véhicule importé lorsque le dossier est prêt.",
  },
  {
    key: "certificat-conformite-coc",
    label: "Certificat de conformité COC",
    url: "/certificat-de-conformite-vehicule",
    ctaLabel: "Commander mon COC",
    summary: "Pour obtenir un certificat de conformité européen utile dans certains dossiers de véhicule importé.",
  },
  {
    key: "duplicata-carte-grise",
    label: "Duplicata de carte grise",
    url: "/duplicata-carte-grise",
    ctaLabel: "Demander un duplicata",
    summary: "Pour remplacer une carte grise perdue, volée ou abîmée.",
  },
  {
    key: "changement-adresse",
    label: "Changement d'adresse",
    url: "/changement-adresse",
    ctaLabel: "Changer mon adresse",
    summary: "Pour mettre à jour l'adresse indiquée sur votre certificat d'immatriculation.",
  },
  {
    key: "cession",
    label: "Cession de véhicule",
    url: "/cession-vehicule",
    ctaLabel: "Déclarer une cession",
    summary: "Pour déclarer la vente ou la transmission d'un véhicule à un acheteur.",
  },
  {
    key: "declaration-achat",
    label: "Déclaration d'achat",
    url: "/declaration-achat",
    ctaLabel: "Déclarer un achat",
    summary: "Pour les professionnels de l'automobile qui achètent un véhicule pour stock ou revente.",
  },
  {
    key: "fiche-identification-vehicule",
    label: "Fiche d'identification du véhicule",
    url: "/fiche-identification-vehicule",
    ctaLabel: "Demander une FIV",
    summary: "Pour obtenir les informations administratives d'un véhicule lorsque la carte grise est indisponible.",
  },
  {
    key: "succession-heritage",
    label: "Succession / héritage",
    url: "/succession-heritage",
    ctaLabel: "Démarrer la démarche",
    summary: "Pour une démarche liée à un véhicule dans un contexte de succession.",
  },
  {
    key: "transformation-2-5-places",
    label: "Transformation 2 à 5 places",
    url: "/transformation-2-5-places",
    ctaLabel: "Démarrer la transformation",
    summary: "Pour mettre à jour la carte grise après une modification du nombre de places.",
  },
  {
    key: "lever-immobilisation",
    label: "Lever d'immobilisation",
    url: "/lever-immobilisation",
    ctaLabel: "Demander la levée",
    summary: "Pour être accompagné sur une demande de levée d'immobilisation administrative.",
  },
  {
    key: "permis-de-conduire",
    label: "Permis de conduire",
    url: "/permis-de-conduire",
    ctaLabel: "Démarrer ma demande",
    summary: "Pour une demande, un renouvellement ou un duplicata lié au permis de conduire.",
  },
  {
    key: "autre",
    label: "Autre demande",
    url: "/contact",
    ctaLabel: "Contacter un conseiller",
    summary: "Pour une situation qui nécessite une vérification humaine avant de choisir le bon produit.",
  },
]

const PRODUCT_BY_KEY = Object.fromEntries(PRODUCT_ASSISTANT_PRODUCTS.map((product) => [product.key, product]))
const ALLOWED_KEYS = new Set(PRODUCT_ASSISTANT_PRODUCTS.map((product) => product.key))
const ALLOWED_CONFIDENCE = new Set(["high", "medium", "low"])
const MOJIBAKE_PATTERN =
  /(?:[\u00C2\u00C3][\u0080-\u00BF])|(?:\u00E2(?:[\u0080-\u00BF]|\u20AC|\u201A|\u201E|\u02C6|\u02DC|\u2122|\u0153|\uFFFD))|\uFFFD/

const SENSITIVE_TEXT_REPLACEMENTS = [
  [/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email masqué]"],
  [/\b(?:\+33|0033|0)\s*[1-9](?:[\s.-]*\d{2}){4}\b/g, "[téléphone masqué]"],
  [/\b[A-HJ-NPR-Z0-9]{17}\b/gi, "[VIN masqué]"],
  [/\b[A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}\b/gi, "[immatriculation masquée]"],
  [
    /\b\d{1,4}\s+(?:bis\s+|ter\s+)?(?:rue|avenue|av\.?|boulevard|bd\.?|chemin|route|allée|allee|impasse|place|quai|cours|square)\s+[^,.;\n]+(?:,\s*)?\d{5}\s+[A-Za-zÀ-ÖØ-öø-ÿ' -]+/gi,
    "[adresse masquée]",
  ],
  [
    /\b(?:document|pi[eè]ce|justificatif|carte grise|certificat)[\wÀ-ÖØ-öø-ÿ\s'/-]{0,40}(?:scann[eé]|scan|photo|pdf|t[eé]l[eé]vers[eé]|upload[eé])(?=$|[^A-Za-z0-9À-ÖØ-öø-ÿ])/gi,
    "[document transmis masqué]",
  ],
  [/\b(?:[a-z0-9._-]*(?:center|centre)[a-z0-9._-]*|garage[a-z0-9._-]{2,})\b/gi, "[nom professionnel masqué]"],
]

function containsMojibake(value) {
  return MOJIBAKE_PATTERN.test(String(value || ""))
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[œŒ]/g, "oe")
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function normalizePromptWhitespace(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function redactSensitiveText(value) {
  let text = normalizePromptWhitespace(value)

  for (const [pattern, replacement] of SENSITIVE_TEXT_REPLACEMENTS) {
    text = text.replace(pattern, replacement)
  }

  return text
}

function recentConversationText(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter((message) => message?.role === "user")
    .map((message) => String(message.content || ""))
    .join("\n")
    .slice(-2000)
}

function hasAny(text, phrases) {
  return phrases.some((phrase) => text.includes(normalizeSearchText(phrase)))
}

function hasToken(text, token) {
  return new RegExp(`(?:^| )${token}(?: |$)`).test(text)
}

function hasTransformationIntent(text) {
  return (
    (hasAny(text, ["2 places", "deux places"]) && hasAny(text, ["5 places", "cinq places"])) ||
    /\b2\s*(?:places?)?\s*(?:a|en|vers|-)\s*5\s*places?\b/.test(text)
  )
}

function resultFor(productKey, confidence, reason, options = {}) {
  const product = PRODUCT_BY_KEY[productKey] || PRODUCT_BY_KEY.autre

  return {
    message:
      options.message ||
      `Le produit le plus adapté semble être : ${product.label}. ${reason}`,
    recommendedProduct: product.key,
    confidence,
    reason,
    questions: options.questions || [],
    warnings: options.warnings || [
      "Un conseiller peut vérifier votre situation avant validation définitive.",
      "Bureau Immatriculation est un service privé indépendant.",
    ],
    cta: {
      label: product.ctaLabel,
      url: product.url,
    },
  }
}

function routeProductAssistantDeterministically(messages) {
  const text = normalizeSearchText(recentConversationText(messages))

  if (!text) {
    return resultFor("autre", "low", "Votre besoin n'est pas encore assez précis.", {
      message:
        "Pouvez-vous préciser votre situation : achat, import, perte de carte grise, vente, changement d'adresse ou demande professionnelle ?",
      questions: ["Quelle démarche souhaitez-vous effectuer ?"],
    })
  }

  if (hasAny(text, ["permis de conduire", "renouvellement permis", "duplicata permis"])) {
    return resultFor("permis-de-conduire", "high", "Votre message concerne le permis de conduire.")
  }

  if (hasAny(text, ["immobilisation", "levée d'immobilisation", "lever immobilisation"])) {
    return resultFor("lever-immobilisation", "high", "Votre message concerne une immobilisation administrative.")
  }

  if (hasAny(text, ["succession", "héritage", "deces", "décès", "hériter", "heritier"])) {
    return resultFor("succession-heritage", "high", "Votre demande semble liée à une succession.")
  }

  if (hasTransformationIntent(text)) {
    return resultFor(
      "transformation-2-5-places",
      "high",
      "Votre demande concerne une transformation du nombre de places."
    )
  }

  if (hasAny(text, ["fiche d'identification", "fiche identification", "fiv"])) {
    return resultFor("fiche-identification-vehicule", "high", "Vous demandez une fiche d'identification du véhicule.")
  }

  if (hasAny(text, ["coc", "certificat de conformité", "certificat conformite", "conformité européen"])) {
    return resultFor("certificat-conformite-coc", "high", "Votre demande concerne un certificat de conformité.")
  }

  if (hasAny(text, ["quitus", "fiscal"])) {
    return resultFor("quitus-fiscal", "high", "Votre demande concerne le quitus fiscal.")
  }

  if (
    hasAny(text, ["carte grise finale", "carte grise définitive", "immatriculation définitive", "immatriculation française"]) &&
    hasAny(text, ["import", "importé", "étranger", "ww", "cpi ww"])
  ) {
    return resultFor(
      "carte-grise-finale-voiture-importee",
      "high",
      "Votre demande semble concerner l'immatriculation définitive d'un véhicule importé."
    )
  }

  if (
    hasAny(text, ["garage", "professionnel auto", "pro auto", "marchand auto", "stock", "déclaration d'achat"]) ||
    hasToken(text, "da")
  ) {
    return resultFor(
      "declaration-achat",
      "high",
      "Votre message évoque un achat professionnel ou une déclaration d'achat."
    )
  }

  if (hasAny(text, ["perdu", "perdue", "volée", "volé", "abîmée", "abîmé", "détériorée", "duplicata"])) {
    return resultFor("duplicata-carte-grise", "high", "Votre carte grise semble perdue, volée ou abîmée.")
  }

  if (hasAny(text, ["change d'adresse", "changement d'adresse", "déménage", "nouvelle adresse"])) {
    return resultFor("changement-adresse", "high", "Votre demande concerne une mise à jour d'adresse.")
  }

  if (hasAny(text, ["cession", "je vends", "vendre", "vendu", "vente", "certificat de cession"])) {
    return resultFor(
      "cession",
      "medium",
      "Votre demande concerne la vente ou la déclaration de cession d'un véhicule.",
      {
        questions: ["La cession a-t-elle déjà été enregistrée ?"],
      }
    )
  }

  if (hasAny(text, ["import", "importé", "allemagne", "belgique", "italie", "espagne", "étranger", "cpi ww", "ww"])) {
    return resultFor("cpi-ww", "medium", "Votre demande concerne un véhicule importé ou une circulation provisoire.", {
      warnings: [
        "L'éligibilité au CPI WW dépend des pièces du dossier et des informations véhicule disponibles.",
        "Bureau Immatriculation est un service privé indépendant.",
      ],
    })
  }

  if (hasAny(text, ["acheté", "achat", "occasion", "mettre a mon nom", "mettre à mon nom", "titulaire", "carte grise"])) {
    return resultFor("carte-grise", "high", "Votre demande ressemble à un changement de titulaire.")
  }

  return resultFor("autre", "low", "Votre situation nécessite une précision avant de recommander un produit.", {
    message:
      "Pouvez-vous préciser si votre besoin concerne un achat, un import, une perte de carte grise, une vente, un changement d'adresse ou une demande professionnelle ?",
    questions: ["Quel est votre besoin principal ?"],
  })
}

function isSafeInternalUrl(value) {
  const url = typeof value === "string" ? value.trim() : ""

  if (!url) return false
  if (!url.startsWith("/") || url.startsWith("//")) return false
  if (url.includes("\\") || /%5c/i.test(url)) return false
  if (/^(?:https?:|javascript:)/i.test(url)) return false

  try {
    return new URL(url, SITE_ORIGIN).origin === SITE_ORIGIN
  } catch {
    return false
  }
}

function cleanShortText(value, fallback, maxLength) {
  const redacted = redactSensitiveText(value)
    .replace(/\s+/g, " ")
    .trim()

  return (redacted || fallback).slice(0, maxLength)
}

function cleanTextArray(value, maxItems) {
  if (!Array.isArray(value)) return []

  return value
    .map((item) => cleanShortText(item, "", 220))
    .filter(Boolean)
    .slice(0, maxItems)
}

function sanitizeProductAssistantResult(value) {
  const source = value && typeof value === "object" ? value : {}
  const requestedProductKey = source.recommendedProduct
  const product = ALLOWED_KEYS.has(requestedProductKey) ? PRODUCT_BY_KEY[requestedProductKey] : PRODUCT_BY_KEY.autre
  const confidence =
    product.key !== "autre" && ALLOWED_CONFIDENCE.has(source.confidence) ? source.confidence : "low"
  const fallback = resultFor(product.key, confidence, product.summary)
  const cta = source.cta && typeof source.cta === "object" ? source.cta : {}
  const requestedCtaUrl = typeof cta.url === "string" ? cta.url.trim() : ""
  const ctaUrl = isSafeInternalUrl(requestedCtaUrl) && requestedCtaUrl === product.url ? requestedCtaUrl : product.url
  const ctaLabel = cleanShortText(cta.label, product.ctaLabel, 80)
  const warnings = cleanTextArray(source.warnings, 3)

  return {
    message: cleanShortText(source.message, fallback.message, 900),
    recommendedProduct: product.key,
    confidence,
    reason: cleanShortText(source.reason, product.summary, 400),
    questions: cleanTextArray(source.questions, 3),
    warnings: warnings.length ? warnings : ["Bureau Immatriculation est un service privé indépendant."],
    cta: {
      label: ctaLabel || product.ctaLabel,
      url: ctaUrl,
    },
  }
}

function buildProductAssistantPrompt(messages) {
  const safeMessages = (Array.isArray(messages) ? messages : [])
    .slice(-8)
    .map((message) => ({
      role: message?.role === "assistant" ? "assistant" : "user",
      content: redactSensitiveText(String(message?.content || "")).slice(0, 800),
    }))

  const system = [
    "Tu es l'assistant IA public de Bureau Immatriculation.",
    "Objectif: guider le visiteur vers le bon produit Bureau Immatriculation, sans traiter ni afficher de données personnelles.",
    "Réponds uniquement en JSON valide.",
    "Ne prétends jamais être ANTS, France Titres, SIV, un service public ou un organisme officiel.",
    "Ne promets pas de délai, validation administrative, prix officiel, montant de taxe, garantie ou résultat administratif.",
    "Ne demande pas au visiteur d'envoyer des documents privés dans ce chat.",
    "Mentionne si utile: Bureau Immatriculation est un Service privé indépendant.",
    "Préserve les accents français dans les messages visibles.",
    "Choisis seulement un recommendedProduct présent dans la liste autorisée.",
    "Utilise seulement une URL CTA interne fournie par la fiche produit choisie.",
  ].join("\n")

  const user = [
    "Produits autorisés:",
    JSON.stringify(PRODUCT_ASSISTANT_PRODUCTS, null, 2),
    "",
    "Règles métier anonymisées:",
    "- Achat d'un véhicule d'occasion en France: carte grise / changement de titulaire.",
    "- Import + besoin de circuler rapidement: CPI WW, sous réserve de vérification du dossier.",
    "- Import avec demande de carte grise finale ou définitive: carte grise définitive véhicule importé.",
    "- Quitus ou contexte fiscal d'un véhicule acheté dans l'Union européenne: quitus fiscal.",
    "- Certificat de conformité, COC ou conformité européenne: certificat de conformité COC.",
    "- Professionnel auto, garage, stock ou DA: déclaration d'achat.",
    "- Vente, cession ou certificat de cession: cession de véhicule; poser une courte question si le contexte est ambigu.",
    "- Carte grise perdue, volée, abîmée ou détériorée: duplicata.",
    "- Changement d'adresse ou déménagement: changement d'adresse.",
    "- FIV ou fiche d'identification: fiche d'identification du véhicule.",
    "- Succession, héritage ou décès: succession / héritage.",
    "- Transformation 2 à 5 places: transformation 2 à 5 places.",
    "- Immobilisation administrative: lever d'immobilisation.",
    "- Permis, renouvellement ou duplicata de permis: permis de conduire.",
    "- Si le besoin reste flou: autre demande et poser une question courte.",
    "",
    "Format JSON exact:",
    JSON.stringify(
      {
        message: "message court en français",
        recommendedProduct: "one allowed product key",
        confidence: "high|medium|low",
        reason: "courte raison",
        questions: ["question courte si besoin"],
        warnings: ["avertissement conformité si besoin"],
        cta: { label: "libellé CTA", url: "/url-interne-autorisée" },
      },
      null,
      2
    ),
    "",
    "Conversation récente anonymisée:",
    JSON.stringify(safeMessages, null, 2),
  ].join("\n")

  return { system, user }
}

exports.PRODUCT_ASSISTANT_GREETING = PRODUCT_ASSISTANT_GREETING
exports.PRODUCT_ASSISTANT_PRODUCTS = PRODUCT_ASSISTANT_PRODUCTS
exports.PRODUCT_ASSISTANT_QUICK_REPLIES = PRODUCT_ASSISTANT_QUICK_REPLIES
exports.buildProductAssistantPrompt = buildProductAssistantPrompt
exports.containsMojibake = containsMojibake
exports.normalizeSearchText = normalizeSearchText
exports.routeProductAssistantDeterministically = routeProductAssistantDeterministically
exports.sanitizeProductAssistantResult = sanitizeProductAssistantResult
