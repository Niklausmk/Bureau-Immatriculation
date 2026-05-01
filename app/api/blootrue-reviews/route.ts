import { NextResponse } from "next/server"

export const revalidate = 60 * 60

const widgetId = "QckdqRCvynZO"

type BlooTrueReview = {
  fullName?: string
  profileImage?: string
  rating?: number
  reviewDate?: string
  text?: string
}

type BlooTruePayload = {
  averageRating?: number
  reviewUrl?: string
  reviews?: BlooTrueReview[]
  totalReviews?: number
}

function extractPayload(html: string) {
  const match = html.match(/var D=(\{[\s\S]*?\});\s*var FRONTEND_URL=/)

  if (!match?.[1]) {
    return null
  }

  return JSON.parse(match[1]) as BlooTruePayload
}

export async function GET() {
  try {
    const response = await fetch(`https://api.blootrue.com/api/widgets/embed/${widgetId}/render`, {
      next: {
        revalidate,
      },
    })

    if (!response.ok) {
      throw new Error(`BlooTrue returned ${response.status}`)
    }

    const payload = extractPayload(await response.text())

    if (!payload) {
      throw new Error("BlooTrue payload was not found")
    }

    return NextResponse.json(
      {
        averageRating: payload.averageRating || null,
        reviewUrl: payload.reviewUrl || "https://fr.trustpilot.com/evaluate/bureau-immatriculation.fr",
        reviews: (payload.reviews || []).slice(0, 6),
        totalReviews: payload.totalReviews || payload.reviews?.length || 0,
        updatedAt: new Date().toISOString(),
      },
      {
        headers: {
          "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    )
  } catch (error) {
    return NextResponse.json(
      {
        averageRating: null,
        error: error instanceof Error ? error.message : "Reviews could not be loaded",
        reviewUrl: "https://fr.trustpilot.com/evaluate/bureau-immatriculation.fr",
        reviews: [],
        totalReviews: 0,
        updatedAt: null,
      },
      { status: 200 },
    )
  }
}
