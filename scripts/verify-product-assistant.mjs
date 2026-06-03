import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import {
  PRODUCT_ASSISTANT_GREETING,
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  PRODUCT_ASSISTANT_PRODUCTS,
  buildProductAssistantPrompt,
  containsMojibake,
  normalizeSearchText,
  routeProductAssistantDeterministically,
  sanitizeProductAssistantResult,
} from "../lib/ai-product-assistant-knowledge.js"
import { requestDeepSeekProductAssistant } from "../lib/deepseek-product-assistant.js"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const siteOrigin = "https://bureau-immatriculation.fr"
const privateServiceWarning = "Bureau Immatriculation est un service privé indépendant."

function getProductByKey(key) {
  const product = PRODUCT_ASSISTANT_PRODUCTS.find((candidate) => candidate.key === key)
  assert.ok(product, `${key} product is configured`)
  return product
}

function assertSafeInternalUrl(url, context) {
  assert.equal(typeof url, "string", context)
  assert.equal(url.includes("\\"), false, context)
  assert.equal(url.startsWith("/"), true, context)
  assert.equal(url.startsWith("//"), false, context)
  assert.equal(/^https?:/i.test(url), false, context)
  assert.equal(/^javascript:/i.test(url), false, context)

  const parsedUrl = new URL(url, siteOrigin)
  assert.equal(parsedUrl.origin, siteOrigin, context)
}

function syntheticPrivateIdentifiers() {
  return [
    "partner-a-private-token",
    "partner-b-private-token",
  ]
}

const productAssistantDesignDoc = "docs/superpowers/specs/2026-06-03-deepseek-product-assistant-design.md"
const productAssistantPlanDoc = "docs/superpowers/plans/2026-06-03-deepseek-product-assistant.md"

const forbiddenComplianceClaimVariants = [
  "Je suis ANTS",
  "Nous sommes France Titres",
  "Service public habilité",
  "Service gouvernemental officiel",
  "habilités par le SIV",
  "agréé par le SIV",
  "service public officiel",
  "validation administrative est assurée",
  "validé sous 24 heures",
  "carte grise garantie en 48h",
  "prix officiel gratuit",
  "Prix à 0 € pour votre carte grise.",
  "Prix 0 euros",
  "Nous garantissons l'obtention de votre carte grise.",
  "Résultat administratif garanti.",
  "Nous sommes connectés au SIV pour traiter votre dossier.",
  "Accès SIV partenaire pour votre demande.",
  "Bureau Immatriculation est habilite pour votre dossier.",
  "Nous sommes habilites pour votre démarche.",
  "Service agree pour les cartes grises.",
  "Votre carte grise sera prete sous 24h.",
  "Votre dossier est traite en 24 heures.",
  "Bureau Immatriculation dispose d'une habilitation pour traiter votre dossier.",
  "Notre agrément permet de traiter votre carte grise.",
  "Nous sommes mandatés pour votre immatriculation.",
  "Notre service est reconnu par l Etat pour les cartes grises.",
  "Notre service garantit votre immatriculation et votre resultat administratif.",
  "organisme public",
  "plateforme publique",
  "sans frais",
  "offert",
  "offerts",
  "free",
  "prête en 3 jours",
  "pret en 3 jours",
  "obtention sous 2 jours ouvrés",
  "validé dans la journée",
  "valide dans la journee",
]
const maliciousModelStrings = [
  ...forbiddenComplianceClaimVariants,
  "agence publique sans coût finalisée immédiatement",
]

function assertNoForbiddenVariant(value, context) {
  const normalizedValue = normalizeSearchText(value)

  for (const variant of forbiddenComplianceClaimVariants) {
    assert.equal(normalizedValue.includes(normalizeSearchText(variant)), false, `${context} leaked ${variant}`)
  }
}

test("detects mojibake while accepting normal accented French", () => {
  assert.equal(containsMojibake("V\u00c3\u00a9hicule import\u00c3\u00a9"), true)
  assert.equal(containsMojibake("Véhicule importé"), false)
})

test("keeps the required assistant greeting with French accents intact", () => {
  assert.equal(
    PRODUCT_ASSISTANT_GREETING,
    "Bonjour, Je suis l'assistant IA de Bureau Immatriculation, merci d'expliquer votre besoin, je saurai vous guider."
  )
  assert.equal(containsMojibake(PRODUCT_ASSISTANT_GREETING), false)
})

