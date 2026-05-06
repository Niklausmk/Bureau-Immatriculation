import type { ReactNode } from "react"
import { ExternalLink, Star } from "lucide-react"

import { TrackedLink } from "@/components/tracked-link"
import { TrustpilotReviewCarousel } from "@/components/trustpilot-review-carousel"
import { companyConfig } from "@/lib/config/company"
import { getTrustpilotDisplayContent, getTrustpilotStats, type TrustpilotStats } from "@/lib/trustpilot"
import { trustpilotReviews } from "@/lib/trustpilot-reviews"

type TrustpilotSummaryProps = {
  className?: string
  stats?: TrustpilotStats
}

type TrustpilotReviewsSectionProps = {
  afterReviewsContent?: ReactNode
  stats?: TrustpilotStats
}

const showTrustpilotSection = false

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
  if (!showTrustpilotSection) return null

  const resolvedStats = stats ?? (await getTrustpilotStats())
  const content = getTrustpilotDisplayContent(resolvedStats)
  const profileUrl = resolvedStats.profileUrl || companyConfig.trustpilot.profileUrl
  const hasTrustpilotUrl = Boolean(profileUrl)

  return (
    <div className={`w-full rounded-lg border border-white/10 bg-white/[0.06] p-3 text-white backdrop-blur ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00b67a]/10 text-[#00b67a]">
            <Star className="h-4 w-4 fill-[#00b67a] text-[#00b67a]" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-sm font-black text-white sm:text-base">{content.headline}</p>
              <InlineStars allReviewsAreFiveStars={content.allReviewsAreFiveStars} />
            </div>
            <p className="mt-1 text-xs leading-5 text-white/62">{content.supportingText}</p>
          </div>
        </div>

        {/* TODO config: si l'URL Trustpilot est retirée de companyConfig, garder le badge visible et reconfigurer le lien officiel avant de l'afficher. */}
        {hasTrustpilotUrl ? (
          <TrackedLink
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            eventName="trustpilot_click"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-bold text-white/72 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Voir les avis
            <ExternalLink className="h-4 w-4" />
          </TrackedLink>
        ) : null}
      </div>

      <TrustpilotReviewCarousel reviews={trustpilotReviews} />
    </div>
  )
}

export async function TrustpilotReviewsSection({ afterReviewsContent, stats }: TrustpilotReviewsSectionProps = {}) {
  if (!showTrustpilotSection) return null

  return (
    <section className="bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <TrustpilotSummary className="mx-auto" stats={stats} />
        {afterReviewsContent}
      </div>
    </section>
  )
}
