import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CheckCircle2, ChevronRight, FileText, Phone, ShieldCheck } from "lucide-react"

import type { ServiceLandingPageConfig } from "@/lib/service-landing-pages"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Footer } from "@/components/footer"
import { OrderNowButton } from "@/components/order-form-provider"
import { PricingTransparency } from "@/components/pricing-transparency"
import { serviceConfigs, formatServicePrice } from "@/lib/config/services"
import { normalizeServiceType } from "@/lib/service-pricing"
import { companyConfig } from "@/lib/config/company"

export function ServiceLandingPage({ config }: { config: ServiceLandingPageConfig }) {
  const normalizedType = normalizeServiceType(config.serviceType)
  const sharedService = normalizedType ? serviceConfigs[normalizedType] : null
  const displayPrice = sharedService ? `${formatServicePrice(sharedService.amountCents)} TTC` : config.price
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: config.title,
    description: config.description,
    url: `https://bureau-immatriculation.fr/${config.slug}`,
    provider: {
      "@type": "Organization",
      name: "Bureau Immatriculation",
      telephone: companyConfig.phoneDisplay,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: sharedService ? String(sharedService.amountCents / 100) : undefined,
      description: displayPrice,
    },
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: "https://bureau-immatriculation.fr" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://bureau-immatriculation.fr/services" },
      { "@type": "ListItem", position: 3, name: config.title, item: `https://bureau-immatriculation.fr/${config.slug}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <nav aria-label="Fil d'Ariane" className="bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <ol className="mx-auto flex max-w-6xl flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-blue-800 hover:underline">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link href="/services" className="hover:text-blue-800 hover:underline">
              Services
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li aria-current="page" className="font-semibold text-slate-900">
            {config.title}
          </li>
        </ol>
      </nav>
      <main className="bg-slate-50">
        <section className="relative overflow-hidden bg-slate-950 px-4 pb-20 pt-28 text-white sm:pb-24 lg:pt-32">
          <Image src={config.image} alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="relative mx-auto max-w-6xl">
            <Badge className="mb-5 bg-amber-300 text-slate-950 hover:bg-amber-300">{config.eyebrow}</Badge>
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">{config.title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100">{config.description}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <OrderNowButton size="lg" serviceType={config.serviceType} className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                  Commander
                  <ArrowRight className="ml-2 h-5 w-5" />
                </OrderNowButton>
                <Button size="lg" variant="outline" asChild className="border-white bg-transparent text-white hover:bg-white hover:text-slate-950">
                  <Link href="/contact">
                    <Phone className="mr-2 h-5 w-5" />
                    Contacter
                  </Link>
                </Button>
              </div>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {config.highlights.map((highlight) => (
                <div key={highlight} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-6 flex items-center gap-3">
                <ShieldCheck className="h-7 w-7 text-blue-700" />
                <div>
                  <h2 className="text-2xl font-bold text-slate-950">Ce service comprend</h2>
                  <p className="text-sm text-slate-600">{displayPrice}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {config.included.map((item) => (
                  <Card key={item} className="rounded-lg">
                    <CardContent className="flex gap-3 p-5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-600" />
                      <p className="text-sm leading-6 text-slate-700">{item}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <PricingTransparency className="mt-6" />
            </div>

            <Card className="rounded-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FileText className="h-5 w-5 text-blue-700" />
                  Documents à préparer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {config.documents.map((document) => (
                    <li key={document} className="flex gap-3 text-sm leading-6 text-slate-700">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue-700" />
                      <span>{document}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <OrderNowButton serviceType={config.serviceType} className="w-full">
                    Demarrer la demande
                  </OrderNowButton>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="border-y bg-white px-4 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold text-slate-950">Deroulement</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                ["1", "Vous envoyez les pièces", "Le formulaire vous guide vers les documents utiles pour ce service."],
                ["2", "Nous vérifions le dossier", "Les éléments sont contrôlés avant traitement pour limiter les blocages."],
                ["3", "Vous suivez la demande", "Vous recevez les informations importantes par email après paiement."],
              ].map(([step, title, text]) => (
                <div key={step} className="rounded-lg border p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white">{step}</div>
                  <h3 className="mt-4 font-bold text-slate-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
