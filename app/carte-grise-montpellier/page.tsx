import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("montpellier")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseMontpellierPage() {
  return <CarteGriseCityPage config={config} />
}
