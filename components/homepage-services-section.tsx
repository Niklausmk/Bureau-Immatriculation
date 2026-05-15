"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Car,
  FileBadge2,
  FileCheck,
  FileText,
  Gavel,
  Home,
  MapPin,
  Scale,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

import { AnimatedSection } from "@/components/animated-section"
import { OrderNowButton } from "@/components/order-form-provider"
import { Button } from "@/components/ui/button"
import { serviceConfigList, formatServicePrice, type ServiceIntent } from "@/lib/config/services"
import { trackEvent } from "@/lib/analytics"

const intentLabels: Record<ServiceIntent, string> = {
  achat: "J'achète un véhicule",
  perte: "J'ai perdu ma carte grise",
  demenagement: "Je déménage",
  import: "J'importe un véhicule",
  autre: "Autres démarches",
}

const icons: Record<string, LucideIcon> = {
  "carte-grise": Car,
  "duplicata-carte-grise": FileText,
  "fiche-identification-vehicule": FileBadge2,
  "changement-adresse": MapPin,
  "cpi-ww-standard": FileCheck,
  "quitus-fiscal": FileCheck,
  "certificat-conformite-coc": FileCheck,
  "carte-grise-finale-voiture-importee": FileCheck,
  "declaration-achat": UserCheck,
  cession: UserCheck,
  "lever-immobilisation": Gavel,
  "succession-heritage": Scale,
  "transformation-2-5-places": Home,
}

export function HomepageServicesSection({
  className = "py-32 bg-gradient-to-br from-slate-50 to-gray-100",
  description = "Choisissez le besoin le plus proche de votre situation. Les frais de prestation sont affichés avant validation.",
  eventParams,
  title = "Démarches disponibles",
}: {
  className?: string
  description?: string
  eventParams?: Record<string, unknown>
  title?: string
}) {
  const groups = (["achat", "import", "perte", "demenagement", "autre"] as ServiceIntent[]).map((intent) => ({
    intent,
    label: intentLabels[intent],
    services: serviceConfigList.filter((service) => service.intent === intent),
  }))

  return (
    <AnimatedSection className={className}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold lg:text-5xl">{title}</h2>
          <p className="mx-auto max-w-3xl text-xl leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="space-y-12">
          {groups.map((group) =>
            group.services.length ? (
              <section key={group.intent} aria-labelledby={`services-${group.intent}`}>
                <h3 id={`services-${group.intent}`} className="mb-5 text-2xl font-black text-slate-950">
                  {group.label}
                </h3>
                <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
                  {group.services.map((service, index) => {
                    const Icon = icons[service.normalizedType] || FileText

                    return (
                      <motion.article
                        key={service.normalizedType}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: index * 0.05 }}
                        viewport={{ once: true }}
                        className="group flex min-h-[365px] min-w-[84vw] snap-start flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:min-w-[68vw] md:min-h-0 md:min-w-0"
                      >
                        <div className="mb-5 flex items-start justify-between gap-4">
                          <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                            <Icon className="h-6 w-6" />
                          </div>
                          <div className="text-right">
                            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Prix TTC</p>
                            <p className="text-xl font-black text-primary">
                              {service.normalizedType === "certificat-conformite-coc" ? "À partir de " : ""}
                              {formatServicePrice(service.amountCents)}
                            </p>
                          </div>
                        </div>

                        <h4 className="text-xl font-bold text-slate-950">{service.title}</h4>
                        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{service.description}</p>

                        <div className="mt-auto grid gap-2 pt-6">
                          <OrderNowButton
                            className="h-12 min-h-12 w-full text-base font-bold leading-none"
                            serviceType={service.serviceType}
                            onClickCapture={() =>
                              trackEvent("service_card_click", { ...eventParams, service: service.normalizedType })
                            }
                          >
                            Démarrer
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </OrderNowButton>
                          <Button asChild variant="link" className="h-auto justify-start p-0 text-sm">
                            <Link href={service.documentsPath}>Voir les documents</Link>
                          </Button>
                        </div>
                      </motion.article>
                    )
                  })}
                </div>
              </section>
            ) : null
          )}
        </div>
      </div>
    </AnimatedSection>
  )
}
