import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const carousel = fs.readFileSync(path.join(root, "components/trustpilot-review-carousel.tsx"), "utf8")
const reviews = fs.readFileSync(path.join(root, "lib/trustpilot-reviews.ts"), "utf8")

function assertContains(expected) {
  if (!carousel.includes(expected)) {
    throw new Error(`Trustpilot carousel is missing expected code: ${expected}`)
  }
}

assertContains("useEffect")
assertContains("AUTO_SWIPE_INTERVAL_MS = 2000")
assertContains("window.setInterval")
assertContains("window.clearInterval")
assertContains("reviews.length <= 1")
assertContains("current === reviews.length - 1 ? 0 : current + 1")

function assertReviewContains(expected) {
  if (!reviews.includes(expected)) {
    throw new Error(`Trustpilot review data is missing: ${expected}`)
  }
}

const reviewEntries = reviews.match(/^\s{4}author:/gm) || []
if (reviewEntries.length !== 31) {
  throw new Error(`Expected 31 Trustpilot reviews, found ${reviewEntries.length}`)
}

assertReviewContains('author: "Adil"')
assertReviewContains("Service au top sans avoir besoin de se déplacer personne sérieuse")
assertReviewContains('author: "Salif Keita"')
assertReviewContains("Rapide et efficace, je recommande vivement")
assertReviewContains('author: "Antonio Bonifaccino-Mille"')
assertReviewContains('author: "Franck Assala"')
assertReviewContains("Service professionnel rapide et efficace")

console.log("Trustpilot carousel auto-swipe verified.")
