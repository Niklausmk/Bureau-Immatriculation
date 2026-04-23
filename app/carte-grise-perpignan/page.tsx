import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("perpignan")

export const metadata = buildCityPageMetadata(config)

export default function CarteGrisePerpignanPage() {
  return <CarteGriseCityPage config={config} />
}
