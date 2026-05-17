const baseUrl = (process.env.HOMEPAGE_SEO_BASE_URL || "http://localhost:3005").replace(/\/+$/, "")
const homepageUrl = `${baseUrl}/`
const failures = []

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
  const canonical = getCanonicalHref(html)
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
  const jsonLdBlocks = getJsonLdBlocks(html)
  const faqSchema = jsonLdBlocks.find((block) => hasJsonLdType(block, "FAQPage"))
  const serviceSchema = jsonLdBlocks.find((block) => hasJsonLdType(block, "ProfessionalService"))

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
