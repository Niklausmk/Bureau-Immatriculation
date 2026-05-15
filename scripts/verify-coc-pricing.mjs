import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"
import { createRequire } from "node:module"
import ts from "typescript"

const root = process.cwd()
const require = createRequire(import.meta.url)
const sourcePath = path.join(root, "lib/coc-pricing.ts")
if (!fs.existsSync(sourcePath)) {
  throw new Error("Missing lib/coc-pricing.ts")
}

const source = fs.readFileSync(sourcePath, "utf8")
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
}).outputText

const sandbox = {
  exports: {},
  module: { exports: {} },
  require,
}
sandbox.exports = sandbox.module.exports
vm.runInNewContext(transpiled, sandbox, { filename: sourcePath })

const {
  evaluateCocEligibility,
  getCocRequiredDocuments,
  getCocPublicDelayLabel,
  COC_NON_ORDERABLE_MESSAGE,
} = sandbox.module.exports

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function eligible(input) {
  const result = evaluateCocEligibility({
    originEu: "oui",
    modified: "non",
    vehicleType: "voiture",
    ...input,
  })
  assert(result.orderable, `${input.brand} should be orderable: ${result.reason || ""}`)
  return result
}

function notEligible(input) {
  const result = evaluateCocEligibility({
    originEu: "oui",
    modified: "non",
    vehicleType: "voiture",
    ...input,
  })
  assert(!result.orderable, `${input.brand || "vehicle"} should not be orderable`)
  assert(result.message === COC_NON_ORDERABLE_MESSAGE, "Non orderable message must be exact")
  return result
}

const porscheGermany = eligible({ brand: "Porsche", model: "Cayenne", year: 2005, country: "Allemagne" })
assert(porscheGermany.priceCents === 49900, "Porsche Germany price must be 499 EUR")
assert(porscheGermany.delayLabel === "Délai estimé : 6 à 17 jours ouvrés", "Porsche delay must be 6 to 17 days")
assert(getCocRequiredDocuments("Porsche", "voiture").map((doc) => doc.key).join(",") === "coc_foreign_registration,coc_identity_document,coc_invoice_or_sale_certificate", "Porsche documents must include registration, identity, invoice/sale certificate")

assert(eligible({ brand: "Porsche", model: "Cayenne", year: 2005, country: "Belgique" }).priceCents === 49900, "Porsche Belgium price must be 499 EUR")
assert(eligible({ brand: "Audi", model: "A3", year: 2018, country: "Allemagne" }).priceCents === 13900, "Audi price must be 139 EUR")
assert(eligible({ brand: "BMW", model: "Série 3", year: 2017, country: "Allemagne" }).priceCents === 13900, "BMW price must be 139 EUR")
assert(eligible({ brand: "Peugeot", model: "308", year: 2019, country: "Belgique" }).priceCents === 25900, "Peugeot price must be 259 EUR")
assert(eligible({ brand: "Nissan", model: "Qashqai", year: 2018, country: "Espagne" }).priceCents === 27900, "Nissan price must be 279 EUR")

assert(getCocRequiredDocuments("Audi", "voiture").map((doc) => doc.key).join(",") === "coc_foreign_registration", "Audi must only require registration")
assert(getCocRequiredDocuments("Peugeot", "voiture").some((doc) => doc.key === "coc_invoice_or_sale_certificate" && !doc.required), "Peugeot invoice/sale certificate must be displayed as recommended for cars")
assert(getCocRequiredDocuments("Iveco", "utilitaire").some((doc) => doc.key === "coc_invoice_or_sale_certificate" && doc.required), "Iveco utility invoice/sale certificate must be required")
assert(getCocPublicDelayLabel("Audi") === "Délai estimé : 5 à 11 jours ouvrés", "Audi delay must be 5 to 11 days")

notEligible({ brand: "Audi", model: "A3", year: 1995, country: "Allemagne" })
notEligible({ brand: "Audi", model: "A3", year: 2018, country: "Suisse" })
notEligible({ brand: "Audi", model: "A3", year: 2018, country: "Allemagne", modified: "oui" })
notEligible({ brand: "Inconnue", model: "X", year: 2018, country: "Allemagne" })

assert(!source.includes("supplier_url"), "Public pricing file must not expose supplier URLs")
assert(!source.includes("estimated_supplier_cost"), "Public pricing file must not expose supplier costs")

console.log("COC pricing verified.")
