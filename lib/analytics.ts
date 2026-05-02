"use client"

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return

  try {
    const maybeWindow = window as Window & {
      dataLayer?: Array<Record<string, unknown>>
    }

    maybeWindow.dataLayer?.push({
      event: name,
      ...(params || {}),
    })
  } catch {
    // Analytics must never block a conversion path.
  }
}
