"use client"

import Link from "next/link"
import {
  ArrowRight,
  Building,
  Car,
  CreditCard,
  FileBadge2,
  FileCheck2,
  FileText,
  Gavel,
  Scale,
  Users,
  type LucideIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { OrderNowButton } from "@/components/order-form-provider"

type ServiceCard = {
  title: string
  price: string
  description: string
  serviceType: string
  href: string
  icon: LucideIcon
  gradient: string
}

const services: ServiceCard[] = [
  {
    title: "CPI WW Standard",
    price: "99,95 EUR",
    description: "Certificat provisoire d'immatriculation WW, traitement 24-48h",
    serviceType: "CPI WW Standard",
    href: "/cpi-ww",
    icon: Car,
    gradient: "from-blue-500 to-blue-600",
  },
  {
    title: "Carte Grise",
    price: "39,95 EUR",
    description: "Service de traitement de carte grise",
    serviceType: "Carte Grise",
    href: "/carte-grise",
    icon: FileText,
    gradient: "from-green-500 to-green-600",
  },
  {
    title: "Changement d'adresse",
    price: "19,95 EUR",
    description: "Mise a jour de votre adresse",
    serviceType: "Changement d'adresse",
    href: "/changement-adresse",
    icon: Building,
    gradient: "from-blue-500 to-blue-600",
  },
  {
    title: "Declaration d'achat",
    price: "19,95 EUR",
    description: "Declaration officielle d'achat",
    serviceType: "Declaration d'achat",
    href: "/declaration-achat",
    icon: CreditCard,
    gradient: "from-purple-500 to-purple-600",
  },
  {
    title: "Cession de vehicule",
    price: "19,95 EUR",
    description: "Formalites de cession",
    serviceType: "Cessions de vehicule",
    href: "/cession-vehicule",
    icon: Car,
    gradient: "from-orange-500 to-orange-600",
  },
  {
    title: "Quitus Fiscal",
    price: "39,95 EUR",
    description: "Quitus fiscal pour vehicule importe",
    serviceType: "Quitus Fiscal",
    href: "/quitus-fiscal",
    icon: FileText,
    gradient: "from-amber-500 to-amber-600",
  },
  {
    title: "Carte grise finale - voiture importée",
    price: "49,95 EUR",
    description: "Immatriculation définitive après certificat WW provisoire",
    serviceType: "Carte grise finale - voiture importée",
    href: "/carte-grise-finale-voiture-importee",
    icon: FileCheck2,
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    title: "Lever d'immobilisation",
    price: "69,95 EUR",
    description: "Demarche pour faire lever l'immobilisation du vehicule",
    serviceType: "Lever d'immobilisation",
    href: "/lever-immobilisation",
    icon: Gavel,
    gradient: "from-rose-500 to-red-600",
  },
  {
    title: "Duplicata carte grise",
    price: "63,95 EUR",
    description: "Remplacement de carte grise perdue, volee ou deterioree",
    serviceType: "Duplicata de carte grise",
    href: "/duplicata-carte-grise",
    icon: FileBadge2,
    gradient: "from-cyan-500 to-sky-600",
  },
  {
    title: "Succession heritage",
    price: "49,95 EUR",
    description: "Changement de titulaire apres succession ou heritage",
    serviceType: "Succession - heritage",
    href: "/succession-heritage",
    icon: Scale,
    gradient: "from-fuchsia-500 to-pink-600",
  },
  {
    title: "2 places a 5 places",
    price: "59,95 EUR",
    description: "Transformation du nombre de places et mise a jour carte grise",
    serviceType: "2 places a 5 places",
    href: "/transformation-2-5-places",
    icon: Users,
    gradient: "from-indigo-500 to-violet-600",
  },
]

export default function ServicesGrid() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {services.map((service) => {
        const Icon = service.icon

        return (
          <Card key={service.href} className="group h-full rounded-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <CardHeader className="pb-6 text-center">
              <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br ${service.gradient} shadow-lg transition-transform group-hover:scale-110`}>
                <Icon className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl transition-colors group-hover:text-primary">{service.title}</CardTitle>
              <div className="pt-2">
                <span className="text-3xl font-bold text-primary">{service.price}</span>
                <span className="text-muted-foreground"> TTC</span>
              </div>
            </CardHeader>
            <CardContent className="flex h-full flex-col">
              <p className="mb-4 min-h-12 text-center text-sm text-muted-foreground">{service.description}</p>
              <div className="mt-auto grid gap-2">
                <Button asChild variant="outline" className="w-full">
                  <Link href={service.href}>Voir le service</Link>
                </Button>
                <OrderNowButton className="w-full" serviceType={service.serviceType}>
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
