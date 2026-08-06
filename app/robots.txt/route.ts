import { getRobotsConfig } from "@/lib/robots"

export function GET() {
  const robots = getRobotsConfig()
  const lines: string[] = []

  for (const rule of robots.rules) {
    lines.push(`User-agent: ${rule.userAgent}`)
    lines.push(`Allow: ${rule.allow}`)
    for (const path of rule.disallow) {
      lines.push(`Disallow: ${path}`)
    }
    if (rule.crawlDelay !== undefined) {
      lines.push(`Crawl-delay: ${rule.crawlDelay}`)
    }
    lines.push("")
  }

  lines.push(`Sitemap: ${robots.sitemap}`)
  if (robots.host) {
    lines.push(`Host: ${robots.host}`)
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  })
}
