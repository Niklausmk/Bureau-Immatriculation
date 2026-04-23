import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("clermont-ferrand")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseClermontFerrandPage() {
  return <CarteGriseCityPage config={config} />
}