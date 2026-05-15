import type { Metadata } from "next"
import Link from "next/link"
import { AlertTriangle, ArrowRight, Car, ExternalLink, FileText, HelpCircle, MapPin, ShieldCheck } from "lucide-react"

import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { ConversionHero } from "@/components/conversion-hero"
import { Footer } from "@/components/footer"
import { PricingTransparency } from "@/components/pricing-transparency"
import { TrustpilotSummary } from "@/components/trustpilot-reviews-section"
import { CallbackButton } from "@/components/callback-provider"
import { OrderNowButton } from "@/components/order-form-provider"
import { Button } from "@/components/ui/button"
import {
  buildCityCanonicalPath,
  carteGriseCityPageSlugs,
  getCarteGriseCityPageConfig,
  getCityDisplayConfig,
} from "@/lib/carte-grise-city-page-config"
import { companyConfig, siteUrl } from "@/lib/config/company"
import { formatServicePrice, serviceConfigs } from "@/lib/config/services"

export const revalidate = 60 * 60

export const metadata: Metadata = {
  title: "Carte grise en ligne : démarches et documents | Bureau Immatriculation",
  description:
    "Comprendre les démarches de carte grise en ligne : changement de titulaire, duplicata, adresse, véhicule importé, documents, délais et accompagnement privé.",
  openGraph: {
    title: "Carte grise en ligne : démarches et documents | Bureau Immatriculation",
    description:
      "Guide carte grise en ligne : démarches, documents, délais, erreurs fréquentes et accompagnement privé.",
    url: `${siteUrl}/carte-grise`,
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Service carte grise Bureau Immatriculation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carte grise en ligne : démarches et documents",
    description: "Comprendre les démarches de carte grise, les documents et les points de vigilance.",
  },
  alternates: {
    canonical: `${siteUrl}/carte-grise`,
  },
}

const faqItems = [
  {
    question: "La carte grise est-elle un titre de propriété ?",
    answer:
      "Non. Le certificat d'immatriculation identifie le véhicule et son titulaire administratif. Pour prouver l'achat ou la transmission, il faut conserver la facture, le certificat de cession ou le contrat de vente.",
  },
  {
    question: "Dans quels cas faut-il faire une demande de carte grise ?",
    answer:
      "Une demande peut être nécessaire après un achat, un déménagement, une perte ou un vol du titre, un changement de titulaire, une succession, une transformation du véhicule ou l'importation d'un véhicule étranger.",
  },
  {
    question: "Quels documents faut-il préparer ?",
    answer:
      "La liste dépend de la démarche. Les pièces fréquentes sont une pièce d'identité, un justificatif de domicile, l'ancienne carte grise, le certificat de cession, le contrôle technique si concerné, le permis, l'assurance et le mandat si vous passez par un professionnel.",
  },
  {
    question: "Un service privé peut-il garantir le délai administratif ?",
    answer:
      "Non. Bureau Immatriculation peut préparer, vérifier et suivre votre dossier, mais les délais d'instruction, de validation et d'envoi du titre dépendent de l'administration et de la conformité des pièces.",
  },
  {
    question: "Bureau Immatriculation est-il un site officiel ?",
    answer:
      "Non. Bureau Immatriculation est un service privé indépendant de l'ANTS, de France Titres et de l'administration. Vous pouvez effectuer vos démarches directement sur les services officiels.",
  },
]

const documents = [
  "Pièce d'identité en cours de validité",
  "Justificatif de domicile récent",
  "Ancienne carte grise barrée, datée et signée",
  "Certificat de cession",
  "Contrôle technique valide si le véhicule est concerné",
  "Permis de conduire et attestation d'assurance selon la démarche",
  "Mandat d'immatriculation lorsque la démarche le nécessite",
]

const processSteps = [
  {
    title: "Identifiez la démarche",
    text: "Changement de titulaire, duplicata, adresse, import ou modification : le bon motif évite les blocages.",
  },
  {
    title: "Préparez les documents",
    text: "La liste dépend du véhicule, du titulaire, du contrôle technique et des justificatifs disponibles.",
  },
  {
    title: "Vérifiez les frais",
    text: "Les taxes officielles dépendent du véhicule et du département. Les frais de service sont distincts.",
  },
]

