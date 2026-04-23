import { CarteGriseCityPage } from "@/components/carte-grise-city-page"
import { buildCityPageMetadata, getCarteGriseCityPageConfig } from "@/lib/carte-grise-city-page-config"

const config = getCarteGriseCityPageConfig("le-mans")

export const metadata = buildCityPageMetadata(config)

export default function CarteGriseLeMansPage() {
  return <CarteGriseCityPage config={config} />
}