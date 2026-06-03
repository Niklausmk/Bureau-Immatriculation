import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const source = readFileSync(resolve(root, "lib/order-processing.ts"), "utf8")
const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

const finalizeStart = source.indexOf("export async function finalizePaidCheckoutSession")
const nextFunctionStart = source.indexOf("export async function markCheckoutSessionStatus", finalizeStart)
const finalizeSource =
  finalizeStart === -1 || nextFunctionStart === -1 ? "" : source.slice(finalizeStart, nextFunctionStart)

assert(finalizeSource, "finalizePaidCheckoutSession must exist.")
assert(
  /SELECT[\s\S]*\bcreated_at\b[\s\S]*FROM orders/.test(finalizeSource),
  "Paid checkout finalization must load the original order created_at timestamp."
)
assert(
  finalizeSource.includes("submittedAt: order.created_at || new Date()"),
  "Paid order emails must use the original order created_at timestamp, not payment confirmation time."
)

if (failures.length > 0) {
  console.error("Paid order email submitted-at verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("Paid order email submitted-at verification passed.")
