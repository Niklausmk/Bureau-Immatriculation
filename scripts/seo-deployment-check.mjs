const baseUrl = (process.env.SEO_CHECK_BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://bureau-immatriculation.fr").replace(/\/$/, "")

const keyPaths = [
  "/",
  "/sitemap.xml",
  "/robots.txt",
  "/carte-grise",
  "/services",
  "/contact",
  "/immatriculation-temporaire",
  "/certificat-provisoire",
]

const extraImageUrls = (process.env.SEO_CHECK_IMAGE_URLS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean)

async function request(url, init = {}) {
  try {
    const response = await fetch(url, { redirect: "manual", ...init })
    return {
      ok: true,
      status: response.status,
      contentType: response.headers.get("content-type") || "",
      body: init.method === "HEAD" ? "" : await response.text(),
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      contentType: "",
      body: "",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

function absoluteUrl(value) {
  if (!value || value.startsWith("data:")) return null
  if (/^https?:\/\//i.test(value)) return value
  return `${baseUrl}${value.startsWith("/") ? "" : "/"}${value}`
}

function urlForConfiguredBase(value) {
  const parsed = new URL(value, baseUrl)
  return `${baseUrl}${parsed.pathname}${parsed.search}`
}

function extractSitemapUrls(xml) {
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
}

function extractImageUrls(html) {
  const images = new Set(extraImageUrls)

  for (const match of html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["'][^>]*>/gi)) {
    images.add(match[1])
  }

  for (const match of html.matchAll(/<img\b[^>]+src=["']([^"']+)["']/gi)) {
    images.add(match[1])
  }

  return [...images].map(absoluteUrl).filter(Boolean)
}

const failures = []

for (const path of keyPaths) {
  const result = await request(`${baseUrl}${path}`)
  if (result.status !== 200) {
    failures.push(`${path} returned ${result.status}${result.error ? ` (${result.error})` : ""}`)
  }
}

const sitemap = await request(`${baseUrl}/sitemap.xml`)
const sitemapUrls = sitemap.status === 200 ? extractSitemapUrls(sitemap.body) : []

for (const url of sitemapUrls) {
  const result = await request(urlForConfiguredBase(url), { method: "HEAD" })
  if (result.status !== 200) {
    failures.push(`${url} returned ${result.status}`)
  }
}

const imageUrls = new Set(extraImageUrls.map(absoluteUrl).filter(Boolean))

for (const url of sitemapUrls.slice(0, 25)) {
  const result = await request(urlForConfiguredBase(url))
  if (result.status === 200) {
    for (const imageUrl of extractImageUrls(result.body)) {
      imageUrls.add(imageUrl)
    }
  }
}

for (const url of imageUrls) {
  const result = await request(url, { method: "HEAD" })
  if (result.status !== 200 || !result.contentType.startsWith("image/")) {
    failures.push(`${url} returned ${result.status} ${result.contentType || "(no content-type)"}`)
  }
}

if (failures.length > 0) {
  console.error("SEO deployment check failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log(`SEO deployment check passed for ${baseUrl} (${sitemapUrls.length} sitemap URLs, ${imageUrls.size} image URLs checked).`)
