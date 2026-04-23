import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("bourges")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseBourgesPage() {
  return <CarteGriseCityPage config={config} />
}