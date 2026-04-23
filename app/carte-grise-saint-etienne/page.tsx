import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("saint-etienne")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseSaintEtiennePage() {
  return <CarteGriseCityPage config={config} />
}
