import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

const orderProcessingSource = fs.readFileSync(new URL("../lib/order-processing.ts", import.meta.url), "utf8")
const adminRouteSource = fs.readFileSync(
  new URL("../app/api/admin/orders/[id]/document-analysis/route.ts", import.meta.url),
  "utf8",
)
const helperSource = fs.existsSync(new URL("../lib/order-document-analysis.ts", import.meta.url))
  ? fs.readFileSync(new URL("../lib/order-document-analysis.ts", import.meta.url), "utf8")
  : ""
const dbSource = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8")
const initDbSource = fs.readFileSync(new URL("../scripts/init-db.mjs", import.meta.url), "utf8")
const adminListSource = fs.readFileSync(new URL("../app/admin/page.tsx", import.meta.url), "utf8")
const adminDetailSource = fs.readFileSync(new URL("../app/admin/orders/[id]/page.tsx", import.meta.url), "utf8")
const workspaceSource = fs.readFileSync(new URL("../components/admin/order-detail-workspace.tsx", import.meta.url), "utf8")
const cronRouteSource = fs.readFileSync(
  new URL("../app/api/cron/pending-payment-notifications/route.ts", import.meta.url),
  "utf8",
)
const draftEmailRouteSource = fs.existsSync(
  new URL("../app/api/admin/orders/[id]/document-analysis-email/route.ts", import.meta.url)
)
  ? fs.readFileSync(new URL("../app/api/admin/orders/[id]/document-analysis-email/route.ts", import.meta.url), "utf8")
  : ""

test("paid checkout finalization prepares an automatic document analysis like grouped PDF", () => {
  const finalizeStart = orderProcessingSource.indexOf("export async function finalizePaidCheckoutSession")
  const finalizeEnd = orderProcessingSource.indexOf("export async function markCheckoutSessionStatus", finalizeStart)
  const finalizeSource =
    finalizeStart === -1 || finalizeEnd === -1 ? "" : orderProcessingSource.slice(finalizeStart, finalizeEnd)

  assert.match(orderProcessingSource, /import\s+\{[^}]*analyzePaidOrderDocuments[^}]*processDueOrderDocumentAnalysisJobs[^}]*\}\s+from\s+"@\/lib\/order-document-analysis"/)
  assert.match(finalizeSource, /await prepareOrderGroupedPdf\(orderId\)/)
  assert.match(finalizeSource, /await analyzePaidOrderDocuments\(orderId/)
  assert.match(finalizeSource, /processDueOrderDocumentAnalysisJobs/)
  assert.match(finalizeSource, /actorEmail:\s*"system:payment"/)
  assert.match(finalizeSource, /Document AI analysis failed for paid order/)
})

test("document analysis helper is shared by automatic and manual runs", () => {
  assert.match(helperSource, /export async function runOrderDocumentAnalysis/)
  assert.match(helperSource, /export async function analyzePaidOrderDocuments/)
  assert.match(helperSource, /requirePaid:\s*true/)
  assert.match(helperSource, /force:\s*options\.force\s*\?\?\s*false/)
  assert.match(helperSource, /SELECT id, result, warnings/)
  assert.match(helperSource, /order_document_extractions/)
  assert.match(helperSource, /formatDocumentAnalysisActivityMessage/)
})

test("document analysis jobs persist retry state and expose a due-job backfill runner", () => {
  assert.match(dbSource, /document_analysis_status/)
  assert.match(dbSource, /document_analysis_attempts/)
  assert.match(dbSource, /document_analysis_next_attempt_at/)
  assert.match(initDbSource, /document_analysis_status/)
  assert.match(helperSource, /MAX_DOCUMENT_ANALYSIS_ATTEMPTS/)
  assert.match(helperSource, /markDocumentAnalysisStarted/)
  assert.match(helperSource, /markDocumentAnalysisFailed/)
  assert.match(helperSource, /export async function processDueOrderDocumentAnalysisJobs/)
  assert.match(helperSource, /document_analysis_next_attempt_at <= NOW\(\)/)
})

test("admin surfaces document analysis status in list and order header", () => {
  assert.match(adminListSource, /getDocumentAnalysisUiState/)
  assert.match(adminListSource, /document_analysis_status/)
  assert.match(adminListSource, /document_analysis_checklist_status/)
  assert.match(adminListSource, /Analyse IA/)
  assert.match(adminDetailSource, /getDocumentAnalysisUiState/)
  assert.match(adminDetailSource, /document_analysis_status/)
  assert.match(workspaceSource, /DocumentAnalysisStatusBadge/)
})

test("admin can send the generated document-analysis email draft only after manual approval", () => {
  assert.match(workspaceSource, /customerEmailDraft/)
  assert.match(workspaceSource, /handleSendDocumentAnalysisEmail/)
  assert.match(draftEmailRouteSource, /document_analysis_customer_email_sent/)
  assert.match(draftEmailRouteSource, /appendMailToSentFolder/)
  assert.match(draftEmailRouteSource, /subject/)
  assert.match(draftEmailRouteSource, /body/)
})

test("existing secure cron also processes due document-analysis retries", () => {
  assert.match(cronRouteSource, /CRON_SECRET/)
  assert.match(cronRouteSource, /processDueOrderDocumentAnalysisJobs/)
  assert.match(cronRouteSource, /documentAnalysis/)
})

test("admin route delegates manual analysis to the shared helper with force enabled", () => {
  assert.match(adminRouteSource, /runOrderDocumentAnalysis/)
  assert.match(adminRouteSource, /force:\s*true/)
  assert.doesNotMatch(adminRouteSource, /requestDeepSeekDocumentAnalysis/)
  assert.doesNotMatch(adminRouteSource, /extractTextFromStoredDocuments/)
})
