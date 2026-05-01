"use client"

import { motion } from "framer-motion"
import {
  ArrowRight,
  Car,
  Clipboard,
  FileCheck,
  FileText,
  Gavel,
  MapPin,
  Scale,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react"

import { AnimatedSection } from "@/components/animated-section"
import { OrderNowButton } from "@/components/order-form-provider"

type ServiceCardConfig = {
  title: string
  description: string
  price: string
  priceSuffix?: string
  badgeClassName: string
  icon: LucideIcon
  iconClassName: string
  serviceType: string
  delay?: number
}

const serviceCards: ServiceCardConfig[] = [
  {
    title: "Carte Grise",
    description: "Changement de titulaire, duplicata, changement d'adresse et autres d\u00e9marches carte grise pour tous types de v\u00e9hicules.",
    price: "39,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-blue-100 text-blue-800",
    icon: Car,
    iconClassName: "text-blue-600",
    serviceType: "Carte grise",
  },
  {
    title: "CPI WW Standard",
    description: "Certificat provisoire d'immatriculation (WW) pour v\u00e9hicules import\u00e9s. Traitement 24-48h.",
    price: "99,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-green-100 text-green-800",
    icon: FileText,
    iconClassName: "text-green-600",
    serviceType: "CPI WW Standard",
  },
  {
    title: "Changement d'adresse",
    description: "Mise \u00e0 jour de votre adresse sur votre carte grise.",
    price: "19,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-purple-100 text-purple-800",
    icon: MapPin,
    iconClassName: "text-purple-600",
    serviceType: "Changement d'adresse",
    delay: 0.2,
  },
  {
    title: "D\u00e9claration d'achat",
    description: "D\u00e9claration officielle d'achat de v\u00e9hicule.",
    price: "19,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-orange-100 text-orange-800",
    icon: Clipboard,
    iconClassName: "text-orange-600",
    serviceType: "D\u00e9claration d'achat",
    delay: 0.3,
  },
  {
    title: "Cessions de v\u00e9hicule",
    description: "Formalit\u00e9s de cession pour la vente de votre v\u00e9hicule.",
    price: "19,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-teal-100 text-teal-800",
    icon: UserCheck,
    iconClassName: "text-teal-600",
    serviceType: "Cession",
    delay: 0.4,
  },
  {
    title: "Quitus Fiscal",
    description: "Obtention du Quitus Fiscal pour v\u00e9hicule import\u00e9.",
    price: "39,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-amber-100 text-amber-800",
    icon: FileCheck,
    iconClassName: "text-amber-600",
    serviceType: "Quitus Fiscal",
    delay: 0.5,
  },
  {
    title: "Carte grise finale - voiture import\u00e9e",
    description: "Immatriculation d\u00e9finitive apr\u00e8s certificat WW provisoire pour votre voiture import\u00e9e.",
    price: "49,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-emerald-100 text-emerald-800",
    icon: FileCheck,
    iconClassName: "text-emerald-600",
    serviceType: "Carte grise finale - voiture import\u00e9e",
    delay: 0.6,
  },
  {
    title: "Lever d'immobilisation",
    description: "D\u00e9marche pour faire lever l'immobilisation administrative de votre v\u00e9hicule.",
    price: "69,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-rose-100 text-rose-800",
    icon: Gavel,
    iconClassName: "text-rose-600",
    serviceType: "Lever d'immobilisation",
    delay: 0.7,
  },
  {
    title: "Duplicata de carte grise",
    description: "Remplacement de votre carte grise en cas de perte, vol ou d\u00e9t\u00e9rioration.",
    price: "63,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-cyan-100 text-cyan-800",
    icon: FileText,
    iconClassName: "text-cyan-600",
    serviceType: "Duplicata de carte grise",
    delay: 0.8,
  },
  {
    title: "Succession - h\u00e9ritage",
    description: "Mise \u00e0 jour de la carte grise apr\u00e8s succession ou h\u00e9ritage du v\u00e9hicule.",
    price: "49,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-pink-100 text-pink-800",
    icon: Scale,
    iconClassName: "text-pink-600",
    serviceType: "Succession - h\u00e9ritage",
    delay: 0.9,
  },
  {
    title: "2 places \u00e0 5 places",
    description: "Transformation du nombre de places assises et mise a jour de la carte grise apres modification du vehicule.",
    price: "59,95\u00a0\u20ac",
    priceSuffix: "TTC",
    badgeClassName: "bg-indigo-100 text-indigo-800",
    icon: Users,
    iconClassName: "text-indigo-600",
    serviceType: "2 places \u00e0 5 places",
    delay: 1,
  },
]

export function HomepageServicesSection({
  className = "py-32 bg-gradient-to-br from-slate-50 to-gray-100",
}: {
  className?: string
}) {
  return (
    <AnimatedSection className={className}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 text-center">
          <h2 className="mb-6 text-4xl font-bold lg:text-5xl">Nos Services</h2>
          <p className="mx-auto max-w-3xl text-xl leading-relaxed text-muted-foreground">
            {"D\u00e9couvrez notre gamme compl\u00e8te de services d'immatriculation et de carte grise"}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {serviceCards.map((service) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: service.delay ?? 0 }}
              viewport={{ once: true }}
              className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4 mt-auto flex items-center justify-between">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${service.badgeClassName}`}>
                    Service Individuel
                  </span>
                  <service.icon className={`h-6 w-6 transition-transform duration-300 group-hover:scale-110 ${service.iconClassName}`} />
                </div>

                <h3 className="mb-3 text-xl font-bold transition-colors duration-300">{service.title}</h3>

                <p className="mb-4 text-gray-600">{service.description}</p>

                <div className="mb-4 flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary">{service.price}</span>
                  {service.priceSuffix ? <span className="text-muted-foreground">{service.priceSuffix}</span> : null}
                </div>

                <OrderNowButton className="w-full" serviceType={service.serviceType}>
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  )
}
