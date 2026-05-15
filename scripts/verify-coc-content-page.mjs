import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const pagePath = path.join(root, "app/certificat-de-conformite-vehicule/page.tsx")

if (!fs.existsSync(pagePath)) {
  throw new Error("Missing /certificat-de-conformite-vehicule page.")
}

const page = fs.readFileSync(pagePath, "utf8")

function assertContains(expected) {
  if (!page.includes(expected)) {
    throw new Error(`COC content page is missing: ${expected}`)
  }
}

function assertNotContains(forbidden) {
  if (page.toLowerCase().includes(forbidden.toLowerCase())) {
    throw new Error(`COC content page must not contain: ${forbidden}`)
  }
}

assertContains("Certificat de conformité véhicule : demande de COC en ligne")
assertContains("À partir de 139 € TTC")
assertContains("Non disponible en commande immédiate")
assertContains("Bureau Immatriculation est un service privé indépendant")
assertContains("COC - Certificat de conformité")
assertContains("WW - Immatriculation provisoire")
assertContains("Commencer ma demande de COC")
assertContains("Voir les démarches pour véhicule importé")
assertContains("https://www.service-public.fr/particuliers/vosdroits/F20992")
assertContains("https://www.service-public.fr/particuliers/vosdroits/F179")
assertContains("OrderNowButton")

assertNotContains("sur devis")
assertNotContains("moncoc")
assertNotContains("flashcoc")
assertNotContains("cocautomoto")

console.log("COC content page verified.")
