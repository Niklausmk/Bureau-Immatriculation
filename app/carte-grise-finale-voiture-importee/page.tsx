import type { Metadata } from "next"

import { ServiceLandingPage } from "@/components/service-landing-page"
import { buildServiceMetadata, serviceLandingPages } from "@/lib/service-landing-pages"

const config = serviceLandingPages.carteGriseFinaleVoitureImportee

export const metadata: Metadata = buildServiceMetadata(config)

export default function CarteGriseFinaleVoitureImporteePage() {
  return <ServiceLandingPage config={config} />
}
