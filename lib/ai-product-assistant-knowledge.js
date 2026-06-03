const SITE_ORIGIN = "https://bureau-immatriculation.fr"
const PRIVATE_SERVICE_WARNING = "Bureau Immatriculation est un service privé indépendant."
const SAFE_ADVISER_WARNING = "Un conseiller peut vérifier votre situation avant la suite de la démarche."

const PRODUCT_ASSISTANT_GREETING =
  "Bonjour, Je suis l'assistant IA de Bureau Immatriculation, merci d'expliquer votre besoin, je saurai vous guider."

const PRODUCT_ASSISTANT_QUICK_REPLIES = Object.freeze([
  "J'ai acheté un véhicule",
  "Véhicule importé",
  "Carte grise perdue",
  "Je vends un véhicule",
  "Je suis professionnel auto",
  "Je change d'adresse",
])

const PRODUCT_ASSISTANT_PRODUCT_DEFINITIONS = [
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

const INTERNAL_PRODUCT_ASSISTANT_PRODUCTS = Object.freeze(
  PRODUCT_ASSISTANT_PRODUCT_DEFINITIONS.map((product) => Object.freeze({ ...product }))
)
const PRODUCT_ASSISTANT_PRODUCTS = Object.freeze(
  INTERNAL_PRODUCT_ASSISTANT_PRODUCTS.map((product) => Object.freeze({ ...product }))
)
const PRODUCT_BY_KEY = Object.freeze(
  Object.fromEntries(INTERNAL_PRODUCT_ASSISTANT_PRODUCTS.map((product) => [product.key, product]))
)
const ALLOWED_KEYS = new Set(INTERNAL_PRODUCT_ASSISTANT_PRODUCTS.map((product) => product.key))
const ALLOWED_CONFIDENCE = new Set(["high", "medium", "low"])
const MOJIBAKE_PATTERN =
  /(?:[\u00C2\u00C3][\u0080-\u00BF])|(?:\u00E2(?:[\u0080-\u00BF]|\u20AC|\u201A|\u201E|\u02C6|\u02DC|\u2122|\u0153|\uFFFD))|\uFFFD/
const FORBIDDEN_CLAIM_PATTERNS = [
  /\bants\b/,
  /\bfrance titres\b/,
  /\bservice public\b/,
  /\b(?:organisme|plateforme|service|site|structure|administration)\s+publi(?:c|que)s?\b/,
  /\bpubli(?:c|que)s?\b.*\b(?:etat|gouvernement|officiel|habilitation\w*|habilite\w*|agrement\w*|agree\w*|autorise\w*|mandat\w*|reconnu\w*)\b/,
  /\b(?:etat|gouvernement|officiel|habilitation\w*|habilite\w*|agrement\w*|agree\w*|autorise\w*|mandat\w*|reconnu\w*)\b.*\bpubli(?:c|que)s?\b/,
  /\b(?:gouvernement|gouvernemental|gouvernementale)\b/,
  /\betat\b/,
  /\bofficiel(?:le|s|les)?\b/,
  /\bofficial\b/,
  /\bsiv\b/,
  /\b(?:habilitation\w*|habilite\w*|agrement\w*|agree\w*|agrees\w*|agremente\w*|autorise\w*|mandat\w*|mandate\w*|reconnu\w*)\b/,
  /\b(?:connecte\w*|connexion|acces|access)\b.*\bsiv\b/,
  /\bsiv\b.*\b(?:connecte\w*|connexion|acces|access)\b/,
  /\bsiv\b.*\b(?:habilitation\w*|habilite\w*|agrement\w*|agree\w*|agremente\w*|autorise\w*|mandat\w*)\b/,
  /\b(?:habilitation\w*|habilite\w*|agrement\w*|agree\w*|agremente\w*|autorise\w*|mandat\w*)\b.*\bsiv\b/,
  /\b0\s*(?:euro|euros|eur)?\b/,
  /\bzero\s*(?:euro|euros|eur)\b/,
  /\bgratuit(?:e|s|es)?\b/,
  /\bsans\s+frais\b/,
  /\boffert(?:e|s|es)?\b/,
  /\bfree\b/,
  /\bprix\b.*\b(?:officiel(?:le|s|les)?|gratuit(?:e|s|es)?|0\s*(?:euro|euros|eur)?|zero\s*(?:euro|euros|eur))\b/,
  /\b(?:officiel(?:le|s|les)?|gratuit(?:e|s|es)?|0\s*(?:euro|euros|eur)?|zero\s*(?:euro|euros|eur))\b.*\bprix\b/,
  /\b(?:24|48)\s*(?:h|heure|heures)\b/,
  /\b(?:pret|prete|prets|pretes|traite|traitee|traites|traitees)\b.*\b(?:sous|en)\b.*\b\d{1,3}\s*(?:h|heure|heures)\b/,
  /\b(?:pret|prete|prets|pretes|traite|traitee|traites|traitees|obtention|valide|validee|valides|validees)\b.*\b(?:sous|dans|en)\b.*\b(?:\d{1,3}\s*)?(?:jour|jours|journee|journees)(?:\s+ouvre|\s+ouvres|\s+ouvree|\s+ouvrees)?\b/,
  /\b(?:garanti|garantie|garanties|garantis|garantit|garantir|garantissons|guaranteed)\b/,
  /\b(?:assure|assuree|assures|assurees|assurance)\b.*\b(?:obtention|resultat|validation|delai|delais|carte grise|dossier)\b/,
  /\b(?:obtention|resultat|outcome|validation|validation administrative|resultat administratif|immatriculation|carte grise|dossier)\b.*\b(?:garanti|garantie|garanties|garantis|garantit|garantir|garantissons|guaranteed|assure|assuree|assures|assurees)\b/,
  /\b(?:valide|validee|valides|validees)\b.*\b(?:sous|en)\b.*\b\d{1,3}\s*(?:h|heure|heures)\b/,
  /\b(?:certitude|certain|certaine|assurance)\b.*\b(?:validation|delai|delais|carte grise)\b/,
]

const SENSITIVE_TEXT_REPLACEMENTS = [
  [/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email masqué]"],
  [/\b(?:\+33\s*(?:\(0\)\s*)?|0033\s*|0)\s*[1-9](?:[\s.-]*\d{2}){4}\b/g, "[téléphone masqué]"],
  [/\b[A-HJ-NPR-Z0-9]{17}\b/gi, "[VIN masqué]"],
  [/\b[A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}\b/gi, "[immatriculation masquée]"],
  [
    /\b\d{1,4}\s+(?:bis\s+|ter\s+)?(?:rue|avenue|av\.?|boulevard|bd\.?|chemin|route|allée|allee|impasse|place|quai|cours|square)\s+[^,.;\n]{2,80}(?:,\s*\d{5}\s+[A-Za-zÀ-ÖØ-öø-ÿ' -]+)?/gi,
    "[adresse masquée]",
  ],
  [
    /\b(?:document|pi[eè]ce|justificatif|carte grise|certificat)[\wÀ-ÖØ-öø-ÿ\s'/-]{0,40}(?:scann[eé]|scan|photo|pdf|t[eé]l[eé]vers[eé]|upload[eé])(?=$|[^A-Za-z0-9À-ÖØ-öø-ÿ])/gi,
    "[document transmis masqué]",
  ],
  [/\b(?:carte[\s._-]*grise|immatriculation)[a-z0-9._-]{2,}\b/gi, "[nom professionnel masqué]"],
  [/\bgarage[a-z0-9._-]{3,}\b/gi, "[nom professionnel masqué]"],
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

function stringFromScalar(value) {
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  return ""
}

function normalizePromptWhitespace(value) {
  return stringFromScalar(value)
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function hasForbiddenComplianceClaim(value) {
  const text = normalizeSearchText(value)

  return FORBIDDEN_CLAIM_PATTERNS.some((pattern) => pattern.test(text))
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

function hasWwIntent(text) {
  return hasAny(text, ["cpi ww"]) || hasToken(text, "ww")
}

function hasImportIntent(text) {
  return (
    hasAny(text, ["import", "importé", "allemagne", "belgique", "italie", "espagne", "étranger"]) ||
    hasWwIntent(text)
  )
}

function hasProfessionalPurchaseIntent(text) {
  if (hasToken(text, "da") || hasAny(text, ["déclaration d'achat", "declaration d achat"])) return true

  const professionalContext =
    hasAny(text, ["professionnel auto", "pro auto", "marchand auto"]) || hasToken(text, "garage")

  return professionalContext && hasAny(text, ["stock", "revente", "revendre"])
}

function hasTransformationIntent(text) {
  return (
    (hasAny(text, ["2 places", "deux places"]) && hasAny(text, ["5 places", "cinq places"])) ||
    /\b2\s*(?:places?)?\s*(?:a|en|vers|-)\s*5\s*places?\b/.test(text)
  )
}

function withPrivateServiceWarning(warnings) {
  const sourceWarnings = Array.isArray(warnings) ? warnings.map(String).filter(Boolean) : []

  return sourceWarnings.includes(PRIVATE_SERVICE_WARNING)
    ? sourceWarnings
    : [...sourceWarnings, PRIVATE_SERVICE_WARNING]
}

function resultFor(productKey, confidence, reason, options = {}) {
  const product = PRODUCT_BY_KEY[productKey] || PRODUCT_BY_KEY.autre
  const productUrl = safeProductUrl(product)
  const warnings = options.warnings
    ? withPrivateServiceWarning(options.warnings)
    : [SAFE_ADVISER_WARNING, PRIVATE_SERVICE_WARNING]

  return {
    message:
      options.message ||
      `Le produit le plus adapté semble être : ${product.label}. ${reason}`,
    recommendedProduct: product.key,
    confidence,
    reason,
    questions: options.questions || [],
    warnings,
    cta: {
      label: product.ctaLabel,
      url: productUrl,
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

  if (hasAny(text, ["quitus"]) || (hasToken(text, "fiscal") && hasImportIntent(text))) {
    return resultFor("quitus-fiscal", "high", "Votre demande concerne le quitus fiscal.")
  }

  if (
    hasAny(text, ["carte grise finale", "carte grise définitive", "immatriculation définitive", "immatriculation française"]) &&
    hasImportIntent(text)
  ) {
    return resultFor(
      "carte-grise-finale-voiture-importee",
      "high",
      "Votre demande semble concerner l'immatriculation définitive d'un véhicule importé."
    )
  }

  if (hasProfessionalPurchaseIntent(text)) {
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

  if (hasAny(text, ["mise en vente", "mis en vente"])) {
    return resultFor("autre", "low", "Votre situation nécessite une précision avant de recommander un produit.", {
      message:
        "Votre véhicule semble être en préparation de vente. Voulez-vous déclarer une cession déjà réalisée ou préparer une autre démarche ?",
      questions: ["La vente est-elle déjà conclue avec un acheteur ?"],
    })
  }

  if (
    hasAny(text, [
      "cession",
      "je vends",
      "je vend",
      "vendre",
      "vendu",
      "certificat de cession",
      "déclarer la vente",
      "declaration de vente",
    ])
  ) {
    return resultFor(
      "cession",
      "medium",
      "Votre demande concerne la vente ou la déclaration de cession d'un véhicule.",
      {
        questions: ["La cession a-t-elle déjà été enregistrée ?"],
      }
    )
  }

  if (hasImportIntent(text)) {
    return resultFor("cpi-ww", "medium", "Votre demande concerne un véhicule importé ou une circulation provisoire.", {
      warnings: [
        "L'éligibilité au CPI WW dépend des pièces du dossier et des informations véhicule disponibles.",
        PRIVATE_SERVICE_WARNING,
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

function safeProductUrl(product) {
  if (product && isSafeInternalUrl(product.url)) return product.url

  const contactUrl = PRODUCT_BY_KEY.autre?.url
  return isSafeInternalUrl(contactUrl) ? contactUrl : "/contact"
}

function cleanShortText(value, fallback, maxLength) {
  const redacted = redactSensitiveText(value)
    .replace(/\s+/g, " ")
    .trim()

  return (redacted || String(fallback || "")).slice(0, maxLength)
}

function cleanTextArray(value, maxItems) {
  if (!Array.isArray(value)) return []

  return value
    .map((item) => cleanShortText(item, "", 220))
    .filter((item) => !hasForbiddenComplianceClaim(item))
    .filter(Boolean)
    .slice(0, maxItems)
}

function cleanModelText(value, fallback, maxLength) {
  const cleaned = cleanShortText(value, fallback, maxLength)

  return hasForbiddenComplianceClaim(cleaned) ? cleanShortText(fallback, "", maxLength) : cleaned
}

function sanitizeWarnings(value) {
  const sourceWarnings = cleanTextArray(value, 2)
  if (Array.isArray(value) && value.length && !sourceWarnings.length) return [PRIVATE_SERVICE_WARNING]

  const warnings = sourceWarnings.length ? sourceWarnings : [SAFE_ADVISER_WARNING]

  return withPrivateServiceWarning(warnings).slice(0, 3)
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
  const productUrl = safeProductUrl(product)
  const ctaUrl = isSafeInternalUrl(requestedCtaUrl) && requestedCtaUrl === productUrl ? requestedCtaUrl : productUrl

  return {
    message: cleanModelText(source.message, fallback.message, 900),
    recommendedProduct: product.key,
    confidence,
    reason: cleanModelText(source.reason, product.summary, 400),
    questions: cleanTextArray(source.questions, 3),
    warnings: sanitizeWarnings(source.warnings),
    cta: {
      label: product.ctaLabel,
      url: ctaUrl,
    },
  }
}

function addIntentSignal(signals, signal) {
  if (!signals.includes(signal)) signals.push(signal)
}

function extractIntentSignals(text) {
  const signals = []

  if (hasAny(text, ["achat", "acheté", "occasion", "mettre a mon nom", "mettre à mon nom", "titulaire"])) {
    addIntentSignal(signals, "achat / changement de titulaire")
  }
  if (hasImportIntent(text)) addIntentSignal(signals, "import")
  if (hasWwIntent(text)) addIntentSignal(signals, "CPI WW / immatriculation temporaire")
  if (hasAny(text, ["quitus"])) addIntentSignal(signals, "quitus fiscal")
  if (hasAny(text, ["coc", "certificat de conformité", "certificat conformite"])) {
    addIntentSignal(signals, "certificat de conformité COC")
  }
  if (hasAny(text, ["perdu", "perdue", "volée", "volé", "abîmée", "abîmé", "détériorée", "duplicata"])) {
    addIntentSignal(signals, "duplicata / carte grise indisponible")
  }
  if (hasAny(text, ["change d'adresse", "changement d'adresse", "déménage", "nouvelle adresse"])) {
    addIntentSignal(signals, "changement d'adresse")
  }
  if (hasProfessionalPurchaseIntent(text)) addIntentSignal(signals, "déclaration d'achat professionnelle")
  if (hasAny(text, ["cession", "je vends", "je vend", "vendre", "vendu", "certificat de cession"])) {
    addIntentSignal(signals, "cession / vente réalisée")
  }
  if (hasAny(text, ["fiche d'identification", "fiche identification", "fiv"])) {
    addIntentSignal(signals, "fiche d'identification du véhicule")
  }
  if (hasAny(text, ["succession", "héritage", "deces", "décès"])) addIntentSignal(signals, "succession / héritage")
  if (hasTransformationIntent(text)) addIntentSignal(signals, "transformation 2 à 5 places")
  if (hasAny(text, ["immobilisation", "levée d'immobilisation", "lever immobilisation"])) {
    addIntentSignal(signals, "lever d'immobilisation")
  }
  if (hasAny(text, ["permis de conduire", "renouvellement permis", "duplicata permis"])) {
    addIntentSignal(signals, "permis de conduire")
  }

  return signals.length ? signals : ["besoin à préciser"]
}

function buildConversationIntentSummary(messages) {
  const text = normalizeSearchText(recentConversationText(messages))
  const route = routeProductAssistantDeterministically(messages)
  const product = PRODUCT_BY_KEY[route.recommendedProduct] || PRODUCT_BY_KEY.autre
  const detectedIntents = extractIntentSignals(text)

  return {
    recommendedProduct: product.key,
    productLabel: product.label,
    confidence: route.confidence,
    detectedIntents,
    needsClarification: route.confidence === "low",
    summary: detectedIntents.join(", "),
  }
}

function buildProductAssistantPrompt(messages) {
  const intentSummary = buildConversationIntentSummary(messages)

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
    "- Professionnel auto avec stock/revente, garage dans un contexte de stock, ou DA: déclaration d'achat.",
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
    "Synthèse locale sans données personnelles:",
    JSON.stringify(intentSummary, null, 2),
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