const guideTopics = [
  {
    title: "Changement de titulaire",
    text: "Après l'achat d'un véhicule d'occasion, le dossier doit être cohérent entre la carte grise barrée, le certificat de cession, l'identité du vendeur et les informations de l'acheteur.",
    href: "#simulateur",
  },
  {
    title: "Duplicata de carte grise",
    text: "En cas de perte, vol ou détérioration, un duplicata permet d'obtenir un nouveau certificat. Le motif et les justificatifs doivent être clairs.",
    href: "/duplicata-carte-grise",
  },
  {
    title: "Changement d'adresse",
    text: "L'adresse doit être complète et exploitable pour l'envoi du titre : numéro de voie, complément, bâtiment et nom visible sur la boîte aux lettres.",
    href: "/changement-adresse",
  },
  {
    title: "Véhicule importé",
    text: "Un véhicule étranger peut nécessiter un COC, un quitus fiscal, un WW provisoire, un contrôle technique et une carte grise définitive.",
    href: "/vehicules-importes",
  },
]

const pitfalls = [
  "Carte grise barrée ou certificat de cession avec une date incohérente",
  "Contrôle technique expiré ou non adapté au véhicule",
  "Adresse incomplète ou nom absent de la boîte aux lettres",
  "Vendeur différent du titulaire inscrit sur la carte grise",
  "Dossier import lancé sans COC, quitus fiscal ou document étranger complet",
]

const relatedLinks = [
  ["Duplicata carte grise", "/duplicata-carte-grise"],
  ["Changement d'adresse", "/changement-adresse"],
  ["CPI WW provisoire", "/cpi-ww"],
  ["Quitus fiscal", "/quitus-fiscal"],
  ["Certificat de conformité COC", "/certificat-de-conformite-vehicule"],
  ["Carte grise définitive import", "/carte-grise-finale-voiture-importee"],
] as const

const service = serviceConfigs["carte-grise"]

const carteGriseCityLinks = carteGriseCityPageSlugs
  .map((slug) => getCarteGriseCityPageConfig(slug))
  .filter(Boolean)
  .map((config) => {
    const display = getCityDisplayConfig(config)
    return {
      href: buildCityCanonicalPath(config),
      label: `Carte grise ${display.city}`,
      region: display.region,
    }
  })
  .sort((a, b) => a.label.localeCompare(b.label, "fr"))

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Guide des démarches de carte grise en ligne",
  provider: {
    "@type": "Organization",
    name: companyConfig.name,
    url: siteUrl,
  },
  serviceType: "Information et accompagnement pour certificat d'immatriculation",
  areaServed: {
    "@type": "Country",
    name: "France",
  },
  offers: {
    "@type": "Offer",
    price: String(service.amountCents / 100),
    priceCurrency: "EUR",
    url: `${siteUrl}/carte-grise`,
  },
}

