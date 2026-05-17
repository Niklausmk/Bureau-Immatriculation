# Homepage Carte Grise En Ligne SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Optimize the Bureau Immatriculation homepage for the query `carte grise en ligne` without changing the visual design system or multilingual scope.

**Architecture:** Keep the homepage structure intact. Add one focused verification script, update server metadata/schema in `app/page.tsx`, then update visible homepage copy and FAQ in `app/client-page.tsx`.

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Node verification script, browser-use validation on `http://localhost:3005/`.

---

## File Structure

- Create `scripts/verify-homepage-seo.mjs`: local homepage SEO/content smoke test using rendered HTML.
- Modify `package.json`: add a `seo:homepage` script that runs the new verification script.
- Modify `app/page.tsx`: homepage metadata, Open Graph copy, and `ProfessionalService` JSON-LD.
- Modify `app/client-page.tsx`: visible homepage copy, FAQ content, and a small crawlable information section below the service section.

No route, form, payment, admin, city page, service page, or visual redesign file should be changed.

---

### Task 1: Add Homepage SEO Verification Script

**Files:**
- Create: `scripts/verify-homepage-seo.mjs`
- Modify: `package.json`

- [ ] **Step 1: Write the failing verification command**

Run:

```bash
npm run seo:homepage
```

Expected: FAIL because `seo:homepage` is not defined in `package.json`.

- [ ] **Step 2: Add the npm script**

In `package.json`, add the script after `seo:check`:

```json
"seo:homepage": "node scripts/verify-homepage-seo.mjs"
```

- [ ] **Step 3: Create the verification script**

Create `scripts/verify-homepage-seo.mjs` with this content:

```js
const baseUrl = (process.env.HOMEPAGE_SEO_BASE_URL || "http://localhost:3005").replace(/\/$/, "")
const homepageUrl = `${baseUrl}/`

function fail(message) {
  failures.push(message)
}

function getTagContent(html, pattern) {
  const match = html.match(pattern)
  return match ? match[1] : ""
}

function getJsonLdBlocks(html) {
  return [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1])
    .map((raw) => raw.replace(/&quot;/g, '"'))
    .map((raw) => {
      try {
        return JSON.parse(raw)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}

const failures = []
const response = await fetch(homepageUrl)

if (response.status !== 200) {
  fail(`Homepage returned ${response.status}`)
}

const html = await response.text()
const lowerHtml = html.toLowerCase()
const title = getTagContent(html, /<title[^>]*>([\s\S]*?)<\/title>/i)
const description = getTagContent(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i)
const canonical = getTagContent(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i)
const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
const jsonLdBlocks = getJsonLdBlocks(html)
const faqSchema = jsonLdBlocks.find((block) => block["@type"] === "FAQPage")
const serviceSchema = jsonLdBlocks.find((block) => block["@type"] === "ProfessionalService")

if (!title.toLowerCase().includes("carte grise en ligne")) {
  fail(`Title does not target carte grise en ligne: ${title}`)
}

if (!description.toLowerCase().includes("carte grise en ligne")) {
  fail(`Meta description does not target carte grise en ligne: ${description}`)
}

if (canonical !== "https://bureau-immatriculation.fr") {
  fail(`Canonical is ${canonical || "(missing)"}`)
}

if (h1Matches.length !== 1) {
  fail(`Expected exactly one H1, found ${h1Matches.length}`)
}

if (!lowerHtml.includes("service privé indépendant")) {
  fail("Visible or structured content must mention service privé indépendant")
}

if (!lowerHtml.includes("taxes") || !lowerHtml.includes("frais de prestation")) {
  fail("Homepage must explain service fees versus official taxes")
}

if (/[ÃÂ�]/.test(html) || html.includes("�")) {
  fail("Homepage HTML contains likely mojibake")
}

if (!serviceSchema) {
  fail("ProfessionalService JSON-LD is missing")
}

if (!faqSchema || !Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length < 7) {
  fail("FAQPage JSON-LD must include at least 7 homepage FAQ entries")
}

if (failures.length > 0) {
  console.error("Homepage SEO verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log(`Homepage SEO verification passed for ${homepageUrl}`)
```

- [ ] **Step 4: Run the script before homepage edits**

Run:

```bash
npm run seo:homepage
```

Expected: FAIL on at least one content requirement, such as missing fee/tax explanation or mojibake in rendered HTML.

- [ ] **Step 5: Commit the verification baseline**

Run:

```bash
git add package.json scripts/verify-homepage-seo.mjs
git commit -m "test: add homepage seo verification"
```

---

### Task 2: Update Homepage Metadata and ProfessionalService Schema

**Files:**
- Modify: `app/page.tsx`
- Test: `scripts/verify-homepage-seo.mjs`

- [ ] **Step 1: Confirm the verification still fails before metadata/content edits**

Run:

```bash
npm run seo:homepage
```

Expected: FAIL until homepage content and schema are corrected.

- [ ] **Step 2: Update the homepage metadata copy**

In `app/page.tsx`, set the metadata to this copy:

