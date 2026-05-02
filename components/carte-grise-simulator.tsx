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
import { formatServicePrice, serviceConfigs } from "@/lib/config/services"
import { trackEvent } from "@/lib/analytics"

export type FixedPriceService =
  | "cpi-ww"
  | "changement-adresse"
  | "declaration-achat"
  | "cession"
  | "quitus-fiscal"
  | "carte-grise-finale-voiture-importee"
  | "lever-immobilisation"
  | "duplicata-carte-grise"
  | "succession-heritage"
  | "transformation-2-5-places"

export type SimulatorProduct = "carte-grise" | FixedPriceService
type PrimaryProductChoice = SimulatorProduct | "autre"
export type SimulatorSelection = { targetId?: string; product: SimulatorProduct; demarche?: CarteGriseDemarche }

type ProductOption = {
  value: SimulatorProduct
  label: string
  serviceType: string
  fixedPrice?: number
}

type OtherGroupOption = {
  value: "autre"
  label: string
}

const mainProductOptions: ProductOption[] = [
  { value: "carte-grise", label: "Carte grise / changement de titulaire", serviceType: serviceConfigs["carte-grise"].serviceType },
  { value: "duplicata-carte-grise", label: "Duplicata", serviceType: serviceConfigs["duplicata-carte-grise"].serviceType, fixedPrice: serviceConfigs["duplicata-carte-grise"].amountCents / 100 },
  { value: "changement-adresse", label: "Changement d'adresse", serviceType: serviceConfigs["changement-adresse"].serviceType, fixedPrice: serviceConfigs["changement-adresse"].amountCents / 100 },
  { value: "cpi-ww", label: "CPI WW / véhicule importé", serviceType: serviceConfigs["cpi-ww-standard"].serviceType, fixedPrice: serviceConfigs["cpi-ww-standard"].amountCents / 100 },
  { value: "quitus-fiscal", label: "Quitus fiscal", serviceType: serviceConfigs["quitus-fiscal"].serviceType, fixedPrice: serviceConfigs["quitus-fiscal"].amountCents / 100 },
]

const otherProductOptions: ProductOption[] = [
  {
    value: "lever-immobilisation",
    label: serviceConfigs["lever-immobilisation"].shortTitle,
    serviceType: serviceConfigs["lever-immobilisation"].serviceType,
    fixedPrice: serviceConfigs["lever-immobilisation"].amountCents / 100,
  },
  {
    value: "succession-heritage",
    label: serviceConfigs["succession-heritage"].shortTitle,
    serviceType: serviceConfigs["succession-heritage"].serviceType,
    fixedPrice: serviceConfigs["succession-heritage"].amountCents / 100,
  },
  {
    value: "transformation-2-5-places",
    label: serviceConfigs["transformation-2-5-places"].shortTitle,
    serviceType: serviceConfigs["transformation-2-5-places"].serviceType,
    fixedPrice: serviceConfigs["transformation-2-5-places"].amountCents / 100,
  },
]

const primaryProductOptions: Array<ProductOption | OtherGroupOption> = [
  ...mainProductOptions,
  { value: "autre", label: "Autre démarche" },
]

