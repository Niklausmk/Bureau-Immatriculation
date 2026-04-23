import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("marne-la-vallee")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseMarneLaValleePage() {
  return <CarteGriseCityPage config={config} />
}