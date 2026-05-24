const baseUrl = (process.env.HOMEPAGE_SEO_BASE_URL || "http://localhost:3005").replace(/\/+$/, "")
const homepageUrl = `${baseUrl}/`
const failures = []
const expectedTitle = "Carte grise en ligne | Bureau Immatriculation"
const expectedDescription =
  "Faites votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Devis clair avant paiement."
const expectedOpenGraphDescription =
  "Démarrez une carte grise en ligne avec devis clair, accompagnement humain et démarches pour changement de titulaire, duplicata, adresse, import et CPI WW."
const expectedServiceDescription =
  "Service privé indépendant de carte grise en ligne pour les démarches d'immatriculation en France."
const expectedServiceTypes = [
  "Carte grise en ligne",
  "Changement de titulaire",
  "Duplicata carte grise",
  "Changement d'adresse",
  "Véhicule importé",
  "CPI WW",
]
const expectedTrustpilotProfileUrl = "https://www.trustpilot.com/review/www.bureau-immatriculation.fr"
const expectedFaqQuestions = [
  "Comment faire une carte grise en ligne ?",
  "Quels documents faut-il pour un changement de titulaire ?",
  "Combien de temps prend une carte grise en ligne ?",
  "Que faire si ma carte grise est perdue ou volée ?",
  "Le service de carte grise en ligne est-il disponible partout en France ?",
  "Bureau Immatriculation est-il le site officiel de l'ANTS ?",
  "Le prix affiché inclut-il toutes les taxes de carte grise ?",
  "Puis-je gérer un véhicule importé en ligne ?",
]
const mojibakePatterns = [
  "\u00c3",
  "\u00c2",
  "\ufffd",
  "\u00e2\u201a\u00ac",
  "\u00e2\u20ac\u0153",
  "\u00e2\u20ac",
]

function fail(message) {
  failures.push(message)
}

function getTagContent(html, pattern) {
  const match = html.match(pattern)
  return match ? match[1] : ""
}

function getAttributes(tag) {
  const attributes = {}
  const matches = tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)

  for (const match of matches) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? ""
  }

  return attributes
}

function findTagAttributes(html, tagName, predicate) {
  const tagPattern = new RegExp(`<${tagName}\\b[^>]*>`, "gi")

  for (const match of html.matchAll(tagPattern)) {
    const attributes = getAttributes(match[0])

    if (predicate(attributes)) {
      return attributes
    }
  }

  return null
}

function getMetaContent(html, name) {
  const attributes = findTagAttributes(
    html,
    "meta",
    (tagAttributes) => tagAttributes.name?.toLowerCase() === name,
  )

  return attributes?.content || ""
}

function getMetaPropertyContent(html, property) {
  const attributes = findTagAttributes(
    html,
    "meta",
    (tagAttributes) => tagAttributes.property?.toLowerCase() === property,
  )

  return attributes?.content || ""
}

function getCanonicalHref(html) {
  const attributes = findTagAttributes(html, "link", (tagAttributes) => {
    const rels = (tagAttributes.rel || "").toLowerCase().split(/\s+/)
    return rels.includes("canonical")
  })

  return attributes?.href || ""
}

function flattenJsonLd(block) {
  if (Array.isArray(block)) {
    return block.flatMap(flattenJsonLd)
  }

  if (!block || typeof block !== "object") {
    return []
  }

  return [block, ...flattenJsonLd(block["@graph"])]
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
    .flatMap(flattenJsonLd)
}

function hasJsonLdType(block, type) {
  const value = block["@type"]
  return Array.isArray(value) ? value.includes(type) : value === type
}

function assertEqual(label, actual, expected) {
  if (actual !== expected) {
    fail(`${label} is ${actual || "(missing)"}`)
  }
}

function assertArrayEqual(label, actual, expected) {
  if (
    !Array.isArray(actual) ||
    actual.length !== expected.length ||
    actual.some((value, index) => value !== expected[index])
  ) {
    fail(`${label} is ${JSON.stringify(actual)}`)
  }
}

function hasLikelyMojibake(value) {
  return mojibakePatterns.some((pattern) => value.includes(pattern))
}

function getUrlPath(value) {
  try {
    return new URL(value).pathname
  } catch {
    return value
  }
}

let html = ""

try {
  const response = await fetch(homepageUrl)

  if (response.status !== 200) {
    fail(`Homepage returned ${response.status}`)
  }

  html = await response.text()
} catch (error) {
  fail(`Could not fetch homepage at ${homepageUrl}: ${error.message}`)
}

