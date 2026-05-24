import { NextResponse } from "next/server"

import { companyConfig } from "@/lib/config/company"

export function GET() {
  return NextResponse.json({
    mode: "blootrue-widget",
    profileUrl: companyConfig.trustpilot.profileUrl,
    widgetId: "QckdqRCvynZO",
  })
}
