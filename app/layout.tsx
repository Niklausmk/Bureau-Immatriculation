import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { Suspense } from "react"
import { WhatsAppButton } from "@/components/whatsapp-button";
import { OrderFormProvider } from "@/components/order-form-provider";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  metadataBase: new URL("https://bureau-immatriculation.fr"),
  title: {
    default: "Carte grise en ligne | Bureau Immatriculation",
    template: "%s | Bureau Immatriculation",
  },
  description:
    "Service national de carte grise en ligne : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW partout en France.",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/CPI WW-carte grise.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/CPI WW-carte grise.png',
  },
  keywords: [
    "carte grise",
    "carte grise en ligne",
    "service carte grise",
    "changement titulaire carte grise",
    "duplicata carte grise",
    "changement d'adresse carte grise",
    "véhicule importé",
    "immatriculation temporaire",
    "cpi ww",
    "service national carte grise",
    "bureau immatriculation",
  ],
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
      "Service national de carte grise en ligne, véhicule importé et immatriculation temporaire partout en France.",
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
    description: "Service national de carte grise en ligne, véhicule importé et CPI WW partout en France.",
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
  verification: {
    google: "your-google-verification-code",
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "https://bureau-immatriculation.fr",
    languages: {
      'fr-FR': 'https://bureau-immatriculation.fr',
        'fr': 'https://bureau-immatriculation.fr',
    },
  },
  generator: 'v0.app'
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
              name: "Bureau Immatriculation",
              description: "Service national de carte grise en ligne, véhicules importés et immatriculation temporaire.",
              url: "https://bureau-immatriculation.fr",
              logo: "https://bureau-immatriculation.fr/logo.png",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+33 07 56 89 89 50",
                contactType: "service client",
                availableLanguage: "fr",
              },
              address: {
                "@type": "PostalAddress",
                streetAddress: "83 ter rue Ernest Renan",
                postalCode: "51100",
                addressCountry: "FR",
                addressLocality: "Reims",
              },
              email: "contact@bureau-immatriculation.fr",
            }),
          }}
        />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <OrderFormProvider>
          <Suspense fallback={<div>Chargement...</div>}>
            <Navigation />
            {children}
          </Suspense>
          <Analytics />
          <WhatsAppButton />
          <Toaster />
        </OrderFormProvider>
      </body>
    </html>
  )
}
