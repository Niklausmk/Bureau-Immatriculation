"use client"

import Link from "next/link"
import { ArrowRight, FileText } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { OrderNowButton } from "@/components/order-form-provider"
import { serviceConfigList, formatServicePrice } from "@/lib/config/services"
import { trackEvent } from "@/lib/analytics"

export default function ServicesGrid() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {serviceConfigList.map((service) => (
        <Card key={service.normalizedType} className="group flex h-full flex-col rounded-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <CardHeader className="pb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-blue-700 text-white shadow-lg transition-transform group-hover:scale-110">
              <FileText className="h-8 w-8" />
            </div>
            <CardTitle className="flex min-h-20 items-center justify-center text-xl leading-snug transition-colors group-hover:text-primary">
              {service.title}
            </CardTitle>
            <div className="shrink-0 pt-2">
              {service.normalizedType === "certificat-conformite-coc" ? (
                <span className="mr-1 text-sm font-semibold text-muted-foreground">À partir de </span>
              ) : null}
              <span className="text-3xl font-bold text-primary">{formatServicePrice(service.amountCents)}</span>
              <span className="text-muted-foreground"> TTC</span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            <p className="mb-4 min-h-12 text-center text-sm text-muted-foreground">{service.description}</p>
            <div className="mt-auto grid gap-2">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/${service.slug}`}>Voir les documents</Link>
              </Button>
              <OrderNowButton
                className="w-full"
                serviceType={service.serviceType}
                onClickCapture={() => trackEvent("service_card_click", { service: service.normalizedType, source: "services_grid" })}
              >
                Démarrer
                <ArrowRight className="ml-2 h-4 w-4" />
              </OrderNowButton>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
