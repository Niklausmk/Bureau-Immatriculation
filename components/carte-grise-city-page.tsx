import Link from "next/link"
import {
  BadgeCheck,
  Calculator,
  CheckCircle2,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Timer,
  Upload,
} from "lucide-react"

import { AnimatedSection } from "@/components/animated-section"
import { CallbackButton } from "@/components/callback-provider"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { Footer } from "@/components/footer"
import { HomepageServicesSection } from "@/components/homepage-services-section"
import { PricingTransparency } from "@/components/pricing-transparency"
import { SimulatorShortcutLink } from "@/components/simulator-shortcut-link"
import { TrackedLink } from "@/components/tracked-link"
import { TrustpilotSummary } from "@/components/trustpilot-reviews-section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  buildCityPageFaqs,
  buildCityPageH1,
  buildCityPageIntro,
  buildCityPageSchemas,
  BUSINESS_NAME,
  type CarteGriseCityPageConfig,
  getCityFooterAddress,
  getCityDisplayConfig,
} from "@/lib/carte-grise-city-page-config"
import { companyConfig, isSivApprovalVerified } from "@/lib/config/company"

const requiredDocuments = [
  "Pièce d'identité en cours de validité",
  "Justificatif de domicile récent",
  "Ancienne carte grise ou document équivalent",
  "Certificat de cession selon la démarche",
  "Contrôle technique valide si le véhicule est concerné",
  "Mandat d'immatriculation lorsque la démarche le nécessite",
]

const processSteps = [
  {
    icon: Calculator,
    title: "Calculez votre tarif",
    text: "Sélectionnez votre démarche et renseignez les informations utiles pour obtenir une estimation claire.",
  },
  {
    icon: Upload,
    title: "Envoyez vos documents",
    text: "Transmettez vos justificatifs en ligne. Un dossier complet permet de lancer le traitement dans de bonnes conditions.",
  },
  {
    icon: FileText,
    title: "Recevez votre certificat d'immatriculation",
    text: "Vous suivez l'avancement de votre demande et recevez les éléments nécessaires à la finalisation.",
  },
]