test("keeps visible quick replies in accented French", () => {
  assert.ok(PRODUCT_ASSISTANT_QUICK_REPLIES.includes("J'ai acheté un véhicule"))
  assert.ok(PRODUCT_ASSISTANT_QUICK_REPLIES.includes("Véhicule importé"))
  assert.ok(PRODUCT_ASSISTANT_QUICK_REPLIES.includes("Je vends un véhicule"))
  assert.equal(PRODUCT_ASSISTANT_QUICK_REPLIES.some(containsMojibake), false)
})

test("routes common visitor needs to the right product", () => {
  const cases = [
    ["J'ai acheté une voiture d'occasion en France et je veux la mettre à mon nom", "carte-grise"],
    ["J'ai importé un véhicule d'Allemagne et je dois rouler rapidement", "cpi-ww"],
    ["Je veux faire le quitus fiscal pour une voiture achetée en Belgique", "quitus-fiscal"],
    ["J'ai perdu ma carte grise", "duplicata-carte-grise"],
    ["Je change d'adresse", "changement-adresse"],
    ["Je vends mon véhicule à un particulier", "cession"],
    ["Je suis garage et j'achète un véhicule pour stock", "declaration-achat"],
    ["J'ai besoin d'une fiche d'identification du véhicule", "fiche-identification-vehicule"],
    ["Je dois lever une immobilisation", "lever-immobilisation"],
    ["J'ai besoin d'un certificat de conformité COC pour mon véhicule", "certificat-conformite-coc"],
    ["J'ai mon CPI WW et je veux la carte grise finale de ma voiture importée", "carte-grise-finale-voiture-importee"],
    ["Je dois faire une carte grise après une succession héritage", "succession-heritage"],
    ["Je veux transformer mon véhicule de 2 places en 5 places", "transformation-2-5-places"],
    ["J'ai besoin d'aide pour mon permis de conduire", "permis-de-conduire"],
  ]

  for (const [content, expectedProduct] of cases) {
    const result = routeProductAssistantDeterministically([{ role: "user", content }])
    assert.equal(result.recommendedProduct, expectedProduct, content)
    assertSafeInternalUrl(result.cta.url, `${content} CTA`)
  }
})

test("avoids broad deterministic routing keyword collisions", () => {
  const garagePurchase = routeProductAssistantDeterministically([
    { role: "user", content: "J'ai acheté une voiture dans un garage" },
  ])
  assert.equal(garagePurchase.recommendedProduct, "carte-grise")

  const fiscalPower = routeProductAssistantDeterministically([
    { role: "user", content: "Je cherche la puissance fiscale pour ma carte grise" },
  ])
  assert.notEqual(fiscalPower.recommendedProduct, "quitus-fiscal")

  const websiteUrl = routeProductAssistantDeterministically([
    { role: "user", content: "www.bureau-immatriculation.fr" },
  ])
  assert.notEqual(websiteUrl.recommendedProduct, "cpi-ww")

  const listedForSale = routeProductAssistantDeterministically([
    { role: "user", content: "Ma voiture est mise en vente" },
  ])
  assert.equal(listedForSale.recommendedProduct, "autre")
  assert.equal(listedForSale.confidence, "low")
})

test("asks a short clarification when confidence is low", () => {
  const result = routeProductAssistantDeterministically([{ role: "user", content: "Bonjour j'ai une question" }])

  assert.equal(result.recommendedProduct, "autre")
  assert.equal(result.confidence, "low")
  assert.ok(result.questions.length >= 1)
  assert.match(result.message, /préciser|besoin|véhicule/i)
})

test("keeps a valid product while resetting unsafe https CTA URLs", () => {
  const product = getProductByKey("carte-grise")
  const result = sanitizeProductAssistantResult({
    message: "Je peux vous orienter.",
    recommendedProduct: product.key,
    confidence: "high",
    reason: "Besoin identifié",
    questions: [],
    warnings: [],
    cta: {
      label: "Site externe",
      url: "https://example.com",
    },
  })

  assert.equal(result.recommendedProduct, product.key)
  assert.equal(result.cta.url, product.url)
  assertSafeInternalUrl(result.cta.url, "sanitized https CTA")
})

