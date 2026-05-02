"use client"

import { usePathname } from "next/navigation"
import { Calculator, MessageCircle, Phone } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

export function MobileStickyCta() {
  const pathname = usePathname()
  const cityMatch = pathname.match(/^\/carte-grise-(.+)$/)
  const citySlug = cityMatch?.[1]
  const eventParams = citySlug ? { city: citySlug } : undefined
  const simulatorHref = citySlug ? `#city-simulator-${citySlug}` : "/#simulateur"

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2 shadow-[0_-10px_28px_rgba(15,23,42,0.12)] backdrop-blur md:hidden">
      <div className="grid grid-cols-3 gap-2">
        <a
          href={simulatorHref}
          onClick={() => trackEvent("mobile_calculate_click", eventParams)}
          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-md bg-blue-700 px-2 text-xs font-bold leading-tight text-white"
          aria-label="Simuler le prix"
        >
          <Calculator className="h-4 w-4 shrink-0" />
          <span>Simuler le prix</span>
        </a>
        <CallbackButton
          source={citySlug ? `mobile_sticky_${citySlug}` : "mobile_sticky"}
          eventName="mobile_callback_click"
          eventParams={eventParams}
          className="min-h-12 rounded-md px-2 text-xs font-bold"
        >
          Être rappelé
        </CallbackButton>
        <a
          href={companyConfig.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("mobile_whatsapp_click", eventParams)}
          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-md bg-green-600 px-2 text-xs font-bold text-white"
          aria-label="Contacter Bureau Immatriculation sur WhatsApp"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
      <a
        href={companyConfig.phoneHref}
        onClick={() => trackEvent("mobile_phone_click", eventParams)}
        className="sr-only"
        aria-label={`Appeler ${companyConfig.name}`}
      >
        <Phone className="h-4 w-4" />
      </a>
    </div>
  )
}