export default function CarteGrisePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
          }),
        }}
      />

      <main className="min-h-screen bg-slate-50">
        <ConversionHero
          eyebrow="Service privé indépendant"
          title="Carte grise en ligne : comprendre vos démarches"
          subtitle="Retrouvez les principales démarches d'immatriculation, les documents à préparer, les frais à anticiper et les points de vigilance avant de déposer un dossier."
          primaryCta="Simuler le prix"
          primaryTargetId="simulateur"
          primaryEventName="service_carte_grise_primary_cta_click"
          secondaryCta="Être rappelé"
          secondarySource="carte_grise_hero"
          secondaryEventName="service_carte_grise_callback_click"
          trustItems={[
            "Accompagnement carte grise en ligne",
            "Traitement 24-48h après dossier complet",
            "Paiement sécurisé",
            "Service privé indépendant",
          ]}
          trustpilotSummary={<TrustpilotSummary />}
          showWhatsapp
          whatsappEventName="service_carte_grise_whatsapp_click"
          rightSlot={
            <div id="simulateur" className="scroll-mt-28">
              <CarteGriseSimulator
                showResultPricingTransparency={false}
              />
            </div>
          }
        />

        <section className="px-4 py-12">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <PricingTransparency />
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Prestation</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Carte grise / changement de titulaire</h2>
              <p className="mt-3 text-slate-600">
                Frais de prestation Bureau Immatriculation :{" "}
                <strong className="text-slate-950">{formatServicePrice(service.amountCents)} TTC</strong>. Les taxes officielles dépendent du véhicule et du département.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <OrderNowButton serviceType={service.serviceType} className="bg-blue-800 hover:bg-blue-900">
                  Démarrer mon dossier
                </OrderNowButton>
                <Button asChild variant="outline">
                  <Link href="/guide">Voir les prix par département</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Guide carte grise</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">À quoi sert le certificat d'immatriculation ?</h2>
              <p className="mt-3 leading-7 text-slate-600">
                La carte grise, officiellement appelée certificat d'immatriculation, permet d'identifier un véhicule dans le système administratif français. Elle mentionne notamment l'immatriculation, le VIN, la marque, les caractéristiques techniques et le titulaire.
              </p>
              <p className="mt-3 leading-7 text-slate-600">
                Elle est obligatoire pour circuler, mais elle ne remplace pas une facture, un certificat de cession ou un contrat de vente. Ces documents restent essentiels pour justifier la transaction.
              </p>
            </div>
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-blue-800" />
                <div>
                  <h3 className="text-xl font-black text-slate-950">Service privé indépendant</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    Bureau Immatriculation accompagne les particuliers et professionnels dans la préparation de certaines démarches. Vous pouvez aussi effectuer vos démarches directement auprès de l'ANTS / France Titres, sans passer par notre service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Démarches fréquentes</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Dans quels cas faire une demande ?</h2>
              <p className="mt-3 text-slate-600">
                Chaque démarche a ses justificatifs. Le plus important est d'identifier le bon motif avant de transmettre les pièces.
              </p>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {guideTopics.map((topic) => (
                <Link
                  key={topic.title}
                  href={topic.href}
                  className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <Car className="h-7 w-7 text-blue-800" />
                  <h3 className="mt-4 text-lg font-black text-slate-950 group-hover:text-blue-900">{topic.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{topic.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Documents</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Documents à préparer</h2>
              <p className="mt-3 text-slate-600">
                La liste exacte dépend de votre situation. Ces pièces couvrent les cas les plus fréquents pour une carte grise en ligne.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((document) => (
                <div key={document} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" />
                  <span className="text-sm font-semibold text-slate-800">{document}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Étapes</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Comment ça marche</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {processSteps.map((step, index) => (
                <article key={step.title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-300 text-lg font-black text-slate-950">
                    {index + 1}
                  </div>
                  <h3 className="mt-5 text-xl font-black text-slate-950">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Points de vigilance</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Erreurs fréquentes qui peuvent bloquer un dossier</h2>
              <p className="mt-3 text-slate-600">
                Une demande de carte grise peut être ralentie par une pièce illisible, une incohérence ou un justificatif qui ne correspond pas à la situation réelle du véhicule.
              </p>
            </div>
            <div className="space-y-3">
              {pitfalls.map((pitfall) => (
                <div key={pitfall} className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <span className="text-sm font-semibold leading-6 text-amber-950">{pitfall}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Démarches connexes</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Aller vers la page adaptée</h2>
              <p className="mt-3 text-slate-600">
                Si votre situation est déjà identifiée, ces pages détaillent les documents et le parcours correspondant.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 font-bold text-slate-950 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-900"
                >
                  <span>{label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-10">
          <div className="mx-auto max-w-7xl rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
            <p className="font-bold text-slate-950">Sources utiles</p>
            <p className="mt-2">
              Pour vérifier les règles applicables, consultez les informations officielles de{" "}
              <a href="https://www.service-public.fr/particuliers/vosdroits/N367" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-blue-800 underline underline-offset-4">
                Service-Public
                <ExternalLink className="h-3.5 w-3.5" />
              </a>{" "}
              et de{" "}
              <a href="https://ants.gouv.fr/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-blue-800 underline underline-offset-4">
                France Titres / ANTS
                <ExternalLink className="h-3.5 w-3.5" />
              </a>.
            </p>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">FAQ</p>
                <h2 className="mt-2 text-3xl font-black text-slate-950">Questions fréquentes</h2>
                <p className="mt-3 text-slate-600">Des réponses claires avant de démarrer votre dossier.</p>
              </div>
              <div className="space-y-4">
                {faqItems.map((item) => (
                  <article key={item.question} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-start gap-3">
                      <HelpCircle className="mt-1 h-5 w-5 shrink-0 text-blue-800" />
                      <div>
                        <h3 className="font-black text-slate-950">{item.question}</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600">{item.answer}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Villes couvertes</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Carte grise par ville</h2>
              <p className="mt-3 text-slate-600">
                Retrouvez les informations locales pour préparer votre démarche de carte grise en ligne dans les principales villes couvertes.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {carteGriseCityLinks.map((city) => (
                <Link
                  key={city.href}
                  href={city.href}
                  className="group flex min-h-20 items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" />
                  <span>
                    <span className="block text-sm font-black text-slate-950 group-hover:text-blue-900">{city.label}</span>
                    <span className="mt-1 block text-xs font-semibold text-slate-500">{city.region}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto max-w-7xl rounded-2xl bg-blue-950 p-8 text-white sm:p-10">
            <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  Accompagnement à distance
                </div>
                <h2 className="text-3xl font-black">Besoin d'aide avant de démarrer ?</h2>
                <p className="mt-3 max-w-3xl text-blue-100">
                  Un conseiller Bureau Immatriculation peut vous rappeler pour vérifier la démarche adaptée, les documents à préparer et les frais applicables.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <CallbackButton source="carte_grise_final" eventName="service_carte_grise_final_callback_click" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                  Être rappelé
                </CallbackButton>
                <Button asChild variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white hover:text-slate-950">
                  <Link href="#simulateur">
                    Simuler le prix
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
