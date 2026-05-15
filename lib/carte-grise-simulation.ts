import {
  carteGriseCo2Malus2026,
  CARTE_GRISE_DELIVERY_FEE,
  CARTE_GRISE_MANAGEMENT_TAX,
  CARTE_GRISE_SERVICE_FEE,
  CARTE_GRISE_VP_COEFFICIENT,
  carteGriseDepartments,
  carteGriseEnergies,
  carteGriseRegionalTaxes,
  carteGriseVehicleTypes,
} from "@/lib/carte-grise-reference"

export type CarteGriseDemarche = "new-france" | "used-france"

export type CarteGriseSimulationInput = {
  demarche: CarteGriseDemarche
  departmentCode: string
  vehicleTypeId: string
  energyId: string
  fiscalHorsepower?: number
  co2Rate?: number
  firstRegistrationDate?: string
  ctteHasFiveSeats?: boolean
  ctteBodyCode?: string
  serviceFee?: number
}

export type CarteGriseSimulationResult = {
  officialTaxes: number
  serviceFee: number
  total: number
  breakdown: {
    regionalTax: number
    transportTax: number
    co2Malus: number
    managementTax: number
    deliveryFee: number
  }
  labels: {
    demarche: string
    department: string
    region: string
    vehicleType: string
    energy: string
  }
  reducedRegionalTaxApplied: boolean
  disclaimer?: string
  summary: string
}

const formatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
})

const regionTaxOverrides = [
  {
    regionCode: 11,
    effectiveDate: "2026-03-01",
    horsePowerTax: 68.95,
    reason: "Majoration Île-de-France à partir du 1 mars 2026",
  },
  {
    regionCode: 75,
    effectiveDate: "2026-03-01",
    horsePowerTax: 58,
    reason: "Hausse Nouvelle-Aquitaine à partir du 1 mars 2026",
  },
  {
    regionCode: 22,
    effectiveDate: "2026-04-01",
    horsePowerTax: 43,
    reason: "Hausse Hauts-de-France à partir du 1 avril 2026",
  },
] as const

export function calculateCarteGriseEstimate(
  input: CarteGriseSimulationInput,
  asOfDate = new Date(),
): CarteGriseSimulationResult {
  const department = carteGriseDepartments.find((item) => item.code === input.departmentCode)
  if (!department) {
    throw new Error("Département introuvable.")
  }

  const regionTax = getCarteGriseRegionTax(department.regionCode, asOfDate)
  if (!regionTax) {
    throw new Error("Taxe régionale introuvable.")
  }

  const energy = carteGriseEnergies.find((item) => item.id === input.energyId)
  if (!energy) {
    throw new Error("Énergie introuvable.")
  }

  const vehicleType = carteGriseVehicleTypes.find((item) => item.id === input.vehicleTypeId)
  if (!vehicleType) {
    throw new Error("Type de véhicule introuvable.")
  }

  const hasFixedOfficialTaxes = vehicleType.fixedOfficialTaxes !== undefined
  const fiscalHorsepower = Number(input.fiscalHorsepower)
  let normalizedHorsepower: number | null = null

  if (!hasFixedOfficialTaxes) {
    if (!Number.isFinite(fiscalHorsepower) || fiscalHorsepower <= 0) {
      throw new Error("La puissance fiscale doit être supérieure à 0.")
    }

    normalizedHorsepower = Math.trunc(fiscalHorsepower)
  }

  const normalizedCo2Rate =
    input.co2Rate === undefined || input.co2Rate === null
      ? undefined
      : Math.trunc(Number(input.co2Rate))

  const tourismeMalusApplies = shouldApplyCo2Malus(input, vehicleType, energy)

  if (
    input.demarche === "new-france" &&
    tourismeMalusApplies &&
    (!Number.isFinite(normalizedCo2Rate) || normalizedCo2Rate === undefined || normalizedCo2Rate < 0)
  ) {
    throw new Error("Le taux CO2 en g/km est requis pour un véhicule neuf.")
  }

  const reducedRegionalTaxApplied =
    !hasFixedOfficialTaxes &&
    input.demarche === "used-france" &&
    isOlderThanTenYears(input.firstRegistrationDate, asOfDate)
  const vehicleCoefficient = reducedRegionalTaxApplied
    ? CARTE_GRISE_VP_COEFFICIENT.overTenYears
    : CARTE_GRISE_VP_COEFFICIENT.underOrEqualTenYears

  const regionalTaxBase = hasFixedOfficialTaxes
    ? 0
    : regionTax.horsePowerTax * (normalizedHorsepower ?? 0) * vehicleCoefficient * vehicleType.regionalTaxCoefficient
  const regionalTaxAmount = hasFixedOfficialTaxes
    ? 0
    : roundMoney(regionalTaxBase * (1 - getZeroEmissionRegionalTaxReductionRate(regionTax, energy)))

  const transportTaxAmount = vehicleType.transportTax

  const co2MalusAmount =
    input.demarche === "new-france" && tourismeMalusApplies && normalizedCo2Rate !== undefined
      ? getCo2MalusAmount(normalizedCo2Rate)
      : 0

  const managementTax = vehicleType.fixedOfficialTaxes === 11 ? 11 : CARTE_GRISE_MANAGEMENT_TAX
  const deliveryFee =
    vehicleType.fixedOfficialTaxes === 11 ? 0 : vehicleType.fixedOfficialTaxes === 13.76 ? 2.76 : CARTE_GRISE_DELIVERY_FEE
  const officialTaxes =
    vehicleType.fixedOfficialTaxes !== undefined
      ? vehicleType.fixedOfficialTaxes
      : roundMoney(regionalTaxAmount + transportTaxAmount + co2MalusAmount + managementTax + deliveryFee)
  const serviceFee = input.serviceFee ?? CARTE_GRISE_SERVICE_FEE
  const total = roundMoney(officialTaxes + serviceFee)

  const labels = {
    demarche:
      input.demarche === "new-france"
        ? "Véhicule neuf acheté en France"
        : "Véhicule d'occasion acheté en France",
    department: department.label,
    region: department.regionName,
    vehicleType: vehicleType.label,
    energy: energy.label,
  }

  const disclaimer =
    input.demarche === "new-france"
      ? tourismeMalusApplies || vehicleType.supportsWeightTax
        ? "Estimation incluant le malus CO2 si applicable, hors taxe au poids."
        : "Estimation hors taxe au poids et hors cas particuliers non gérés par le simulateur."
      : undefined

  const summaryLines = [
    "Simulation carte grise homepage",
    `Démarche: ${labels.demarche}`,
    `Département: ${labels.department}`,
    `Région: ${labels.region}`,
    `Type de véhicule: ${labels.vehicleType}`,
    `Énergie: ${labels.energy}`,
  ]

  if (normalizedHorsepower !== null) {
    summaryLines.push(`CV fiscaux: ${normalizedHorsepower}`)
  }

  if (normalizedCo2Rate !== undefined) {
    summaryLines.push(`Taux CO2: ${normalizedCo2Rate} g/km`)
  }

  if (input.firstRegistrationDate) {
    summaryLines.push(`1re immatriculation: ${input.firstRegistrationDate}`)
  }

  if (reducedRegionalTaxApplied) {
    summaryLines.push("Réduction taxe régionale: véhicule de plus de 10 ans")
  }

  if (co2MalusAmount > 0) {
    summaryLines.push(`Malus CO2: ${formatter.format(co2MalusAmount)}`)
  }

  if (transportTaxAmount > 0) {
    summaryLines.push(`Taxe transport Y2: ${formatter.format(transportTaxAmount)}`)
  }

  summaryLines.push(`Taxes officielles: ${formatter.format(officialTaxes)}`)
  summaryLines.push(`Frais de service: ${formatter.format(serviceFee)}`)
  summaryLines.push(`Total estime: ${formatter.format(total)}`)
  summaryLines.push(`Montant à payer en ligne: ${formatter.format(serviceFee)}`)
  summaryLines.push(`Taxes officielles à régler plus tard par virement: ${formatter.format(officialTaxes)}`)

  if (disclaimer) {
    summaryLines.push(disclaimer)
  }

  return {
    officialTaxes,
    serviceFee,
    total,
    breakdown: {
      regionalTax: regionalTaxAmount,
      transportTax: transportTaxAmount,
      co2Malus: co2MalusAmount,
      managementTax,
      deliveryFee,
    },
    labels,
    reducedRegionalTaxApplied,
    disclaimer,
    summary: summaryLines.join("\n"),
  }
}

