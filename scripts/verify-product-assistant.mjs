import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

import {
  PRODUCT_ASSISTANT_GREETING,
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  PRODUCT_ASSISTANT_PRODUCTS,
  buildProductAssistantPrompt,
  containsMojibake,
  routeProductAssistantDeterministically,
  sanitizeProductAssistantResult,
} from "../lib/ai-product-assistant-knowledge.js"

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
  ]

  for (const [content, expectedProduct] of cases) {
    const result = routeProductAssistantDeterministically([{ role: "user", content }])
    assert.equal(result.recommendedProduct, expectedProduct, content)
    assert.equal(result.cta.url.startsWith("/"), true)
  }
})

test("asks a short clarification when confidence is low", () => {
  const result = routeProductAssistantDeterministically([{ role: "user", content: "Bonjour j'ai une question" }])

  assert.equal(result.recommendedProduct, "autre")
  assert.equal(result.confidence, "low")
  assert.ok(result.questions.length >= 1)
  assert.match(result.message, /préciser|besoin|véhicule/i)
})

test("sanitizes invalid DeepSeek product keys and external CTA URLs", () => {
  const result = sanitizeProductAssistantResult({
    message: "Cliquez ici.",
    recommendedProduct: "fake-product",
    confidence: "high",
    reason: "Test",
    questions: [],
    warnings: [],
    cta: {
      label: "Site externe",
      url: "https://example.com",
    },
  })

  assert.equal(result.recommendedProduct, "autre")
  assert.equal(result.confidence, "low")
  assert.equal(result.cta.url, "/contact")
})

test("builds a privacy-safe DeepSeek prompt from anonymized product knowledge", () => {
  const prompt = buildProductAssistantPrompt([{ role: "user", content: "Je suis garage, je veux faire une DA." }])
  const rendered = [prompt.system, prompt.user].join("\n")

  assert.match(rendered, /JSON valide/i)
  assert.match(rendered, /Service privé indépendant/i)
  assert.doesNotMatch(rendered, /cartegrisecenter/i)
  assert.doesNotMatch(rendered, /garageculeux/i)
  assert.doesNotMatch(rendered, /@[a-z0-9.-]+\.[a-z]{2,}/i)
  assert.doesNotMatch(rendered, /\b[A-HJ-NPR-Z0-9]{17}\b/i)
})

test("new assistant files must not contain mojibake", () => {
  const files = [
    "lib/ai-product-assistant-knowledge.js",
    "lib/deepseek-product-assistant.js",
    "app/api/product-assistant/route.ts",
    "components/product-assistant-widget.tsx",
  ]

  for (const file of files) {
    if (!fs.existsSync(file)) continue
    const content = fs.readFileSync(file, "utf8")
    assert.equal(containsMojibake(content), false, `${file} contains mojibake`)
  }
})

test("all public product cards use internal URLs", () => {
  for (const product of PRODUCT_ASSISTANT_PRODUCTS) {
    assert.equal(product.url.startsWith("/"), true, product.key)
    assert.equal(containsMojibake(product.label), false, product.key)
    assert.equal(containsMojibake(product.summary), false, product.key)
  }
})
