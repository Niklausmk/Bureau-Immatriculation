"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"

import type { TrustpilotReview } from "@/lib/trustpilot-reviews"

type TrustpilotReviewCarouselProps = {
  reviews: TrustpilotReview[]
}

const AUTO_SWIPE_INTERVAL_MS = 2000

export function TrustpilotReviewCarousel({ reviews }: TrustpilotReviewCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const activeReview = reviews[activeIndex]

  useEffect(() => {
    if (reviews.length <= 1) return

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current === reviews.length - 1 ? 0 : current + 1))
    }, AUTO_SWIPE_INTERVAL_MS)

    return () => window.clearInterval(intervalId)
  }, [reviews.length])

  function showPrevious() {
    setActiveIndex((current) => (current === 0 ? reviews.length - 1 : current - 1))
  }

  function showNext() {
    setActiveIndex((current) => (current === reviews.length - 1 ? 0 : current + 1))
  }

  function handleTouchEnd(clientX: number) {
    if (touchStartX === null) return

    const distance = clientX - touchStartX
    setTouchStartX(null)

    if (Math.abs(distance) < 40) return
    if (distance > 0) {
      showPrevious()
    } else {
      showNext()
    }
  }

  if (!activeReview) return null

  return (
    <div
      className="relative mt-3 overflow-hidden rounded-md border border-white/10 bg-slate-950/45 p-3 text-white"
      onTouchStart={(event) => setTouchStartX(event.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={(event) => handleTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
    >
      <button
        type="button"
        onClick={showPrevious}
        className="absolute left-1.5 top-1/2 z-10 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/5 bg-white/[0.03] text-white/45 transition hover:bg-white/10 hover:text-white/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        aria-label="Avis précédent"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={showNext}
        className="absolute right-1.5 top-1/2 z-10 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/5 bg-white/[0.03] text-white/45 transition hover:bg-white/10 hover:text-white/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        aria-label="Avis suivant"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <article className="px-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {activeReview.profileImage ? (
              <img
                src={activeReview.profileImage}
                alt=""
                className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-white/15"
              />
            ) : (
              <span
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-slate-950 ring-1 ring-white/15"
                style={{ backgroundColor: activeReview.avatarColor }}
                aria-hidden="true"
              >
                {activeReview.avatarInitials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-black">{activeReview.author}</p>
              <p className="mt-0.5 text-[11px] text-white/48">
                {activeReview.country} · {activeReview.reviewCount}
              </p>
            </div>
          </div>
          <p className="shrink-0 text-[11px] font-semibold text-white/38">
            {activeIndex + 1}/{reviews.length}
          </p>
        </div>

        <div className="mt-2 inline-flex gap-0.5 rounded-sm bg-[#00b67a] px-1 py-0.5" aria-label="5 étoiles">
          {Array.from({ length: activeReview.rating }).map((_, index) => (
            <Star key={index} className="h-3 w-3 fill-white text-white" />
          ))}
        </div>

        <h3 className="mt-2 line-clamp-1 text-xs font-black">{activeReview.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-white/68">{activeReview.body}</p>

        <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-white/38">
          <span>{activeReview.date}</span>
          <span>Trustpilot</span>
        </div>
      </article>
    </div>
  )
}
