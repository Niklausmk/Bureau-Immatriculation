import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Car,
  CheckCircle2,
  FileText,
  Globe2,
  Lightbulb,
  ShieldCheck,
  Wrench,
} from "lucide-react"

import BreadcrumbSchema from "../../components/breadcrumb-schema"
import { Button } from "@/components/ui/button"
import { companyConfig, siteUrl } from "@/lib/config/company"
import { publishedNewsArticles } from "@/lib/news-articles"

export const metadata: Metadata = {
  title: "Actualités et conseils démarches automobiles | Bureau Immatriculation",
  description:
    "Guides pratiques et actualités sur la carte grise, les véhicules importés, le COC, le CPI WW, le quitus fiscal et les démarches automobiles.",
  openGraph: {
    title: "Actualités et conseils démarches automobiles | Bureau Immatriculation",
    description:
      "Conseils pratiques sur les démarches automobiles : carte grise, import, COC, WW, quitus fiscal, documents et erreurs fréquentes.",
    url: `${siteUrl}/actualites`,
    siteName: companyConfig.name,
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Conseils démarches automobiles Bureau Immatriculation",
      },
    ],
  },
  alternates: {
    canonical: `${siteUrl}/actualites`,
  },
}

const editorialPillars = [
  {
    title: "Import et immatriculation",
    text: "COC, quitus fiscal, CPI WW, carte grise définitive, documents étrangers et cas UE / hors UE.",
    icon: Globe2,
    href: "/vehicules-importes",
  },
  {
    title: "Carte grise et documents",
    text: "Changement de titulaire, duplicata, adresse, cession, succession et points de vigilance.",
    icon: Car,
    href: "/carte-grise",
  },
  {
    title: "Erreurs fréquentes",
    text: "VIN incohérent, carte grise incomplète, contrôle technique expiré, justificatif manquant ou dossier bloqué.",
    icon: Lightbulb,
    href: "/carte-grise-finale-voiture-importee",
  },
  {
    title: "Professionnels auto",
    text: "Déclaration d'achat, documents clients, mandat, dossiers professionnels et conformité administrative.",
    icon: Wrench,
    href: "/declaration-achat",
  },
]

const serviceLinks = [
  ["Carte grise", "/carte-grise"],
  ["Véhicules importés", "/vehicules-importes"],
  ["Certificat de conformité COC", "/certificat-de-conformite-vehicule"],
  ["CPI WW provisoire", "/cpi-ww"],
  ["Quitus fiscal", "/quitus-fiscal"],
  ["Carte grise définitive import", "/carte-grise-finale-voiture-importee"],
  ["Duplicata carte grise", "/duplicata-carte-grise"],
  ["Changement d'adresse", "/changement-adresse"],
  ["Cession de véhicule", "/cession-vehicule"],
  ["Déclaration d'achat", "/declaration-achat"],
  ["Permis de conduire", "/permis-de-conduire"],
] as const

const publishedArticles = [
  ...publishedNewsArticles.map((article) => ({
    title: article.title,
    href: `/actualites/${article.slug}`,
    category: article.category,
    date: article.dateLabel,
    excerpt: article.excerpt,
  })),
  {
    title: "Notre démarche qualité pour vos dossiers d'immatriculation",
    href: "/actualites/certification-iso-9001",
    category: "Qualité de service",
    date: "Mis à jour le 15 mai 2026",
    excerpt:
      "Comment Bureau Immatriculation organise la vérification des pièces, l'information tarifaire et l'accompagnement à distance.",
  },
]

const upcomingTopics = [
  "COC, attestation d'identification ou RTI : quel justificatif technique fournir ?",
  "Quitus fiscal : les erreurs fréquentes qui retardent l'immatriculation",
  "Véhicule transformé : quand faut-il modifier le certificat d'immatriculation ?",
  "Véhicule UE ou hors UE : quitus, 846 A, COC, comment s'y retrouver ?",
  "Véhicule importé : dans quel ordre préparer la carte grise définitive ?",
  "Déclaration d'achat : à quoi sert le récépissé pour un professionnel ?",
]

