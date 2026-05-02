import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, CheckCircle, Shield } from "lucide-react"

import BreadcrumbSchema from "../../../components/breadcrumb-schema"
import { Button } from "@/components/ui/button"
import { companyConfig, siteUrl } from "@/lib/config/company"

export const metadata: Metadata = {
  title: "Démarche qualité | Bureau Immatriculation",
  description:
    "Bureau Immatriculation présente sa démarche qualité : vérification des pièces, information tarifaire lisible et accompagnement à distance.",
  openGraph: {
    title: "Démarche qualité | Bureau Immatriculation",
    description:
      "Vérification des pièces, information tarifaire lisible et accompagnement à distance pour les démarches d'immatriculation.",
    url: `${siteUrl}/actualites/certification-iso-9001`,
    siteName: companyConfig.name,
    locale: "fr_FR",
    type: "article",
  },
  alternates: {
    canonical: `${siteUrl}/actualites/certification-iso-9001`,
  },
}

export default function QualityApproachPage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: "Démarche qualité Bureau Immatriculation",
    description:
      "Bureau Immatriculation présente sa démarche qualité pour les dossiers d'immatriculation en ligne.",
    author: {
      "@type": "Organization",
      name: companyConfig.name,
    },
    publisher: {
      "@type": "Organization",
      name: companyConfig.name,
    },
    datePublished: "2024-07-03",
    dateModified: "2026-05-02",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/actualites/certification-iso-9001`,
    },
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Accueil", url: siteUrl },
          { name: "Actualités", url: `${siteUrl}/actualites` },
          { name: "Démarche qualité", url: `${siteUrl}/actualites/certification-iso-9001` },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <main className="min-h-screen bg-slate-50">
        <section className="bg-white px-4 py-8 shadow-sm">
          <div className="mx-auto max-w-4xl">
            <Button asChild variant="ghost" className="mb-6">
              <Link href="/actualites">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour aux actualités
              </Link>
            </Button>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
              <Shield className="h-4 w-4" />
              Qualité de service
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-950 lg:text-5xl">
              Notre démarche qualité pour vos dossiers d'immatriculation
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-700">
              Bureau Immatriculation renforce ses contrôles internes pour limiter les erreurs de dossier,
              clarifier les tarifs et accompagner les usagers à distance.
            </p>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-3">
            {[
              "Vérification des pièces avant traitement",
              "Frais de prestation affichés séparément",
              "Support par téléphone, email ou WhatsApp",
            ].map((item) => (
              <div key={item} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <CheckCircle className="h-5 w-5 text-emerald-700" />
                <p className="mt-4 font-semibold text-slate-950">{item}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-8 max-w-4xl rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
            {companyConfig.legalDisclaimer} {companyConfig.pricingDisclaimer}
          </div>
        </section>
      </main>
    </>
  )
}
