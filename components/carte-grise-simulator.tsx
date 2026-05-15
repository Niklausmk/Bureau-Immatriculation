"use client"

import { type ReactNode, useState } from "react"
import { ArrowRight, Calculator, Phone } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { useOrderForm } from "@/components/order-form-provider"
import { PricingTransparency } from "@/components/pricing-transparency"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  carteGriseDepartments,
  carteGriseEnergies,
  carteGriseVehicleTypes,
} from "@/lib/carte-grise-reference"
import {
  type CarteGriseDemarche,
  calculateCarteGriseEstimate,
  formatEuro,
} from "@/lib/carte-grise-simulation"
import { trackEvent } from "@/lib/analytics"
import { formatServicePrice, serviceConfigs } from "@/lib/config/services"
import type { NormalizedServiceType } from "@/lib/service-pricing"

export type FixedPriceService = Exclude<NormalizedServiceType, "carte-grise" | "carte-grise-finale-voiture-importee">
export type SimulatorProduct = NormalizedServiceType
export type SimulatorSelection = { targetId?: string; product: SimulatorProduct; demarche?: CarteGriseDemarche }

type SimulatorJourney = "achat" | "import" | "perte" | "demenagement" | "vente" | "permis" | "autre"

type ProductOption = {
  value: SimulatorProduct
  label: string
  serviceType: string
  description: string
  fixedPrice?: number
  priceLabel?: string
}

type JourneyOption = {
  value: SimulatorJourney
  label: string
  description: string
}

const journeyOptions: JourneyOption[] = [
  {
    value: "achat",
    label: "J'achète un véhicule",
    description: "Changement de titulaire, carte grise ou achat professionnel.",
  },
  {
    value: "import",
    label: "J'importe un véhicule",
    description: "CPI WW, quitus fiscal, certificat de conformité ou carte grise définitive.",
  },
  {
    value: "vente",
    label: "Je vends / je cède",
    description: "Cession ou déclaration d'achat pour professionnels auto.",
  },
  {
    value: "perte",
    label: "Perte, vol ou détérioration",
    description: "Duplicata ou fiche d'identification du véhicule.",
  },
  {
    value: "demenagement",
    label: "Je change d'adresse",
    description: "Mise à jour de l'adresse sur la carte grise.",
  },
  {
    value: "permis",
    label: "Permis de conduire",
    description: "Examen, duplicata, renouvellement ou changement d'état civil.",
  },
  {
    value: "autre",
    label: "Autre situation",
    description: "Succession, immobilisation ou transformation du véhicule.",
  },
]

const serviceOptionKeys: SimulatorProduct[] = [
  "carte-grise",
  "permis-de-conduire",
  "declaration-achat",
  "cession",
  "cpi-ww-standard",
  "quitus-fiscal",
  "certificat-conformite-coc",
  "carte-grise-finale-voiture-importee",
  "duplicata-carte-grise",
  "fiche-identification-vehicule",
  "changement-adresse",
  "lever-immobilisation",
  "succession-heritage",
  "transformation-2-5-places",
]

const serviceJourneys: Record<SimulatorProduct, SimulatorJourney[]> = {
  "carte-grise": ["achat"],
  "permis-de-conduire": ["permis"],
  "declaration-achat": ["achat", "vente"],
  cession: ["vente"],
  "cpi-ww-standard": ["import"],
  "quitus-fiscal": ["import"],
  "certificat-conformite-coc": ["import"],
  "carte-grise-finale-voiture-importee": ["import"],
  "duplicata-carte-grise": ["perte"],
  "fiche-identification-vehicule": ["perte"],
  "changement-adresse": ["demenagement"],
  "lever-immobilisation": ["autre"],
  "succession-heritage": ["autre"],
  "transformation-2-5-places": ["autre"],
}

const productOptions: ProductOption[] = serviceOptionKeys.map((key) => {
  const config = serviceConfigs[key]

  return {
    value: key,
    label: config.title,
    serviceType: config.serviceType,
    description: config.description,
    fixedPrice: key === "carte-grise" || key === "carte-grise-finale-voiture-importee" ? undefined : config.amountCents / 100,
  }
})

