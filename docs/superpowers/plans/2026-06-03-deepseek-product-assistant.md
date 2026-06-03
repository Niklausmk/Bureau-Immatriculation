# DeepSeek Product Assistant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a public DeepSeek assistant that opens from the lower-right area, starts with the required French greeting, guides visitors to the right Bureau Immatriculation product, and coexists cleanly with the existing WhatsApp and mobile sticky CTA behavior.

**Architecture:** Keep private data out of the public widget by using a local anonymized product knowledge base and a server-side DeepSeek route. The UI is a single client widget mounted globally in `app/layout.tsx`; desktop replaces the floating WhatsApp button as the primary help surface, while mobile keeps the existing `MobileStickyCta` unchanged and shows the assistant above it.

**Tech Stack:** Next.js 14 App Router, React 18, Tailwind CSS, shadcn/ui primitives, Lucide icons, DeepSeek Chat Completions, Node `node:test` verification scripts.

---

## Scope Check

This plan implements one public product-routing assistant. It does not add live mailbox search, customer document access, order lookup, automatic order creation, or admin dossier assistance.

## File Structure

- Create: `lib/ai-product-assistant-knowledge.js`
  - Product cards, quick replies, anonymized Hostinger-derived rules, deterministic fallback routing, JSON sanitization, and accent/mojibake guard helpers.
- Create: `lib/ai-product-assistant-knowledge.d.ts`
  - Public types for TypeScript imports from the CommonJS knowledge module.
- Create: `lib/deepseek-product-assistant.js`
  - DeepSeek Chat Completions wrapper for product routing.
- Create: `lib/deepseek-product-assistant.d.ts`
  - Public types for the DeepSeek product assistant wrapper.
- Create: `app/api/product-assistant/route.ts`
  - Public POST endpoint with input validation, light rate limiting, DeepSeek call, and deterministic fallback.
- Create: `components/product-assistant-widget.tsx`
  - Client chat UI, quick replies, recommendation card, desktop panel, mobile teaser/sheet, WhatsApp escalation, callback button reuse.
- Modify: `app/layout.tsx`
  - Mount `ProductAssistantWidget`, remove the global desktop `WhatsAppButton` mount, keep `MobileStickyCta`.
- Create: `scripts/verify-product-assistant.mjs`
  - Node tests for routing, DeepSeek request shape, privacy guardrails, CTAs, and French accents.

## Task 1: Product Knowledge Tests

**Files:**
- Create: `scripts/verify-product-assistant.mjs`

- [ ] **Step 1: Create the failing verification script**

Use `apply_patch` to create `scripts/verify-product-assistant.mjs` with this starting content:

```js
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
  const syntheticPrivateIdentifiers = ["partner-a-private-token", "partner-b-private-token"]

  assert.match(rendered, /JSON valide/i)
  assert.match(rendered, /Service privé indépendant/i)
  for (const identifier of syntheticPrivateIdentifiers) {
    assert.equal(rendered.toLowerCase().includes(identifier), false)
  }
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
```

- [ ] **Step 2: Run the test and verify it fails because the module does not exist**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
```

Expected: FAIL with an import error for `../lib/ai-product-assistant-knowledge.js`.

- [ ] **Step 3: Commit the failing test**

Run:

```powershell
git add scripts/verify-product-assistant.mjs
git commit -m "test: cover product assistant routing guardrails"
```

## Task 2: Product Knowledge Module

**Files:**
- Create: `lib/ai-product-assistant-knowledge.js`
- Create: `lib/ai-product-assistant-knowledge.d.ts`
- Test: `scripts/verify-product-assistant.mjs`

- [ ] **Step 1: Implement the knowledge module**

Use `apply_patch` to create `lib/ai-product-assistant-knowledge.js` with these exports and logic:

```js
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
    summary: "Pour finaliser l'immatriculation française après l'étape provisoire ou lorsque le dossier import est prêt.",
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
const MOJIBAKE_PATTERN = /Ã|Â|â€™|â€œ|â€�|â€|�/

function containsMojibake(value) {
  return MOJIBAKE_PATTERN.test(String(value || ""))
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .toLowerCase()
}

function lastUserText(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter((message) => message?.role === "user")
    .map((message) => String(message.content || ""))
    .join("\n")
    .slice(-1200)
}

