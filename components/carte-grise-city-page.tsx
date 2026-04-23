import Link from "next/link"

import { AnimatedSection } from "@/components/animated-section"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"
import { Footer } from "@/components/footer"
import { SimulatorShortcutLink } from "@/components/simulator-shortcut-link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  buildCityPageFaqs,
  buildCityPageH1,
  buildCityPageIntro,
  buildCityPageSchemas,
  BUSINESS_EMAIL,
  BUSINESS_NAME,
  type CarteGriseCityPageConfig,
  hasVerifiedOffice,
  popularCarteGriseLinks,
} from "@/lib/carte-grise-city-page-config"
import { ArrowRight, BadgeCheck, FileText, MapPin, Phone, ShieldCheck, Timer, TimerReset } from "lucide-react"

const requiredDocuments = [
  "Pièce d'identité en cours de validité",
  "Justificatif de domicile récent",
  "Ancienne carte grise ou document équivalent",
  "Certificat de cession selon la démarche",
  "Contrôle technique valide si nécessaire",
]

const trustHighlights = [
  {
    title: "Service en ligne national",
    description: "Démarche pensée pour les automobilistes partout en France, sans promesse de guichet fictif.",
    icon: ShieldCheck,
  },
  {
    title: "Dossier vérifié avant dépôt",
    description: "Les pièces sont relues avant traitement pour limiter les retours et les oublis.",
    icon: BadgeCheck,
  },
  {
    title: "Transmission rapide des documents",
    description: "Vos justificatifs se préparent en ligne avec un parcours simple et lisible.",
    icon: FileText,
  },
  {
    title: "Suivi clair du début à la fin",
    description: "L'équipe reste joignable par email et téléphone pour suivre l'avancement de votre demande.",
    icon: TimerReset,
  },
]

const heroTrustBadges = [
  { icon: BadgeCheck, text: "Service agréé", color: "text-green-400" },
  { icon: Timer, text: "Traitement 24-48h", color: "text-blue-400" },
  { icon: ShieldCheck, text: "Données sécurisées", color: "text-white" },
]

