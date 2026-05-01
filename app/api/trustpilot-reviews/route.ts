import { NextResponse } from "next/server"

const trustpilotDomain = "www.bureau-immatriculation.fr"

export function GET() {
  return NextResponse.json({
    mode: "blootrue-widget",
    profileUrl:
      process.env.NEXT_PUBLIC_TRUSTPILOT_PROFILE_URL || `https://fr.trustpilot.com/review/${trustpilotDomain}`,
    widgetId: "QckdqRCvynZO",
  })
}
