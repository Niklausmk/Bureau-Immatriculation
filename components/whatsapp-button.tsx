"use client"

import { useEffect, useState } from "react"
import { ArrowRight, MessageCircle } from "lucide-react"
import { usePathname } from "next/navigation"
import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

const SCROLL_EXPAND_THRESHOLD_PX = 76

export function WhatsAppButton() {
  const pathname = usePathname()
  const [isExpanded, setIsExpanded] = useState(false)

  function expandFromInteraction() {
    setIsExpanded(true)
    trackEvent("whatsapp_expand", { source: "floating_button", trigger: "click" })
  }

  useEffect(() => {
    if (isExpanded) return

    function expandAfterScroll() {
      if (window.scrollY >= SCROLL_EXPAND_THRESHOLD_PX) {
        setIsExpanded(true)
      }
    }

    expandAfterScroll()
    window.addEventListener("scroll", expandAfterScroll, { passive: true })

    return () => window.removeEventListener("scroll", expandAfterScroll)
  }, [isExpanded])

  if (pathname?.startsWith("/admin")) return null

  if (!isExpanded) {
    return (
      <details className="fixed bottom-6 right-6 z-50 hidden md:block [&[open]>summary]:hidden">
        <summary
          onPointerDown={expandFromInteraction}
          aria-label="Afficher l'aide WhatsApp"
          className="group flex h-20 w-20 cursor-pointer list-none items-center justify-center rounded-[1.35rem] border border-emerald-200/20 bg-[#155f37] text-white shadow-[0_18px_48px_rgba(21,95,55,0.38)] ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1a6f42] hover:shadow-[0_24px_60px_rgba(21,95,55,0.46)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 [&::-webkit-details-marker]:hidden"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#24c76a] text-white shadow-[inset_0_-10px_22px_rgba(14,85,46,0.2)]">
            <MessageCircle className="h-8 w-8" />
          </span>
        </summary>
        <a
          href={companyConfig.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { source: "floating_button" })}
          aria-label="Besoin d'aide ? Chattez avec nous sur WhatsApp"
          className="group flex w-[min(29rem,calc(100vw-3rem))] items-center gap-4 rounded-[1.35rem] border border-emerald-200/20 bg-[#155f37] px-3.5 py-3 text-white shadow-[0_18px_48px_rgba(21,95,55,0.38)] ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1a6f42] hover:shadow-[0_24px_60px_rgba(21,95,55,0.46)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#24c76a] text-white shadow-[inset_0_-10px_22px_rgba(14,85,46,0.2)]">
            <MessageCircle className="h-8 w-8" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col text-left leading-tight">
            <span className="text-lg font-black text-white">Besoin d'aide ?</span>
            <span className="truncate text-sm font-semibold text-emerald-50/95">Chattez avec nous sur WhatsApp</span>
          </span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/12 text-emerald-50 transition duration-200 group-hover:translate-x-0.5 group-hover:bg-white/18">
            <ArrowRight className="h-5 w-5" />
          </span>
        </a>
      </details>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 hidden md:block">
      <a
        href={companyConfig.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("whatsapp_click", { source: "floating_button" })}
        aria-label="Besoin d'aide ? Chattez avec nous sur WhatsApp"
        className="group flex w-[min(29rem,calc(100vw-3rem))] items-center gap-4 rounded-[1.35rem] border border-emerald-200/20 bg-[#155f37] px-3.5 py-3 text-white shadow-[0_18px_48px_rgba(21,95,55,0.38)] ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1a6f42] hover:shadow-[0_24px_60px_rgba(21,95,55,0.46)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#24c76a] text-white shadow-[inset_0_-10px_22px_rgba(14,85,46,0.2)]">
          <MessageCircle className="h-8 w-8" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col text-left leading-tight">
          <span className="text-lg font-black text-white">Besoin d'aide ?</span>
          <span className="truncate text-sm font-semibold text-emerald-50/95">Chattez avec nous sur WhatsApp</span>
        </span>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/12 text-emerald-50 transition duration-200 group-hover:translate-x-0.5 group-hover:bg-white/18">
          <ArrowRight className="h-5 w-5" />
        </span>
      </a>
    </div>
  )
}
