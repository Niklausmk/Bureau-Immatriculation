import type { Metadata } from "next"

import ClientPage from "./client-page"
import { TrustpilotSummary } from "@/components/trustpilot-reviews-section"
import { companyConfig, siteUrl } from "@/lib/config/company"
import { trustpilotReviews } from "@/lib/trustpilot-reviews"

export const revalidate = 60 * 60

export const metadata: Metadata = {
  title: { absolute: "Carte grise en ligne | Bureau Immatriculation" },
  description:
    "Faites votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Devis clair avant paiement.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Carte grise en ligne | Bureau Immatriculation",
    description:
      "Démarrez une carte grise en ligne avec devis clair, accompagnement humain et démarches pour changement de titulaire, duplicata, adresse, import et CPI WW.",
    url: siteUrl,
    siteName: companyConfig.name,
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Bureau Immatriculation - carte grise en ligne",
      },
    ],
  },
}

const trustpilotSchemaReviews = trustpilotReviews.slice(0, 3).map((review) => ({
  "@type": "Review",
  name: review.title,
  author: {
    "@type": "Person",
    name: review.author,
  },
  reviewBody: review.body,
  datePublished: review.date,
  reviewRating: {
    "@type": "Rating",
    ratingValue: String(review.rating),
    bestRating: "5",
    worstRating: "1",
  },
  publisher: {
    "@type": "Organization",
    name: "Trustpilot",
    url: companyConfig.trustpilot.profileUrl,
  },
}))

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
            description:
              "Service privé indépendant de carte grise en ligne pour les démarches d'immatriculation en France.",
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
            serviceType: [
              "Carte grise en ligne",
              "Changement de titulaire",
              "Duplicata carte grise",
              "Changement d'adresse",
              "Véhicule importé",
              "CPI WW",
            ],
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: String(companyConfig.trustpilot.fallback.trustScore),
              bestRating: "5",
              worstRating: "1",
              reviewCount: String(companyConfig.trustpilot.fallback.reviewCount),
            },
            review: trustpilotSchemaReviews,
            sameAs: companyConfig.trustpilot.profileUrl,
            slogan: companyConfig.legalDisclaimer,
          }),
        }}
      />
      <ClientPage trustpilotSummary={<TrustpilotSummary />} />
    </>
  )
}
