import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { Suspense } from "react"
import { OrderFormProvider } from "@/components/order-form-provider"
import { Toaster } from "@/components/ui/toaster"
import { CallbackProvider } from "@/components/callback-provider"
import { MobileStickyCta } from "@/components/mobile-sticky-cta"
import { ProductAssistantWidget } from "@/components/product-assistant-widget"
import { companyConfig } from "@/lib/config/company"
import { ClientErrorReporter } from "@/components/client-error-reporter"

export const metadata: Metadata = {
  metadataBase: new URL("https://bureau-immatriculation.fr"),
  title: {
    default: "Carte grise en ligne | Bureau Immatriculation",
    template: "%s | Bureau Immatriculation",
  },
  description:
    "Démarrez votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Service privé, devis clair avant paiement.",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/icon-192x192.png',
  },
  authors: [{ name: "Bureau Immatriculation" }],
  creator: "Bureau Immatriculation",
  publisher: "Bureau Immatriculation",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://bureau-immatriculation.fr",
    siteName: "Bureau Immatriculation",
    title: "Carte grise en ligne | Bureau Immatriculation",
    description:
      "Service privé de carte grise en ligne, véhicule importé et immatriculation temporaire partout en France.",
    images: [
      {
        url: "/CPI WW-carte grise.png",
        width: 1200,
        height: 630,
        alt: "Bureau Immatriculation - Service national de carte grise en ligne",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carte grise en ligne | Bureau Immatriculation",
    description: "Service privé de carte grise en ligne, véhicule importé et CPI WW partout en France.",
    images: ["/CPI WW-carte grise.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "https://bureau-immatriculation.fr",
    languages: {
      'fr-FR': 'https://bureau-immatriculation.fr',
        'fr': 'https://bureau-immatriculation.fr',
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <head>
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: companyConfig.name,
              description: "Service privé de carte grise en ligne, véhicules importés et immatriculation temporaire.",
              url: "https://bureau-immatriculation.fr",
              logo: "https://bureau-immatriculation.fr/icon-512x512.png",
              sameAs: [companyConfig.trustpilot.profileUrl],
              contactPoint: {
                "@type": "ContactPoint",
                telephone: companyConfig.phoneDisplay,
                contactType: "service client",
                availableLanguage: "fr",
              },
              address: {
                "@type": "PostalAddress",
                streetAddress: companyConfig.legalAddress.line1,
                postalCode: companyConfig.legalAddress.postalCode,
                addressCountry: "FR",
                addressLocality: companyConfig.legalAddress.city,
              },
              email: companyConfig.email,
              areaServed: "France",
              slogan: companyConfig.legalDisclaimer,
            }),
          }}
        />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <OrderFormProvider>
          <CallbackProvider>
            <Suspense fallback={<div>Chargement...</div>}>
              <Navigation />
              {children}
            </Suspense>
            <Analytics />
            <MobileStickyCta />
            <ProductAssistantWidget />
            <ClientErrorReporter />
            <Toaster />
          </CallbackProvider>
        </OrderFormProvider>
      </body>
    </html>
  )
}
