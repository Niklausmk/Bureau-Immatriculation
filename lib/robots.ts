export type RobotsConfig = {
  rules: Array<{
    userAgent: string
    allow: string
    disallow: string[]
    crawlDelay: number
  }>
  sitemap: string
  host: string
}

export function getRobotsConfig(): RobotsConfig {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/private/"],
        crawlDelay: 1,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/api/", "/admin/", "/private/"],
        crawlDelay: 0.5,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: ["/api/", "/admin/", "/private/"],
        crawlDelay: 1,
      }
    ],
    sitemap: "https://bureau-immatriculation.fr/sitemap.xml",
    host: "https://bureau-immatriculation.fr",
  }
}
