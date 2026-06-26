import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8")

const generateSource = read("lib/cerfa/generate.ts")
const routeSource = read("app/api/admin/orders/[id]/cerfa/route.ts")
const pageSource = read("app/admin/orders/[id]/page.tsx")
const workspaceSource = read("components/admin/order-detail-workspace.tsx")

test("templates are committed and are fillable AcroForm PDFs", () => {
  for (const name of ["cerfa-13750-demande-immatriculation.pdf", "cerfa-13757-mandat.pdf"]) {
    const buf = fs.readFileSync(new URL(`../lib/cerfa/templates/${name}`, import.meta.url))
    assert.ok(buf.length > 1000, `${name} should be a real PDF`)
    assert.ok(buf.includes(Buffer.from("/AcroForm")), `${name} should contain an AcroForm`)
  }
})

test("generate.ts stores both CERFA kinds and requires a prior extraction", () => {
  assert.match(generateSource, /export const CERFA_KINDS/)
  assert.match(generateSource, /cerfa_mandat/)
  assert.match(generateSource, /cerfa_demande_immat/)
  assert.match(generateSource, /export async function prepareOrderCerfaForms/)
  assert.match(generateSource, /export async function getPreparedOrderCerfaForms/)
  // Person from order, vehicle from extraction.
  assert.match(generateSource, /buildCerfaContext\(\{ order, extraction, company/)
  // Requires a prior AI extraction.
  assert.match(generateSource, /Analysez d'abord les documents/)
  // Stores into the shared generated-documents table with upsert on (order_id, kind).
  assert.match(generateSource, /INSERT INTO order_generated_documents/)
  assert.match(generateSource, /ON CONFLICT \(order_id, kind\)/)
  // Records activity for the admin trail.
  assert.match(generateSource, /type: "cerfa_generated"/)
  // Reserved to paid orders.
  assert.match(generateSource, /reserves aux commandes payees/)
})

test("cerfa route exposes force-generate (POST) and per-kind download (GET)", () => {
  assert.match(routeSource, /export async function POST/)
  assert.match(routeSource, /export async function GET/)
  assert.match(routeSource, /requireAdminSession/)
  assert.match(routeSource, /prepareOrderCerfaForms\(params\.id, \{ force: true/)
  assert.match(routeSource, /kind=mandat\|demande/)
  assert.match(routeSource, /Content-Type": "application\/pdf"/)
})

test("order detail page loads and passes the prepared CERFA forms", () => {
  assert.match(pageSource, /getPreparedOrderCerfaForms/)
  assert.match(pageSource, /cerfaForms=\{cerfaFormsForClient\}/)
  // Gated on paid + an existing extraction.
  assert.match(pageSource, /order\.payment_status === "paid" && documentAnalyses\[0\]/)
})

test("admin workspace renders the CERFA panel and generate action", () => {
  assert.match(workspaceSource, /cerfaForms/)
  assert.match(workspaceSource, /handleGenerateCerfa/)
  assert.match(workspaceSource, /\/api\/admin\/orders\/\$\{order\.id\}\/cerfa/)
  assert.match(workspaceSource, /Générer les CERFA/)
  // Generation is disabled until the AI extraction exists.
  assert.match(workspaceSource, /disabled=\{generatingCerfa \|\| isRefreshing \|\| !latestDocumentAnalysis\}/)
})
