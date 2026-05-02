import type { ReactNode } from "react"
import { ExternalLink, Star } from "lucide-react"

import { TrackedLink } from "@/components/tracked-link"
import { companyConfig } from "@/lib/config/company"
import { getTrustpilotDisplayContent, getTrustpilotStats, type TrustpilotStats } from "@/lib/trustpilot"

type TrustpilotSummaryProps = {
  className?: string
  stats?: TrustpilotStats
}

type TrustpilotReviewsSectionProps = {
  afterReviewsContent?: ReactNode
  stats?: TrustpilotStats
}

function InlineStars({ allReviewsAreFiveStars }: { allReviewsAreFiveStars: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${
            allReviewsAreFiveStars || index === 0 ? "fill-[#00b67a] text-[#00b67a]" : "fill-slate-200 text-slate-200"
          }`}
        />
      ))}
    </span>
  )
}

export async function TrustpilotSummary({ className = "", stats }: TrustpilotSummaryProps) {
  const resolvedStats = stats ?? (await getTrustpilotStats())
  const content = getTrustpilotDisplayContent(resolvedStats)
  const profileUrl = resolvedStats.profileUrl || companyConfig.trustpilot.profileUrl
  const hasTrustpilotUrl = Boolean(profileUrl)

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
              <p className="text-base font-black text-slate-950 sm:text-lg">{content.headline}</p>
              <InlineStars allReviewsAreFiveStars={content.allReviewsAreFiveStars} />
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-600">{content.supportingText}</p>
          </div>
        </div>

        {/* TODO config: si l'URL Trustpilot est retirée de companyConfig, garder le badge visible et reconfigurer le lien officiel avant de l'afficher. */}
        {hasTrustpilotUrl ? (
          <TrackedLink
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            eventName="trustpilot_click"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-blue-800 transition hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            Voir les avis
            <ExternalLink className="h-4 w-4" />
          </TrackedLink>
        ) : null}
      </div>
    </div>
  )
}

export async function TrustpilotReviewsSection({ afterReviewsContent, stats }: TrustpilotReviewsSectionProps = {}) {
  return (
    <section className="bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <TrustpilotSummary className="mx-auto" stats={stats} />
        {afterReviewsContent}
      </div>
    </section>
  )
}
