"use client"

import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { Footer } from "@/components/footer"
import { HomepageServicesSection } from "@/components/homepage-services-section"
import { PricingTransparency } from "@/components/pricing-transparency"
import { TrustpilotReviewsSection } from "@/components/trustpilot-reviews-section"
import { Button } from "@/components/ui/button"
import { companyConfig, isSivApprovalVerified } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

const homepageFaqs = [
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
    question: "Que faire si ma carte grise est perdue ou volée ?",
    answer:
      "Vous pouvez demander un duplicata. Bureau Immatriculation vous indique les documents nécessaires et vous accompagne dans la constitution du dossier.",
  },
  {
    question: "Le service est-il disponible partout en France ?",
    answer:
      "Oui, le service est réalisé à distance et peut accompagner les usagers dans toute la France, selon les démarches disponibles.",
  },
  {
    question: "Bureau Immatriculation est-il le site officiel de l'ANTS ?",
    answer:
      "Non. Bureau Immatriculation est un service privé indépendant, non affilié à l'ANTS. Des frais de prestation peuvent s'ajouter aux taxes et redevances officielles.",
  },
]

export default function ClientPage() {
  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden bg-slate-950 px-4 pb-16 pt-28 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/european-car-registration-office-professional.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950/85 to-blue-800/80" />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
              <ShieldCheck className="h-4 w-4" />
              {companyConfig.legalDisclaimer}
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-5xl font-black leading-tight tracking-tight lg:text-7xl">
                Carte grise en ligne, sans déplacement
              </h1>
              <p className="max-w-3xl text-xl leading-8 text-white/85">
                Service privé pour vos démarches d'immatriculation : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, accompagnement par téléphone ou WhatsApp.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                <a href="#simulateur" onClick={() => trackEvent("homepage_primary_cta_click")}>
                  Calculer mon tarif
                  <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <CallbackButton
                source="homepage_hero"
                eventName="homepage_secondary_cta_click"
                size="lg"
                variant="outline"
                className="border-white bg-white/10 text-white hover:bg-white hover:text-slate-950"
              >
                Parler à un conseiller
              </CallbackButton>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                isSivApprovalVerified ? "Agréé SIV" : "Accompagnement carte grise en ligne",
                "Traitement 24-48h après dossier complet",
                "Paiement sécurisé",
                `${companyConfig.trustpilotFallbackRating}/5 sur Trustpilot`,
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold backdrop-blur">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <CarteGriseSimulator anchorId="simulateur" />
        </div>
      </section>

      <TrustpilotReviewsSection />

      <section className="bg-white px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <PricingTransparency />
        </div>
      </section>

      <HomepageServicesSection className="bg-slate-50 py-20" />

      <section className="bg-white px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 lg:text-4xl">Questions fréquentes</h2>
            <p className="mt-3 text-lg leading-7 text-slate-600">
              Des réponses claires avant de démarrer votre dossier.
            </p>
          </div>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: homepageFaqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer,
                  },
                })),
              }),
            }}
          />

          <div className="grid gap-4">
            {homepageFaqs.map((faq) => (
              <article key={faq.question} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-lg font-bold text-slate-950">{faq.question}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 px-4 py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl font-black">Besoin d'aide avant de démarrer ?</h2>
            <p className="mt-3 max-w-2xl text-slate-300">
              Un conseiller Bureau Immatriculation peut vous rappeler pour vérifier la démarche adaptée, les documents à préparer et les frais applicables.
            </p>
          </div>
          <CallbackButton source="homepage_final" size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
            Être rappelé
          </CallbackButton>
        </div>
      </section>

      <Footer />
    </div>
  )
}