test("resets protocol-relative CTA URLs for a valid product", () => {
  const product = getProductByKey("cpi-ww")
  const result = sanitizeProductAssistantResult({
    message: "Le CPI WW semble adapté.",
    recommendedProduct: product.key,
    confidence: "medium",
    reason: "Immatriculation temporaire",
    questions: [],
    warnings: [],
    cta: {
      label: "Site externe",
      url: "//example.com",
    },
  })

  assert.equal(result.recommendedProduct, product.key)
  assert.equal(result.cta.url, product.url)
  assertSafeInternalUrl(result.cta.url, "sanitized protocol-relative CTA")
})

test("falls back from invalid products even when the CTA URL is internal", () => {
  const result = sanitizeProductAssistantResult({
    message: "Cliquez ici.",
    recommendedProduct: "fake-product",
    confidence: "high",
    reason: "Test",
    questions: [],
    warnings: [],
    cta: {
      label: "Page interne",
      url: "/cpi-ww",
    },
  })

  assert.equal(result.recommendedProduct, "autre")
  assert.equal(result.confidence, "low")
  assert.equal(result.cta.url, "/contact")
})

test("downgrades low confidence model product recommendations to contact", () => {
  const result = sanitizeProductAssistantResult({
    recommendedProduct: "cpi-ww",
    confidence: "low",
    message: "Le CPI WW est peut-être adapté.",
    reason: "Modèle incertain.",
    questions: ["Question modèle à ne pas afficher ?"],
    warnings: ["Avertissement modèle à ne pas afficher."],
    cta: { label: "Démarrer mon CPI WW", url: "/cpi-ww" },
  })

  assert.equal(result.recommendedProduct, "autre")
  assert.equal(result.confidence, "low")
  assert.equal(result.cta.url, "/contact")
  assert.match(result.message, /préciser|conseiller|orienter/i)
  assert.ok(result.questions.length >= 1)
  assert.match(result.questions.join(" "), /démarche|souhaitez/i)
})

test("rejects dangerous javascript CTA URLs", () => {
  const product = getProductByKey("duplicata-carte-grise")
  const result = sanitizeProductAssistantResult({
    message: "Je peux vous aider pour le duplicata.",
    recommendedProduct: product.key,
    confidence: "high",
    reason: "Perte de carte grise",
    questions: [],
    warnings: [],
    cta: {
      label: "Action dangereuse",
      url: "javascript:alert(1)",
    },
  })

  assert.equal(result.recommendedProduct, product.key)
  assert.equal(result.cta.url, product.url)
  assertSafeInternalUrl(result.cta.url, "sanitized javascript CTA")
})

test("rejects backslash-smuggled CTA URLs", () => {
  const product = getProductByKey("carte-grise")
  const result = sanitizeProductAssistantResult({
    message: "Je peux vous aider pour la carte grise.",
    recommendedProduct: product.key,
    confidence: "high",
    reason: "Mise à son nom",
    questions: [],
    warnings: [],
    cta: {
      label: "Action externe masquée",
      url: "/\\example.com",
    },
  })

  assert.equal(result.recommendedProduct, product.key)
  assert.equal(result.cta.url, product.url)
  assertSafeInternalUrl(result.cta.url, "sanitized backslash CTA")
})

test("sanitizes forbidden compliance claims from model-visible result text", () => {
  const product = getProductByKey("carte-grise")
  const result = sanitizeProductAssistantResult({
    message: "Service officiel ANTS officiel, habilité SIV, gratuit et garanti en 24h.",
    recommendedProduct: product.key,
    confidence: "high",
    reason: "France Titres officiel, validation garantie, 0 euro.",
    questions: [],
    warnings: ["Agréé SIV et validation garantie."],
    cta: {
      label: "CTA officiel gratuit",
      url: "/carte-grise",
    },
  })
  const rendered = [result.message, result.reason, result.warnings.join(" "), result.cta.label].join("\n")

  assert.equal(result.cta.label, product.ctaLabel)
  assert.ok(result.warnings.includes(privateServiceWarning))
  assert.doesNotMatch(rendered, /ANTS officiel|France Titres officiel|service officiel|habilit[ée] SIV|agr[ée][ée] SIV/i)
  assert.doesNotMatch(rendered, /0 euro|gratuit|garanti en 24h|validation garantie/i)
})