function hasAny(text, words) {
  return words.some((word) => text.includes(word))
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
  const text = normalizeSearchText(lastUserText(messages))

  if (!text.trim()) {
    return resultFor("autre", "low", "Votre besoin n'est pas encore assez précis.", {
      message: "Pouvez-vous préciser votre situation : achat, import, perte de carte grise, vente, changement d'adresse ou demande professionnelle ?",
      questions: ["Quelle démarche souhaitez-vous effectuer ?"],
    })
  }

  if (hasAny(text, ["permis de conduire", "renouvellement permis", "duplicata permis"])) {
    return resultFor("permis-de-conduire", "high", "Votre message concerne le permis de conduire.")
  }
  if (hasAny(text, ["immobilisation", "levee d immobilisation", "lever immobilisation"])) {
    return resultFor("lever-immobilisation", "high", "Votre message concerne une immobilisation administrative.")
  }
  if (hasAny(text, ["succession", "heritage", "deces", "heriter"])) {
    return resultFor("succession-heritage", "high", "Votre demande semble liée à une succession.")
  }
  if (text.includes("2 places") && text.includes("5 places")) {
    return resultFor("transformation-2-5-places", "high", "Votre demande concerne une transformation du nombre de places.")
  }
  if (hasAny(text, ["fiche d identification", "fiv"])) {
    return resultFor("fiche-identification-vehicule", "high", "Vous demandez une fiche d'identification du véhicule.")
  }
  if (hasAny(text, ["perdu", "perdue", "volee", "vole", "abimee", "abime", "duplicata"])) {
    return resultFor("duplicata-carte-grise", "high", "Votre carte grise semble perdue, volée ou abîmée.")
  }
  if (hasAny(text, ["change d adresse", "changement d adresse", "demenage", "nouvelle adresse"])) {
    return resultFor("changement-adresse", "high", "Votre demande concerne une mise à jour d'adresse.")
  }
  if (hasAny(text, ["garage", "professionnel", "pro auto", "marchand", "stock", "da ", "declaration d achat"])) {
    return resultFor("declaration-achat", "high", "Votre message évoque un achat professionnel ou une déclaration d'achat.")
  }
  if (hasAny(text, ["cession", "je vends", "vendre", "vendu", "vente", "acheteur"])) {
    return resultFor("cession", "medium", "Votre demande concerne la vente ou la déclaration de cession d'un véhicule.", {
      questions: ["La cession a-t-elle déjà été enregistrée ?"],
    })
  }
  if (hasAny(text, ["quitus", "fiscal"])) {
    return resultFor("quitus-fiscal", "high", "Votre demande concerne le quitus fiscal.")
  }
  if (hasAny(text, ["coc", "certificat de conformite", "conformite europeen", "conformite europeenne"])) {
    return resultFor("certificat-conformite-coc", "high", "Votre demande concerne un certificat de conformité.")
  }
  if (hasAny(text, ["import", "importe", "allemagne", "belgique", "italie", "espagne", "etranger", "ww"])) {
    if (hasAny(text, ["definitive", "finale", "immatriculation francaise"])) {
      return resultFor("carte-grise-finale-voiture-importee", "medium", "Votre demande semble concerner l'immatriculation définitive d'un véhicule importé.")
    }
    return resultFor("cpi-ww", "medium", "Votre demande concerne un véhicule importé ou une circulation provisoire.", {
      warnings: [
        "L'éligibilité au CPI WW dépend des pièces du dossier et des informations véhicule disponibles.",
        "Bureau Immatriculation est un service privé indépendant.",
      ],
    })
  }
  if (hasAny(text, ["achete", "achat", "occasion", "mettre a mon nom", "titulaire", "carte grise"])) {
    return resultFor("carte-grise", "high", "Votre demande ressemble à un changement de titulaire.")
  }

  return resultFor("autre", "low", "Votre situation nécessite une précision avant de recommander un produit.", {
    message: "Pouvez-vous préciser si votre besoin concerne un achat, un import, une perte de carte grise, une vente, un changement d'adresse ou une demande professionnelle ?",
    questions: ["Quel est votre besoin principal ?"],
  })
}

