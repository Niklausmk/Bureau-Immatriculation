import fs from "node:fs"
import path from "node:path"

const root = process.cwd()

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8")
}

function extractBlock(content, startMarker, nextMarker) {
  const start = content.indexOf(startMarker)
  if (start === -1) {
    throw new Error(`Missing block marker: ${startMarker}`)
  }

  const end = content.indexOf(nextMarker, start + startMarker.length)
  if (end === -1) {
    throw new Error(`Missing next block marker: ${nextMarker}`)
  }

  return content.slice(start, end)
}

const servicesConfig = read("lib/config/services.ts")
const landingPages = read("lib/service-landing-pages.ts")

const changementAdresseService = extractBlock(servicesConfig, '"changement-adresse":', '"cpi-ww-standard":')
if (!changementAdresseService.includes("amountCents: 2995")) {
  throw new Error("Changement d'adresse must be configured at 29,95 EUR (2995 cents).")
}

const changementAdresseLanding = extractBlock(landingPages, "changementAdresse:", "declarationAchat:")
if (!changementAdresseLanding.includes('price: "29,95 EUR TTC"')) {
  throw new Error("Changement d'adresse landing page price must be 29,95 EUR TTC.")
}

console.log("Service prices verified.")
