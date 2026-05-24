import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const simulatorSource = readFileSync(resolve(root, "components/carte-grise-simulator.tsx"), "utf8")
const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

assert(
  simulatorSource.includes("setStep(2)") &&
    simulatorSource.includes('trackEvent("calculator_step_completed", { step: 1, journey: value })'),
  "Selecting a situation must immediately advance to step 2 and track the selected journey."
)

assert(
  simulatorSource.includes("scrollSimulatorIntoView()") &&
    simulatorSource.includes('scrollIntoView({ behavior: "smooth", block: "center" })'),
  "Auto-advancing from step 1 must center the simulator so the next step stays in focus."
)

assert(
  !simulatorSource.includes("function goToStep2()"),
  "Step 1 must not rely on a separate continue handler."
)

assert(
  !simulatorSource.includes("onClick={goToStep2}"),
  "Step 1 must not render a Continue button."
)

if (failures.length > 0) {
  console.error("Simulator auto-advance verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("Simulator auto-advance verified.")
