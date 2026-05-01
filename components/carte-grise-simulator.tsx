"use client"

import { type ReactNode, useEffect, useState } from "react"
import { ArrowRight, Calculator, CalendarRange, CarFront, Cloud, Fuel, MapPin, ReceiptText } from "lucide-react"

import { useOrderForm } from "@/components/order-form-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  carteGriseCtteBodyCodes,
  carteGriseDepartments,
  carteGriseEnergies,
  carteGriseVehicleTypes,
} from "@/lib/carte-grise-reference"
import {
  type CarteGriseDemarche,
  calculateCarteGriseEstimate,
  formatEuro,
} from "@/lib/carte-grise-simulation"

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
export type SimulatorSelection = { targetId?: string; product: SimulatorProduct; demarche?: CarteGriseDemarche }
type CarteGriseResult = ReturnType<typeof calculateCarteGriseEstimate>
type FixedPriceEstimateResult = {
  serviceLabel: string
  orderServiceType: string
  total: number
  labels: { energy: string }
  fiscalHorsepower: number
  disclaimer: string
  summary: string
}
type SimulatorResult =
  | { product: "carte-grise"; data: CarteGriseResult }
  | { product: "fixed-price"; data: FixedPriceEstimateResult }

const fixedPriceServices = [
  { value: "cpi-ww", label: "CPI WW Standard", orderServiceType: "CPI WW Standard", price: 99.95 },
  { value: "changement-adresse", label: "Changement d'adresse", orderServiceType: "Changement d'adresse", price: 19.95 },
  { value: "declaration-achat", label: "Declaration d'achat", orderServiceType: "Declaration d'achat", price: 19.95 },
  { value: "cession", label: "Cession de vehicule", orderServiceType: "Cession de vehicule", price: 19.95 },
  { value: "quitus-fiscal", label: "Quitus fiscal", orderServiceType: "Quitus fiscal", price: 39.95 },
  { value: "carte-grise-finale-voiture-importee", label: "Carte grise finale - voiture importée", orderServiceType: "Carte grise finale - voiture importée", price: 49.95 },
  { value: "lever-immobilisation", label: "Lever d'immobilisation", orderServiceType: "Lever d'immobilisation", price: 69.95 },
  { value: "duplicata-carte-grise", label: "Duplicata de carte grise", orderServiceType: "Duplicata de carte grise", price: 63.95 },
  { value: "succession-heritage", label: "Succession - heritage", orderServiceType: "Succession - heritage", price: 49.95 },
  { value: "transformation-2-5-places", label: "2 places a 5 places", orderServiceType: "2 places a 5 places", price: 59.95 },
] as const satisfies ReadonlyArray<{ value: FixedPriceService; label: string; orderServiceType: string; price: number }>

const fixedPriceServicesByValue = Object.fromEntries(fixedPriceServices.map((service) => [service.value, service])) as Record<
  FixedPriceService,
  (typeof fixedPriceServices)[number]
>

const simulatorProducts: { value: SimulatorProduct; label: string }[] = [
  { value: "carte-grise", label: "Carte grise" },
  ...fixedPriceServices.map(({ value, label }) => ({ value, label })),
]

const demarches: { value: CarteGriseDemarche; label: string }[] = [
  { value: "new-france", label: "Vehicule neuf achete en France" },
  { value: "used-france", label: "Vehicule d'occasion achete en France" },
]

function calculateFixedPriceEstimate(service: (typeof fixedPriceServices)[number], energyId: string, fiscalHorsepower: number) {
  const energy = carteGriseEnergies.find((item) => item.id === energyId)
  if (!energy) throw new Error("Energie introuvable.")
  const hp = Math.trunc(Number(fiscalHorsepower))
  if (!Number.isFinite(hp) || hp <= 0) throw new Error("La puissance fiscale doit etre superieure a 0.")
  const disclaimer = `Les caracteristiques renseignees servent a qualifier votre dossier. Le tarif ${service.label} reste fixe pour ce service.`
  return {
    serviceLabel: service.label,
    orderServiceType: service.orderServiceType,
    total: service.price,
    labels: { energy: energy.label },
    fiscalHorsepower: hp,
    disclaimer,
    summary: ["Simulation du service", `Service: ${service.orderServiceType}`, `Energie: ${energy.label}`, `CV fiscaux: ${hp}`, `Tarif TTC: ${formatEuro(service.price)}`, disclaimer].join("\n"),
  } satisfies FixedPriceEstimateResult
}