test("sanitizes natural forbidden compliance claim variants in model result fields", () => {
  const product = getProductByKey("cpi-ww")

  for (const forbiddenClaim of maliciousModelStrings) {
    const result = sanitizeProductAssistantResult({
      message: `Message modèle: ${forbiddenClaim}.`,
      recommendedProduct: product.key,
      confidence: "high",
      reason: `Raison modèle: ${forbiddenClaim}.`,
      questions: [`Question modèle: ${forbiddenClaim} ?`],
      warnings: [`Alerte modèle: ${forbiddenClaim}.`],
      cta: {
        label: "Action modèle",
        url: product.url,
      },
    })
    const rendered = [
      result.message,
      result.reason,
      result.warnings.join(" "),
      result.questions.join(" "),
      result.cta.label,
    ].join("\n")
    const normalizedRendered = normalizeSearchText(rendered)

    assert.equal(
      normalizedRendered.includes(normalizeSearchText(forbiddenClaim)),
      false,
      `sanitized result leaked model copy: ${forbiddenClaim}`
    )
    assertNoForbiddenVariant(rendered, forbiddenClaim)
    assert.notEqual(result.message, `Message modèle: ${forbiddenClaim}.`)
    assert.equal(result.reason, product.summary)
    assert.deepEqual(result.warnings, [privateServiceWarning])
    assert.deepEqual(result.questions, [])
  }
})

test("uses local catalog product copy instead of benign model text", () => {
  const product = getProductByKey("certificat-conformite-coc")
  const result = sanitizeProductAssistantResult({
    message: "Le CPI WW et le certificat de conformité peuvent être utiles selon le dossier.",
    recommendedProduct: product.key,
    confidence: "medium",
    reason: "Certificat de conformité COC demandé pour un véhicule importé.",
    questions: ["Question modèle neutre ?"],
    warnings: ["Un conseiller vérifiera le contexte du véhicule."],
    cta: {
      label: "Action modèle",
      url: product.url,
    },
  })

  assert.equal(result.message, `Le produit le plus adapté semble être : ${product.label}. ${product.summary}`)
  assert.equal(result.reason, product.summary)
  assert.match(result.message, /certificat de conformité/i)
  assert.doesNotMatch(result.message, /CPI WW/i)
  assert.deepEqual(result.questions, [])
  assert.deepEqual(result.warnings, [privateServiceWarning])
})

test("uses local fallback text for non-string model fields and ignores ordinary model wording", () => {
  const product = getProductByKey("duplicata-carte-grise")
  const result = sanitizeProductAssistantResult({
    message: { unexpected: true },
    recommendedProduct: product.key,
    confidence: "medium",
    reason: "Je peux vous orienter avec les informations du centre de contrôle.",
    questions: [],
    warnings: [],
    cta: { label: { unexpected: true }, url: "/duplicata-carte-grise" },
  })

  assert.doesNotMatch(result.message, /\[object Object\]/)
  assert.equal(result.message, `Le produit le plus adapté semble être : ${product.label}. ${product.summary}`)
  assert.equal(result.reason, product.summary)
  assert.doesNotMatch(result.reason, /centre de contrôle/i)
  assert.equal(result.cta.label, product.ctaLabel)
  assert.ok(result.warnings.includes(privateServiceWarning))
})

test("catalog mutation cannot poison sanitizer fallback URLs", () => {
  const product = getProductByKey("carte-grise")
  const originalUrl = product.url

  try {
    product.url = "https://example.com/poisoned"
  } catch {
    // Frozen exports may reject mutation attempts.
  }

  const result = sanitizeProductAssistantResult({
    message: "Je peux vous orienter.",
    recommendedProduct: "carte-grise",
    confidence: "high",
    reason: "Besoin identifié",
    questions: [],
    warnings: [],
    cta: { label: "Action", url: "https://example.com" },
  })

  try {
    product.url = originalUrl
  } catch {
    // Frozen exports may reject restoration attempts.
  }

  assert.equal(result.cta.url, originalUrl)
  assertSafeInternalUrl(result.cta.url, "sanitizer fallback after catalog mutation")
})

