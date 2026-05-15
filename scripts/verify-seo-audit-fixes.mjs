import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const sources = {
  layout: read("app/layout.tsx"),
  nextConfig: read("next.config.mjs"),
  carteGrisePage: read("app/carte-grise/page.tsx"),
  footer: read("components/footer.tsx"),
}
const failures = []

function read(path) {
  return readFileSync(resolve(root, path), "utf8")
}

function assert(condition, message) {
  if (!condition) failures.push(message)
}

assert(
  sources.nextConfig.includes("htmlCacheControl") &&
    sources.nextConfig.includes("max-age=0") &&
    sources.nextConfig.includes("s-maxage=0") &&
    sources.nextConfig.includes("must-revalidate") &&
    sources.nextConfig.includes("async headers()") &&
    sources.nextConfig.includes("_next/static"),
  "HTML pages must override the one-year static cache header while skipping Next static assets."
)

assert(
  sources.carteGrisePage.includes("Carte grise par ville") &&
    sources.carteGrisePage.includes("carteGriseCityLinks") &&
    sources.carteGrisePage.includes("buildCityCanonicalPath") &&
    sources.carteGrisePage.includes("getCityDisplayConfig"),
  "The carte grise page must add internal links to city carte-grise pages without relying only on sitemap.xml."
)

assert(
  sources.footer.includes('"/vehicules-importes"') &&
    sources.footer.includes('"/certificat-provisoire"') &&
    sources.footer.includes('"/conditions-generales-vente"') &&
    sources.footer.includes('"/politique-confidentialite"'),
  "Footer must link important orphan service/legal pages."
)

assert(
  !sources.footer.includes('"/plaques-ww"') &&
    !sources.footer.includes('"/cpi-ww-metz"') &&
    !sources.footer.includes('"/cpi-ww-witry-les-reims"') &&
    !sources.footer.includes('"/cpi-ww-chalons-en-champagne/immatriculation-temporaire"'),
  "Footer must not link the removed WW local/plaques pages."
)

assert(
  !sources.footer.includes("/plan-du-site") &&
    !sources.footer.toLowerCase().includes("plan du site") &&
    !sources.footer.toLowerCase().includes("sitemap"),
  "Footer must not add a plan du site HTML link."
)

if (failures.length > 0) {
  console.error("SEO audit fix verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("SEO audit fix verification passed.")