function sanitizeProductAssistantResult(value) {
  const source = value && typeof value === "object" ? value : {}
  const product = ALLOWED_KEYS.has(source.recommendedProduct) ? PRODUCT_BY_KEY[source.recommendedProduct] : PRODUCT_BY_KEY.autre
  const confidence = ALLOWED_CONFIDENCE.has(source.confidence) && product.key !== "autre" ? source.confidence : "low"
  const message = String(source.message || "").trim() || resultFor(product.key, confidence, product.summary).message
  const questions = Array.isArray(source.questions) ? source.questions.map(String).filter(Boolean).slice(0, 3) : []
  const warnings = Array.isArray(source.warnings) ? source.warnings.map(String).filter(Boolean).slice(0, 3) : []
  const cta = source.cta && typeof source.cta === "object" ? source.cta : {}
  const ctaUrl = typeof cta.url === "string" && cta.url.startsWith("/") ? cta.url : product.url

  return {
    message: message.slice(0, 900),
    recommendedProduct: product.key,
    confidence,
    reason: String(source.reason || product.summary).slice(0, 400),
    questions,
    warnings: warnings.length ? warnings : ["Bureau Immatriculation est un service privé indépendant."],
    cta: {
      label: String(cta.label || product.ctaLabel).slice(0, 80),
      url: ctaUrl,
    },
  }
}

function buildProductAssistantPrompt(messages) {
  const safeMessages = (Array.isArray(messages) ? messages : [])
    .slice(-8)
    .map((message) => ({
      role: message?.role === "assistant" ? "assistant" : "user",
      content: String(message?.content || "").slice(0, 800),
    }))

  const system = [
    "Tu es l'assistant IA public de Bureau Immatriculation.",
    "Objectif: guider le visiteur vers le bon produit Bureau Immatriculation, pas donner un statut de dossier.",
    "Réponds uniquement en JSON valide.",
    "Ne prétends jamais être ANTS, France Titres, SIV, un service public ou un organisme officiel.",
    "Ne promets pas de délai, validation administrative, prix officiel ou montant de taxe.",
    "Ne demande pas au visiteur d'envoyer des documents privés dans ce chat MVP.",
    "Rappelle si utile: Bureau Immatriculation est un Service privé indépendant.",
    "Préserve les accents français dans les messages visibles.",
    "Choisis seulement un recommendedProduct présent dans la liste autorisée.",
  ].join("\n")

  const user = [
    "Produits autorisés:",
    JSON.stringify(PRODUCT_ASSISTANT_PRODUCTS, null, 2),
    "",
    "Règles métier anonymisées:",
    "- Achat d'un véhicule d'occasion en France: carte grise / changement de titulaire.",
    "- Import + besoin de circuler rapidement: CPI WW, sous réserve de vérification.",
    "- Import définitif: carte grise définitive véhicule importé.",
    "- Documents étrangers incomplets ou peu lisibles: prévenir qu'un conseiller devra vérifier les informations véhicule.",
    "- Professionnel auto qui achète pour stock ou revente: déclaration d'achat.",
    "- Vente ou déclaration de vente: cession de véhicule; demander si la cession est déjà enregistrée si le contexte est ambigu.",
    "- Carte grise perdue, volée ou abîmée: duplicata.",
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
        cta: { label: "libellé CTA", url: "/url-interne" },
      },
      null,
      2
    ),
    "",
    "Conversation récente:",
    JSON.stringify(safeMessages, null, 2),
  ].join("\n")

  return { system, user }
}

module.exports = {
  PRODUCT_ASSISTANT_GREETING,
  PRODUCT_ASSISTANT_PRODUCTS,
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  buildProductAssistantPrompt,
  containsMojibake,
  normalizeSearchText,
  routeProductAssistantDeterministically,
  sanitizeProductAssistantResult,
}
```

- [ ] **Step 2: Add TypeScript declarations**

Use `apply_patch` to create `lib/ai-product-assistant-knowledge.d.ts`:

```ts
export type ProductAssistantRole = "user" | "assistant"

export type ProductAssistantMessage = {
  role: ProductAssistantRole
  content: string
}

export type ProductAssistantProductKey =
  | "carte-grise"
  | "cpi-ww"
  | "quitus-fiscal"
  | "carte-grise-finale-voiture-importee"
  | "certificat-conformite-coc"
  | "duplicata-carte-grise"
  | "changement-adresse"
  | "cession"
  | "declaration-achat"
  | "fiche-identification-vehicule"
  | "succession-heritage"
  | "transformation-2-5-places"
  | "lever-immobilisation"
  | "permis-de-conduire"
  | "autre"

export type ProductAssistantResult = {
  message: string
  recommendedProduct: ProductAssistantProductKey
  confidence: "high" | "medium" | "low"
  reason: string
  questions: string[]
  warnings: string[]
  cta: {
    label: string
    url: string
  }
}

export type ProductAssistantPrompt = {
  system: string
  user: string
}

export const PRODUCT_ASSISTANT_GREETING: string
export const PRODUCT_ASSISTANT_QUICK_REPLIES: string[]
export const PRODUCT_ASSISTANT_PRODUCTS: Array<{
  key: ProductAssistantProductKey
  label: string
  url: string
  ctaLabel: string
  summary: string
}>