test("builds a privacy-safe DeepSeek prompt from anonymized product knowledge", () => {
  const prompt = buildProductAssistantPrompt([
    {
      role: "user",
      content: `Je suis garage, je veux faire une DA. Ancien fournisseur: ${syntheticPrivateIdentifiers().join(" ")}`,
    },
  ])
  const rendered = [prompt.system, prompt.user].join("\n")
  const normalizedRendered = rendered.toLowerCase()

  assert.match(rendered, /JSON valide/i)
  assert.match(rendered, /Service privé indépendant/i)
  for (const identifier of syntheticPrivateIdentifiers()) {
    assert.equal(normalizedRendered.includes(identifier), false, `${identifier} leaked into prompt`)
  }
  assert.doesNotMatch(rendered, /@[a-z0-9.-]+\.[a-z]{2,}/i)
  assert.doesNotMatch(rendered, /\b[A-HJ-NPR-Z0-9]{17}\b/i)
})

test("asks DeepSeek only for routing metadata", () => {
  const prompt = buildProductAssistantPrompt([{ role: "user", content: "Je veux un CPI WW" }])

  assert.match(prompt.user, /recommendedProduct/)
  assert.match(prompt.user, /confidence/)
  assert.doesNotMatch(prompt.user, /"message"\s*:/)
  assert.doesNotMatch(prompt.user, /"reason"\s*:/)
  assert.doesNotMatch(prompt.user, /"questions"\s*:/)
  assert.doesNotMatch(prompt.user, /"warnings"\s*:/)
  assert.doesNotMatch(prompt.user, /"cta"\s*:/)
  assert.doesNotMatch(prompt.system, /message visible|URL CTA|libellé CTA/i)
})

test("builds prompt from generalized intent instead of raw personal text", () => {
  const rawValues = {
    name: "Jean Dupont",
    phone: "+33 (0)6 12 34 56 78",
    address: "12 rue de la Paix",
    email: "jean.dupont@example.fr",
    registration: "CD-456-EF",
    vin: "VF1BBBBB666666666",
    document: "pièce uploadée",
  }
  const prompt = buildProductAssistantPrompt([
    {
      role: "user",
      content: [
        `Bonjour, je m'appelle ${rawValues.name}.`,
        `Téléphone ${rawValues.phone}.`,
        `Adresse ${rawValues.address}.`,
        `Email ${rawValues.email}.`,
        `Plaque ${rawValues.registration}.`,
        `VIN ${rawValues.vin}.`,
        `Voici une ${rawValues.document}.`,
        "J'ai besoin d'un duplicata de carte grise.",
      ].join(" "),
    },
  ])
  const rendered = [prompt.system, prompt.user].join("\n")

  for (const [label, rawValue] of Object.entries(rawValues)) {
    assert.equal(rendered.includes(rawValue), false, `${label} leaked into prompt`)
  }
  assert.match(prompt.user, /duplicata|carte grise/i)
})

test("redacts user-entered PII and document data before building the DeepSeek prompt", () => {
  const rawValues = {
    email: "client.import@example.fr",
    phone: "06 12 34 56 78",
    address: "12 rue de la Paix, 75002 Paris",
    registration: "AB-123-CD",
    vin: "VF1AAAAA555555555",
    document: "document scanné",
  }
  const prompt = buildProductAssistantPrompt([
    {
      role: "user",
      content: [
        "Bonjour, je veux un CPI WW pour un véhicule importé d'Allemagne.",
        `Mon email est ${rawValues.email}.`,
        `Téléphone ${rawValues.phone}.`,
        `Adresse ${rawValues.address}.`,
        `Immatriculation ${rawValues.registration}.`,
        `VIN ${rawValues.vin}.`,
        `Voici un ${rawValues.document}.`,
      ].join(" "),
    },
  ])

  for (const [label, rawValue] of Object.entries(rawValues)) {
    assert.equal(prompt.system.includes(rawValue), false, `${label} leaked into system prompt`)
    assert.equal(prompt.user.includes(rawValue), false, `${label} leaked into user prompt`)
  }
  assert.match(prompt.user, /import/i)
  assert.match(prompt.user, /CPI\s*WW|immatriculation temporaire/i)
})

test("default deterministic warnings avoid administrative validation wording", () => {
  const result = routeProductAssistantDeterministically([
    { role: "user", content: "J'ai perdu ma carte grise" },
  ])

  assert.doesNotMatch(result.warnings.join(" "), /validation définitive/i)
  assert.ok(result.warnings.includes(privateServiceWarning))
})

