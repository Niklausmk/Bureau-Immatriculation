import { execFileSync, spawn } from "node:child_process"

const port = Number(process.env.HTML_CACHE_TEST_PORT || 3012)
const base = `http://127.0.0.1:${port}`
const command = process.platform === "win32" ? "cmd.exe" : "npx"
const args =
  process.platform === "win32"
    ? ["/d", "/s", "/c", `npx next start -p ${port}`]
    : ["next", "start", "-p", String(port)]

const child = spawn(command, args, {
  cwd: process.cwd(),
  stdio: ["ignore", "pipe", "pipe"],
  windowsHide: true,
})

let logs = ""
child.stdout.on("data", (chunk) => {
  logs += chunk.toString()
})
child.stderr.on("data", (chunk) => {
  logs += chunk.toString()
})

try {
  await waitForReady()

  const htmlHead = await fetch(`${base}/cpi-ww`, {
    method: "HEAD",
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(10000),
  })
  const htmlResponse = await fetch(`${base}/cpi-ww`, {
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(10000),
  })
  const html = await htmlResponse.text()
  const script = html.match(/src="([^"]*_next\/static\/chunks\/app\/cpi-ww\/[^"]+\.js)"/)?.[1]
  if (!script) throw new Error("Could not find cpi-ww app chunk in HTML.")

  const assetHead = await fetch(`${base}${script}`, { method: "HEAD", signal: AbortSignal.timeout(10000) })
  const htmlCache = htmlHead.headers.get("cache-control") || ""
  const assetCache = assetHead.headers.get("cache-control") || ""

  console.log(`HTML ${htmlHead.status} cache=${htmlCache}`)
  console.log(`ASSET ${assetHead.status} cache=${assetCache} path=${script}`)

  const preventsStaleHtml =
    htmlCache.includes("no-store") ||
    (htmlCache.includes("max-age=0") && htmlCache.includes("s-maxage=0") && htmlCache.includes("must-revalidate"))

  if (!preventsStaleHtml || htmlCache.includes("stale-while-revalidate")) {
    throw new Error(`Unexpected HTML cache-control: ${htmlCache}`)
  }
  if (!assetCache.includes("immutable")) {
    throw new Error(`Unexpected asset cache-control: ${assetCache}`)
  }
} finally {
  stopChild()
}

async function waitForReady() {
  for (let index = 0; index < 30; index += 1) {
    try {
      const response = await fetch(`${base}/cpi-ww`, {
        headers: { accept: "text/html" },
        signal: AbortSignal.timeout(5000),
      })
      if (response.ok) return
    } catch {
      // Keep polling until next start is ready or the timeout below is reached.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  throw new Error(`next start did not become ready. Logs:\n${logs}`)
}

function stopChild() {
  if (child.killed || child.exitCode !== null) return

  if (process.platform === "win32") {
    try {
      execFileSync("taskkill.exe", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" })
      return
    } catch {
      // Fall through to the cross-platform kill as a best-effort cleanup.
    }
  }

  child.kill("SIGTERM")
}
