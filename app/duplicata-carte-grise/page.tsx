import type { Metadata } from "next"

import { ServiceLandingPage } from "@/components/service-landing-page"
import { buildServiceMetadata, serviceLandingPages } from "@/lib/service-landing-pages"

const config = serviceLandingPages.duplicataCarteGrise

export const metadata: Metadata = buildServiceMetadata(config)

export default function Page() {
  return <ServiceLandingPage config={config} />
}