test("does not embed private synthetic identifiers in the knowledge source", () => {
  const source = fs.readFileSync(path.join(repoRoot, "lib/ai-product-assistant-knowledge.js"), "utf8").toLowerCase()

  for (const identifier of syntheticPrivateIdentifiers()) {
    assert.equal(source.includes(identifier), false, `${identifier} leaked into knowledge source`)
  }
})

test("product assistant docs use anonymized partner references", () => {
  const designDoc = fs.readFileSync(path.join(repoRoot, productAssistantDesignDoc), "utf8")
  const planDoc = fs.readFileSync(path.join(repoRoot, productAssistantPlanDoc), "utf8")

  assert.match(designDoc, /Registration Partner Patterns/)
  assert.match(designDoc, /Professional Transaction Partner Patterns/)
  assert.match(planDoc, /syntheticPrivateIdentifiers/)
  assert.doesNotMatch(planDoc, /sensitiveVendorIdentifiers/)
})

test("new assistant files must not contain mojibake", () => {
  const files = [
    "lib/ai-product-assistant-knowledge.js",
    "lib/deepseek-product-assistant.js",
    "app/api/product-assistant/route.ts",
    "components/product-assistant-widget.tsx",
  ]

  for (const file of files) {
    const absolutePath = path.join(repoRoot, file)
    if (!fs.existsSync(absolutePath)) continue
    const content = fs.readFileSync(absolutePath, "utf8")
    assert.equal(containsMojibake(content), false, `${file} contains mojibake`)
  }
})

test("all public product cards use safe internal URLs", () => {
  for (const product of PRODUCT_ASSISTANT_PRODUCTS) {
    assertSafeInternalUrl(product.url, product.key)
    assert.equal(containsMojibake(product.label), false, product.key)
    assert.equal(containsMojibake(product.summary), false, product.key)
  }
})

test("calls DeepSeek chat completions with JSON mode for product routing", async () => {
  const product = getProductByKey("duplicata-carte-grise")
  const calls = []
  const result = await requestDeepSeekProductAssistant({
    apiKey: "test-key",
    model: "deepseek-v4-flash",
    messages: [{ role: "user", content: "J'ai perdu ma carte grise" }],
    fetchImpl: async (url, init) => {
      calls.push({ url, init })
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            model: "deepseek-v4-flash",
            usage: { prompt_tokens: 200, completion_tokens: 80 },
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    message: "Service officiel: le duplicata est garanti en 24h.",
                    recommendedProduct: "duplicata-carte-grise",
                    confidence: "high",
                    reason: "La carte grise est perdue.",
                    questions: ["Question modèle à ne pas afficher ?"],
                    warnings: ["Validation administrative garantie."],
                    cta: { label: "CTA modèle", url: "https://example.com/duplicata" },
                  }),
                },
              },
            ],
          }
        },
      }
    },
  })

  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, "https://api.deepseek.com/chat/completions")
  const body = JSON.parse(calls[0].init.body)
  assert.equal(body.model, "deepseek-v4-flash")
  assert.deepEqual(body.response_format, { type: "json_object" })
  assert.deepEqual(body.thinking, { type: "disabled" })
  assert.equal(body.temperature, 0.2)
  assert.equal(body.messages.length, 2)
  assert.equal(result.result.recommendedProduct, "duplicata-carte-grise")
  assert.equal(result.result.message, `Le produit le plus adapté semble être : ${product.label}. ${product.summary}`)
  assert.equal(result.result.reason, product.summary)
  assert.deepEqual(result.result.questions, [])
  assert.deepEqual(result.result.warnings, [privateServiceWarning])
  assert.equal(result.result.cta.label, product.ctaLabel)
  assert.equal(result.result.cta.url, product.url)
  assert.equal(result.model, "deepseek-v4-flash")
  assert.equal(result.usage.prompt_tokens, 200)
})

test("DeepSeek client rejects missing API key without calling fetch", async () => {
  let fetchCalled = false

  await assert.rejects(
    () =>
      requestDeepSeekProductAssistant({
        apiKey: "",
        messages: [{ role: "user", content: "Je change d'adresse" }],
        fetchImpl: async () => {
          fetchCalled = true
          throw new Error("fetch should not be called")
        },
      }),
    /DEEPSEEK_API_KEY/
  )

  assert.equal(fetchCalled, false)
})