export function buildProductAssistantPrompt(messages: ProductAssistantMessage[]): ProductAssistantPrompt
export function containsMojibake(value: string): boolean
export function normalizeSearchText(value: string): string
export function routeProductAssistantDeterministically(messages: ProductAssistantMessage[]): ProductAssistantResult
export function sanitizeProductAssistantResult(value: unknown): ProductAssistantResult
```

- [ ] **Step 3: Run the product assistant verification script**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
```

Expected: PASS for the knowledge tests that do not depend on DeepSeek yet.

- [ ] **Step 4: Run typecheck**

Run:

```powershell
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```powershell
git add lib/ai-product-assistant-knowledge.js lib/ai-product-assistant-knowledge.d.ts scripts/verify-product-assistant.mjs
git commit -m "feat: add product assistant knowledge base"
```

## Task 3: DeepSeek Client And API Route Tests

**Files:**
- Modify: `scripts/verify-product-assistant.mjs`
- Create later: `lib/deepseek-product-assistant.js`
- Create later: `app/api/product-assistant/route.ts`

- [ ] **Step 1: Extend the verification script with DeepSeek client tests**

Use `apply_patch` to add this import near the top:

```js
import { requestDeepSeekProductAssistant } from "../lib/deepseek-product-assistant.js"
```

Then append these tests:

```js
test("calls DeepSeek chat completions with JSON mode for product routing", async () => {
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
                    message: "Le produit adapté est le duplicata de carte grise.",
                    recommendedProduct: "duplicata-carte-grise",
                    confidence: "high",
                    reason: "La carte grise est perdue.",
                    questions: [],
                    warnings: ["Bureau Immatriculation est un service privé indépendant."],
                    cta: { label: "Demander un duplicata", url: "/duplicata-carte-grise" },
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
  assert.equal(result.model, "deepseek-v4-flash")
  assert.equal(result.usage.prompt_tokens, 200)
})

test("DeepSeek client rejects missing API key", async () => {
  await assert.rejects(
    () =>
      requestDeepSeekProductAssistant({
        apiKey: "",
        messages: [{ role: "user", content: "Je change d'adresse" }],
        fetchImpl: async () => {
          throw new Error("fetch should not be called")
        },
      }),
    /DEEPSEEK_API_KEY/
  )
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
                  questions: [],
                  warnings: [],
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
  assert.equal(result.result.cta.url, "/contact")
})
```

- [ ] **Step 2: Run the test and verify it fails because the DeepSeek client does not exist**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
```

Expected: FAIL with an import error for `../lib/deepseek-product-assistant.js`.

- [ ] **Step 3: Commit the failing DeepSeek tests**

Run:

```powershell
git add scripts/verify-product-assistant.mjs
git commit -m "test: cover product assistant DeepSeek client"
```

## Task 4: DeepSeek Client And API Route

**Files:**
- Create: `lib/deepseek-product-assistant.js`
- Create: `lib/deepseek-product-assistant.d.ts`
- Create: `app/api/product-assistant/route.ts`
- Test: `scripts/verify-product-assistant.mjs`

- [ ] **Step 1: Implement the DeepSeek client**

Use `apply_patch` to create `lib/deepseek-product-assistant.js`:

```js
const {
  buildProductAssistantPrompt,
  sanitizeProductAssistantResult,
} = require("./ai-product-assistant-knowledge")

const DEEPSEEK_PRODUCT_ASSISTANT_URL = "https://api.deepseek.com/chat/completions"
const DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL = "deepseek-v4-flash"

async function requestDeepSeekProductAssistant({
  messages,
  apiKey,
  model = process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL,
  fetchImpl = globalThis.fetch,
}) {
  if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
    throw new Error("DEEPSEEK_API_KEY manquant.")
  }

  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch API indisponible pour appeler DeepSeek.")
  }

  const prompt = buildProductAssistantPrompt(messages)
  const response = await fetchImpl(DEEPSEEK_PRODUCT_ASSISTANT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
      response_format: { type: "json_object" },
      thinking: { type: "disabled" },
      temperature: 0.2,
      max_tokens: 900,
    }),
  })

  const json = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(`DeepSeek a refusé la recommandation produit (HTTP ${response.status}).`)
  }

  const content = json?.choices?.[0]?.message?.content
  if (!content || typeof content !== "string") {
    throw new Error("DeepSeek n'a pas retourné de contenu exploitable.")
  }

  return {
    result: sanitizeProductAssistantResult(JSON.parse(extractJsonObject(content))),
    model: json?.model || model,
    usage: json?.usage || null,
  }
}

function extractJsonObject(content) {
  const trimmed = String(content || "").trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  const candidate = fenced ? fenced[1].trim() : trimmed
  const firstBrace = candidate.indexOf("{")
  const lastBrace = candidate.lastIndexOf("}")

  if (firstBrace < 0 || lastBrace <= firstBrace) {
    throw new Error("DeepSeek response did not contain a JSON object.")
  }

  return candidate.slice(firstBrace, lastBrace + 1)
}

module.exports = {
  DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL,
  DEEPSEEK_PRODUCT_ASSISTANT_URL,
  requestDeepSeekProductAssistant,
}
```