if (html) {
  const lowerHtml = html.toLowerCase()
  const title = getTagContent(html, /<title[^>]*>([\s\S]*?)<\/title>/i)
  const description = getMetaContent(html, "description")
  const ogTitle = getMetaPropertyContent(html, "og:title")
  const ogDescription = getMetaPropertyContent(html, "og:description")
  const ogUrl = getMetaPropertyContent(html, "og:url")
  const ogSiteName = getMetaPropertyContent(html, "og:site_name")
  const ogType = getMetaPropertyContent(html, "og:type")
  const ogLocale = getMetaPropertyContent(html, "og:locale")
  const ogImage = getMetaPropertyContent(html, "og:image")
  const ogImageWidth = getMetaPropertyContent(html, "og:image:width")
  const ogImageHeight = getMetaPropertyContent(html, "og:image:height")
  const ogImageAlt = getMetaPropertyContent(html, "og:image:alt")
  const canonical = getCanonicalHref(html)
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
  const jsonLdBlocks = getJsonLdBlocks(html)
  const faqSchema = jsonLdBlocks.find((block) => hasJsonLdType(block, "FAQPage"))
  const serviceSchema = jsonLdBlocks.find((block) => hasJsonLdType(block, "ProfessionalService"))

  assertEqual("Title", title, expectedTitle)
  assertEqual("Meta description", description, expectedDescription)
  assertEqual("Canonical", canonical, "https://bureau-immatriculation.fr")
  assertEqual("Open Graph title", ogTitle, expectedTitle)
  assertEqual("Open Graph description", ogDescription, expectedOpenGraphDescription)
  assertEqual("Open Graph URL", ogUrl, "https://bureau-immatriculation.fr")
  assertEqual("Open Graph site name", ogSiteName, "Bureau Immatriculation")
  assertEqual("Open Graph type", ogType, "website")
  assertEqual("Open Graph locale", ogLocale, "fr_FR")
  assertEqual("Open Graph image", getUrlPath(ogImage), "/european-car-registration-office-professional.jpg")
  assertEqual("Open Graph image width", ogImageWidth, "1200")
  assertEqual("Open Graph image height", ogImageHeight, "630")
  assertEqual("Open Graph image alt", ogImageAlt, "Bureau Immatriculation - carte grise en ligne")

  if (h1Matches.length !== 1) {
    fail(`Expected exactly one H1, found ${h1Matches.length}`)
  }

  if (!lowerHtml.includes("service privé indépendant")) {
    fail("Visible or structured content must mention service privé indépendant")
  }

  if (!lowerHtml.includes("taxes") || !lowerHtml.includes("frais de prestation")) {
    fail("Homepage must explain service fees versus official taxes")
  }

  if (!lowerHtml.includes("une démarche guidée, du devis au dossier complet")) {
    fail("Homepage must include the crawlable carte grise explanatory section")
  }

  if (hasLikelyMojibake(html)) {
    fail("Homepage HTML contains likely mojibake")
  }

  if (!serviceSchema) {
    fail("ProfessionalService JSON-LD is missing")
  } else {
    assertEqual("ProfessionalService description", serviceSchema.description, expectedServiceDescription)
    assertEqual("ProfessionalService url", serviceSchema.url, "https://bureau-immatriculation.fr")
    assertEqual("ProfessionalService area served type", serviceSchema.areaServed?.["@type"], "Country")
    assertEqual("ProfessionalService area served name", serviceSchema.areaServed?.name, "France")
    assertEqual("ProfessionalService price range", serviceSchema.priceRange, "€€")
    assertArrayEqual("ProfessionalService service types", serviceSchema.serviceType, expectedServiceTypes)
    assertEqual("ProfessionalService Trustpilot rating", serviceSchema.aggregateRating?.ratingValue, "4.7")
    assertEqual("ProfessionalService Trustpilot review count", serviceSchema.aggregateRating?.reviewCount, "31")
    assertEqual("ProfessionalService Trustpilot sameAs", serviceSchema.sameAs, expectedTrustpilotProfileUrl)
    if (!Array.isArray(serviceSchema.review) || serviceSchema.review.length < 3) {
      fail("ProfessionalService must include visible Trustpilot reviews")
    }
  }

  if (!faqSchema || !Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length < 7) {
    fail("FAQPage JSON-LD must include at least 7 homepage FAQ entries")
  } else {
    assertArrayEqual(
      "FAQPage JSON-LD questions",
      faqSchema.mainEntity.map((entry) => entry.name),
      expectedFaqQuestions,
    )
  }
}

if (failures.length > 0) {
  console.error("Homepage SEO verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exitCode = 1
} else {
  console.log(`Homepage SEO verification passed for ${homepageUrl}`)
}