export function CarteGriseCityPage({ config }: { config: CarteGriseCityPageConfig }) {
  const h1 = buildCityPageH1(config)
  const intro = buildCityPageIntro(config)
  const faqs = buildCityPageFaqs(config)
  const schemas = buildCityPageSchemas(config)
  const hasOffice = hasVerifiedOffice(config)
  const simulatorAnchorId = `city-simulator-${config.slug}`

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(202,138,4,0.14),_transparent_32%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_46%,#ffffff_100%)] text-slate-950">
      {schemas.map((schema, index) => (
        <script
          key={`${config.slug}-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('/european-car-registration-office-professional.jpg')",
            }}
          />
          <div className="gradient-overlay absolute inset-0" />
          <div className="absolute left-10 top-20 h-20 w-20 animate-pulse rounded-full bg-white/10 blur-xl" />
          <div
            className="absolute right-20 top-40 h-32 w-32 animate-bounce rounded-full bg-blue-400/20 blur-2xl"
            style={{ animationDuration: "3s" }}
          />
          <div
            className="absolute bottom-40 left-20 h-16 w-16 animate-pulse rounded-full bg-white/20 blur-lg"
            style={{ animationDelay: "1s" }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-28 text-center text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1600px] space-y-8">
            <div className="inline-flex items-center rounded-full border border-amber-300/60 bg-amber-100/15 px-4 py-2 text-sm font-medium text-amber-100 backdrop-blur-sm">
              Carte grise en ligne pour {config.city} et le {config.department_name} ({config.department_code})
            </div>

            <h1 className="mx-auto max-w-5xl text-5xl font-bold leading-tight text-balance lg:text-7xl">{h1}</h1>

            <div className="pt-2">
              <CarteGriseSimulator anchorId={simulatorAnchorId} />
            </div>

            <div className="space-y-5 pt-2">
              <p className="text-3xl font-normal text-white/90 lg:text-5xl">
                Service national pour vos démarches d'immatriculation
              </p>
              <p className="mx-auto max-w-4xl text-xl leading-relaxed text-pretty text-white/80 lg:text-2xl">
                {intro}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 pt-6">
              {heroTrustBadges.map((item) => (
                <div
                  key={item.text}
                  className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-white/90 backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <item.icon className={`h-5 w-5 ${item.color}`} />
                  <span className="font-medium">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AnimatedSection className="px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <Card className="border-slate-200/90 bg-white/95 shadow-2xl shadow-blue-100/40">
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <MapPin className="h-4 w-4 text-blue-700" />
                {hasOffice && config.office_city ? `Adresse Google Maps vérifiée à ${config.office_city}` : `Accompagnement en ligne depuis ${config.city}`}
              </div>
              <div>
                <CardTitle className="text-2xl text-slate-950">
                  {hasOffice ? `Votre repère local à ${config.city}` : `Comment se passe la démarche depuis ${config.city} ?`}
                </CardTitle>
                <CardDescription className="mt-2 text-base leading-7 text-slate-600">
                  {hasOffice && config.office_address && config.office_postal_code && config.office_city
                    ? `L'adresse ${config.office_address}, ${config.office_postal_code} ${config.office_city} correspond au point de repère local communiqué sur Google Maps.`
                    : `Vous n'avez pas besoin de vous déplacer pour lancer une demande de carte grise depuis ${config.city}. Les documents se transmettent en ligne et le suivi reste centralisé.`}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {hasOffice && config.office_phone ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:col-span-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Coordonnées utiles</p>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p>{config.office_address}</p>
                    <p>
                      {config.office_postal_code} {config.office_city}
                    </p>
                    <p>{config.office_phone}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700 md:col-span-2">
                  {BUSINESS_NAME} accompagne les automobilistes de {config.city}, de {config.department_name} et des communes voisines avec un parcours en ligne, des pièces contrôlées en amont et un contact disponible par email.
                </div>
              )}

              <Card className="border-blue-200/80 bg-white/85 shadow-sm">
                <CardContent className="flex items-start gap-3 p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-blue-700" />
                  <div>
                    <p className="font-semibold text-slate-950">Service encadré</p>
                    <p className="text-sm text-slate-600">Parcours pensé pour les demandes de carte grise les plus courantes.</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-amber-200/80 bg-white/85 shadow-sm">
                <CardContent className="flex items-start gap-3 p-5">
                  <TimerReset className="mt-0.5 h-5 w-5 text-amber-700" />
                  <div>
                    <p className="font-semibold text-slate-950">Vérification amont</p>
                    <p className="text-sm text-slate-600">Les pièces sont contrôlées avant envoi du dossier complet.</p>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="grid gap-4 md:grid-cols-4">
            {trustHighlights.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
                <item.icon className="h-5 w-5 text-blue-700" />
                <p className="mt-4 font-semibold text-slate-950">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">Démarches les plus demandées</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Les demandes les plus fréquentes autour de {config.city}</h2>
            </div>
            <Button asChild variant="ghost" className="hidden gap-2 text-slate-700 md:inline-flex">
              <Link href="/services">
                Voir tous les services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {popularCarteGriseLinks.map((item) => (
              <Card key={`${config.slug}-${item.anchor}`} className="border-slate-200/90 bg-white/90 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl text-slate-950">{item.title}</CardTitle>
                  <CardDescription className="leading-6 text-slate-600">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <SimulatorShortcutLink
                    className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
                    demarche={item.simulatorDemarche}
                    product={item.simulatorProduct}
                    targetId={simulatorAnchorId}
                  >
                    {item.anchor}
                    <ArrowRight className="h-4 w-4" />
                  </SimulatorShortcutLink>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-slate-200/90 bg-slate-950 text-white shadow-xl shadow-slate-200/50">
            <CardHeader>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-300">Comment faire votre carte grise à {config.city}</p>
              <CardTitle className="text-3xl font-black tracking-tight">Un parcours clair, sans allers-retours inutiles</CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7 text-slate-300">
                Le service reste adapté aux automobilistes de {config.city}, de {config.department_name} et des villes proches comme {config.nearby_towns.slice(0, 5).join(", ")}.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Choisissez votre démarche",
                  text: `Sélectionnez la procédure adaptée à votre situation depuis ${config.city} : changement de titulaire, duplicata ou immatriculation provisoire.`,
                },
                {
                  step: "2",
                  title: "Envoyez vos pièces",
                  text: "Téléversez vos justificatifs en ligne. Le dossier est relu avant traitement pour gagner du temps.",
                },
                {
                  step: "3",
                  title: "Suivez la suite",
                  text: "Vous recevez un suivi clair, puis les informations utiles pour finaliser la demande ou régler si besoin.",
                },
              ].map((item) => (
                <div key={item.step} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-300 font-black text-slate-950">
                    {item.step}
                  </div>
                  <p className="mt-4 text-lg font-semibold">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/90 bg-white/90 shadow-sm">
            <CardHeader>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">Documents</p>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-950">Pièces généralement demandées</CardTitle>
              <CardDescription className="text-base leading-7 text-slate-600">
                Les justificatifs exacts dépendent de la procédure choisie, mais cette base couvre la plupart des demandes de carte grise.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {requiredDocuments.map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-6 text-slate-700">
                  <BadgeCheck className="mt-0.5 h-4 w-4 flex-none text-emerald-700" />
                  <span>{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-slate-200/90 bg-white/90 shadow-sm">
            <CardHeader>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">Villes proches et rayon élargi</p>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-950">Autour de {config.city}</CardTitle>
              <CardDescription className="text-base leading-7 text-slate-600">
                La prise en charge concerne aussi les automobilistes des communes voisines du {config.department_name}, avec une couverture élargie sur les villes du secteur.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {config.nearby_towns.map((town) => (
                <Badge key={town} variant="secondary" className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">
                  {town}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/90 bg-white/90 shadow-sm">
            <CardHeader>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">Questions fréquentes</p>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-950">FAQ carte grise {config.city}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {faqs.map((item) => (
                <div key={item.question} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <h3 className="text-lg font-semibold text-slate-950">{item.question}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-700">{item.answer}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      <AnimatedSection className="px-4 pb-20">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">Besoin d'un accompagnement</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Lancer votre dossier depuis {config.city}</h2>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
                {BUSINESS_NAME} accompagne les demandes de carte grise dans le {config.department_name} avec un parcours en ligne, un suivi par email à {BUSINESS_EMAIL} et des liens utiles vers les démarches déjà disponibles sur le site.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-blue-700 text-white hover:bg-blue-800">
                <SimulatorShortcutLink product="carte-grise" targetId={simulatorAnchorId}>
                  Faire une demande
                </SimulatorShortcutLink>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-slate-300 bg-white">
                <Link href="/guide">Consulter le guide</Link>
              </Button>
            </div>
          </div>
        </div>
      </AnimatedSection>

      <Footer contactPhone={config.office_phone} />
    </div>
  )
}
