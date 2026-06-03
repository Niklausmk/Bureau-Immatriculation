import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

const orderProcessingSource = fs.readFileSync(new URL("../lib/order-processing.ts", import.meta.url), "utf8")

test("mail transports use bounded network timeouts", () => {
  assert.match(orderProcessingSource, /connectionTimeout:\s*8000/)
  assert.match(orderProcessingSource, /greetingTimeout:\s*8000/)
  assert.match(orderProcessingSource, /socketTimeout:\s*20000/)
  assert.match(orderProcessingSource, /socket\.setTimeout\(10000\)/)
})