export function formatEuro(value: number) {
  return formatter.format(value)
}

export function getCarteGriseRegionTax(regionCode: number, asOfDate: Date) {
  const baseTax = carteGriseRegionalTaxes[String(regionCode)]
  if (!baseTax) {
    return null
  }

  const override = regionTaxOverrides.find((item) => {
    if (item.regionCode !== regionCode) return false
    const effectiveDate = new Date(`${item.effectiveDate}T00:00:00+02:00`)
    return asOfDate >= effectiveDate
  })

  if (!override) {
    return baseTax
  }

  return {
    ...baseTax,
    horsePowerTax: override.horsePowerTax,
  }
}

function shouldApplyCo2Malus(
  input: CarteGriseSimulationInput,
  vehicleType: (typeof carteGriseVehicleTypes)[number],
  energy: (typeof carteGriseEnergies)[number],
) {
  if (energy.isZeroEmission) {
    return false
  }

  if (!vehicleType.supportsCo2Malus) {
    if (vehicleType.id !== "2") {
      return false
    }

    return input.ctteHasFiveSeats === true && input.ctteBodyCode === "pickup-be"
  }

  return true
}

function getZeroEmissionRegionalTaxReductionRate(
  regionTax: NonNullable<ReturnType<typeof getCarteGriseRegionTax>>,
  energy: (typeof carteGriseEnergies)[number],
) {
  if (!energy.isZeroEmission) {
    return 0
  }

  return regionTax.zeroEmissionExemptionRate
}

function isOlderThanTenYears(firstRegistrationDate: string | undefined, asOfDate: Date) {
  if (!firstRegistrationDate) {
    throw new Error("La date de 1re immatriculation est requise pour l'occasion.")
  }

  const registrationDate = new Date(`${firstRegistrationDate}T00:00:00`)
  if (Number.isNaN(registrationDate.getTime())) {
    throw new Error("La date de 1re immatriculation est invalide.")
  }

  const tenYearsLater = new Date(registrationDate)
  tenYearsLater.setFullYear(tenYearsLater.getFullYear() + 10)

  return asOfDate >= tenYearsLater
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function getCo2MalusAmount(co2Rate: number) {
  const bracket = carteGriseCo2Malus2026.find((item) => co2Rate >= item.min && co2Rate <= item.max)
  return bracket?.amount ?? 0
}