```ts
export const metadata: Metadata = {
  title: "Carte grise en ligne | Bureau Immatriculation",
  description:
    "Faites votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Devis clair avant paiement.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Carte grise en ligne | Bureau Immatriculation",
    description:
      "Démarrez une carte grise en ligne avec devis clair, accompagnement humain et démarches pour changement de titulaire, duplicata, adresse, import et CPI WW.",
    url: siteUrl,
    siteName: companyConfig.name,
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Bureau Immatriculation - carte grise en ligne",
      },
    ],
  },
}
```

- [ ] **Step 3: Update the `ProfessionalService` JSON-LD**

In `app/page.tsx`, keep the existing script and use this JSON-LD payload:

```ts
{
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: companyConfig.name,
  description:
    "Service privé indépendant de carte grise en ligne pour les démarches d'immatriculation en France.",
  url: siteUrl,
  telephone: companyConfig.phoneDisplay,
  email: companyConfig.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: companyConfig.legalAddress.line1,
    addressLocality: companyConfig.legalAddress.city,
    postalCode: companyConfig.legalAddress.postalCode,
    addressCountry: "FR",
  },
  areaServed: {
    "@type": "Country",
    name: "France",
  },
  priceRange: "€€",
  serviceType: [
    "Carte grise en ligne",
    "Changement de titulaire",
    "Duplicata carte grise",
    "Changement d'adresse",
    "Véhicule importé",
    "CPI WW",
  ],
  slogan: companyConfig.legalDisclaimer,
}
```

- [ ] **Step 4: Run a syntax check**

Run:

```bash
npx tsc --noEmit
```

Expected: PASS, or only pre-existing unrelated errors. Do not continue if the edit introduced TypeScript errors.

- [ ] **Step 5: Commit metadata/schema changes**

Run:

```bash
git add app/page.tsx
git commit -m "feat: optimize homepage metadata for carte grise en ligne"
```

---

### Task 3: Update Visible Homepage Content and FAQ

**Files:**
- Modify: `app/client-page.tsx`
- Test: `scripts/verify-homepage-seo.mjs`

- [ ] **Step 1: Replace `homepageFaqs`**

In `app/client-page.tsx`, replace the `homepageFaqs` constant with:

```ts
const homepageFaqs = [
  {
    question: "Comment faire une carte grise en ligne ?",
    answer:
      "Vous sélectionnez votre démarche, renseignez les informations du véhicule, puis transmettez les documents demandés. Bureau Immatriculation vérifie votre dossier et vous accompagne jusqu'à la finalisation de la demande.",
  },
  {
    question: "Quels documents faut-il pour un changement de titulaire ?",
    answer:
      "Les documents varient selon votre situation. Il faut généralement l'ancienne carte grise, une pièce d'identité, un justificatif de domicile, le certificat de cession et le contrôle technique si le véhicule est concerné.",
  },
  {
    question: "Combien de temps prend une carte grise en ligne ?",
    answer:
      "Le traitement peut démarrer après réception d'un dossier complet. Les délais dépendent de la démarche, de la qualité des documents transmis et des délais administratifs applicables.",
  },
  {
    question: "Que faire si ma carte grise est perdue ou volée ?",
    answer:
      "Vous pouvez demander un duplicata de carte grise. Le formulaire vous oriente vers les pièces nécessaires, puis l'équipe vérifie le dossier avant traitement.",
  },
  {
    question: "Le service de carte grise en ligne est-il disponible partout en France ?",
    answer:
      "Oui. Le service est réalisé à distance et peut accompagner les usagers en France pour les démarches disponibles sur le site.",
  },
  {
    question: "Bureau Immatriculation est-il le site officiel de l'ANTS ?",
    answer:
      "Non. Bureau Immatriculation est un service privé indépendant. Des frais de prestation peuvent s'ajouter aux taxes et redevances officielles liées au certificat d'immatriculation.",
  },
  {
    question: "Le prix affiché inclut-il toutes les taxes de carte grise ?",
    answer:
      "Le site présente les frais de prestation Bureau Immatriculation et les montants connus avant validation. Selon la démarche, des taxes et redevances officielles peuvent s'ajouter au coût final.",
  },
  {
    question: "Puis-je gérer un véhicule importé en ligne ?",
    answer:
      "Oui, certaines démarches liées aux véhicules importés peuvent être préparées en ligne, notamment le quitus fiscal, le certificat de conformité, le CPI WW ou la carte grise définitive selon votre situation.",
  },
]
```

- [ ] **Step 2: Fix the hero trust/copy encoding while preserving behavior**

In the `trustItems` array and `ConversionHero` props, use readable French text:

```tsx
const trustItems = [
  isSivApprovalVerified ? "Agréé SIV" : "Accompagnement carte grise en ligne",
  "Traitement après dossier complet",
  "Paiement sécurisé",
  "Accompagnement par téléphone",
]
```

Use this hero copy:

