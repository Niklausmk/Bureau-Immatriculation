"use client"

import { Calculator, MessageCircle, Phone } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

export function MobileStickyCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2 shadow-[0_-10px_28px_rgba(15,23,42,0.12)] backdrop-blur md:hidden">
      <div className="grid grid-cols-3 gap-2">
        <a
          href="/#simulateur"
          onClick={() => trackEvent("mobile_calculate_click")}
          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-md bg-blue-700 px-2 text-xs font-bold text-white"
          aria-label="Calculer mon tarif"
        >
          <Calculator className="h-4 w-4" />
          Calculer
        </a>
        <CallbackButton
          source="mobile_sticky"
          eventName="mobile_callback_click"
          className="min-h-12 rounded-md px-2 text-xs font-bold"
        >
          Être rappelé
        </CallbackButton>
        <a
          href={companyConfig.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("mobile_whatsapp_click")}
          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-md bg-green-600 px-2 text-xs font-bold text-white"
          aria-label="Contacter Bureau Immatriculation sur WhatsApp"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
      <a
        href={companyConfig.phoneHref}
        onClick={() => trackEvent("mobile_phone_click")}
        className="sr-only"
        aria-label={`Appeler ${companyConfig.name}`}
      >
        <Phone className="h-4 w-4" />
      </a>
    </div>
  )
}
