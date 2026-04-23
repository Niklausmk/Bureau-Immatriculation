import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("reims")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseReimsPage() {
  return <CarteGriseCityPage config={config} />
}