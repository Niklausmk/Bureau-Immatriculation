import { NextResponse } from "next/server"

export const revalidate = 60 * 60

const widgetId = "QckdqRCvynZO"

export async function GET() {
  const response = await fetch(`https://api.blootrue.com/api/widgets/embed/${widgetId}/render`, {
    next: {
      revalidate,
    },
  })

  if (!response.ok) {
    return new NextResponse("Reviews loading...", {
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
      status: 200,
    })
  }

  const html = await response.text()

  return new NextResponse(html, {
    headers: {
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "content-type": "text/html; charset=utf-8",
    },
  })
}
