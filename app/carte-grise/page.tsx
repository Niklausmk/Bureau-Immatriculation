import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, FileText, HelpCircle, MapPin, ShieldCheck } from "lucide-react"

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
  title: "Carte grise en ligne | Bureau Immatriculation",
  description:
    "Démarrez votre carte grise en ligne avec Bureau Immatriculation : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Service privé, devis clair avant paiement.",
  openGraph: {
    title: "Carte grise en ligne | Bureau Immatriculation",
    description:
      "Carte grise en ligne : changement de titulaire, duplicata, adresse, véhicule importé et CPI WW. Service privé, devis clair avant paiement.",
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
    title: "Carte grise en ligne | Bureau Immatriculation",
    description: "Service privé de carte grise en ligne, devis clair avant paiement.",
  },
  alternates: {
    canonical: `${siteUrl}/carte-grise`,
  },
}

const faqItems = [
  {
    question: "Comment faire une carte grise en ligne ?",
    answer:
      "Vous choisissez votre démarche, renseignez les informations nécessaires, puis transmettez vos documents. Bureau Immatriculation vérifie votre dossier et vous accompagne jusqu'à la finalisation.",
  },
  {
    question: "Quels documents faut-il pour un changement de titulaire ?",
    answer:
      "Les documents varient selon votre situation, mais il faut généralement l'ancienne carte grise, un justificatif d'identité, un justificatif de domicile, le certificat de cession et le contrôle technique si le véhicule est concerné.",
  },
  {
    question: "Combien de temps prend le traitement ?",
    answer:
      "Le traitement peut démarrer après réception d'un dossier complet. Les délais dépendent de la démarche, des documents transmis et des délais administratifs.",
  },
  {
    question: "Bureau Immatriculation est-il le site officiel de l'ANTS ?",
    answer:
      "Non. Bureau Immatriculation est un service privé indépendant. Des frais de prestation peuvent s'ajouter aux taxes et redevances officielles.",
  },
]

const documents = [
  "Pièce d'identité en cours de validité",
  "Justificatif de domicile récent",
  "Ancienne carte grise barrée, datée et signée",
  "Certificat de cession",
  "Contrôle technique valide si le véhicule est concerné",
  "Mandat d'immatriculation lorsque la démarche le nécessite",
]

const processSteps = [
  {
    title: "Simulez le prix",
    text: "Sélectionnez votre démarche et renseignez les informations utiles pour obtenir une estimation claire.",
  },
  {
    title: "Envoyez vos documents",
    text: "Le formulaire vous guide vers les pièces à transmettre selon votre situation.",
  },
  {
    title: "Suivez votre dossier",
    text: "Un dossier complet permet de lancer le traitement dans de bonnes conditions.",
  },
]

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
  name: "Carte grise en ligne",
  provider: {
    "@type": "Organization",
    name: companyConfig.name,
    url: siteUrl,
  },
  serviceType: "Démarches de certificat d'immatriculation",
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
          title="Carte grise en ligne, sans déplacement"
          subtitle="Bureau Immatriculation vous accompagne à distance pour votre changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, support par téléphone ou WhatsApp."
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