const productOptions: ProductOption[] = [...mainProductOptions, ...otherProductOptions]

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
  const [step, setStep] = useState<1 | 2>(1)
  const [product, setProduct] = useState<PrimaryProductChoice>("carte-grise")
  const [otherProduct, setOtherProduct] = useState<SimulatorProduct | "">("")
  const [departmentCode, setDepartmentCode] = useState("")
  const [vehicleTypeId, setVehicleTypeId] = useState("")
  const [energyId, setEnergyId] = useState("")
  const [fiscalHorsepower, setFiscalHorsepower] = useState("")
  const [vehicleCondition, setVehicleCondition] = useState<CarteGriseDemarche>("used-france")
  const [firstRegistrationDate, setFirstRegistrationDate] = useState("")
  const [result, setResult] = useState<null | { total: number; serviceType: string; summary: string; detail: string }>(null)
  const [error, setError] = useState("")

  const selectedProductValue = product === "autre" ? otherProduct : product
  const selectedProduct = productOptions.find((item) => item.value === selectedProductValue) || productOptions[0]
  const isCarteGrise = selectedProductValue === "carte-grise"
  const canContinue = product === "autre" ? Boolean(otherProduct) : Boolean(product)
  const canCalculate = isCarteGrise
    ? Boolean(departmentCode && vehicleTypeId && energyId && fiscalHorsepower && (vehicleCondition === "new-france" || firstRegistrationDate))
    : Boolean(selectedProductValue)

  function markStarted() {
    if (!started) {
      setStarted(true)
      trackEvent("calculator_started")
    }
  }

  function goToStep2() {
    markStarted()
    if (!canContinue) return
    setStep(2)
    trackEvent("calculator_step_completed", { step: 1, product: selectedProduct.value })
  }

  function handleCalculate() {
    markStarted()
    setError("")
    setResult(null)

    try {
      if (!isCarteGrise) {
        const total = selectedProduct.fixedPrice || 0
        setResult({
          total,
          serviceType: selectedProduct.serviceType,
          detail: "Tarif de prestation Bureau Immatriculation",
          summary: [`Service: ${selectedProduct.serviceType}`, `Tarif TTC: ${formatEuro(total)}`].join("\n"),
        })
        trackEvent("calculator_completed", { product: selectedProduct.value })
        return
      }

      const estimate = calculateCarteGriseEstimate({
        demarche: vehicleCondition,
        departmentCode,
        vehicleTypeId,
        energyId,
        fiscalHorsepower: Number(fiscalHorsepower),
        firstRegistrationDate: vehicleCondition === "used-france" ? firstRegistrationDate : undefined,
      })

      setResult({
        total: estimate.total,
        serviceType: "Carte grise",
        detail: `${formatEuro(estimate.serviceFee)} de frais de prestation + ${formatEuro(estimate.officialTaxes)} de taxes et redevances estimées`,
        summary: estimate.summary,
      })
      trackEvent("calculator_completed", { product: selectedProduct.value, department: departmentCode })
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
          <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">Étape {step}/2</div>
        </div>

        {step === 1 ? (
          <div className="space-y-5">
            <h3 className="text-lg font-bold">Quelle démarche souhaitez-vous faire ?</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {primaryProductOptions.map((option) => (
                <ChoiceButton
                  key={option.value}
                  selected={product === option.value}
                  onClick={() => {
                    markStarted()
                    setProduct(option.value)
                    if (option.value !== "autre") {
                      setOtherProduct("")
                    }
                    setResult(null)
                  }}
                >
                  {option.label}
                </ChoiceButton>
              ))}
            </div>
            {product === "autre" ? (
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm font-bold text-blue-950">Quelle autre démarche souhaitez-vous faire ?</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {otherProductOptions.map((option) => (
                    <ChoiceButton
                      key={option.value}
                      selected={otherProduct === option.value}
                      onClick={() => {
                        markStarted()
                        setOtherProduct(option.value)
                        setResult(null)
                      }}
                    >
                      <span className="block">{option.label}</span>
                      {option.fixedPrice ? (
                        <span className="mt-1 block text-xs font-semibold text-slate-500">
                          Prix TTC {formatServicePrice(option.fixedPrice * 100)}
                        </span>
                      ) : null}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
            ) : null}
            <Button type="button" onClick={goToStep2} disabled={!canContinue} className="w-full">
              Continuer
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{isCarteGrise ? "Votre véhicule" : "Votre démarche"}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Les champs visibles servent à estimer le dossier. Vous pourrez demander un rappel si vous hésitez.
                </p>
              </div>
              <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                Modifier
              </Button>
            </div>

            {isCarteGrise ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Département" value={departmentCode} onChange={setDepartmentCode}>
                  <option value="">Ex. 69 - Rhône</option>
                  {carteGriseDepartments.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} - {item.label}
                    </option>
                  ))}
                </SelectField>
                <SelectField label="Type de véhicule" value={vehicleTypeId} onChange={setVehicleTypeId}>
                  <option value="">Ex. Voiture particulière</option>
                  {carteGriseVehicleTypes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </SelectField>
                <SelectField label="Énergie" value={energyId} onChange={setEnergyId}>
                  <option value="">Ex. Essence</option>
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
              </div>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                Cette démarche utilise un tarif de prestation fixe. Un conseiller pourra confirmer les documents adaptés à votre situation.
              </div>
            )}

            {error ? (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-3">
              <Button type="button" onClick={handleCalculate} disabled={!canCalculate} className="sm:col-span-2">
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
        )}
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
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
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
        {children}
      </select>
    </div>
  )
}
