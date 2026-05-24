import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

const adminSource = fs.readFileSync(new URL("../lib/admin.ts", import.meta.url), "utf8")
const dbSource = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8")
const initDbSource = fs.readFileSync(new URL("../scripts/init-db.mjs", import.meta.url), "utf8")

test("admin order statuses use the new operational workflow labels", () => {
  for (const status of [
    "waiting_payment",
    "paid",
    "sent_to_provider",
    "waiting_tax_payment",
    "document_sent_to_client",
  ]) {
    assert.match(adminSource, new RegExp(`\"${status}\"`))
  }

  assert.match(adminSource, /En attente de paiement/)
  assert.match(adminSource, /Pay(?:\\u00e9|é)e/)
  assert.match(adminSource, /Envoy(?:\\u00e9|é) au prestataire/)
  assert.match(adminSource, /En attente du paiement des taxes/)
  assert.match(adminSource, /Document transmis au client/)
})

test("legacy internal statuses are normalized to the new workflow", () => {
  assert.match(adminSource, /case "completed":[\s\S]*return "document_sent_to_client"/)
  assert.match(adminSource, /case "in_progress":[\s\S]*return "waiting_payment"/)
})

test("new orders default to waiting for payment until Stripe marks them paid", () => {
  for (const source of [dbSource, initDbSource]) {
    assert.match(source, /DEFAULT 'waiting_payment'/)
    assert.match(source, /payment_status[^]*<> 'paid'[^]*THEN 'waiting_payment'/)
  }
})
