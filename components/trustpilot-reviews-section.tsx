"use client"

import React from "react"
import { Check, ChevronLeft, ChevronRight, Star } from "lucide-react"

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

declare global {
  interface Window {
    Trustpilot?: {
      loadFromElement: (element: HTMLElement, forceReload?: boolean) => void
    }
  }
}

const trustpilotDomain = "www.bureau-immatriculation.fr"
const trustpilotProfileUrl =
  process.env.NEXT_PUBLIC_TRUSTPILOT_PROFILE_URL || `https://fr.trustpilot.com/review/${trustpilotDomain}`

function formatDate(value?: string) {
  if (!value) {
    return "Avis Trustpilot"
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value))
}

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

function TrustpilotSummary({ averageRating, totalReviews }: { averageRating: number | null; totalReviews: number }) {
  const roundedRating = averageRating ? Math.round(averageRating) : 5
  const label = averageRating && averageRating >= 4.5 ? "Excellent" : "Très bien"

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
      <Star className="h-12 w-12 fill-[#00b67a] text-[#00b67a]" />
      <div className="space-y-1 text-left">
        <p className="text-xl font-bold text-slate-950">{label} sur Trustpilot</p>
        <div className="flex flex-wrap items-center gap-2">
          {averageRating && <span className="text-lg font-bold text-slate-950">{averageRating.toFixed(1)}</span>}
          <RatingStars rating={roundedRating} />
          <span className="text-sm text-muted-foreground">({totalReviews})</span>
        </div>
      </div>
    </div>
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
            {review.fullName || "Client Trustpilot"}
            <Check className="h-4 w-4 text-[#00b67a]" />
          </p>
          <p className="text-sm text-muted-foreground">{formatDate(review.reviewDate)}</p>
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
  const trustBoxRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    let isMounted = true

    fetch("/api/blootrue-reviews")
      .then((response) => response.json() as Promise<BlooTrueReviewsResponse>)
      .then((reviewsData) => {
        if (isMounted) {
          setData(reviewsData)
        }
      })
      .catch(() => {
        if (isMounted) {
          setData(null)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  React.useEffect(() => {
    function loadTrustBox() {
      if (trustBoxRef.current && window.Trustpilot) {
        window.Trustpilot.loadFromElement(trustBoxRef.current, true)
      }
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"], script[src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"]',
    )

    if (existingScript) {
      if (window.Trustpilot) {
        loadTrustBox()
      } else {
        existingScript.addEventListener("load", loadTrustBox, { once: true })
      }

      return
    }

    const script = document.createElement("script")
    script.src = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
    script.async = true
    script.addEventListener("load", loadTrustBox, { once: true })
    document.head.appendChild(script)
  }, [])

  const reviews = data?.reviews || []

  function scrollReviews(direction: -1 | 1) {
    const carousel = carouselRef.current

    if (!carousel) {
      return
    }

    carousel.scrollBy({
      behavior: "smooth",
      left: direction * carousel.clientWidth,
    })
  }

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center gap-5 text-center">
          <div className="space-y-3">
            <p className="mx-auto max-w-3xl text-xl leading-relaxed text-muted-foreground">
              Vous avez utilisé nos services ? Partagez votre expérience et aidez d'autres conducteurs dans leurs démarches.
            </p>
          </div>

          <TrustpilotSummary averageRating={data?.averageRating || null} totalReviews={data?.totalReviews || 0} />
        </div>

        {reviews.length > 0 ? (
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100"
                  aria-label="Avis précédents"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollReviews(1)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100"
                  aria-label="Avis suivants"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-muted-foreground">Les avis Trustpilot sont en cours de chargement.</p>
          </div>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <div className="min-h-[52px] w-full max-w-sm">
            <div
              ref={trustBoxRef}
              className="trustpilot-widget"
              data-locale="fr-FR"
              data-template-id="56278e9abfbbba0bdcd568bc"
              data-businessunit-id="69b28905022fce23c4520ed6"
              data-style-height="52px"
              data-style-width="100%"
              data-token="aeab94d8-83b0-4686-a1e1-1e5cf25772b6"
              suppressHydrationWarning
            >
              <a href={trustpilotProfileUrl} target="_blank" rel="noopener noreferrer">
                Trustpilot
              </a>
            </div>
          </div>
        </div>

        {afterReviewsContent}
      </div>
    </section>
  )
}