export default function ActualitesPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Accueil", url: siteUrl },
          { name: "Actualités", url: `${siteUrl}/actualites` },
        ]}
      />

      <main className="bg-slate-50 text-slate-950">
        <section className="relative overflow-hidden bg-blue-950">
          <div className="absolute inset-0 bg-[url('/european-car-registration-office-professional.jpg')] bg-cover bg-center opacity-18" />
          <div className="absolute inset-0 bg-blue-950/86" />
          <div className="relative mx-auto max-w-7xl px-4 py-20 text-white sm:px-6 lg:px-8">
            <div className="max-w-4xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
                <BookOpen className="h-4 w-4 text-amber-300" />
                Guides pratiques et actualités
              </div>
              <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
                Actualités et conseils démarches automobiles
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-blue-50">
                Retrouvez des contenus utiles pour comprendre les démarches de carte grise, l'importation d'un véhicule, le certificat de conformité, le CPI WW, le quitus fiscal et les erreurs qui peuvent retarder un dossier.
              </p>
              <p className="mt-4 max-w-3xl leading-7 text-blue-100">
                Bureau Immatriculation est un service privé indépendant de l'ANTS, de l'administration, des impôts, des DREAL et des constructeurs. Vous pouvez aussi effectuer vos démarches directement auprès des organismes officiels.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                  <Link href="#articles">
                    Lire les conseils
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-blue-950">
                  <Link href="/services">Voir nos services</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Ligne éditoriale</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Des conseils pour comprendre avant de déposer un dossier</h2>
              <p className="mt-3 text-slate-600">
                Les actualités ne remplacent pas les pages services. Elles expliquent les cas concrets, les erreurs fréquentes, les documents à vérifier et les changements sourcés.
              </p>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {editorialPillars.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <Link
                    key={pillar.title}
                    href={pillar.href}
                    className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
                  >
                    <Icon className="h-7 w-7 text-blue-800" />
                    <h3 className="mt-4 text-lg font-black text-slate-950 group-hover:text-blue-900">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{pillar.text}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        <section id="articles" className="bg-white px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Articles publiés</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Contenus utiles et vérifiés</h2>
              <p className="mt-3 text-slate-600">
                Les anciens articles promotionnels ou datés ont été sortis de l'index afin de privilégier les contenus durables.
              </p>
            </div>
            <div className="space-y-4">
              {publishedArticles.map((article) => (
                <Link
                  key={article.href}
                  href={article.href}
                  className="group block rounded-lg border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-blue-700">
                    <span>{article.category}</span>
                    <span className="text-slate-400">•</span>
                    <span>{article.date}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-black text-slate-950 group-hover:text-blue-900">{article.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{article.excerpt}</p>
                  <span className="mt-4 inline-flex items-center text-sm font-bold text-blue-800">
                    Lire l'article
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-blue-800" />
                <div>
                  <h2 className="text-2xl font-black text-slate-950">Notre cadre de publication</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Les articles doivent être utiles, sourcés et distincts des pages services. Ils ne promettent pas de validation administrative, de délai garanti ou de résultat automatique.
                  </p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  "Mention claire du caractère privé et indépendant du service.",
                  "Sources officielles lorsque le sujet est réglementaire.",
                  "Lien discret vers la démarche adaptée, sans transformer l'article en page commerciale.",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm font-semibold leading-6 text-slate-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-6">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-800">À venir</p>
              <h2 className="mt-2 text-2xl font-black text-amber-950">Sujets prioritaires</h2>
              <div className="mt-5 space-y-3">
                {upcomingTopics.map((topic) => (
                  <div key={topic} className="flex items-start gap-3 rounded-lg bg-white/70 p-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <span className="text-sm font-semibold leading-6 text-amber-950">{topic}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Maillage interne</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Démarches utiles à consulter</h2>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {serviceLinks.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 font-bold text-slate-950 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-900"
                >
                  <span>{label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