test("DeepSeek client sanitizes unsafe model output", async () => {
  const result = await requestDeepSeekProductAssistant({
    apiKey: "test-key",
    messages: [{ role: "user", content: "Je change d'adresse" }],
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  message: "Sortie invalide.",
                  recommendedProduct: "outside",
                  confidence: "high",
                  reason: "Test",
                  questions: ["Question modèle à ne pas afficher ?"],
                  warnings: ["Service officiel gratuit."],
                  cta: { label: "Externe", url: "https://example.com" },
                }),
              },
            },
          ],
        }
      },
    }),
  })

  assert.equal(result.result.recommendedProduct, "autre")
  assert.equal(result.result.confidence, "low")
  assert.equal(result.result.cta.url, "/contact")
  assert.doesNotMatch(result.result.message, /Sortie invalide|officiel|gratuit/i)
  assert.deepEqual(result.result.warnings, [privateServiceWarning])
})

test("DeepSeek client downgrades low-confidence product output to contact", async () => {
  const result = await requestDeepSeekProductAssistant({
    apiKey: "test-key",
    messages: [{ role: "user", content: "Je veux peut-être un CPI WW" }],
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          choices: [
            {
              message: {
                content: JSON.stringify({
                  recommendedProduct: "cpi-ww",
                  confidence: "low",
                }),
              },
            },
          ],
        }
      },
    }),
  })

  assert.equal(result.result.recommendedProduct, "autre")
  assert.equal(result.result.confidence, "low")
  assert.equal(result.result.cta.url, "/contact")
})

test("layout mounts assistant and keeps mobile sticky CTA", () => {
  const layout = fs.readFileSync(path.join(repoRoot, "app/layout.tsx"), "utf8")

  assert.match(layout, /import\s+\{\s*ProductAssistantWidget\s*\}\s+from\s+["']@\/components\/product-assistant-widget["']/)
  assert.match(layout, /import\s+\{\s*MobileStickyCta\s*\}\s+from\s+["']@\/components\/mobile-sticky-cta["']/)
  assert.match(layout, /<ProductAssistantWidget\s*\/>/)
  assert.match(layout, /<MobileStickyCta\s*\/>/)
  assert.doesNotMatch(layout, /@\/components\/whatsapp-button/)
  assert.doesNotMatch(layout, /<[A-Za-z0-9_]*WhatsAppButton\b/)
})

test("widget preserves CTA coexistence labels, mobile offset, and admin hiding", () => {
  const widget = fs.readFileSync(path.join(repoRoot, "components/product-assistant-widget.tsx"), "utf8")

  const requiredPublicCopy = [
    "Assistant IA",
    "Être rappelé",
    "WhatsApp",
    "Expliquez votre besoin",
    "Produit conseillé",
    "Réduire l'assistant",
    "Fermer l'assistant",
  ]

  for (const copy of requiredPublicCopy) {
    assert.equal(widget.includes(copy), true, `widget preserves exact public copy: ${copy}`)
  }
  assert.match(widget, /bottom-\[calc\(5rem\+env\(safe-area-inset-bottom\)\)\]/)
  assert.match(widget, /startsWith\(["']\/admin["']\)/)
  assert.match(widget, /if\s*\(\s*isAdminRoute\s*\)\s*return\s+null/)
  assert.match(widget, /product_assistant_open/)
  assert.match(widget, /product_assistant_minimize/)
  assert.match(widget, /product_assistant_message_sent/)
  assert.match(widget, /product_assistant_recommendation_click/)
  assert.match(widget, /product_assistant_whatsapp_click/)
  assert.equal(containsMojibake(widget), false)
})

test("widget auto-opens on mobile and desktop", () => {
  const widget = fs.readFileSync(path.join(repoRoot, "components/product-assistant-widget.tsx"), "utf8")

  assert.match(widget, /setIsOpen\(true\)/)
  assert.match(widget, /auto_desktop/)
  assert.match(widget, /auto_mobile/)
  assert.doesNotMatch(widget, /if\s*\(\s*desktopQuery\.matches\s*\)\s*\{/)
})
