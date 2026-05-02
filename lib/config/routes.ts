export const routes = {
  home: "/",
  services: "/services",
  guide: "/guide",
  contact: "/contact",
  privacy: "/rgpd",
  legal: "/mentions-legales",
  city: (slug: string) => `/carte-grise-${slug}`,
}
