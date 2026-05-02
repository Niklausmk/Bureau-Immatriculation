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

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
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

  if (!businessUnitId || !apiKey) {
    return fallback
  }

  try {
    const response = await fetch(`https://api.trustpilot.com/v1/business-units/${businessUnitId}`, {
      headers: {
        apikey: apiKey,
      },
      next: {
        revalidate: 60 * 60 * 12,
      },
    })

    if (!response.ok) {
      return fallback
    }

    const data = (await response.json()) as TrustpilotBusinessUnitResponse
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
  } catch {
    return fallback
  }
}

export function getTrustpilotDisplayContent(
  stats: TrustpilotStats,
  displayMode = companyConfig.trustpilot.displayMode,
): TrustpilotDisplayContent {
  const total = stats.reviewCount
  const fiveStarCount = stats.starDistribution?.five
  const hasDistribution = Boolean(stats.starDistribution)
  const allReviewsAreFiveStars = Boolean(total && total > 0 && hasDistribution && fiveStarCount === total)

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
