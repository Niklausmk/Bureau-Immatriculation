import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const configPath = path.join(root, "lib", "carte-grise-city-pages.json")
const cityTemplatePath = path.join(root, "components", "carte-grise-city-page.tsx")
const footerPath = path.join(root, "components", "footer.tsx")
const helperPath = path.join(root, "lib", "carte-grise-city-page-config.ts")

const config = JSON.parse(fs.readFileSync(configPath, "utf8"))
const cityTemplate = fs.readFileSync(cityTemplatePath, "utf8")
const footer = fs.readFileSync(footerPath, "utf8")
const helper = fs.readFileSync(helperPath, "utf8")

const BUSINESS_NAME = "Bureau Immatriculation"
const BUSINESS_EMAIL = "contact@bureau-immatriculation.fr"

function buildTitle(city) {
  return `Carte grise ${city} en ligne | ${BUSINESS_NAME}`
}

function buildH1(city) {
  return `Carte grise ${city}`
}

function hasVerifiedOffice(entry) {
  return Boolean(
    entry.has_physical_office ||
      (entry.office_address && entry.office_postal_code && entry.office_city && entry.office_phone),
  )
}

function buildIntro(entry) {
  const officeSentence = hasVerifiedOffice(entry) && entry.office_city
    ? ` Une adresse verifiee sur Google Maps est disponible a ${entry.office_city} pour orienter les automobilistes qui souhaitent un reperage local.`
    : " Le dossier se prepare en ligne et l'accompagnement reste disponible a distance pour tout le secteur."

  return `${BUSINESS_NAME} accompagne les automobilistes de ${entry.city}, du ${entry.department_name} et de toute la region ${entry.region} pour les demarches de carte grise les plus courantes : changement de titulaire, duplicata et certificat provisoire. Vous transmettez vos pieces en ligne, votre dossier est verifie avant depot et vous gardez un suivi clair du debut a la fin.${officeSentence}`
}

const errors = []
const titles = new Map()
const h1s = new Map()
const intros = new Map()

for (const [slug, entry] of Object.entries(config)) {
  const title = buildTitle(entry.city)
  const h1 = buildH1(entry.city)
  const intro = buildIntro(entry)
  const pagePath = path.join(root, "app", `carte-grise-${slug}`, "page.tsx")

  if (!fs.existsSync(pagePath)) {
    errors.push(`Missing page file for carte-grise-${slug}`)
    continue
  }

  const page = fs.readFileSync(pagePath, "utf8")
  const expectedWrapper = `getCarteGriseCityPageConfig("${slug}")`
  if (!page.includes(expectedWrapper) || !page.includes("buildCityPageMetadata(config)")) {
    errors.push(`Page wrapper for carte-grise-${slug} is not using the shared config template`)
  }

  if (!Array.isArray(entry.nearby_towns) || entry.nearby_towns.length < 8) {
    errors.push(`Missing nearby towns for carte-grise-${slug}`)
  }

  if (hasVerifiedOffice(entry)) {
    for (const field of ["office_address", "office_postal_code", "office_city", "office_phone"]) {
      if (!entry[field]) {
        errors.push(`Incomplete verified office data for carte-grise-${slug}: missing ${field}`)
      }
    }
  }

  if (titles.has(title)) {
    errors.push(`Duplicate title: "${title}" on ${titles.get(title)} and carte-grise-${slug}`)
  } else {
    titles.set(title, `carte-grise-${slug}`)
  }

  if (h1s.has(h1)) {
    errors.push(`Duplicate H1: "${h1}" on ${h1s.get(h1)} and carte-grise-${slug}`)
  } else {
    h1s.set(h1, `carte-grise-${slug}`)
  }

  if (intros.has(intro)) {
    errors.push(`Duplicate intro on ${intros.get(intro)} and carte-grise-${slug}`)
  } else {
    intros.set(intro, `carte-grise-${slug}`)
  }
}

const bannedPatterns = [
  { source: "city template", value: "LocalBusiness", label: "legacy LocalBusiness schema" },
  { source: "city template", value: "Centre-ville", label: "fake office wording" },
  { source: "city template", value: "Contact {displayName}", label: "fake local contact card" },
  { source: "footer", value: "CPI WW Reims", label: "legacy local WW brand name" },
  { source: "footer", value: "Paris, France", label: "mismatched footer location" },
  { source: "footer", value: "/carte-grise-reims", label: "unrelated city link" },
  { source: "footer", value: "/chalons-en-champagne", label: "unrelated city link" },
  { source: "footer", value: "/epernay", label: "unrelated city link" },
]

for (const pattern of bannedPatterns) {
  const source = pattern.source === "footer" ? footer : cityTemplate
  if (source.includes(pattern.value)) {
    errors.push(`Found ${pattern.label} in ${pattern.source}`)
  }
}

if (!helper.includes("Puis-je faire ma carte grise ${display.cityNameWithPreposition} sans me déplacer ?")) {
  errors.push("Missing city-specific FAQ question template")
}

if (!helper.includes("${BUSINESS_NAME} a-t-il une adresse ${display.cityNameWithPreposition} ?")) {
  errors.push("Missing city-specific office FAQ template")
}

if (!cityTemplate.includes("Zones couvertes {display.aroundCityLabel}")) {
  errors.push('Missing "autour de moi" FAQ template')
}

if (!footer.includes("companyConfig.name") || !footer.includes("companyConfig.email")) {
  errors.push("Footer identity is inconsistent with business name or email")
}

if (errors.length > 0) {
  console.error("City page validation failed:")
  for (const error of errors) {
    console.error(`- ${error}`)
  }
  process.exitCode = 1
} else {
  console.log(`Validated ${Object.keys(config).length} city pages successfully.`)
  console.log("No duplicate title, H1, or intro patterns detected.")
  console.log("No fake local-office wording or unrelated footer city links detected.")
}