- [ ] **Step 2: Add TypeScript declarations for the DeepSeek client**

Use `apply_patch` to create `lib/deepseek-product-assistant.d.ts`:

```ts
import type { ProductAssistantMessage, ProductAssistantResult } from "./ai-product-assistant-knowledge"

export const DEEPSEEK_PRODUCT_ASSISTANT_URL: string
export const DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL: string

export function requestDeepSeekProductAssistant(input: {
  messages: ProductAssistantMessage[]
  apiKey?: string
  model?: string
  fetchImpl?: typeof fetch
}): Promise<{
  result: ProductAssistantResult
  model: string
  usage: unknown
}>
```

- [ ] **Step 3: Implement the public API route**

Use `apply_patch` to create `app/api/product-assistant/route.ts`:

```ts
import { NextResponse } from "next/server"

import {
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  routeProductAssistantDeterministically,
  type ProductAssistantMessage,
} from "@/lib/ai-product-assistant-knowledge"
import { requestDeepSeekProductAssistant } from "@/lib/deepseek-product-assistant"

export const runtime = "nodejs"

const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_REQUESTS = 20
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>()

type ProductAssistantPayload = {
  messages?: Array<{
    role?: string
    content?: string
  }>
}

export async function POST(req: Request) {
  const rateLimit = checkRateLimit(req)
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Trop de demandes. Merci de réessayer dans un instant." }, { status: 429 })
  }

  let payload: ProductAssistantPayload
  try {
    payload = (await req.json()) as ProductAssistantPayload
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 })
  }

  const messages = normalizeMessages(payload.messages)
  if (!messages.length) {
    return NextResponse.json({ error: "Message manquant." }, { status: 400 })
  }

  const fallback = routeProductAssistantDeterministically(messages)
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim()

  if (!apiKey) {
    return NextResponse.json({
      message: fallback.message,
      recommendation: fallback,
      quickReplies: PRODUCT_ASSISTANT_QUICK_REPLIES,
      fallback: true,
    })
  }

  try {
    const deepseek = await requestDeepSeekProductAssistant({ messages, apiKey })
    return NextResponse.json({
      message: deepseek.result.message,
      recommendation: deepseek.result,
      quickReplies: PRODUCT_ASSISTANT_QUICK_REPLIES,
      fallback: false,
      model: deepseek.model,
    })
  } catch (error) {
    console.error("Product assistant DeepSeek request failed:", error)
    return NextResponse.json({
      message: fallback.message,
      recommendation: fallback,
      quickReplies: PRODUCT_ASSISTANT_QUICK_REPLIES,
      fallback: true,
    })
  }
}

function normalizeMessages(value: ProductAssistantPayload["messages"]): ProductAssistantMessage[] {
  return (Array.isArray(value) ? value : [])
    .slice(-8)
    .map((message) => ({
      role: message?.role === "assistant" ? "assistant" : "user",
      content: String(message?.content || "").trim().slice(0, 800),
    }))
    .filter((message) => message.content.length > 0)
}

function checkRateLimit(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const ip = forwardedFor || req.headers.get("x-real-ip") || "anonymous"
  const now = Date.now()
  const bucket = rateLimitBuckets.get(ip)

  if (!bucket || bucket.resetAt <= now) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true }
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false }
  }

  bucket.count += 1
  return { allowed: true }
}
```

- [ ] **Step 4: Run verification**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
npx tsc --noEmit
```

Expected: both PASS.

- [ ] **Step 5: Commit**

Run:

```powershell
git add lib/deepseek-product-assistant.js lib/deepseek-product-assistant.d.ts app/api/product-assistant/route.ts scripts/verify-product-assistant.mjs
git commit -m "feat: add product assistant API"
```

## Task 5: Product Assistant Widget UI

**Files:**
- Create: `components/product-assistant-widget.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create the client widget**

