import Link from "next/link"
import {
  Calculator,
  CheckCircle2,
  ChevronRight,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Upload,
} from "lucide-react"

import { AnimatedSection } from "@/components/animated-section"
import { CallbackButton } from "@/components/callback-provider"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { ConversionHero } from "@/components/conversion-hero"
import { Footer } from "@/components/footer"
import { HomepageServicesSection } from "@/components/homepage-services-section"
import { PricingTransparency } from "@/components/pricing-transparency"
import { SimulatorShortcutLink } from "@/components/simulator-shortcut-link"
import { TrackedLink } from "@/components/tracked-link"
import { TrustpilotSummary } from "@/components/trustpilot-reviews-section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  buildCityCanonicalPath,
  buildCityPageFaqs,
  buildCityPageIntro,
  buildCityPageSchemas,
  BUSINESS_NAME,
  type CarteGriseCityPageConfig,
  getCityDisplayConfig,
  getCityFooterAddress,
  getRelatedCityConfigs,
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

function buildCityHeroSubtitle(config: CarteGriseCityPageConfig) {
  return buildCityPageIntro(config)
}

export function CarteGriseCityPage({ config }: { config: CarteGriseCityPageConfig }) {
  const display = getCityDisplayConfig(config)
  const faqs = buildCityPageFaqs(config)
  const schemas = buildCityPageSchemas(config)
  const relatedCities = getRelatedCityConfigs(config)
  const cityFooterAddress = getCityFooterAddress(config)
  const simulatorAnchorId = `city-simulator-${config.slug}`
  const cityParams = { city: config.slug }
  const cityTrustItems = [
    isSivApprovalVerified ? "Agréé SIV" : "Accompagnement carte grise en ligne",
    "Traitement 24-48h après dossier complet",
    "Paiement sécurisé",
    "Service privé indépendant",
  ]

  return (
    <div className="min-h-screen bg-white text-slate-950">
      {schemas.map((schema, index) => (
        <script
          key={`${config.slug}-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <nav aria-label="Fil d'Ariane" className="bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-blue-800 hover:underline">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link href="/carte-grise" className="hover:text-blue-800 hover:underline">
              Carte grise
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li aria-current="page" className="font-semibold text-slate-900">
            Carte grise {display.city}
          </li>
        </ol>
      </nav>

      <ConversionHero
        eyebrow={`Carte grise en ligne ${display.cityNameWithPreposition}`}
        title={`Carte grise ${display.cityNameWithPreposition}, sans déplacement`}
        subtitle={buildCityHeroSubtitle(config)}
        primaryCta={`Calculer mon tarif ${display.cityNameWithPreposition}`}
        primaryTargetId={simulatorAnchorId}
        primaryEventName="city_primary_cta_click"
        primaryEventParams={cityParams}
        secondaryCta="Être rappelé"
        secondarySource={`city_${config.slug}_hero`}
        secondaryEventName="city_callback_cta_click"
        secondaryEventParams={cityParams}
        trustItems={cityTrustItems}
        trustpilotSummary={<TrustpilotSummary />}
        showWhatsapp
        whatsappEventName="city_whatsapp_click"
        whatsappEventParams={cityParams}
        rightSlot={
          <div className="space-y-4">
            <CarteGriseSimulator anchorId={simulatorAnchorId} showResultPricingTransparency={false} />
            <PricingTransparency />
          </div>
        }
      />

      <HomepageServicesSection
        className="bg-white px-4 py-20"
        title={`Démarches disponibles ${display.cityNameWithPreposition}`}
        description="Choisissez le besoin le plus proche de votre situation. Les frais de prestation sont affichés avant validation."
        eventParams={cityParams}
      />

      <AnimatedSection className="bg-slate-50 px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="city-documents-title">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Documents</p>
            <h2 id="city-documents-title" className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              Documents à préparer
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              Les pièces exactes varient selon votre situation. Cette liste vous aide à préparer une demande de carte grise {display.fromCityLabel}.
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
              Zones couvertes {display.aroundCityLabel}
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              Le service est disponible en ligne pour les usagers situés {display.cityNameWithPreposition} ou dans des communes voisines {display.departmentSentenceLabel}.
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
              {cityFooterAddress ? cityFooterAddress.label : `Service en ligne ${display.cityNameWithPreposition}`}
            </h2>
            {cityFooterAddress ? (
              <div className="mt-4 space-y-2 text-base leading-7 text-slate-700">
                <p>{cityFooterAddress.line1}</p>
                <p>
                  {cityFooterAddress.postalCode} {cityFooterAddress.city}
                </p>
                <p>
                  Cette adresse est affichée comme information de contact locale. Pour votre démarche, vous pouvez aussi être accompagné à distance par téléphone, WhatsApp ou formulaire de rappel.
                </p>
              </div>
            ) : (
              <p className="mt-4 text-base leading-7 text-slate-700">
                Bureau Immatriculation accompagne les démarches à distance pour les usagers situés {display.cityNameWithPreposition} ou dans les environs.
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
                Appeler
              </TrackedLink>
              <TrackedLink
                href={companyConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="city_whatsapp_click"
                eventParams={cityParams}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-green-600 px-4 text-sm font-semibold text-white outline-none transition hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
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
            <p className="mt-3 text-base leading-7 text-slate-700">Des réponses claires avant de démarrer votre dossier.</p>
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
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Autres villes</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              Carte grise dans d'autres villes
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              Le service fonctionne de la même façon partout en France. Retrouvez les informations propres à chaque ville.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedCities.map((relatedCity) => (
              <li key={relatedCity.slug}>
                <Link
                  href={buildCityCanonicalPath(relatedCity)}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-900"
                >
                  <span>Carte grise {relatedCity.city}</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-slate-600">
            <Link href="/carte-grise" className="font-semibold text-blue-800 hover:underline">
              Voir toutes les villes couvertes
            </Link>
          </p>
        </div>
      </AnimatedSection>

      <AnimatedSection className="bg-slate-950 px-4 py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">{BUSINESS_NAME}</p>
            <h2 className="mt-3 text-3xl font-black">Besoin d'aide avant de démarrer ?</h2>
            <p className="mt-3 max-w-2xl text-slate-300">
              Un conseiller Bureau Immatriculation peut vous rappeler pour vérifier la démarche adaptée à votre situation {display.cityNameWithPreposition}, les documents à préparer et les frais applicables.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <CallbackButton
              source={`city_${config.slug}_final`}
              eventName="city_callback_cta_click"
              eventParams={cityParams}
              size="lg"
              className="bg-amber-300 text-slate-950 hover:bg-amber-200"
            >
              Être rappelé
            </CallbackButton>
            <Button asChild size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white">
              <SimulatorShortcutLink
                product="carte-grise"
                targetId={simulatorAnchorId}
                eventName="city_primary_cta_click"
                eventParams={cityParams}
              >
                Calculer mon tarif {display.cityNameWithPreposition}
              </SimulatorShortcutLink>
            </Button>
            <TrackedLink
              href={companyConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              eventName="city_whatsapp_click"
              eventParams={cityParams}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/20 px-4 text-sm font-semibold text-white outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </TrackedLink>
          </div>
        </div>
      </AnimatedSection>

      <Footer address={cityFooterAddress} />
    </div>
  )
}