export function CarteGriseSimulator({ anchorId }: { anchorId?: string }) {
  const { openOrderForm } = useOrderForm()
  const [product, setProduct] = useState<SimulatorProduct>("carte-grise")
  const [demarche, setDemarche] = useState<CarteGriseDemarche | "">("")
  const [departmentCode, setDepartmentCode] = useState("")
  const [vehicleTypeId, setVehicleTypeId] = useState("")
  const [ctteHasFiveSeats, setCtteHasFiveSeats] = useState<"" | "yes" | "no">("")
  const [ctteBodyCode, setCtteBodyCode] = useState("")
  const [energyId, setEnergyId] = useState("")
  const [fiscalHorsepower, setFiscalHorsepower] = useState("")
  const [co2Rate, setCo2Rate] = useState("")
  const [firstRegistrationDate, setFirstRegistrationDate] = useState("")
  const [result, setResult] = useState<SimulatorResult | null>(null)
  const [error, setError] = useState("")

  const isCarteGrise = product === "carte-grise"
  const isUsedVehicle = demarche === "used-france"
  const isNewVehicle = demarche === "new-france"
  const isCtteVehicle = vehicleTypeId === "2"
  const selectedVehicleType = carteGriseVehicleTypes.find((item) => item.id === vehicleTypeId)
  const selectedEnergy = carteGriseEnergies.find((item) => item.id === energyId)
  const needsFiscalHorsepower = selectedVehicleType?.fixedOfficialTaxes === undefined
  const ctteDetailsReady = !isCtteVehicle || (ctteHasFiveSeats && ctteBodyCode)
  const cttePickupTourism = isCtteVehicle && ctteHasFiveSeats === "yes" && ctteBodyCode === "pickup-be"
  const needsCo2Rate =
    isNewVehicle && !selectedEnergy?.isZeroEmission && Boolean(selectedVehicleType?.supportsCo2Malus || cttePickupTourism)
  const canCalculate = isCarteGrise
    ? Boolean(demarche && departmentCode && vehicleTypeId && ctteDetailsReady && energyId && (!needsFiscalHorsepower || fiscalHorsepower) && (!needsCo2Rate || co2Rate) && (!isUsedVehicle || firstRegistrationDate))
    : Boolean(energyId && fiscalHorsepower)

  function reset() {
    setResult(null)
    setError("")
  }

  function resetAll(nextProduct: SimulatorProduct, nextDemarche: CarteGriseDemarche | "" = "") {
    setProduct(nextProduct)
    setDemarche(nextDemarche)
    setDepartmentCode("")
    setVehicleTypeId("")
    setCtteHasFiveSeats("")
    setCtteBodyCode("")
    setEnergyId("")
    setFiscalHorsepower("")
    setCo2Rate("")
    setFirstRegistrationDate("")
    reset()
  }

  function handleCalculate() {
    if (!canCalculate) return
    try {
      if (isCarteGrise) {
        setResult({
          product: "carte-grise",
          data: calculateCarteGriseEstimate({
            demarche: demarche as CarteGriseDemarche,
            departmentCode,
            vehicleTypeId,
            energyId,
            fiscalHorsepower: needsFiscalHorsepower ? Number(fiscalHorsepower) : undefined,
            co2Rate: needsCo2Rate ? Number(co2Rate) : undefined,
            firstRegistrationDate: isUsedVehicle ? firstRegistrationDate : undefined,
            ctteHasFiveSeats: isCtteVehicle ? ctteHasFiveSeats === "yes" : undefined,
            ctteBodyCode: isCtteVehicle ? ctteBodyCode : undefined,
          }),
        })
      } else {
        setResult({ product: "fixed-price", data: calculateFixedPriceEstimate(fixedPriceServicesByValue[product], energyId, Number(fiscalHorsepower)) })
      }
      setError("")
    } catch (value) {
      setResult(null)
      setError(value instanceof Error ? value.message : "Impossible de calculer le tarif pour le moment.")
    }
  }

  useEffect(() => {
    function handleShortcutSelection(event: Event) {
      const customEvent = event as CustomEvent<SimulatorSelection>
      if (customEvent.detail.targetId && anchorId && customEvent.detail.targetId !== anchorId) return
      resetAll(customEvent.detail.product, customEvent.detail.product === "carte-grise" ? customEvent.detail.demarche ?? "" : "")
    }
    window.addEventListener("bureau:simulator-select", handleShortcutSelection as EventListener)
    return () => window.removeEventListener("bureau:simulator-select", handleShortcutSelection as EventListener)
  }, [anchorId])

  const carteGriseResult = result?.product === "carte-grise" ? result.data : null
  const fixedPriceResult = result?.product === "fixed-price" ? result.data : null

  return (
    <div id={anchorId} className="scroll-mt-28 pt-8">
      <div className="mx-auto max-w-[1480px] rounded-[28px] bg-[#1c56a5]/95 p-4 shadow-[0_28px_60px_rgba(8,47,107,0.45)] backdrop-blur-md sm:p-5 lg:p-6">
        <div className="space-y-4 lg:space-y-5">
          <div className={`grid gap-4 md:grid-cols-2 ${isCarteGrise ? "xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,1.15fr)]" : "xl:grid-cols-4"}`}>
            <Field label="Service"><SelectBox value={product} onValueChange={(value) => resetAll(value as SimulatorProduct)} icon={<CarFront className="h-4 w-4" />} placeholder="" items={simulatorProducts} /></Field>
            {isCarteGrise ? <Field label="Demarche"><SelectBox value={demarche} onValueChange={(value) => { setDemarche(value as CarteGriseDemarche); setCo2Rate(""); setFirstRegistrationDate(""); reset() }} icon={<ReceiptText className="h-4 w-4" />} placeholder="Vehicule neuf ou occasion" items={demarches} /></Field> : null}
            {isCarteGrise ? <Field label="Type de vehicule"><SelectBox value={vehicleTypeId} onValueChange={(value) => { setVehicleTypeId(value); setCtteHasFiveSeats(""); setCtteBodyCode(""); setCo2Rate(""); setFiscalHorsepower(""); reset() }} icon={<CarFront className="h-4 w-4" />} placeholder="Genre du vehicule" items={carteGriseVehicleTypes.map(({ id, label }) => ({ value: id, label }))} /></Field> : null}
            {isCarteGrise ? <Field label="Departement"><SelectBox value={departmentCode} onValueChange={(value) => { setDepartmentCode(value); reset() }} icon={<MapPin className="h-4 w-4" />} placeholder="Departement" items={carteGriseDepartments.map(({ code, label }) => ({ value: code, label }))} /></Field> : null}
            {!isCarteGrise ? <Field label="Chevaux fiscaux" hint="Cette information aide a prequalifier votre dossier.">
              <label className="relative flex h-14 w-full overflow-hidden rounded-2xl border border-white/70 bg-white shadow-lg">
                <div className="flex w-14 shrink-0 items-center justify-center bg-[#1b57a5] text-xs font-semibold tracking-[0.35em] text-white">FR</div>
                <Input type="number" min="1" step="1" inputMode="numeric" placeholder="CV fiscaux" value={fiscalHorsepower} onChange={(event) => { setFiscalHorsepower(event.target.value); reset() }} className="h-full rounded-none border-0 bg-white px-4 text-center text-lg font-bold tracking-[0.12em] text-slate-700 shadow-none focus-visible:ring-0" />
              </label>
            </Field> : null}
          </div>

          <div className={`grid gap-4 md:grid-cols-2 ${isCarteGrise ? (isCtteVehicle ? "xl:grid-cols-6" : "xl:grid-cols-4") : "xl:grid-cols-3"}`}>
            {isCarteGrise && isCtteVehicle ? <Field label="5 places ou plus" hint="Question Service-Public pour les CTTE / N1."><SelectBox value={ctteHasFiveSeats} onValueChange={(value) => { setCtteHasFiveSeats(value as "yes" | "no"); setCo2Rate(""); reset() }} icon={<CarFront className="h-4 w-4" />} placeholder="Rubrique S.1" items={[{ value: "yes", label: "Oui, 5 places ou plus" }, { value: "no", label: "Non" }]} translucent /></Field> : null}
            {isCarteGrise && isCtteVehicle ? <Field label="Code carrosserie" hint="Le pick-up BE avec 5 places ou plus peut relever du malus CO2."><SelectBox value={ctteBodyCode} onValueChange={(value) => { setCtteBodyCode(value); setCo2Rate(""); reset() }} icon={<CarFront className="h-4 w-4" />} placeholder="Code CE" items={carteGriseCtteBodyCodes.map(({ id, label }) => ({ value: id, label }))} translucent /></Field> : null}
            <Field label="Energie"><SelectBox value={energyId} onValueChange={(value) => { setEnergyId(value); reset() }} icon={<Fuel className="h-4 w-4" />} placeholder="Choisir l'energie du vehicule" items={carteGriseEnergies.map(({ id, label }) => ({ value: id, label }))} translucent /></Field>
            {isCarteGrise ? (
              isNewVehicle ? (
                <Field label="Taux CO2" hint={needsCo2Rate ? "Renseigner la valeur V.7 quand le malus s'applique." : "Non requis pour ce type dans ce simulateur."}>
                  <div className="rounded-2xl border border-white/20 bg-white/12 p-1"><div className="flex h-14 items-center gap-3 rounded-xl bg-white/95 px-4"><Cloud className="h-4 w-4 text-[#11438e]" /><Input type="number" min="0" step="1" inputMode="numeric" placeholder={needsCo2Rate ? "Taux CO2 (g/km)" : "Non requis"} value={co2Rate} onChange={(event) => { setCo2Rate(event.target.value); reset() }} disabled={!needsCo2Rate} className="h-full border-0 bg-transparent px-0 text-sm font-semibold text-[#11438e] shadow-none focus-visible:ring-0 disabled:text-slate-400" /></div></div>
                </Field>
              ) : (
                <Field label="1re immatriculation" hint={isUsedVehicle ? "" : "Demandee uniquement pour un vehicule d'occasion."}>
                  {isUsedVehicle ? <div className="rounded-2xl border border-white/20 bg-white/12 p-1"><div className="flex h-14 items-center gap-3 rounded-xl bg-white/95 px-4"><CalendarRange className="h-4 w-4 text-[#11438e]" /><Input type="date" value={firstRegistrationDate} onChange={(event) => { setFirstRegistrationDate(event.target.value); reset() }} className="h-full border-0 bg-transparent px-0 text-sm font-semibold text-[#11438e] shadow-none focus-visible:ring-0" /></div></div> : <div className="flex h-14 items-center rounded-2xl border border-white/20 bg-white/10 px-4 text-sm text-white/85"><CalendarRange className="mr-3 h-4 w-4 shrink-0 text-blue-100" /><span>Demandee uniquement pour un vehicule d'occasion.</span></div>}
                </Field>
              )
            ) : null}
            {isCarteGrise && needsFiscalHorsepower ? <Field label="Chevaux fiscaux" hint="Rubrique P.6.">
              <label className="relative flex h-14 w-full overflow-hidden rounded-2xl border border-white/70 bg-white shadow-lg">
                <div className="flex w-14 shrink-0 items-center justify-center bg-[#1b57a5] text-xs font-semibold tracking-[0.35em] text-white">FR</div>
                <Input type="number" min="1" step="1" inputMode="numeric" placeholder="CV fiscaux" value={fiscalHorsepower} onChange={(event) => { setFiscalHorsepower(event.target.value); reset() }} className="h-full rounded-none border-0 bg-white px-4 text-center text-lg font-bold tracking-[0.12em] text-slate-700 shadow-none focus-visible:ring-0" />
              </label>
            </Field> : null}
            <Field label="" hint=""><Button type="button" onClick={handleCalculate} disabled={!canCalculate} className="h-14 w-full rounded-2xl bg-[#f7a427] px-5 text-sm font-extrabold uppercase tracking-wide text-white shadow-lg transition-transform duration-300 hover:scale-[1.01] hover:bg-[#ffb03d] disabled:scale-100 disabled:bg-[#d5dbe7] disabled:text-slate-500"><Calculator className="mr-2 h-5 w-5" />Calculer le tarif</Button></Field>
          </div>
        </div>
      </div>

      {(result || error) && <div className="mx-auto mt-4 max-w-4xl rounded-[28px] border border-white/15 bg-white/12 p-5 text-left shadow-xl backdrop-blur-md">
        {error ? <p className="text-sm font-medium text-rose-100">{error}</p> : carteGriseResult ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm uppercase tracking-[0.3em] text-blue-100">Estimation carte grise</p><h3 className="text-2xl font-bold text-white">{carteGriseResult.labels.demarche} - {carteGriseResult.labels.department}</h3></div><div className="rounded-2xl bg-white/15 px-4 py-3 text-white"><p className="text-xs uppercase tracking-[0.25em] text-blue-100">Total estime</p><p className="text-3xl font-black">{formatEuro(carteGriseResult.total)}</p></div></div>
            <div className="grid gap-3 rounded-2xl bg-white p-4 text-slate-900 sm:grid-cols-3"><Metric title="Taxes et redevances officielles" value={formatEuro(carteGriseResult.officialTaxes)} note="Estimation des taxes a regler plus tard par virement, apres validation du dossier." /><Metric title="Frais de service" value={formatEuro(carteGriseResult.serviceFee)} note="Montant a payer en ligne aujourd'hui pour l'accompagnement Bureau Immatriculation." /><Metric title="Total estime" value={formatEuro(carteGriseResult.total)} note="Estimation globale: taxes officielles + frais de service." dark /></div>
            <div className="flex flex-col gap-3 text-sm text-white/90"><p>Type selectionne: <span className="font-semibold text-white">{carteGriseResult.labels.vehicleType}</span></p><p>Energie selectionnee: <span className="font-semibold text-white">{carteGriseResult.labels.energy}</span></p>{isNewVehicle && needsCo2Rate ? <p>Taux CO2 retenu: <span className="font-semibold text-white">{co2Rate} g/km</span></p> : null}{carteGriseResult.breakdown.transportTax > 0 ? <p>Taxe transport Y2 incluse: <span className="font-semibold text-white">{formatEuro(carteGriseResult.breakdown.transportTax)}</span></p> : null}{carteGriseResult.breakdown.co2Malus > 0 ? <p>Malus CO2 inclus dans le calcul: <span className="font-semibold text-white">{formatEuro(carteGriseResult.breakdown.co2Malus)}</span></p> : null}{carteGriseResult.reducedRegionalTaxApplied ? <p>La reduction de 50 % sur la taxe regionale pour un vehicule de plus de 10 ans a ete appliquee.</p> : null}{carteGriseResult.disclaimer ? <p className="rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-3 text-amber-50">{carteGriseResult.disclaimer}</p> : null}</div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-blue-100">Au paiement en ligne, vous reglez uniquement nos frais de service. Les taxes officielles estimees seront reglees plus tard par virement, apres validation du dossier.</p><Button type="button" onClick={() => openOrderForm({ serviceType: "Carte Grise", simulationSummary: carteGriseResult.summary })} className="h-12 rounded-xl bg-white px-6 text-base font-bold text-[#11438e] hover:bg-blue-50">Commander ma carte grise<ArrowRight className="ml-2 h-5 w-5" /></Button></div>
          </div>
        ) : fixedPriceResult ? (
          <div className="space-y-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm uppercase tracking-[0.3em] text-blue-100">Tarif du service</p><h3 className="text-2xl font-bold text-white">{fixedPriceResult.serviceLabel}</h3></div><div className="rounded-2xl bg-white/15 px-4 py-3 text-white"><p className="text-xs uppercase tracking-[0.25em] text-blue-100">Tarif TTC</p><p className="text-3xl font-black">{formatEuro(fixedPriceResult.total)}</p></div></div><div className="grid gap-3 rounded-2xl bg-white p-4 text-slate-900 sm:grid-cols-3"><Metric title="Energie" value={fixedPriceResult.labels.energy} note="Information conservee pour preparer votre dossier avant depot." /><Metric title="Chevaux fiscaux" value={`${fixedPriceResult.fiscalHorsepower} CV`} note="Donnee recueillie pour qualifier votre dossier, sans impact sur le prix." /><Metric title="Tarif fixe TTC" value={formatEuro(fixedPriceResult.total)} note="Prix identique pour chaque demande de ce service." dark /></div><p className="rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-50">{fixedPriceResult.disclaimer}</p><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-blue-100">Le montant affiche correspond au tarif actuel du service, confirme lors de la prise en charge.</p><Button type="button" onClick={() => openOrderForm({ serviceType: fixedPriceResult.orderServiceType, simulationSummary: fixedPriceResult.summary })} className="h-12 rounded-xl bg-white px-6 text-base font-bold text-[#11438e] hover:bg-blue-50">Commander ce service<ArrowRight className="ml-2 h-5 w-5" /></Button></div></div>
        ) : null}
      </div>}
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <div className="grid min-w-0 min-h-[122px] grid-rows-[18px_56px_40px] gap-1.5"><p className="px-1 text-left text-[11px] font-semibold uppercase leading-none tracking-[0.22em] text-blue-100">{label || "\u00a0"}</p>{children}<p className="px-1 text-left text-[11px] leading-4 text-blue-100/90">{hint || "\u00a0"}</p></div>
}

function SelectBox({ value, onValueChange, icon, placeholder, items, translucent = false }: { value: string; onValueChange: (value: string) => void; icon: ReactNode; placeholder: string; items: { value: string; label: string }[]; translucent?: boolean }) {
  const shell = translucent ? "min-w-0 rounded-2xl border border-white/20 bg-white/12 p-1" : "min-w-0 rounded-2xl bg-white p-1 shadow-lg"
  const trigger = translucent ? "h-14 w-full min-w-0 rounded-xl border-0 bg-white/95 px-4 py-0 text-left text-sm font-semibold leading-none text-[#11438e] shadow-none focus-visible:ring-[#8ec5ff]" : "h-14 w-full min-w-0 rounded-xl border-0 bg-white px-4 py-0 text-left text-[15px] font-semibold leading-none text-[#11438e] shadow-none focus-visible:ring-[#8ec5ff]"
  return <div className={shell}><Select value={value} onValueChange={onValueChange}><SelectTrigger className={trigger}><span className="flex h-full min-w-0 flex-1 items-center gap-3 pb-px"><span className="flex h-full shrink-0 items-center text-[#11438e]">{icon}</span><span className="flex min-w-0 flex-1 items-center"><SelectValue className="min-w-0 truncate leading-none" placeholder={placeholder} /></span></span></SelectTrigger><SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div>
}

function Metric({ title, value, note, dark = false }: { title: string; value: string; note: string; dark?: boolean }) {
  const cls = dark ? "rounded-2xl bg-[#11438e] p-4 text-white" : "rounded-2xl bg-slate-50 p-4"
  const titleCls = dark ? "text-blue-100" : "text-slate-500"
  const noteCls = dark ? "text-blue-100" : "text-slate-500"
  return <div className={cls}><p className={`text-xs font-semibold uppercase tracking-[0.24em] ${titleCls}`}>{title}</p><p className="mt-2 text-2xl font-black">{value}</p><p className={`mt-2 text-xs ${noteCls}`}>{note}</p></div>
}