export function CarteGriseCityPage({ config }: { config: CarteGriseCityPageConfig }) {
  const display = getCityDisplayConfig(config)
  const h1 = buildCityPageH1(config)
  const intro = buildCityPageIntro(config)
  const faqs = buildCityPageFaqs(config)
  const schemas = buildCityPageSchemas(config)
  const cityFooterAddress = getCityFooterAddress(config)
  const simulatorAnchorId = `city-simulator-${config.slug}`
  const cityParams = { city: config.slug }
  const trustItems = [
    isSivApprovalVerified
      ? { icon: BadgeCheck, text: "Agréé SIV" }
      : { icon: BadgeCheck, text: "Dossier vérifié" },
    { icon: Timer, text: "Traitement 24-48h après dossier complet" },
    { icon: Phone, text: "Support téléphone & WhatsApp" },
    { icon: ShieldCheck, text: "Service privé indépendant" },
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      {schemas.map((schema, index) => (
        <script
          key={`${config.slug}-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="bg-white pt-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
          <div className="space-y-7">
            <Badge className="rounded-full bg-blue-50 px-4 py-2 text-blue-800 hover:bg-blue-50">
              Carte grise en ligne pour {display.city} et le {display.department_name}
              {config.department_code ? ` (${config.department_code})` : ""}
            </Badge>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                {h1}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-700 lg:text-xl">{intro}</p>
              <p className="max-w-3xl text-sm font-medium leading-6 text-slate-600">{companyConfig.legalDisclaimer}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="min-h-12 bg-blue-700 text-white hover:bg-blue-800">
                <SimulatorShortcutLink
                  product="carte-grise"
                  targetId={simulatorAnchorId}
                  eventName="city_primary_cta_click"
                  eventParams={cityParams}
                >
                  Calculer mon tarif à {display.city}
                </SimulatorShortcutLink>
              </Button>
              <CallbackButton
                source={`city_${config.slug}_hero`}
                eventName="city_callback_cta_click"
                eventParams={cityParams}
                size="lg"
                variant="outline"
                className="min-h-12 border-blue-200 bg-white text-blue-800 hover:bg-blue-50"
              >
                Être rappelé
              </CallbackButton>
              <TrackedLink
                href={companyConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="city_whatsapp_click"
                eventParams={cityParams}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-green-600 px-5 text-sm font-semibold text-white shadow-sm outline-none transition hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-700"
                aria-label={`Contacter Bureau Immatriculation sur WhatsApp depuis ${display.city}`}
              >
                <MessageCircle className="h-4 w-4" />
                Contact WhatsApp
              </TrackedLink>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <div className="grid gap-3">
              {trustItems.map((item) => (
                <div key={item.text} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-semibold text-slate-900">{item.text}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              {companyConfig.pricingDisclaimer}
            </div>
          </div>
        </div>
      </section>

      <AnimatedSection className="bg-slate-50 px-4 py-14">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Devis</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 lg:text-4xl">Calculez votre tarif carte grise à {display.city}</h2>
            <p className="text-base leading-7 text-slate-700">
              Le calcul dépend de votre véhicule, du département et de la démarche. Les frais de prestation Bureau Immatriculation
              sont séparés des taxes et redevances officielles.
            </p>
            <PricingTransparency />
            <TrustpilotSummary className="max-w-xl" />
          </div>
          <CarteGriseSimulator anchorId={simulatorAnchorId} />
        </div>
      </AnimatedSection>

      <HomepageServicesSection
        className="bg-white px-4 py-20"
        title={`Démarches disponibles à ${display.city}`}
        description={`Bureau Immatriculation accompagne à distance les habitants de ${display.city} et du ${display.department_name} pour les démarches les plus courantes.`}
      />

      <AnimatedSection className="bg-slate-50 px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="city-documents-title">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Documents</p>
            <h2 id="city-documents-title" className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              Documents à préparer
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              Les pièces exactes varient selon votre situation. Cette liste vous aide à préparer une demande de carte grise depuis {display.city}.
            </p>
            <div className="mt-6 grid gap-3">
              {requiredDocuments.map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-700" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="city-process-title">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Parcours</p>
            <h2 id="city-process-title" className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              Comment ça marche en 3 étapes
            </h2>
            <div className="mt-6 grid gap-4">
              {processSteps.map((step, index) => {
                const StepIcon = step.icon

                return (
                <div key={step.title} className="flex gap-4 rounded-lg border border-slate-100 bg-slate-50 p-5">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-blue-700 font-black text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-slate-950">
                      <StepIcon className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700">{step.text}</p>
                  </div>
                </div>
                )
              })}
            </div>
          </section>
        </div>
      </AnimatedSection>

      <AnimatedSection className="bg-white px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-6" aria-labelledby="city-area-title">
            <div className="flex items-center gap-3 text-blue-800">
              <MapPin className="h-5 w-5" />
              <p className="text-sm font-semibold uppercase tracking-[0.2em]">Zones couvertes</p>
            </div>
            <h2 id="city-area-title" className="mt-4 text-3xl font-black tracking-tight text-slate-950">
              Zones couvertes autour de {display.city}
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              Le service est disponible en ligne pour les usagers de {display.city}
              {display.nearby_towns.length ? ` et des communes voisines du ${display.department_name}.` : " et des environs."}
            </p>
            {display.nearby_towns.length ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {display.nearby_towns.map((town) => (
                  <Badge key={town} variant="secondary" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700">
                    {town}
                  </Badge>
                ))}
              </div>
            ) : null}
          </section>

          <section className="rounded-lg border border-slate-200 bg-slate-50 p-6" aria-labelledby="city-office-title">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Contact</p>
            <h2 id="city-office-title" className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              {cityFooterAddress ? cityFooterAddress.label : "Un service en ligne, sans agence locale annoncée"}
            </h2>
            {cityFooterAddress ? (
              <div className="mt-4 space-y-2 text-base leading-7 text-slate-700">
                <p>{cityFooterAddress.line1}</p>
                <p>
                  {cityFooterAddress.postalCode} {cityFooterAddress.city}
                </p>
                <p>Cette adresse est affichée comme information d'entreprise, pas comme guichet administratif local.</p>
              </div>
            ) : (
              <p className="mt-4 text-base leading-7 text-slate-700">
                Cette page ne revendique pas d'agence physique à {display.city}. Bureau Immatriculation accompagne les démarches à distance,
                avec un contact par téléphone, WhatsApp ou formulaire de rappel.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <CallbackButton
                source={`city_${config.slug}_contact`}
                eventName="city_callback_cta_click"
                eventParams={cityParams}
                className="bg-blue-700 text-white hover:bg-blue-800"
              >
                Être rappelé
              </CallbackButton>
              <TrackedLink
                href={companyConfig.phoneHref}
                eventName="city_phone_click"
                eventParams={cityParams}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <Phone className="h-4 w-4" />
                {companyConfig.phoneDisplay}
              </TrackedLink>
            </div>
          </section>
        </div>
      </AnimatedSection>

      <AnimatedSection className="bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">FAQ</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Questions fréquentes carte grise {display.city}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {faqs.map((item) => (
              <article key={item.question} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">{item.question}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="bg-white px-4 py-16">
        <div className="mx-auto max-w-7xl rounded-lg bg-blue-700 p-8 text-white lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">{BUSINESS_NAME}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight">Démarrer votre carte grise à {display.city}</h2>
              <p className="mt-3 max-w-3xl text-base leading-7 text-blue-50">
                Calculez votre tarif, préparez vos documents ou demandez à être rappelé par un conseiller.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-white text-blue-800 hover:bg-blue-50">
                <SimulatorShortcutLink
                  product="carte-grise"
                  targetId={simulatorAnchorId}
                  eventName="city_primary_cta_click"
                  eventParams={cityParams}
                >
                  Calculer mon tarif à {display.city}
                </SimulatorShortcutLink>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/guide">Voir le guide</Link>
              </Button>
            </div>
          </div>
        </div>
      </AnimatedSection>

      <Footer address={cityFooterAddress} />
    </div>
  )
}
