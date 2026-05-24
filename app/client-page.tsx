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
      "Vous sélectionnez votre démarche, renseignez les informations du véhicule, puis transmettez les documents demandés. Bureau Immatriculation vérifie votre dossier et vous accompagne jusqu'à la finalisation de la demande.",
  },
  {
    question: "Quels documents faut-il pour un changement de titulaire ?",
    answer:
      "Les documents varient selon votre situation. Il faut généralement l'ancienne carte grise, une pièce d'identité, un justificatif de domicile, le certificat de cession et le contrôle technique si le véhicule est concerné.",
  },
  {
    question: "Combien de temps prend une carte grise en ligne ?",
    answer:
      "Le traitement peut démarrer après réception d'un dossier complet. Les délais dépendent de la démarche, de la qualité des documents transmis et des délais administratifs applicables.",
  },
  {
    question: "Que faire si ma carte grise est perdue ou volée ?",
    answer:
      "Vous pouvez demander un duplicata de carte grise. Le formulaire vous oriente vers les pièces nécessaires, puis l'équipe vérifie le dossier avant traitement.",
  },
  {
    question: "Le service de carte grise en ligne est-il disponible partout en France ?",
    answer:
      "Oui. Le service est réalisé à distance et peut accompagner les usagers en France pour les démarches disponibles sur le site.",
  },
  {
    question: "Bureau Immatriculation est-il le site officiel de l'ANTS ?",
    answer:
      "Non. Bureau Immatriculation est un service privé indépendant. Des frais de prestation peuvent s'ajouter aux taxes et redevances officielles liées au certificat d'immatriculation.",
  },
  {
    question: "Le prix affiché inclut-il toutes les taxes de carte grise ?",
    answer:
      "Le site présente les frais de prestation Bureau Immatriculation et les montants connus avant validation. Selon la démarche, des taxes et redevances officielles peuvent s'ajouter au coût final.",
  },
  {
    question: "Puis-je gérer un véhicule importé en ligne ?",
    answer:
      "Oui, certaines démarches liées aux véhicules importés peuvent être préparées en ligne, notamment le quitus fiscal, le certificat de conformité, le CPI WW ou la carte grise définitive selon votre situation.",
  },
]

export default function ClientPage({ trustpilotSummary }: { trustpilotSummary?: ReactNode }) {
  const trustItems = [
    isSivApprovalVerified ? "Agréé SIV" : "Accompagnement carte grise en ligne",
    "Traitement après dossier complet",
    "Paiement sécurisé",
    "Accompagnement par téléphone",
  ]

  return (
    <div className="min-h-screen bg-white">
      <ConversionHero
        eyebrow="Service privé indépendant"
        title="Carte grise en ligne, sans déplacement"
        subtitle="Service privé pour vos démarches d'immatriculation : changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Devis clair avant paiement, accompagnement par téléphone ou WhatsApp."
        primaryCta="Sélectionnez votre démarche"
        primaryTargetId="simulateur"
        primaryEventName="homepage_primary_cta_click"
        secondaryCta="Parler à un conseiller"
        secondarySource="homepage_hero"
        secondaryEventName="homepage_secondary_cta_click"
        trustItems={trustItems}
        trustpilotSummary={trustpilotSummary}
        rightSlot={
          <div className="space-y-4">
            <CarteGriseSimulator anchorId="simulateur" />
            <PricingTransparency />
          </div>
        }
      />

      <HomepageServicesSection className="bg-slate-50 py-20" />

      <section className="bg-white px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Carte grise en ligne</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 lg:text-4xl">
              Une démarche guidée, du devis au dossier complet
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Bureau Immatriculation accompagne les particuliers et professionnels pour préparer une carte grise en
              ligne, vérifier les pièces utiles et suivre les étapes avant traitement administratif.
            </p>
          </div>
          <div className="grid gap-4">
            {[
              {
                title: "Choisir la bonne démarche",
                text: "Changement de titulaire, duplicata, changement d'adresse, véhicule importé ou CPI WW : le parcours commence par la situation du véhicule.",
              },
              {
                title: "Préparer les documents",
                text: "Le dossier peut demander une pièce d'identité, un justificatif de domicile, l'ancienne carte grise, une cession, un contrôle technique ou des documents d'import selon le cas.",
              },
              {
                title: "Comprendre le prix",
                text: "Le devis distingue les frais de prestation du service privé. Des taxes et redevances officielles peuvent s'ajouter selon la démarche et le véhicule.",
              },
            ].map((item) => (
              <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-lg font-bold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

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
              Un conseiller Bureau Immatriculation peut vous rappeler pour vérifier la démarche adaptée, les documents à
              préparer et les frais applicables.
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