```tsx
<ConversionHero
  eyebrow="Service privé indépendant"
  title="Carte grise en ligne, sans déplacement"
  subtitle="Service privé pour vos démarches d'immatriculation : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, accompagnement par téléphone ou WhatsApp."
  primaryCta="Calculer mon tarif"
  primaryTargetId="simulateur"
  primaryEventName="homepage_primary_cta_click"
  secondaryCta="Parler à un conseiller"
  secondarySource="homepage_hero"
  secondaryEventName="homepage_secondary_cta_click"
  trustItems={trustItems}
  trustpilotSummary={trustpilotSummary}
  rightSlot={
    <div className="space-y-4">
      <CarteGriseSimulator anchorId="simulateur" />
      <PricingTransparency />
    </div>
  }
/>
```

- [ ] **Step 3: Add a crawlable explanatory section after `HomepageServicesSection`**

Immediately after `<HomepageServicesSection className="bg-slate-50 py-20" />`, add:

```tsx
<section className="bg-white px-4 py-16">
  <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
    <div>
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Carte grise en ligne</p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 lg:text-4xl">
        Une démarche guidée, du devis au dossier complet
      </h2>
      <p className="mt-4 text-lg leading-8 text-slate-600">
        Bureau Immatriculation accompagne les particuliers et professionnels pour préparer une carte grise en ligne, vérifier les pièces utiles et suivre les étapes avant traitement administratif.
      </p>
    </div>
    <div className="grid gap-4">
      {[
        {
          title: "Choisir la bonne démarche",
          text: "Changement de titulaire, duplicata, changement d'adresse, véhicule importé ou CPI WW : le parcours commence par la situation du véhicule.",
        },
        {
          title: "Préparer les documents",
          text: "Le dossier peut demander une pièce d'identité, un justificatif de domicile, l'ancienne carte grise, une cession, un contrôle technique ou des documents d'import selon le cas.",
        },
        {
          title: "Comprendre le prix",
          text: "Le devis distingue les frais de prestation du service privé. Des taxes et redevances officielles peuvent s'ajouter selon la démarche et le véhicule.",
        },
      ].map((item) => (
        <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-bold text-slate-950">{item.title}</h3>
          <p className="mt-2 text-sm leading-7 text-slate-700">{item.text}</p>
        </article>
      ))}
    </div>
  </div>
</section>
```

- [ ] **Step 4: Fix remaining homepage French mojibake in `app/client-page.tsx`**

Search:

```bash
rg "Ã|Â|�|â‚¬|â€œ|â€" app/client-page.tsx
```

Expected after fixes: no matches.

- [ ] **Step 5: Run homepage verification**

Run:

```bash
npm run seo:homepage
```

Expected: PASS for `http://localhost:3005/`.

- [ ] **Step 6: Commit visible content changes**

Run:

```bash
git add app/client-page.tsx
git commit -m "feat: enrich homepage carte grise en ligne content"
```

---

### Task 4: Final Local and Browser Validation

**Files:**
- Test: `app/page.tsx`
- Test: `app/client-page.tsx`
- Test: `scripts/verify-homepage-seo.mjs`

- [ ] **Step 1: Run TypeScript**

Run:

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 2: Run homepage SEO verification**

Run:

```bash
npm run seo:homepage
```

Expected:

```text
Homepage SEO verification passed for http://localhost:3005/
```

- [ ] **Step 3: Inspect homepage in browser-use**

Open `http://localhost:3005/` and verify:

- title is `Carte grise en ligne | Bureau Immatriculation`;
- meta description contains `carte grise en ligne`;
- canonical is `https://bureau-immatriculation.fr`;
- there is one H1;
- the new explanatory section is visible below services;
- the FAQ has at least 8 visible questions;
- no visible mojibake appears in the hero, explanatory section, FAQ, or final CTA.

- [ ] **Step 4: Run a final modified-file mojibake scan**

Run:

```bash
rg "Ã|Â|�|â‚¬|â€œ|â€" app/page.tsx app/client-page.tsx scripts/verify-homepage-seo.mjs
```

Expected: no matches.

- [ ] **Step 5: Review git diff**

Run:

```bash
git diff -- app/page.tsx app/client-page.tsx package.json scripts/verify-homepage-seo.mjs
```

Expected: diff is limited to homepage SEO/content verification changes.

- [ ] **Step 6: Final commit if Task 4 required fixes**

If Task 4 required any additional fixes, run:

```bash
git add app/page.tsx app/client-page.tsx package.json scripts/verify-homepage-seo.mjs
git commit -m "fix: finalize homepage seo validation"
```

If Task 4 required no code changes, do not create an empty commit.

---

## Self-Review

Spec coverage:

- Homepage-only scope is covered by Tasks 2 and 3.
- Excluding UX/design and multilingual work is enforced by the file structure and out-of-scope notes.
- Metadata, canonical, Open Graph, H1, visible content, FAQ and schema are covered by Tasks 2 and 3.
- Mojibake and crawlable HTML validation are covered by Tasks 1, 3 and 4.
- Browser-use validation is covered by Task 4.

Placeholder scan:

- No `TBD`, `TODO`, incomplete task, or vague implementation instruction remains.

Type consistency:

- The plan uses existing exported values: `companyConfig`, `siteUrl`, `isSivApprovalVerified`, `TrustpilotSummary`, `ConversionHero`, `CarteGriseSimulator`, `PricingTransparency`, `HomepageServicesSection`, and `CallbackButton`.
