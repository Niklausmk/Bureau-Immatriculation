import { companyConfig } from "@/lib/config/company"

export type TrustpilotStats = {
  reviewCount?: number
  trustScore?: number
  starRating?: number
  starDistribution?: {
    one: number
    two: number
    three: number
    four: number
    five: number
  }
  profileUrl?: string
  source: "api" | "config" | "fallback"
  updatedAt?: string
}

export type TrustpilotDisplayContent = {
  headline: string
  supportingText: string
  allReviewsAreFiveStars: boolean
}

type TrustpilotBusinessUnitResponse = {
  id?: string
  numberOfReviews?: {
    total?: number
    oneStar?: number
    twoStars?: number
    threeStars?: number
    fourStars?: number
    fiveStars?: number
  }
  score?: {
    trustScore?: number
    stars?: number
  }
}

const reviewCountFormatter = new Intl.NumberFormat("fr-FR")
const trustScoreFormatter = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const trustpilotRevalidateSeconds = 60 * 60

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

function toStats(data: TrustpilotBusinessUnitResponse): TrustpilotStats {
  const reviews = data.numberOfReviews

  return {
    reviewCount: numberOrUndefined(reviews?.total),
    trustScore: numberOrUndefined(data.score?.trustScore),
    starRating: numberOrUndefined(data.score?.stars),
    starDistribution: reviews
      ? {
          one: numberOrUndefined(reviews.oneStar) ?? 0,
          two: numberOrUndefined(reviews.twoStars) ?? 0,
          three: numberOrUndefined(reviews.threeStars) ?? 0,
          four: numberOrUndefined(reviews.fourStars) ?? 0,
          five: numberOrUndefined(reviews.fiveStars) ?? 0,
        }
      : undefined,
    profileUrl: companyConfig.trustpilot.profileUrl,
    source: "api",
    updatedAt: new Date().toISOString(),
  }
}

async function fetchTrustpilotBusinessUnitById(businessUnitId: string, apiKey: string) {
  const response = await fetch(`https://api.trustpilot.com/v1/business-units/${businessUnitId}`, {
    headers: {
      apikey: apiKey,
    },
    next: {
      revalidate: trustpilotRevalidateSeconds,
    },
  })

  if (!response.ok) {
    return null
  }

  return (await response.json()) as TrustpilotBusinessUnitResponse
}

async function findTrustpilotBusinessUnit(apiKey: string) {
  const url = new URL("https://api.trustpilot.com/v1/business-units/find")
  url.searchParams.set("name", companyConfig.trustpilot.domain)

  const response = await fetch(url, {
    headers: {
      apikey: apiKey,
    },
    next: {
      revalidate: trustpilotRevalidateSeconds,
    },
  })

  if (!response.ok) {
    return null
  }

  return (await response.json()) as TrustpilotBusinessUnitResponse
}

export function getConfiguredTrustpilotStats(): TrustpilotStats {
  return {
    ...companyConfig.trustpilot.fallback,
    source: companyConfig.trustpilot.fallback.source as TrustpilotStats["source"],
    profileUrl: companyConfig.trustpilot.profileUrl,
  }
}

export async function getTrustpilotStats(): Promise<TrustpilotStats> {
  const fallback = getConfiguredTrustpilotStats()
  const businessUnitId = companyConfig.trustpilot.businessUnitId
  const apiKey = process.env.TRUSTPILOT_API_KEY

  if (!apiKey) {
    return fallback
  }

  try {
    const data = businessUnitId
      ? await fetchTrustpilotBusinessUnitById(businessUnitId, apiKey)
      : await findTrustpilotBusinessUnit(apiKey)

    return data ? toStats(data) : fallback
  } catch {
    return fallback
  }
}

export function getTrustpilotDisplayContent(
  stats: TrustpilotStats,
  displayMode = companyConfig.trustpilot.displayMode,
): TrustpilotDisplayContent {
  const total = stats.reviewCount
  const trustScore = stats.trustScore
  const fiveStarCount = stats.starDistribution?.five
  const hasDistribution = Boolean(stats.starDistribution)
  const allReviewsAreFiveStars = Boolean(total && total > 0 && hasDistribution && fiveStarCount === total)

  if (trustScore && total && total > 0) {
    return {
      headline: `TrustScore ${trustScoreFormatter.format(trustScore)}/5 sur Trustpilot`,
      supportingText: `${reviewCountFormatter.format(total)} avis clients publiés sur notre profil Trustpilot.`,
      allReviewsAreFiveStars,
    }
  }

  if (displayMode === "fiveStarReviews" && allReviewsAreFiveStars && total) {
    return {
      headline: `${reviewCountFormatter.format(total)} avis 5 étoiles sur Trustpilot`,
      supportingText: "Tous les avis publiés sur notre profil Trustpilot sont actuellement notés 5 étoiles.",
      allReviewsAreFiveStars,
    }
  }

  if (total && total > 0) {
    return {
      headline: `${reviewCountFormatter.format(total)} avis clients sur Trustpilot`,
      supportingText: "Consultez les avis publiés sur notre profil Trustpilot.",
      allReviewsAreFiveStars,
    }
  }

  return {
    headline: "Avis clients sur Trustpilot",
    supportingText: "Consultez les avis publiés sur notre profil Trustpilot.",
    allReviewsAreFiveStars,
  }
}
