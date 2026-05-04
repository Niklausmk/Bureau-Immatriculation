import type { Metadata } from "next"

import ClientPage from "./client-page"
import { TrustpilotSummary } from "@/components/trustpilot-reviews-section"
import { companyConfig, siteUrl } from "@/lib/config/company"

export const revalidate = 60 * 60

export const metadata: Metadata = {
  title: "Carte grise en ligne | Bureau Immatriculation",
  description:
    "Démarrez votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Service privé, devis clair avant paiement.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Carte grise en ligne | Bureau Immatriculation",
    description:
      "Démarrez votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW.",
    url: siteUrl,
    siteName: companyConfig.name,
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Bureau Immatriculation",
      },
    ],
  },
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: companyConfig.name,
            description: "Service privé de carte grise en ligne et d'accompagnement aux démarches d'immatriculation.",
            url: siteUrl,
            telephone: companyConfig.phoneDisplay,
            email: companyConfig.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: companyConfig.legalAddress.line1,
              addressLocality: companyConfig.legalAddress.city,
              postalCode: companyConfig.legalAddress.postalCode,
              addressCountry: "FR",
            },
            areaServed: {
              "@type": "Country",
              name: "France",
            },
            priceRange: "€€",
            serviceType:
              "Carte grise en ligne, changement de titulaire, duplicata carte grise, changement d'adresse, véhicule importé, CPI WW",
            slogan: companyConfig.legalDisclaimer,
          }),
        }}
      />
      <ClientPage trustpilotSummary={<TrustpilotSummary />} />
    </>
  )
}