Use `apply_patch` to create `components/product-assistant-widget.tsx`. The component must:

- Return `null` when `usePathname()` starts with `/admin`.
- Use `PRODUCT_ASSISTANT_GREETING` as the first message.
- Use visible accented labels: `Assistant IA`, `Être rappelé`, `Démarrer ma demande`, `Véhicule importé`.
- Use Lucide icons: `Bot`, `MessageCircle`, `Minus`, `Phone`, `Send`, `X`.
- Use `CallbackButton` for the callback action.
- Use `companyConfig.whatsappUrl` for WhatsApp.
- Track these events with `trackEvent`: `product_assistant_open`, `product_assistant_minimize`, `product_assistant_message_sent`, `product_assistant_recommendation_click`, `product_assistant_whatsapp_click`.
- On desktop, open the full panel automatically.
- On mobile, show the compact teaser above the sticky CTA by default, and open a bounded sheet above the sticky CTA when tapped.

Implementation skeleton:

```tsx
"use client"

import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bot, MessageCircle, Minus, Phone, Send, X } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { Button } from "@/components/ui/button"
import {
  PRODUCT_ASSISTANT_GREETING,
  PRODUCT_ASSISTANT_PRODUCTS,
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  type ProductAssistantMessage,
  type ProductAssistantResult,
} from "@/lib/ai-product-assistant-knowledge"
import { trackEvent } from "@/lib/analytics"
import { companyConfig } from "@/lib/config/company"
import { cn } from "@/lib/utils"

type ChatMessage = ProductAssistantMessage & {
  id: string
}

type ApiResponse = {
  message: string
  recommendation: ProductAssistantResult
  quickReplies?: string[]
  fallback?: boolean
}

const initialMessages: ChatMessage[] = [
  {
    id: "assistant-greeting",
    role: "assistant",
    content: PRODUCT_ASSISTANT_GREETING,
  },
]

export function ProductAssistantWidget() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [recommendation, setRecommendation] = useState<ProductAssistantResult | null>(null)
  const [quickReplies, setQuickReplies] = useState(PRODUCT_ASSISTANT_QUICK_REPLIES)
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle")
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement | null>(null)

  const recommendedProduct = useMemo(
    () =>
      recommendation
        ? PRODUCT_ASSISTANT_PRODUCTS.find((product) => product.key === recommendation.recommendedProduct)
        : null,
    [recommendation]
  )

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)")
    if (desktopQuery.matches) {
      setIsOpen(true)
      trackEvent("product_assistant_open", { trigger: "auto_desktop" })
    }
  }, [])

  useEffect(() => {
    if (isOpen && !isMinimized) {
      window.setTimeout(() => inputRef.current?.focus(), 180)
    }
  }, [isOpen, isMinimized])

  if (pathname?.startsWith("/admin")) return null

  async function submitMessage(content: string) {
    const trimmed = content.trim()
    if (!trimmed || status === "loading") return

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput("")
    setStatus("loading")
    setError("")
    trackEvent("product_assistant_message_sent")

    try {
      const response = await fetch("/api/product-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      })

      if (!response.ok) throw new Error("assistant_failed")
      const payload = (await response.json()) as ApiResponse
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: payload.message,
        },
      ])
      setRecommendation(payload.recommendation)
      if (payload.quickReplies?.length) setQuickReplies(payload.quickReplies)
      setStatus("idle")
    } catch {
      setStatus("error")
      setError("L'assistant est momentanément indisponible. Vous pouvez continuer par WhatsApp ou demander un rappel.")
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitMessage(input)
  }

  function openFromTeaser() {
    setIsOpen(true)
    setIsMinimized(false)
    trackEvent("product_assistant_open", { trigger: "teaser" })
  }

  function minimize() {
    setIsMinimized(true)
    setIsOpen(false)
    trackEvent("product_assistant_minimize")
  }

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          onClick={openFromTeaser}
          className="fixed bottom-6 right-6 z-50 hidden w-[min(22rem,calc(100vw-3rem))] grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-lg border border-blue-100 bg-white p-3 text-left shadow-[0_18px_46px_rgba(15,37,68,0.18)] md:grid"
          aria-label="Ouvrir l'assistant IA Bureau Immatriculation"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-950 text-white">
            <Bot className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-950">Assistant IA</span>
            <span className="block truncate text-xs font-medium text-slate-600">Je vous guide vers le bon produit.</span>
          </span>
          <span className="rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white">Ouvrir</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={openFromTeaser}
        className={cn(
          "fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 z-50 grid min-h-16 grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-lg border border-blue-100 bg-white p-3 text-left shadow-[0_18px_46px_rgba(15,37,68,0.18)] md:hidden",
          isOpen && "hidden"
        )}
        aria-label="Ouvrir l'assistant IA Bureau Immatriculation"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-950 text-white">
          <Bot className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold text-slate-950">Assistant IA</span>
          <span className="block truncate text-xs font-medium text-slate-600">Bonjour, Je suis l'assistant IA...</span>
        </span>
        <span className="rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white">Ouvrir</span>
      </button>

      <section
        className={cn(
          "fixed z-50 overflow-hidden border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,37,68,0.22)]",
          "bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 max-h-[68dvh] rounded-lg md:bottom-6 md:left-auto md:right-6 md:w-[26rem] md:max-h-[min(680px,calc(100dvh-48px))]",
          (!isOpen || isMinimized) && "hidden"
        )}
        aria-label="Assistant IA Bureau Immatriculation"
      >
        <header className="flex items-center justify-between gap-3 bg-blue-950 p-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/12">
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">Assistant IA</p>
              <p className="truncate text-xs text-blue-100">Bureau Immatriculation</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={minimize} className="inline-flex h-10 w-10 items-center justify-center rounded-md text-blue-50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white" aria-label="Réduire l'assistant">
              <Minus className="h-5 w-5" />
            </button>
            <button type="button" onClick={minimize} className="inline-flex h-10 w-10 items-center justify-center rounded-md text-blue-50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white" aria-label="Fermer l'assistant">
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="max-h-[calc(68dvh-13rem)] space-y-3 overflow-y-auto bg-slate-50 p-4 md:max-h-[23rem]">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "max-w-[88%] rounded-lg border px-3 py-2 text-sm leading-6",
                message.role === "user"
                  ? "ml-auto border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 bg-white text-slate-800"
              )}
            >
              {message.content}
            </div>
          ))}

          {messages.length === 1 ? (
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => submitMessage(reply)}
                  className="min-h-10 rounded-full border border-blue-100 bg-white px-3 text-xs font-bold text-blue-900 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  {reply}
                </button>
              ))}
            </div>
          ) : null}

          {recommendation ? (
            <article className="rounded-lg border border-blue-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-blue-700">Produit conseillé</p>
              <h3 className="mt-1 text-base font-black text-slate-950">{recommendedProduct?.label || "Produit conseillé"}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{recommendation.reason}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{recommendation.message}</p>
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                <Link
                  href={recommendation.cta.url}
                  onClick={() => trackEvent("product_assistant_recommendation_click", { product: recommendation.recommendedProduct })}
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-blue-700 px-3 text-sm font-bold text-white hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  {recommendation.cta.label}
                </Link>
                <a
                  href={companyConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("product_assistant_whatsapp_click", { product: recommendation.recommendedProduct })}
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-green-600 px-3 text-sm font-bold text-white hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-700"
                  aria-label="Continuer sur WhatsApp"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </article>
          ) : null}
        </div>

        <footer className="space-y-3 border-t border-slate-200 bg-white p-3">
          {error ? <p role="alert" className="rounded-md bg-red-50 p-2 text-xs font-medium text-red-700">{error}</p> : null}
          <form onSubmit={handleSubmit} className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-white pl-3 pr-1">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              placeholder="Expliquez votre besoin..."
              aria-label="Message pour l'assistant IA"
            />
            <Button type="submit" size="icon" disabled={status === "loading"} aria-label="Envoyer le message">
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="grid grid-cols-2 gap-2">
            <CallbackButton source="product_assistant" eventName="product_assistant_callback_click" className="min-h-11 text-sm font-bold" variant="secondary">
              <Phone className="h-4 w-4" />
              Être rappelé
            </CallbackButton>
            <a
              href={companyConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("product_assistant_whatsapp_click", { source: "footer" })}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-green-600 px-3 text-sm font-bold text-white hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </footer>
      </section>
    </>
  )
}
```

