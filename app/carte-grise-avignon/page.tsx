import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("avignon")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseAvignonPage() {
  return <CarteGriseCityPage config={config} />
}