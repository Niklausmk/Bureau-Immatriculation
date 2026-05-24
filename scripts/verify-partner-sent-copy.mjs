import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

const routeSource = fs.readFileSync(
  new URL("../app/api/admin/orders/[id]/partner-dossier/route.ts", import.meta.url),
  "utf8"
)
const orderProcessingSource = fs.readFileSync(new URL("../lib/order-processing.ts", import.meta.url), "utf8")

test("partner dossier emails are copied into the Hostinger sent mailbox", () => {
  assert.match(orderProcessingSource, /export async function appendMailToSentFolder/)
  assert.match(routeSource, /appendMailToSentFolder/)
  assert.match(routeSource, /savedToSent/)
})

test("sending a partner dossier moves the order into the provider workflow status", () => {
  assert.match(routeSource, /order_status\s*=\s*'sent_to_provider'/)
  assert.match(routeSource, /partner_dossier_sent/)
})
