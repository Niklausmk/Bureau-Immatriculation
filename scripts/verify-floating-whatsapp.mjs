import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const whatsappButton = fs.readFileSync(path.join(root, "components/whatsapp-button.tsx"), "utf8")

function assertContains(expected) {
  if (!whatsappButton.includes(expected)) {
    throw new Error(`Floating WhatsApp button is missing expected code: ${expected}`)
  }
}

assertContains("useEffect")
assertContains("useState")
assertContains("SCROLL_EXPAND_THRESHOLD_PX")
assertContains('window.addEventListener("scroll"')
assertContains("setIsExpanded(true)")
assertContains("<details")
assertContains("<summary")
assertContains("onPointerDown")
assertContains("whatsapp_expand")
assertContains("h-20 w-20")
assertContains("w-[min(29rem,calc(100vw-3rem))]")

console.log("Floating WhatsApp button verified.")
