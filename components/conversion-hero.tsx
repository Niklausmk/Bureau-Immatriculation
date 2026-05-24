"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import { ArrowRight, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { SimulatorShortcutLink } from "@/components/simulator-shortcut-link"
import { TrackedLink } from "@/components/tracked-link"
import { Button } from "@/components/ui/button"
import { companyConfig } from "@/lib/config/company"

type ConversionHeroProps = {
  eyebrow: string
  title: string
  subtitle: string
  primaryCta: string
  primaryTargetId: string
  primaryEventName: string
  primaryEventParams?: Record<string, unknown>
  secondaryCta: string
  secondarySource: string
  secondaryEventName: string
  secondaryEventParams?: Record<string, unknown>
  trustItems: string[]
  trustpilotSummary?: ReactNode
  rightSlot?: ReactNode
  showWhatsapp?: boolean
  whatsappEventName?: string
  whatsappEventParams?: Record<string, unknown>
}

export function ConversionHero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  primaryTargetId,
  primaryEventName,
  primaryEventParams,
  secondaryCta,
  secondarySource,
  secondaryEventName,
  secondaryEventParams,
  trustItems,
  trustpilotSummary,
  rightSlot,
  showWhatsapp = false,
  whatsappEventName = "whatsapp_click",
  whatsappEventParams,
}: ConversionHeroProps) {
  const gridClassName = rightSlot
    ? "relative mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start"
    : "relative mx-auto max-w-7xl"
  const contentClassName = rightSlot ? "space-y-6 lg:space-y-5" : "mx-auto max-w-5xl space-y-7 text-center"
  const ctaGroupClassName = rightSlot
    ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:hidden"
    : "flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap"

  return (
    <section className="relative overflow-hidden bg-slate-950 px-4 pb-12 pt-16 text-white lg:pb-14 lg:pt-20">
      <Image
        src="/european-car-registration-office-professional.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950/85 to-blue-800/80" />

      <div className={gridClassName}>
        <div className={contentClassName}>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
            <ShieldCheck className="h-4 w-4" />
            {eyebrow}
          </div>

          <div className="space-y-5">
            <h1 className="max-w-4xl text-5xl font-black leading-tight tracking-tight lg:text-6xl">
              {title}
            </h1>
            <p className="max-w-3xl text-xl leading-8 text-white/85">{subtitle}</p>
          </div>

          <div className={ctaGroupClassName}>
            <Button asChild size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
              <SimulatorShortcutLink
                product="carte-grise"
                targetId={primaryTargetId}
                eventName={primaryEventName}
                eventParams={primaryEventParams}
              >
                {primaryCta}
                <ArrowRight className="ml-2 h-5 w-5" />
              </SimulatorShortcutLink>
            </Button>
            <CallbackButton
              source={secondarySource}
              eventName={secondaryEventName}
              eventParams={secondaryEventParams}
              size="lg"
              variant="outline"
              className="border-white bg-white/10 text-white hover:bg-white hover:text-slate-950"
            >
              {secondaryCta}
            </CallbackButton>
            {showWhatsapp ? (
              <TrackedLink
                href={companyConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName={whatsappEventName}
                eventParams={whatsappEventParams}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-white/20 bg-white/10 px-5 text-sm font-semibold text-white outline-none transition hover:bg-white hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                aria-label={`Contacter ${companyConfig.name} sur WhatsApp`}
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </TrackedLink>
            ) : null}
          </div>

          <div className={rightSlot ? "grid gap-3 sm:grid-cols-2" : "mx-auto grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4"}>
            {trustItems.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold backdrop-blur"
              >
                <CheckCircle2 className="h-4 w-4 text-amber-300" />
                {item}
              </div>
            ))}
          </div>

          {trustpilotSummary ? (
            <div className={rightSlot ? "max-w-[560px]" : "flex justify-center"}>{trustpilotSummary}</div>
          ) : null}
        </div>

        {rightSlot}
      </div>
    </section>
  )
}