- [ ] **Step 2: Wire the widget into the global layout**

Use `apply_patch` on `app/layout.tsx`:

```diff
-import { WhatsAppButton } from "@/components/whatsapp-button"
+import { ProductAssistantWidget } from "@/components/product-assistant-widget"
@@
             <Analytics />
             <MobileStickyCta />
-            <WhatsAppButton />
+            <ProductAssistantWidget />
             <ClientErrorReporter />
```

Do not remove `components/whatsapp-button.tsx`; leave it available for future rollback or pages that may import it directly.

- [ ] **Step 3: Run lint and typecheck**

Run:

```powershell
npm run lint
npx tsc --noEmit
```

Expected:
- `npx tsc --noEmit` PASS.
- `npm run lint` PASS or only the pre-existing warning in `components/order-form-provider.tsx` about the `cocDocuments` dependency.

- [ ] **Step 4: Commit**

Run:

```powershell
git add components/product-assistant-widget.tsx app/layout.tsx
git commit -m "feat: add public product assistant widget"
```

## Task 6: Static UI And Accent Verification

**Files:**
- Modify: `scripts/verify-product-assistant.mjs`

- [ ] **Step 1: Add static checks for layout integration and visible accents**

Use `apply_patch` to append these tests:

```js
test("layout mounts assistant and keeps mobile sticky CTA", () => {
  const layout = fs.readFileSync("app/layout.tsx", "utf8")

  assert.match(layout, /ProductAssistantWidget/)
  assert.match(layout, /MobileStickyCta/)
  assert.doesNotMatch(layout, /<WhatsAppButton\s*\/>/)
})

test("widget preserves required CTA coexistence labels", () => {
  const widget = fs.readFileSync("components/product-assistant-widget.tsx", "utf8")

  assert.match(widget, /Assistant IA/)
  assert.match(widget, /Être rappelé/)
  assert.match(widget, /WhatsApp/)
  assert.match(widget, /Expliquez votre besoin/)
  assert.match(widget, /bottom-\[calc\(5rem\+env\(safe-area-inset-bottom\)\)\]/)
  assert.equal(containsMojibake(widget), false)
})
```

