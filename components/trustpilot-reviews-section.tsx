"use client"

import React from "react"
import { Check, ChevronLeft, ChevronRight, ExternalLink, Star } from "lucide-react"

import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

type BlooTrueReview = {
  fullName?: string
  profileImage?: string
  rating?: number
  reviewDate?: string
  text?: string
}

type BlooTrueReviewsResponse = {
  averageRating: number | null
  reviewUrl: string
  reviews: BlooTrueReview[]
  totalReviews: number
}

type TrustpilotReviewsSectionProps = {
  afterReviewsContent?: React.ReactNode
}

const fallbackReviews: BlooTrueReview[] = [
  { fullName: "Client vérifié", rating: 5, text: "Rapide et efficace" },
  { fullName: "Client vérifié", rating: 5, text: "Service simple et à l'écoute" },
  { fullName: "Client vérifié", rating: 5, text: "Dossier traité rapidement" },
]

function RatingStars({ rating = 5 }: { rating?: number }) {
  const normalizedRating = Math.max(0, Math.min(5, Math.round(rating)))

  return (
    <div className="flex gap-0.5" aria-label={`${rating} sur 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={`flex h-6 w-6 items-center justify-center ${index < normalizedRating ? "bg-[#00b67a]" : "bg-slate-200"}`}
        >
          <Star className="h-4 w-4 fill-white text-white" />
        </span>
      ))}
    </div>
  )
}

export function TrustpilotSummary({ className = "" }: { className?: string }) {
  return (
    <a
      href={companyConfig.trustpilotProfileUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("trustpilot_click")}
      className={`inline-flex flex-wrap items-center gap-3 rounded-lg bg-white px-5 py-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b67a] ${className}`}
      aria-label={`${companyConfig.trustpilotFallbackRating}/5 sur Trustpilot, ${companyConfig.trustpilotFallbackReviewCount} avis`}
    >
      <Star className="h-12 w-12 fill-[#00b67a] text-[#00b67a]" />
      <span className="space-y-1">
        <span className="block text-xl font-bold text-slate-950">
          {companyConfig.trustpilotFallbackRating}/5 sur Trustpilot
        </span>
        <span className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <RatingStars rating={4} />
          <span>{companyConfig.trustpilotFallbackReviewCount} avis</span>
          <ExternalLink className="h-4 w-4" />
        </span>
      </span>
    </a>
  )
}

function TrustpilotReviewButton() {
  return (
    <a
      href={companyConfig.trustpilotProfileUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("trustpilot_click", { action: "review_button" })}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
    >
      Évaluez-nous sur Trustpilot
      <ExternalLink className="h-4 w-4" />
    </a>
  )
}

function ReviewCard({ review }: { review: BlooTrueReview }) {
  const initials =
    review.fullName
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "BI"

  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        {review.profileImage ? (
          <img
            src={review.profileImage}
            alt=""
            className="h-12 w-12 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#00b67a] text-sm font-bold text-white">
            {initials}
          </div>
        )}
        <div>
          <p className="flex items-center gap-1 font-bold">
            {review.fullName || "Client vérifié"}
            <Check className="h-4 w-4 text-[#00b67a]" />
          </p>
          <p className="text-sm text-muted-foreground">{review.reviewDate || "Avis client"}</p>
        </div>
      </div>

      <div className="mb-4">
        <RatingStars rating={review.rating || 5} />
      </div>

      <p className="flex-1 text-lg leading-relaxed text-slate-700">{review.text}</p>
    </article>
  )
}

export function TrustpilotReviewsSection({ afterReviewsContent }: TrustpilotReviewsSectionProps = {}) {
  const [data, setData] = React.useState<BlooTrueReviewsResponse | null>(null)
  const carouselRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    let isMounted = true

    fetch("/api/blootrue-reviews")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((reviewsData: BlooTrueReviewsResponse) => {
        if (isMounted) setData(reviewsData)
      })
      .catch(() => {
        if (isMounted) setData(null)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const reviews = data?.reviews?.length ? data.reviews.slice(0, 6) : fallbackReviews

  function scrollReviews(direction: -1 | 1) {
    carouselRef.current?.scrollBy({
      behavior: "smooth",
      left: direction * carouselRef.current.clientWidth,
    })
  }

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center gap-5 text-center">
          <p className="mx-auto max-w-3xl text-xl leading-relaxed text-muted-foreground">
            Vous avez utilisé nos services ? Partagez votre expérience et aidez d'autres conducteurs dans leurs démarches.
          </p>
          <TrustpilotSummary />
        </div>

        <div className="relative">
          <div
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-8 overflow-x-auto scroll-smooth pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Avis clients Trustpilot"
          >
            {reviews.map((review, index) => (
              <div
                key={`${review.fullName}-${review.reviewDate}-${index}`}
                className="min-w-0 flex-[0_0_100%] snap-start md:flex-[0_0_calc((100%-2rem)/2)] lg:flex-[0_0_calc((100%-4rem)/3)]"
              >
                <ReviewCard review={review} />
              </div>
            ))}
          </div>

          {reviews.length > 3 && (
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollReviews(-1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                aria-label="Avis précédents"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollReviews(1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                aria-label="Avis suivants"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-10 flex justify-center">
          <TrustpilotReviewButton />
        </div>

        {afterReviewsContent}
      </div>
    </section>
  )
}