function getProductPriceLabel(option: ProductOption) {
  if (option.priceLabel) return option.priceLabel
  if (option.value === "certificat-conformite-coc") return `À partir de ${formatServicePrice(serviceConfigs[option.value].amountCents)}`
  if (option.fixedPrice) return formatServicePrice(option.fixedPrice * 100)

  return `${formatServicePrice(serviceConfigs[option.value].amountCents)} + estimation`
}

const vehicleConditionOptions: Array<{ value: CarteGriseDemarche; label: string }> = [
  { value: "used-france", label: "Occasion" },
  { value: "new-france", label: "Neuf" },
]

export function CarteGriseSimulator({
  anchorId,
  showResultPricingTransparency = true,
}: {
  anchorId?: string
  showResultPricingTransparency?: boolean
}) {
  const { openOrderForm } = useOrderForm()
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [journey, setJourney] = useState<SimulatorJourney>("achat")
  const [product, setProduct] = useState<SimulatorProduct | "">("")
  const [departmentCode, setDepartmentCode] = useState("")
  const [serviceDepartmentCode, setServiceDepartmentCode] = useState("")
  const [vehicleTypeId, setVehicleTypeId] = useState("")
  const [energyId, setEnergyId] = useState("")
  const [fiscalHorsepower, setFiscalHorsepower] = useState("")
  const [co2Rate, setCo2Rate] = useState("")
  const [vehicleCondition, setVehicleCondition] = useState<CarteGriseDemarche>("used-france")
  const [firstRegistrationDate, setFirstRegistrationDate] = useState("")
  const [requestDetails, setRequestDetails] = useState("")
  const [result, setResult] = useState<null | { total: number; serviceType: string; summary: string; detail: string }>(null)
  const [error, setError] = useState("")

  const selectedJourney = journeyOptions.find((item) => item.value === journey) || journeyOptions[0]
  const filteredProducts = productOptions.filter((item) => serviceJourneys[item.value].includes(journey))
  const selectedProduct = productOptions.find((item) => item.value === product)
  const usesCarteGriseSimulator = selectedProduct?.value === "carte-grise" || selectedProduct?.value === "carte-grise-finale-voiture-importee"
  const isPermisConduire = selectedProduct?.value === "permis-de-conduire"
  const simulatorTotalSteps = step === 1 || !selectedProduct || usesCarteGriseSimulator ? 3 : 2
  const canContinueToService = Boolean(journey)
  const canContinueToDetails = Boolean(selectedProduct)
  const canSubmit = usesCarteGriseSimulator
    ? Boolean(
        departmentCode &&
          vehicleTypeId &&
          energyId &&
          fiscalHorsepower &&
          (vehicleCondition === "new-france" ? co2Rate : firstRegistrationDate),
      )
    : Boolean(selectedProduct)

  function markStarted() {
    if (!started) {
      setStarted(true)
      trackEvent("calculator_started")
    }
  }

  function chooseJourney(value: SimulatorJourney) {
    markStarted()
    setJourney(value)
    setProduct("")
    setResult(null)
    setError("")
  }

  function chooseProduct(value: SimulatorProduct) {
    markStarted()
    setProduct(value)
    setResult(null)
    setError("")
  }

  function goToStep2() {
    markStarted()
    if (!canContinueToService) return
    setStep(2)
    trackEvent("calculator_step_completed", { step: 1, journey })
  }

  function goToStep3() {
    markStarted()
    if (!selectedProduct) return
    setStep(3)
    trackEvent("calculator_step_completed", { step: 2, journey, product: selectedProduct.value })
  }

  function handleSubmit() {
    markStarted()
    setError("")
    setResult(null)

    if (!selectedProduct) {
      setError("Sélectionnez un service pour continuer.")
      return
    }

    try {
      if (!usesCarteGriseSimulator) {
        const total = selectedProduct.fixedPrice || 0
        const summary = [
          "Simulation formulaire homepage",
          `Contexte: ${selectedJourney.label}`,
          `Service: ${selectedProduct.serviceType}`,
          requestDetails ? `Précisions: ${requestDetails}` : null,
          `Tarif TTC: ${formatEuro(total)}`,
        ]
          .filter(Boolean)
          .join("\n")

        setResult({
          total,
          serviceType: selectedProduct.serviceType,
          detail: "Tarif de prestation Bureau Immatriculation",
          summary,
        })
        trackEvent("calculator_completed", { product: selectedProduct.value, journey })
        return
      }

      const estimate = calculateCarteGriseEstimate({
        demarche: vehicleCondition,
        departmentCode,
        vehicleTypeId,
        energyId,
        fiscalHorsepower: Number(fiscalHorsepower),
        co2Rate: vehicleCondition === "new-france" ? Number(co2Rate) : undefined,
        firstRegistrationDate: vehicleCondition === "used-france" ? firstRegistrationDate : undefined,
        serviceFee: serviceConfigs[selectedProduct.value].amountCents / 100,
      })

      const summary = [
        estimate.summary,
        `Contexte: ${selectedJourney.label}`,
        requestDetails ? `Précisions: ${requestDetails}` : null,
      ]
        .filter(Boolean)
        .join("\n")

      setResult({
        total: estimate.total,
        serviceType: selectedProduct.serviceType,
        detail: `${formatEuro(estimate.serviceFee)} de frais de prestation + ${formatEuro(estimate.officialTaxes)} de taxes et redevances estimées`,
        summary,
      })
      trackEvent("calculator_completed", { product: selectedProduct.value, journey, department: departmentCode })
    } catch (value) {
      setError(value instanceof Error ? value.message : "Impossible de calculer le tarif pour le moment.")
    }
  }

  function startOrder() {
    if (!result) return
    openOrderForm({ serviceType: result.serviceType, simulationSummary: result.summary })
  }

  return (
    <div id={anchorId} className="scroll-mt-28">
      <div className="rounded-lg bg-white p-5 text-slate-950 shadow-2xl ring-1 ring-slate-200 lg:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">Devis guidé</p>
            <h2 className="mt-1 text-2xl font-black">Calculer mon tarif</h2>
          </div>
          <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">
            Étape {step}/{simulatorTotalSteps}
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-5">
            <h3 className="text-lg font-bold">Quelle est votre situation ?</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {journeyOptions.map((option) => (
                <ChoiceButton
                  key={option.value}
                  selected={journey === option.value}
                  onClick={() => chooseJourney(option.value)}
                >
                  <span className="block">{option.label}</span>
                  <span className="mt-1 block text-xs font-medium leading-5 text-slate-500">{option.description}</span>
                </ChoiceButton>
              ))}
            </div>
            <Button type="button" onClick={goToStep2} disabled={!canContinueToService} className="w-full">
              Continuer
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">Choisissez votre service</h3>
                <p className="mt-1 text-sm text-slate-600">{selectedJourney.label}</p>
              </div>
              <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                Modifier
              </Button>
            </div>
            <div className="grid gap-3">
              {filteredProducts.map((option) => (
                <ChoiceButton
                  key={option.value}
                  selected={product === option.value}
                  onClick={() => chooseProduct(option.value)}
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span>{option.label}</span>
                    <span className="text-xs font-bold text-blue-700">
                      {getProductPriceLabel(option)}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs font-medium leading-5 text-slate-500">{option.description}</span>
                </ChoiceButton>
              ))}
            </div>
            <Button
              type="button"
              onClick={usesCarteGriseSimulator ? goToStep3 : handleSubmit}
              disabled={!canContinueToDetails}
              className="w-full"
            >
              {selectedProduct ? (usesCarteGriseSimulator ? "Continuer" : "Voir mon tarif") : "Continuer"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            {error ? (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            {selectedProduct && !usesCarteGriseSimulator && result ? (
              <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-5">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">Tarif</p>
                  <p className="mt-1 text-3xl font-black text-blue-950">{formatEuro(result.total)}</p>
                  <p className="mt-2 text-sm leading-6 text-blue-900">{result.detail}</p>
                </div>
                <Button type="button" onClick={startOrder} className="w-full">
                  Démarrer mon dossier
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{usesCarteGriseSimulator ? "Votre véhicule" : "Votre demande"}</h3>
                {selectedProduct ? (
                  <p className="mt-1 text-sm text-slate-600">{selectedProduct.label}</p>
                ) : null}
              </div>
              <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                Modifier
              </Button>
            </div>

            {usesCarteGriseSimulator ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label="Département"
                  value={departmentCode}
                  onChange={setDepartmentCode}
                  placeholder="Ex. 69 - Rhône"
                >
                  {carteGriseDepartments.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  label="Type de véhicule"
                  value={vehicleTypeId}
                  onChange={setVehicleTypeId}
                  placeholder="Ex. Voiture particulière"
                >
                  {carteGriseVehicleTypes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </SelectField>
                <SelectField label="Énergie" value={energyId} onChange={setEnergyId} placeholder="Ex. Essence">
                  {carteGriseEnergies.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </SelectField>
                <div className="space-y-2">
                  <Label htmlFor="fiscal-hp">Chevaux fiscaux</Label>
                  <Input
                    id="fiscal-hp"
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={fiscalHorsepower}
                    onChange={(event) => setFiscalHorsepower(event.target.value)}
                    placeholder="Ex. 6"
                  />
                  <p className="text-xs text-slate-500">Rubrique P.6 de la carte grise.</p>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Véhicule neuf ou occasion</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {vehicleConditionOptions.map((option) => (
                      <ChoiceButton
                        key={option.value}
                        selected={vehicleCondition === option.value}
                        onClick={() => setVehicleCondition(option.value)}
                      >
                        {option.label}
                      </ChoiceButton>
                    ))}
                  </div>
                </div>
                {vehicleCondition === "used-france" ? (
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="first-registration">Date de 1ère immatriculation</Label>
                    <Input
                      id="first-registration"
                      type="date"
                      value={firstRegistrationDate}
                      onChange={(event) => setFirstRegistrationDate(event.target.value)}
                    />
                  </div>
                ) : null}
                {vehicleCondition === "new-france" ? (
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="co2-rate">Taux CO2 en g/km</Label>
                    <Input
                      id="co2-rate"
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={co2Rate}
                      onChange={(event) => setCo2Rate(event.target.value)}
                      placeholder="Ex. 123"
                    />
                    <p className="text-xs text-slate-500">Information indiquée sur le certificat de conformité.</p>
                  </div>
                ) : null}
              </div>
            ) : isPermisConduire ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                Le permis de conduire est un produit a tarif fixe. Le choix precis du scenario se fera dans le formulaire de commande.
              </div>
            ) : (
              <div className="grid gap-4">
                <SelectField
                  label="Département"
                  value={serviceDepartmentCode}
                  onChange={setServiceDepartmentCode}
                  placeholder="Ex. 51 - Marne"
                >
                  {carteGriseDepartments.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </SelectField>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  Cette démarche utilise un tarif de prestation fixe. Un conseiller confirmera les documents adaptés à votre situation.
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="request-details">Précisions utiles</Label>
              <textarea
                id="request-details"
                value={requestDetails}
                onChange={(event) => setRequestDetails(event.target.value)}
                placeholder="Ex. véhicule acheté à l'étranger, dossier urgent, carte grise perdue..."
                className="min-h-24 w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              />
            </div>

            {error ? (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-3">
              <Button type="button" onClick={handleSubmit} disabled={!canSubmit} className="sm:col-span-2">
                <Calculator className="mr-2 h-4 w-4" />
                Voir mon tarif
              </Button>
              <CallbackButton
                source="calculator"
                eventName="calculator_callback_clicked"
                variant="outline"
                className="w-full"
              >
                <Phone className="mr-2 h-4 w-4" />
                Être rappelé
              </CallbackButton>
            </div>

            {result ? (
              <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-5">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">Estimation</p>
                  <p className="mt-1 text-3xl font-black text-blue-950">{formatEuro(result.total)}</p>
                  <p className="mt-2 text-sm leading-6 text-blue-900">{result.detail}</p>
                </div>
                {showResultPricingTransparency ? <PricingTransparency /> : null}
                <Button type="button" onClick={startOrder} className="w-full">
                  Démarrer mon dossier
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function ChoiceButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "min-h-12 rounded-md border px-4 py-3 text-left text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-700",
        selected ? "border-blue-700 bg-blue-50 text-blue-900" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300",
      ].join(" ")}
    >
      {children}
    </button>
  )
}

function SelectField({
  label,
  value,
  onChange,
  placeholder,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  children: ReactNode
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
      >
        <option value="" disabled hidden>
          {placeholder}
        </option>
        {children}
      </select>
    </div>
  )
}