- [ ] **Step 2: Run the assistant verification script**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
```

Expected: PASS.

- [ ] **Step 3: Commit**

Run:

```powershell
git add scripts/verify-product-assistant.mjs
git commit -m "test: verify assistant UI integration"
```

## Task 7: Browser Verification

**Files:**
- No code files unless verification finds a defect.

- [ ] **Step 1: Start the dev server**

Run:

```powershell
npm run dev
```

Expected: Next.js dev server starts on an available localhost port.

- [ ] **Step 2: Verify desktop behavior**

Open the local URL in the in-app browser. At a desktop width:

- The assistant opens automatically at the bottom right.
- No separate expanded desktop floating WhatsApp button appears.
- The first assistant message is exactly:

```text
Bonjour, Je suis l'assistant IA de Bureau Immatriculation, merci d'expliquer votre besoin, je saurai vous guider.
```

- The footer includes `Être rappelé` and `WhatsApp`.
- Sending `J'ai perdu ma carte grise` returns a `Duplicata de carte grise` recommendation and an internal CTA to `/duplicata-carte-grise`.

- [ ] **Step 3: Verify mobile behavior**

Use a mobile viewport around 390px wide:

- The existing sticky CTA remains visible at the bottom with `Simuler le prix`, `Être rappelé`, `WhatsApp`.
- The assistant teaser appears above the sticky CTA, not over it.
- Opening the assistant keeps the sheet above the sticky CTA.
- There is no horizontal scroll.

- [ ] **Step 4: Verify admin exclusion**

Open `/admin/login` and `/admin` if available:

- The assistant does not render on `/admin` routes.
- `MobileStickyCta` behavior is unchanged outside admin.

- [ ] **Step 5: Commit any browser fixes**

If browser verification required code changes, run:

```powershell
git add components/product-assistant-widget.tsx app/layout.tsx scripts/verify-product-assistant.mjs
git commit -m "fix: polish assistant responsive behavior"
```

Skip this commit if no files changed.

## Task 8: Final Verification

**Files:**
- No code files unless verification finds a defect.

- [ ] **Step 1: Run targeted assistant tests**

Run:

```powershell
node --test scripts/verify-product-assistant.mjs
```

Expected: PASS.

- [ ] **Step 2: Run project lint**

Run:

```powershell
npm run lint
```

Expected: PASS or only the pre-existing `components/order-form-provider.tsx` warning about `cocDocuments`.

- [ ] **Step 3: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 4: Run production build**

Run:

```powershell
npm run build
```

Expected: PASS. If build fails because of an unrelated existing issue, capture the exact failure and do not claim production readiness.

- [ ] **Step 5: Final git status**

Run:

```powershell
git status --short
```

Expected: no unstaged or uncommitted changes from this feature branch, except intentionally untracked local artifacts outside the repo.
