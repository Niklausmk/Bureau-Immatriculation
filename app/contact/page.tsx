import type { Metadata } from "next"
import ContactClientPage from "./contact-client"
import { companyConfig, siteUrl } from "@/lib/config/company"

export const metadata: Metadata = {
  title: "Contact | Bureau Immatriculation",
  description: `Contactez ${companyConfig.name} pour vos démarches de carte grise en ligne : ${companyConfig.phoneDisplay}, ${companyConfig.email}. Service privé indépendant, non affilié à l'ANTS.`,
  openGraph: {
    title: "Contact | Bureau Immatriculation",
  description: "Contactez Bureau Immatriculation pour vos démarches de carte grise en ligne. Service privé indépendant, non affilié à l'ANTS.",
    url: `${siteUrl}/contact`,
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Contact Bureau Carte Grise Reims - Service client professionnel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | Bureau Immatriculation",
    description: "Contactez Bureau Immatriculation pour vos démarches de carte grise en ligne.",
  },
  alternates: {
    canonical: `${siteUrl}/contact`,
  },
}

export default function ContactPage() {
  return <ContactClientPage />
}
