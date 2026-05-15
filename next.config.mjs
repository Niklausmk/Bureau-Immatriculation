/** @type {import('next').NextConfig} */
const htmlCacheControl = "public, max-age=0, s-maxage=0, must-revalidate"

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/((?!_next/static|_next/image|api/|favicon.ico|icon.ico|manifest.json|robots.txt|sitemap.xml).*)",
        headers: [
          {
            key: "Cache-Control",
            value: htmlCacheControl,
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      // Redirect HTTP apex traffic to HTTPS when the app sees forwarded headers
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'bureau-immatriculation.fr',
          },
          {
            type: 'header',
            key: 'x-forwarded-proto',
            value: 'http',
          },
        ],
        destination: 'https://bureau-immatriculation.fr/:path*',
        permanent: true,
      },
      // --- SEO routing fixes: map legacy/non-existent routes to relevant pages ---
      // City roots
      {
        source: '/cpi-ww-reims',
        destination: '/reims',
        permanent: true,
      },
      {
        source: '/cpi-ww-chalons-en-champagne',
        destination: '/chalons-en-champagne',
        permanent: true,
      },
      // Service routes by city
      {
        source: '/cpi-ww-reims/immatriculation-temporaire',
        destination: '/immatriculation-temporaire',
        permanent: true,
      },
      {
        source: '/cpi-ww-epernay/immatriculation-temporaire',
        destination: '/immatriculation-temporaire',
        permanent: true,
      },
      {
        source: '/cpi-ww-reims/certificat-provisoire',
        destination: '/cpi-ww',
        permanent: true,
      },
      {
        source: '/cpi-ww-chalons-en-champagne/certificat-provisoire',
        destination: '/cpi-ww',
        permanent: true,
      },
      {
        source: '/cpi-ww-epernay/certificat-provisoire',
        destination: '/cpi-ww',
        permanent: true,
      },
      // Synonyms and legacy slugs
      {
        source: '/certificat-provisoire',
        destination: '/cpi-ww',
        permanent: true,
      },
      {
        source: '/certificat-provisoire-immatriculation',
        destination: '/cpi-ww',
        permanent: true,
      },
      {
        source: '/boutique',
        destination: '/services',
        permanent: true,
      },
      {
        source: '/carte-grise-temporaire',
        destination: '/immatriculation-temporaire',
        permanent: true,
      },
      {
        source: '/certificat-conformite-coc',
        destination: '/certificat-de-conformite-vehicule',
        permanent: true,
      },
      // Communes in Reims agglomeration → Reims city page
      { source: '/cpi-ww-cormontreuil', destination: '/reims', permanent: true },
      { source: '/cpi-ww-taissy', destination: '/reims', permanent: true },
      { source: '/cpi-ww-cernay-les-reims', destination: '/reims', permanent: true },
      { source: '/cpi-ww-cormicy', destination: '/reims', permanent: true },
      { source: '/cpi-ww-bezannes', destination: '/reims', permanent: true },
      { source: '/cpi-ww-betheny', destination: '/reims', permanent: true },
      { source: '/cpi-ww-loivre', destination: '/reims', permanent: true },
    ]
  },
}

export default nextConfig
