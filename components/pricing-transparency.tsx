import Link from "next/link"

import { companyConfig } from "@/lib/config/company"

export function PricingTransparency({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950 ${className}`}>
      <p>{companyConfig.pricingDisclaimer}</p>
      <p className="mt-3 text-xs font-semibold text-amber-900">
        Frais de prestation vérifiés le {companyConfig.pricingLastReviewed}.
      </p>
      <Link href={companyConfig.pricingHelpPath} className="mt-3 inline-flex font-semibold text-amber-900 underline underline-offset-2">
        Comprendre le coût d'une carte grise
      </Link>
    </div>
  )
}
