import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("aix-en-provence")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseAixEnProvencePage() {
  return <CarteGriseCityPage config={config} />
}
