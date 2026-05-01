import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("six-fours-les-plages")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseSixFoursLesPlagesPage() {
  return <CarteGriseCityPage config={config} />
}
