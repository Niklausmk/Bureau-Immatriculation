"use client"

import type { ReactNode } from "react"

import { CallbackButton } from "@/components/callback-provider"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { ConversionHero } from "@/components/conversion-hero"
import { Footer } from "@/components/footer"
import { HomepageServicesSection } from "@/components/homepage-services-section"
import { PricingTransparency } from "@/components/pricing-transparency"
import { isSivApprovalVerified } from "@/lib/config/company"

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
      "Non. Bureau Immatriculation est un service privé indépendant. Des frais de prestation peuvent s'ajouter aux taxes et redevances officielles.",
  },
]

export default function ClientPage({ trustpilotSummary }: { trustpilotSummary?: ReactNode }) {
  const trustItems = [
    isSivApprovalVerified ? "Agréé SIV" : "Accompagnement carte grise en ligne",
    "Traitement 24-48h après dossier complet",
    "Paiement sécurisé",
    "Avis clients Trustpilot",
  ]

  return (
    <div className="min-h-screen bg-white">
      <ConversionHero
        eyebrow="Service privé indépendant"
        title="Carte grise en ligne, sans déplacement"
        subtitle="Service privé pour vos démarches d'immatriculation : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, accompagnement par téléphone ou WhatsApp."
        primaryCta="Calculer mon tarif"
        primaryTargetId="simulateur"
        primaryEventName="homepage_primary_cta_click"
        secondaryCta="Parler à un conseiller"
        secondarySource="homepage_hero"
        secondaryEventName="homepage_secondary_cta_click"
        trustItems={trustItems}
        trustpilotSummary={trustpilotSummary}
        rightSlot={<CarteGriseSimulator anchorId="simulateur" />}
      />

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
