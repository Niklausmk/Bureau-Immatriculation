export type RobotsConfig = {
  rules: Array<{
    userAgent: string
    allow: string
    disallow: string[]
    crawlDelay?: number
  }>
  sitemap: string
  host?: string
}

export function getRobotsConfig(): RobotsConfig {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
    ],
    sitemap: "https://bureau-immatriculation.fr/sitemap.xml",
  }
}
