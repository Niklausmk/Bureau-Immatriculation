"use client"

import type { ReactNode } from "react"
import { ExternalLink, Star } from "lucide-react"

import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

type TrustpilotSummaryProps = {
  className?: string
}

type TrustpilotReviewsSectionProps = {
  afterReviewsContent?: ReactNode
}

function InlineStars() {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < 4 ? "fill-[#00b67a] text-[#00b67a]" : "fill-slate-200 text-slate-200"}`}
        />
      ))}
    </span>
  )
}

export function TrustpilotSummary({ className = "" }: TrustpilotSummaryProps) {
  const hasTrustpilotUrl = Boolean(companyConfig.trustpilotProfileUrl)

  return (
    <div
      className={`w-full max-w-[720px] rounded-lg border border-slate-200 bg-white p-4 text-slate-950 shadow-sm sm:p-5 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00b67a]/10 text-[#00b67a]">
            <Star className="h-5 w-5 fill-[#00b67a] text-[#00b67a]" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-base font-black text-slate-950 sm:text-lg">
                {companyConfig.trustpilotFallbackRating}/5 sur Trustpilot —{" "}
                {companyConfig.trustpilotFallbackReviewCount} avis
              </p>
              <InlineStars />
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Des clients nous recommandent pour la rapidité du traitement et l'accompagnement dans leurs démarches.
            </p>
          </div>
        </div>

        {/* TODO config: si l'URL Trustpilot est retirée de companyConfig, garder la note visible et reconfigurer le lien officiel avant de l'afficher. */}
        {hasTrustpilotUrl ? (
          <a
            href={companyConfig.trustpilotProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("trustpilot_click")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-blue-800 transition hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            Voir les avis
            <ExternalLink className="h-4 w-4" />
          </a>
        ) : null}
      </div>
    </div>
  )
}

export function TrustpilotReviewsSection({ afterReviewsContent }: TrustpilotReviewsSectionProps = {}) {
  return (
    <section className="bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <TrustpilotSummary className="mx-auto" />
        {afterReviewsContent}
      </div>
    </section>
  )
}
