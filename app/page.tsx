import type { Metadata } from "next"
import ClientPage from "./client-page"

export const metadata: Metadata = {
  title: "Carte grise en ligne | Service national agréé SIV",
  description:
    "Service national de carte grise en ligne pour vos démarches partout en France : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Traitement rapide, accompagnement expert et dépôt sécurisé.",
  keywords: [
    "carte grise",
    "carte grise en ligne",
    "service carte grise",
    "changement titulaire carte grise",
    "duplicata carte grise",
    "changement d'adresse carte grise",
    "véhicule importé",
    "carte grise véhicule importé",
    "immatriculation temporaire",
    "cpi ww",
    "service national carte grise",
  ],
  openGraph: {
    title: "Carte grise en ligne | Service national agréé SIV",
    description:
      "Carte grise en ligne, duplicata, changement d'adresse, véhicule importé et CPI WW : un service national rapide et sécurisé partout en France.",
    url: "https://bureau-immatriculation.fr",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Service national de carte grise en ligne et d'immatriculation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carte grise en ligne | Service national agréé SIV",
    description:
      "Carte grise en ligne, duplicata, changement d'adresse, véhicule importé et CPI WW partout en France.",
  },
  alternates: {
    canonical: "https://bureau-immatriculation.fr",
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
            name: "Bureau Immatriculation - Carte grise en ligne",
            description:
              "Service national de carte grise en ligne pour vos démarches partout en France : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW.",
            url: "https://bureau-immatriculation.fr",
            logo: "https://bureau-immatriculation.fr/logo.png",
            image: "https://bureau-immatriculation.fr/european-car-registration-office-professional.jpg",
            telephone: "+33756898950",
            email: "contact@bureau-immatriculation.fr",
            address: {
              "@type": "PostalAddress",
              streetAddress: "83 ter rue Ernest Renan",
              addressLocality: "Reims",
              postalCode: "51100",
              addressCountry: "FR",
            },
            geo: {
              "@type": "GeoCoordinates",
              latitude: "49.2628",
              longitude: "4.0347",
            },
            openingHours: ["Mo-Fr 09:00-18:00", "Sa 09:00-12:00"],
            priceRange: "€€",
            serviceType:
              "Carte grise en ligne, changement de titulaire, duplicata carte grise, changement d'adresse, immatriculation de véhicule importé, CPI WW",
            areaServed: {
              "@type": "Country",
              name: "France",
            },
            hasCredential: [
              {
                "@type": "EducationalOccupationalCredential",
                credentialCategory: "Agrément SIV",
                recognizedBy: {
                  "@type": "Organization",
                  name: "Ministère de l'Intérieur",
                },
              },
              {
                "@type": "EducationalOccupationalCredential",
                credentialCategory: "Habilitation carte grise",
                recognizedBy: {
                  "@type": "Organization",
                  name: "ANTS - Agence Nationale des Titres Sécurisés",
                },
              },
            ],
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.9",
              reviewCount: "247",
              bestRating: "5",
              worstRating: "1",
            },
            review: [
              {
                "@type": "Review",
                author: {
                  "@type": "Person",
                  name: "Marie Dubois",
                },
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: "5",
                  bestRating: "5",
                  worstRating: "1",
                },
                reviewBody:
                  "Dossier de carte grise traité rapidement, équipe réactive et interface très simple à utiliser.",
                datePublished: "2024-01-15",
              },
              {
                "@type": "Review",
                author: {
                  "@type": "Person",
                  name: "Pierre Martin",
                },
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: "5",
                  bestRating: "5",
                  worstRating: "1",
                },
                reviewBody:
                  "Très bon accompagnement pour l'immatriculation de mon véhicule importé. Les documents ont été vérifiés avant dépôt et tout a été fluide.",
                datePublished: "2024-01-10",
              },
              {
                "@type": "Review",
                author: {
                  "@type": "Person",
                  name: "Sophie Leroy",
                },
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: "4",
                  bestRating: "5",
                  worstRating: "1",
                },
                reviewBody:
                  "Service clair, prix transparents et excellent suivi pour un changement de titulaire.",
                datePublished: "2024-01-08",
              },
            ],
          }),
        }}
      />
      <ClientPage />
    </>
  )
}
