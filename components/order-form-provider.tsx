"use client"

import type { ChangeEvent, ComponentProps, FormEvent, ReactNode } from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import {
  BadgeCheck,
  CarFront,
  CreditCard,
  FileBadge2,
  FileCheck2,
  Home,
  IdCard,
  Info,
  ReceiptText,
  ShieldCheck,
  Upload,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ORDER_SUBMIT_ATTEMPT_STORAGE_KEY, reportClientDiagnostic } from "@/components/client-error-reporter"
import { useToast } from "@/hooks/use-toast"
import {
  COC_NON_ORDERABLE_MESSAGE,
  cocBrandOptions,
  cocCountryOptions,
  evaluateCocEligibility,
  formatCocPrice,
  getCocModelOptions,
  getCocRequiredDocuments,
  type CocDocumentKey,
  type CocModifiedAnswer,
  type CocOriginEuAnswer,
  type CocVehicleType,
} from "@/lib/coc-pricing"
import {
  COC_UPLOAD_ACCEPT,
  ORDER_UPLOAD_ACCEPT,
  ORDER_UPLOAD_FORMATS_LABEL,
  validateSelectedCocUploadFile,
  validateSelectedUploadFile,
} from "@/lib/upload-formats"

type OrderFormContextValue = {
  openOrderForm: (config?: string | { serviceType?: string; simulationSummary?: string }) => void
}

type DocumentDefinition = {
  name: string
  label: string
}

type DocumentMeta = {
  hint: string
  icon: LucideIcon
}

type UploadCard =
  | { type: "single"; document: DocumentDefinition }
  | { type: "group"; id: string; label: string; meta: DocumentMeta; documents: [DocumentDefinition, DocumentDefinition] }

type MissingRequiredUpload = {
  documentKey?: string
  documentGroupKey?: string
  label: string
  description: string
}

type SubmitErrorTarget =
  | { type: "field"; id: string }
  | { type: "question"; id: string }
  | { type: "document"; id: string }
  | { type: "documentGroup"; id: string }

type SubmitError = {
  title: string
  description: string
  target?: SubmitErrorTarget
}

type FormControlElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
type PermisScenario = "" | "examen" | "duplicata" | "renouvellement" | "etat-civil" | "annulation-suspension"

const ORDER_DRAFT_SESSION_STORAGE_KEY = "bureau-immatriculation.orderDraftSessionId"
const ORDER_DRAFT_ID_STORAGE_KEY = "bureau-immatriculation.orderDraftId"

const permisScenarioOptions: Array<{ value: Exclude<PermisScenario, "">; label: string; help: string }> = [
  {
    value: "examen",
    label: "Suite à la réussite de l'examen",
    help: "CEPC, e-photo et justificatifs selon votre situation.",
  },
  {
    value: "duplicata",
    label: "Duplicata en cas de perte ou de vol",
    help: "Déclaration de perte ou de vol, et timbre fiscal si applicable.",
  },
  {
    value: "renouvellement",
    label: "Renouvellement 3 volets ou permis détérioré",
    help: "Ancien permis ou permis détérioré en votre possession.",
  },
  {
    value: "etat-civil",
    label: "Changement d'état civil",
    help: "Acte de naissance, acte de mariage, jugement de divorce, etc.",
  },
  {
    value: "annulation-suspension",
    label: "Suite à annulation, suspension ou invalidation",
    help: "Décision administrative ou judiciaire, examens et justificatifs selon le cas.",
  },
]

function createBrowserId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

const OrderFormContext = createContext<OrderFormContextValue | null>(null)

export function OrderFormProvider({ children }: { children: ReactNode }) {
  const MAX_TOTAL_UPLOAD_BYTES = 45 * 1024 * 1024
  const [open, setOpen] = useState(false)
  const [serviceType, setServiceType] = useState("")
  const [simulationSummary, setSimulationSummary] = useState("")
  const [hostedByThirdParty, setHostedByThirdParty] = useState<"" | "oui" | "non">("")
  const [vehicleBoughtFromProfessional, setVehicleBoughtFromProfessional] = useState<"" | "oui" | "non">("")
  const [isAutomotiveProfessional, setIsAutomotiveProfessional] = useState<"" | "oui" | "non">("")
  const [companyApplicant, setCompanyApplicant] = useState<"" | "oui" | "non">("")
  const [permisScenario, setPermisScenario] = useState<PermisScenario>("")
  const [hasExistingCoc, setHasExistingCoc] = useState<"" | "oui" | "non">("")
  const [hasExistingWw, setHasExistingWw] = useState<"" | "oui" | "non">("")
  const [wantsBundledWw, setWantsBundledWw] = useState<"" | "oui" | "non">("")
  const [cocBrand, setCocBrand] = useState("")
  const [cocModel, setCocModel] = useState("")
  const [cocYear, setCocYear] = useState("")
  const [cocCountry, setCocCountry] = useState("")
  const [cocVehicleType, setCocVehicleType] = useState<CocVehicleType>("")
  const [cocOriginEu, setCocOriginEu] = useState<CocOriginEuAnswer>("")
  const [cocModified, setCocModified] = useState<CocModifiedAnswer>("")
  const [cocVin, setCocVin] = useState("")
  const [cocForeignPlate, setCocForeignPlate] = useState("")
  const [selectedFiles, setSelectedFiles] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [submissionStage, setSubmissionStage] = useState<"idle" | "uploading" | "checkout">("idle")
  const [checkoutUrl, setCheckoutUrl] = useState("")
  const [showCheckoutFallback, setShowCheckoutFallback] = useState(false)
  const [submitError, setSubmitError] = useState<SubmitError | null>(null)
  const { toast } = useToast()
  const formRef = useRef<HTMLFormElement | null>(null)
  const submitErrorRef = useRef<HTMLDivElement | null>(null)
  const draftAutosaveTimerRef = useRef<number | null>(null)
  const lastDraftPayloadRef = useRef("")
  const draftSessionIdRef = useRef("")
  const [draftOrderId, setDraftOrderId] = useState("")

  useEffect(() => {
    return () => {
      if (draftAutosaveTimerRef.current) {
        window.clearTimeout(draftAutosaveTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!open) return
    scheduleDraftAutosave()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, serviceType, simulationSummary, hostedByThirdParty, vehicleBoughtFromProfessional, isAutomotiveProfessional, companyApplicant, permisScenario, hasExistingCoc, hasExistingWw, wantsBundledWw, cocBrand, cocModel, cocYear, cocCountry, cocVehicleType, cocOriginEu, cocModified, cocVin, cocForeignPlate])

  const resetDialogState = useCallback(() => {
    setOpen(false)
    setLoading(false)
    setUploadProgress(0)
    setSubmissionStage("idle")
    setCheckoutUrl("")
    setShowCheckoutFallback(false)
    setSubmitError(null)
    setServiceType("")
    setSimulationSummary("")
    setHostedByThirdParty("")
    setVehicleBoughtFromProfessional("")
    setIsAutomotiveProfessional("")
    setCompanyApplicant("")
    setPermisScenario("")
    setHasExistingCoc("")
    setHasExistingWw("")
    setWantsBundledWw("")
    resetCocState()
    setSelectedFiles({})
  }, [])

  const openOrderForm = useCallback((config?: string | { serviceType?: string; simulationSummary?: string }) => {
    setSelectedFiles({})
    setLoading(false)
    setUploadProgress(0)
    setSubmissionStage("idle")
    setCheckoutUrl("")
    setShowCheckoutFallback(false)
    setSubmitError(null)
    setHostedByThirdParty("")
    setVehicleBoughtFromProfessional("")
    setIsAutomotiveProfessional("")
    setCompanyApplicant("")
    setPermisScenario("")
    setHasExistingCoc("")
    setHasExistingWw("")
    setWantsBundledWw("")
    resetCocState()

    if (typeof config === "string") {
      setServiceType(config)
      setSimulationSummary("")
      setOpen(true)
      return
    }

    setServiceType(config?.serviceType || "")
    setSimulationSummary(config?.simulationSummary || "")
    setOpen(true)
  }, [])

  function resetCocState() {
    setCocBrand("")
    setCocModel("")
    setCocYear("")
    setCocCountry("")
    setCocVehicleType("")
    setCocOriginEu("")
    setCocModified("")
    setCocVin("")
    setCocForeignPlate("")
  }

  function normalizeServiceType(type: string): "cpi-ww" | "permis-de-conduire" | "certificat-conformite-coc" | "duplicata-carte-grise" | "fiche-identification-vehicule" | "succession-heritage" | "transformation-2-5-places" | "carte-grise-finale-voiture-importee" | "carte-grise" | "cession" | "kbis" | "changement-adresse" | "quitus-fiscal" | "lever-immobilisation" | "declaration-achat" | "autre" {
    const t = (type || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
    if (t.includes("cpi") && t.includes("ww")) return "cpi-ww"
    if (t.includes("permis") && t.includes("conduire")) return "permis-de-conduire"
    if (t.includes("coc") || (t.includes("certificat") && t.includes("conformite"))) return "certificat-conformite-coc"
    if (t.includes("immobilisation")) return "lever-immobilisation"
    if (t.includes("fiv") || (t.includes("fiche") && t.includes("identification") && t.includes("vehicule"))) return "fiche-identification-vehicule"
    if (t.includes("duplicata")) return "duplicata-carte-grise"
    if (t.includes("2 places") && t.includes("5 places")) return "transformation-2-5-places"
    if ((t.includes("declaration") || t.includes("déclaration")) && t.includes("achat")) return "declaration-achat"
    if (t.includes("succession") || t.includes("heritage") || t.includes("héritage")) return "succession-heritage"
    if (t.includes("succession") || t.includes("heritage") || t.includes("héritage")) return "carte-grise"
    if (
      t.includes("carte grise definitive") ||
      t.includes("carte grise finale") ||
      (t.includes("voiture import") && (t.includes("finale") || t.includes("definitive")))
    ) return "carte-grise-finale-voiture-importee"
    if (t.includes("carte") && t.includes("grise")) return "carte-grise"
    if (t.includes("cession")) return "cession"
    if (t.includes("kbis")) return "kbis"
    if (t.includes("changement") && t.includes("adresse")) return "changement-adresse"
    if (t.includes("quitus")) return "quitus-fiscal"
    return "autre"
  }

  const normalizedOrderType = normalizeServiceType(serviceType)
  const isCarteGriseOrder = normalizedOrderType === "carte-grise"
  const isCarteGriseTaxEstimateOrder =
    normalizedOrderType === "carte-grise" || normalizedOrderType === "carte-grise-finale-voiture-importee"
  const isCpiWwOrder = normalizedOrderType === "cpi-ww"
  const isDeclarationAchatOrder = normalizedOrderType === "declaration-achat"
  const isPermisConduireOrder = normalizedOrderType === "permis-de-conduire"
  const isCocOrder = normalizedOrderType === "certificat-conformite-coc"
  const isQuitusFiscalOrder = normalizedOrderType === "quitus-fiscal"
  const isCarteGriseDefinitiveOrder = normalizedOrderType === "carte-grise-finale-voiture-importee"
  const isImportBundleOrder = isQuitusFiscalOrder || isCarteGriseDefinitiveOrder
  const isCompanyCarteGriseOrder = [
    "carte-grise",
    "carte-grise-finale-voiture-importee",
    "duplicata-carte-grise",
    "fiche-identification-vehicule",
    "succession-heritage",
    "transformation-2-5-places",
    "changement-adresse",
    "lever-immobilisation",
  ].includes(normalizedOrderType)
  const shouldRequestCocWithUs = isCocOrder || (isImportBundleOrder && hasExistingCoc === "non")
  const cocEligibility = shouldRequestCocWithUs
    ? evaluateCocEligibility({
        brand: cocBrand,
        model: cocModel,
        year: cocYear,
        country: cocCountry,
        vehicleType: cocVehicleType,
        originEu: cocOriginEu,
        modified: cocModified,
      })
    : null
  const cocModelOptions = useMemo(() => getCocModelOptions(cocBrand), [cocBrand])
  const cocDocuments = shouldRequestCocWithUs && cocBrand ? getCocRequiredDocuments(cocBrand, cocVehicleType) : []
  const importCocSummary =
    hasExistingCoc === "oui"
      ? "COC fourni par le client"
      : hasExistingCoc === "non"
        ? "COC à demander avec nous"
        : "Réponse en attente"
  const importWwSummary = isCarteGriseDefinitiveOrder
    ? hasExistingWw === "oui"
      ? "WW fourni par le client"
      : hasExistingWw === "non"
        ? "WW ajouté à 90 € TTC"
        : "Réponse en attente"
    : isQuitusFiscalOrder
      ? wantsBundledWw === "oui"
        ? "WW ajouté à 90 € TTC"
        : wantsBundledWw === "non"
          ? "WW non demandé"
          : "Réponse en attente"
      : ""

  const docsByService = useMemo<DocumentDefinition[]>(() => {
    const hostingDocuments = [
      { name: "hebergeur_identite_recto", label: "Pièce d'identité de l'hébergeur (recto)" },
      { name: "hebergeur_identite_verso", label: "Pièce d'identité de l'hébergeur (verso)" },
      { name: "attestation_hebergement", label: "Attestation d'hébergement" },
    ]

    const withHostingDocuments = (documents: DocumentDefinition[]) => {
      if (hostedByThirdParty !== "oui") return documents

      const nextDocuments: DocumentDefinition[] = []
      for (const document of documents) {
        if (document.name === "justificatif_domicile") {
          nextDocuments.push({ ...document, label: "Justificatif de domicile de l'hébergeur (<6 mois)" })
          nextDocuments.push(...hostingDocuments)
          continue
        }

        nextDocuments.push(document)
      }

      return nextDocuments
    }

    const withProfessionalPurchaseDocument = (documents: DocumentDefinition[]) => {
      if (vehicleBoughtFromProfessional !== "oui") return documents

      return [
        ...documents,
        { name: "recepisse_declaration_achat", label: "Récépissé de déclaration d'achat" },
      ]
    }

    const withAutomotiveProfessionalDocument = (documents: DocumentDefinition[]) => {
      if (isAutomotiveProfessional !== "oui") return documents

      return [
        ...documents,
        {
          name: "justificatif_professionnel_automobile",
          label: "Extrait Kbis récent ou avis SIRENE/RNE mentionnant l'activité automobile",
        },
      ]
    }

    const withCompanyApplicantDocument = (documents: DocumentDefinition[]) => {
      if (companyApplicant !== "oui") return documents

      return [
        ...documents,
        {
          name: "justificatif_professionnel_automobile",
          label: "Extrait Kbis récent ou avis SIRENE/RNE de l'entreprise",
        },
      ]
    }

    const common = [
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "assurance", label: "Assurance" },
      { name: "controle_technique", label: "Contrôle technique" },
      { name: "acte_de_vente", label: "Acte de vente" },
    ]

    const permisConduireBase = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "permis_ephoto", label: "Photo d'identité numérique avec code e-photo" },
    ]

    const permisActuel = [
      { name: "permis_actuel_recto", label: "Permis de conduire actuel (recto)" },
      { name: "permis_actuel_verso", label: "Permis de conduire actuel (verso)" },
    ]

    const permisAutreCategorie = [
      { name: "permis_autre_categorie_recto", label: "Permis déjà obtenu, si autre catégorie (recto)" },
      { name: "permis_autre_categorie_verso", label: "Permis déjà obtenu, si autre catégorie (verso)" },
    ]

    const permisSuspendu = [
      { name: "permis_suspendu_recto", label: "Permis invalidé, annulé ou suspendu si disponible (recto)" },
      { name: "permis_suspendu_verso", label: "Permis invalidé, annulé ou suspendu si disponible (verso)" },
    ]

    const permisConduireDocumentsByScenario: Record<Exclude<PermisScenario, "">, DocumentDefinition[]> = {
      examen: [
        ...permisConduireBase,
        { name: "permis_cepc", label: "Attestation de réussite à l'examen (CEPC)" },
        ...permisAutreCategorie,
        { name: "permis_attestation_recensement_japd", label: "Attestation de recensement ou JAPD si nécessaire" },
        { name: "permis_assr", label: "Attestation ASSR 1 ou ASSR 2 si nécessaire" },
      ],
      duplicata: [
        ...permisConduireBase,
        { name: "declaration_perte_ou_vol", label: "Déclaration de perte ou de vol" },
        { name: "permis_avis_medical", label: "Avis médical si permis poids lourds concerné" },
      ],
      renouvellement: [
        ...permisConduireBase,
        ...permisActuel,
      ],
      "etat-civil": [
        ...permisConduireBase,
        ...permisActuel,
        { name: "permis_justificatif_etat_civil", label: "Justificatif du changement d'état civil" },
      ],
      "annulation-suspension": [
        ...permisConduireBase,
        { name: "permis_avis_medical", label: "Avis médical délivré par un médecin agréé selon les cas" },
        { name: "permis_resultat_examen", label: "Résultat de l'examen du permis (code et/ou conduite)" },
        { name: "permis_attestation_recensement_japd", label: "Attestation de recensement si nécessaire" },
        { name: "permis_assr", label: "Attestation ASSR si nécessaire" },
        ...permisSuspendu,
        { name: "permis_decision_suspension_annulation", label: "Décision de suspension, d'annulation ou d'invalidation" },
        { name: "permis_tests_psychotechniques", label: "Tests psychotechniques si concernés" },
      ],
    }

    const cession = [
      { name: "carte_grise", label: "Carte grise" },
      { name: "acte_de_vente", label: "Acte de vente" },
      { name: "identite_recto", label: "Pièce d'identité du vendeur (recto)" },
      { name: "identite_verso", label: "Pièce d'identité du vendeur (verso)" },
    ]

    const declarationAchat = [
      { name: "carte_grise", label: "Carte grise barrée, datée et signée" },
      { name: "cerfa_declaration_achat", label: "Déclaration d'achat Cerfa n°13751" },
      { name: "identite_recto", label: "Pièce d'identité du dirigeant (recto)" },
      { name: "identite_verso", label: "Pièce d'identité du dirigeant (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile ou siège social (<6 mois)" },
    ]

    const cpiWw = [
      { name: "carte_grise", label: "Carte grise (deux volets)" },
      vehicleBoughtFromProfessional === "oui"
        ? { name: "facture_achat", label: "Facture d'achat" }
        : { name: "acte_de_vente", label: "Acte de vente" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
    ]

    const carteGrise = [
      { name: "carte_grise_barree", label: "Carte grise barrée" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "assurance", label: "Assurance" },
      { name: "controle_technique", label: "Contrôle technique" },
      { name: "acte_de_vente", label: "Acte de vente" },
    ]

    const duplicataCarteGrise = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "carte_grise_ou_depot_plainte", label: "Carte grise ou dépôt de plainte" },
      { name: "controle_technique", label: "Contrôle technique (< 2 ans)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
    ]

    const ficheIdentificationVehicule = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "declaration_perte_ou_vol", label: "Déclaration de perte ou de vol" },
    ]

    const successionHeritage = [
      { name: "carte_grise_barree", label: "Carte grise barrée" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "assurance", label: "Assurance" },
      { name: "controle_technique", label: "Contrôle technique" },
      { name: "acte_de_vente", label: "Acte de vente" },
      { name: "acte_notarial", label: "Acte notarial" },
      { name: "acte_deces_titulaire", label: "Acte de décès du titulaire" },
    ]

    const transformationDeuxPlacesCinqPlaces = [
      { name: "carte_grise", label: "Carte grise" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "cerfa_13750", label: "Cerfa 13750" },
      { name: "controle_technique", label: "Contrôle technique" },
      { name: "attestation_conformite_transformateur", label: "Attestation de conformité du transformateur" },
      { name: "proces_verbal_rti", label: "Procès-verbal RTI" },
      { name: "bulletins_pesee", label: "Bulletins de pesée" },
    ]

    const kbis = [
      { name: "identite_recto", label: "Pièce d'identité de l'acquéreur (recto)" },
      { name: "identite_verso", label: "Pièce d'identité de l'acquéreur (verso)" },
      { name: "carte_grise", label: "Carte grise" },
      { name: "cession", label: "Declaration de cession" },
    ]

    const changementAdresse = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "carte_grise", label: "Carte grise" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (nouvelle adresse, <6 mois)" },
    ]

    const quitusFiscal = [
      { name: "carte_grise", label: "Carte grise" },
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "acte_de_vente", label: "Acte de vente" },
      { name: "assurance", label: "Assurance" },
    ]

    const carteGriseFinaleVoitureImportee = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "quitus_fiscal", label: "Quitus fiscal" },
      { name: "controle_technique_francais", label: "Contrôle technique français de moins de 6 mois" },
      { name: "assurance", label: "Assurance" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
    ]

    const leverImmobilisation = [
      { name: "carte_grise", label: "Carte grise" },
      { name: "fiche_immobilisation", label: "Fiche d'immobilisation" },
    ]

    const cocDocumentsForOrder = cocDocuments.map((document) => ({
      name: document.key,
      label: document.label,
    }))
    const existingCocDocument = hasExistingCoc === "oui" ? [{ name: "certificat_conformite", label: "COC - Certificat de conformité" }] : []
    const requestedCocDocuments = hasExistingCoc === "non" ? cocDocumentsForOrder : []
    const existingWwDocument =
      isCarteGriseDefinitiveOrder && hasExistingWw === "oui"
        ? [{ name: "certificat_ww_provisoire", label: "WW - Immatriculation provisoire" }]
        : []

    switch (normalizeServiceType(serviceType)) {
      case "cession":
        return withHostingDocuments(cession)
      case "declaration-achat":
        return withHostingDocuments(withAutomotiveProfessionalDocument(declarationAchat))
      case "cpi-ww":
        return withHostingDocuments(cpiWw)
      case "duplicata-carte-grise":
        return withHostingDocuments(withCompanyApplicantDocument(duplicataCarteGrise))
      case "permis-de-conduire":
        return permisScenario ? withHostingDocuments(permisConduireDocumentsByScenario[permisScenario]) : []
      case "certificat-conformite-coc":
        return cocDocumentsForOrder
      case "fiche-identification-vehicule":
        return withHostingDocuments(withCompanyApplicantDocument(ficheIdentificationVehicule))
      case "succession-heritage":
        return withHostingDocuments(withCompanyApplicantDocument(successionHeritage))
      case "transformation-2-5-places":
        return withHostingDocuments(withCompanyApplicantDocument(transformationDeuxPlacesCinqPlaces))
      case "lever-immobilisation":
        return withHostingDocuments(withCompanyApplicantDocument(leverImmobilisation))
      case "carte-grise":
        return withHostingDocuments(withCompanyApplicantDocument(withProfessionalPurchaseDocument(carteGrise)))
      case "kbis":
        return withHostingDocuments(kbis)
      case "changement-adresse":
        return withHostingDocuments(withCompanyApplicantDocument(changementAdresse))
      case "quitus-fiscal":
        return withHostingDocuments([...quitusFiscal, ...existingCocDocument, ...requestedCocDocuments])
      case "carte-grise-finale-voiture-importee":
        return withHostingDocuments(withCompanyApplicantDocument([
          ...carteGriseFinaleVoitureImportee,
          ...existingWwDocument,
          ...existingCocDocument,
          ...requestedCocDocuments,
        ]))
      default:
        return withHostingDocuments(common)
    }
  }, [serviceType, hostedByThirdParty, vehicleBoughtFromProfessional, isAutomotiveProfessional, companyApplicant, permisScenario, cocDocuments, hasExistingCoc, hasExistingWw, isCarteGriseDefinitiveOrder])

  function getDocumentMeta(doc: DocumentDefinition): DocumentMeta {
    if (doc.name.startsWith("coc_")) {
      return { icon: FileCheck2, hint: "Photo ou PDF - 10 Mo max" }
    }
    if (doc.name.includes("permis")) {
      return { icon: BadgeCheck, hint: "Recto, verso ou scan complet" }
    }
    if (doc.name.includes("ephoto")) {
      return { icon: BadgeCheck, hint: "Code e-photo ANTS" }
    }
    if (doc.name.includes("identite")) {
      return { icon: IdCard, hint: "CNI ou passeport" }
    }
    if (doc.name.includes("justificatif")) {
      return { icon: Home, hint: "Moins de 6 mois" }
    }
    if (doc.name.includes("hebergement")) {
      return { icon: Home, hint: "Document signé par l'hébergeur" }
    }
    if (doc.name.includes("assurance")) {
      return { icon: ShieldCheck, hint: "En cours de validité" }
    }
    if (doc.name.includes("controle")) {
      return { icon: CarFront, hint: "Si applicable" }
    }
    if (doc.name.includes("cession") || doc.name.includes("acte")) {
      return { icon: ReceiptText, hint: "Document signé" }
    }
    if (doc.name.includes("recepisse") || doc.name.includes("declaration_achat")) {
      return { icon: ReceiptText, hint: "Document remis par le professionnel" }
    }
    if (doc.name.includes("declaration_perte") || doc.name.includes("perte_ou_vol")) {
      return { icon: ReceiptText, hint: "Si disponible" }
    }
    if (doc.name.includes("avis_medical")) {
      return { icon: FileCheck2, hint: "Médecin agréé si concerné" }
    }
    if (doc.name.includes("psychotechniques")) {
      return { icon: FileCheck2, hint: "Si concerné" }
    }
    if (doc.name.includes("decision_suspension") || doc.name.includes("resultat_examen") || doc.name.includes("cepc")) {
      return { icon: ReceiptText, hint: "Document officiel" }
    }
    if (doc.name.includes("facture")) {
      return { icon: ReceiptText, hint: "Achat chez un professionnel" }
    }
    if (doc.name.includes("professionnel_automobile")) {
      return { icon: FileCheck2, hint: "Kbis récent ou justificatif équivalent" }
    }
    if (doc.name.includes("conformite")) {
      return { icon: FileCheck2, hint: "Document constructeur" }
    }
    if (doc.name.includes("cerfa")) {
      return { icon: ReceiptText, hint: "Changement des caractéristiques techniques" }
    }
    if (doc.name.includes("rti")) {
      return { icon: FileCheck2, hint: "Délivré par la DREAL" }
    }
    if (doc.name.includes("transformateur")) {
      return { icon: FileCheck2, hint: "Homologation / transformation" }
    }
    if (doc.name.includes("pesee")) {
      return { icon: ReceiptText, hint: "Véhicule à vide, réservoirs pleins" }
    }
    if (doc.name.includes("sieges") || doc.name.includes("ceintures")) {
      return { icon: BadgeCheck, hint: "Sièges et ceintures homologués" }
    }
    if (doc.name.includes("depot_plainte")) {
      return { icon: ReceiptText, hint: "Carte grise ou dépôt de plainte" }
    }
    if (doc.name.includes("immobilisation")) {
      return { icon: ReceiptText, hint: "Document officiel" }
    }
    if (doc.name.includes("carte_grise")) {
      if (doc.name.includes("barree")) {
        return { icon: FileBadge2, hint: "Carte grise signée et barrée" }
      }
      return { icon: FileBadge2, hint: "Recto, verso ou 2 volets" }
    }

    return { icon: Upload, hint: "PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, ZIP" }
  }

  const uploadCards = useMemo<UploadCard[]>(() => {
    const cards: UploadCard[] = []

    for (let index = 0; index < docsByService.length; index += 1) {
      const current = docsByService[index]
      const next = docsByService[index + 1]

      if (next && shouldGroupDocuments(current, next)) {
        cards.push({
          type: "group",
          id: `${current.name}-${next.name}`,
          label: buildGroupedDocumentLabel(current, next),
          meta: getGroupedDocumentMeta(current),
          documents: [current, next],
        })
        index += 1
        continue
      }

      cards.push({
        type: "single",
        document: current,
      })
    }

    return cards
  }, [docsByService])

  function formatFileSize(bytes: number) {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} Ko`
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
  }

  function getFrenchValidationMessage(field: FormControlElement) {
    const { validity } = field

    if (validity.valueMissing) {
      return "Merci de renseigner ce champ."
    }

    if (validity.typeMismatch) {
      if (field.type === "email") {
        return "Merci de saisir une adresse e-mail valide."
      }

      if (field.type === "url") {
        return "Merci de saisir une adresse web valide."
      }
    }

    if (validity.tooShort) {
      const minLength = "minLength" in field ? field.minLength : 0
      return `Merci de saisir au moins ${minLength} caractères.`
    }

    if (validity.tooLong) {
      const maxLength = "maxLength" in field ? field.maxLength : 0
      return `Merci de saisir au maximum ${maxLength} caractères.`
    }

    if (validity.patternMismatch) {
      return "Le format saisi n'est pas valide."
    }

    return ""
  }

  function handleFieldInvalid(event: FormEvent<FormControlElement>) {
    const message = getFrenchValidationMessage(event.currentTarget)
    event.currentTarget.setCustomValidity(message)
    showSubmitError({
      title: "Information manquante",
      description: message,
      target: { type: "field", id: event.currentTarget.name || event.currentTarget.id },
    })
  }

  function handleFieldInput(event: FormEvent<FormControlElement>) {
    event.currentTarget.setCustomValidity("")
    clearSubmitError()
    scheduleDraftAutosave()
  }

  function handleFileChange(name: string, input: HTMLInputElement) {
    clearSubmitError()
    const file = input.files?.[0] ?? null

    if (file) {
      const validationError = validateSelectedDocumentUploadFile(name, file)
      if (validationError) {
        input.value = ""
        setSelectedFiles((current) => {
          const next = { ...current }
          delete next[name]
          return next
        })
        toast({
          title: "Document non pris en charge",
          description: validationError,
          variant: "destructive",
        })
        return
      }
    }

    setSelectedFiles((current) => {
      if (!file) {
        const next = { ...current }
        delete next[name]
        return next
      }

      return { ...current, [name]: `${file.name} - ${formatFileSize(file.size)}` }
    })

    scheduleDraftAutosave()
  }

  function getStoredDraftValue(key: string) {
    if (typeof window === "undefined") return ""
    return window.localStorage.getItem(key) || ""
  }

  function setStoredDraftValue(key: string, value: string) {
    if (typeof window === "undefined") return
    window.localStorage.setItem(key, value)
  }

  function clearStoredDraft() {
    if (typeof window === "undefined") return
    window.localStorage.removeItem(ORDER_DRAFT_SESSION_STORAGE_KEY)
    window.localStorage.removeItem(ORDER_DRAFT_ID_STORAGE_KEY)
    draftSessionIdRef.current = ""
    setDraftOrderId("")
    lastDraftPayloadRef.current = ""
  }

  function getDraftSessionId() {
    if (draftSessionIdRef.current) return draftSessionIdRef.current

    const storedSessionId = getStoredDraftValue(ORDER_DRAFT_SESSION_STORAGE_KEY)
    const nextSessionId = storedSessionId || createBrowserId()
    draftSessionIdRef.current = nextSessionId
    setStoredDraftValue(ORDER_DRAFT_SESSION_STORAGE_KEY, nextSessionId)

    const storedOrderId = getStoredDraftValue(ORDER_DRAFT_ID_STORAGE_KEY)
    if (storedOrderId && !draftOrderId) {
      setDraftOrderId(storedOrderId)
    }

    return nextSessionId
  }

  function getFormText(formData: FormData, key: string) {
    return String(formData.get(key) || "").trim()
  }

  function buildDraftPayload() {
    const form = formRef.current
    if (!form) return null

    const formData = new FormData(form)
    const fullName = getFormText(formData, "full_name")
    const email = getFormText(formData, "email")
    const phone = getFormText(formData, "phone")

    if (!fullName && !email && !phone) return null

    return {
      draftSessionId: getDraftSessionId(),
      service_type: serviceType || getFormText(formData, "service_type"),
      full_name: fullName,
      email,
      phone,
      address: getFormText(formData, "address"),
      city: getFormText(formData, "city"),
      postal_code: getFormText(formData, "postal_code"),
      notes: getFormText(formData, "notes"),
      simulation_summary: simulationSummary || getFormText(formData, "simulation_summary"),
      heberge_tiers: hostedByThirdParty,
      achat_professionnel: vehicleBoughtFromProfessional,
      professionnel_auto: isAutomotiveProfessional,
      entreprise_demande: companyApplicant,
      permis_scenario: permisScenario,
      import_has_coc: hasExistingCoc,
      import_has_ww: hasExistingWw,
      import_wants_ww_bundle: wantsBundledWw,
      coc_brand: cocBrand,
      coc_model: cocModel,
      coc_year: cocYear,
      coc_country: cocCountry,
      coc_vehicle_type: cocVehicleType,
      coc_origin_eu: cocOriginEu,
      coc_modified: cocModified,
      coc_vin: cocVin,
      coc_foreign_plate: cocForeignPlate,
      sourcePath: typeof window === "undefined" ? "" : `${window.location.pathname}${window.location.search}`,
    }
  }

  async function saveDraftNow() {
    const payload = buildDraftPayload()
    if (!payload) return

    const payloadSignature = JSON.stringify(payload)
    if (payloadSignature === lastDraftPayloadRef.current) return
    lastDraftPayloadRef.current = payloadSignature

    try {
      const response = await fetch("/api/order-drafts", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: payloadSignature,
        keepalive: true,
      })
      const json = await response.json().catch(() => ({}))
      if (response.ok && json?.orderId) {
        const nextDraftOrderId = String(json.orderId)
        setDraftOrderId(nextDraftOrderId)
        setStoredDraftValue(ORDER_DRAFT_ID_STORAGE_KEY, nextDraftOrderId)
      }
    } catch (error) {
      reportClientDiagnostic({
        kind: "order_draft_autosave_error",
        message: error instanceof Error ? error.message : "Unknown draft autosave error",
      })
    }
  }

  function scheduleDraftAutosave() {
    if (typeof window === "undefined") return
    if (draftAutosaveTimerRef.current) {
      window.clearTimeout(draftAutosaveTimerRef.current)
    }
    draftAutosaveTimerRef.current = window.setTimeout(() => {
      void saveDraftNow()
    }, 1000)
  }

  function handleFormActivity() {
    clearSubmitError()
    scheduleDraftAutosave()
  }

  function clearSubmitError() {
    setSubmitError(null)
  }

  function showSubmitError(error: SubmitError) {
    setSubmitError(error)
    window.requestAnimationFrame(() => {
      submitErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    })
  }

  function isSubmitErrorTarget(id: string) {
    return submitError?.target?.id === id
  }

  function getFieldErrorClassName(id: string) {
    return isSubmitErrorTarget(id) ? "ring-2 ring-red-500 ring-offset-2 ring-offset-white placeholder:text-red-400" : ""
  }

  function handleHostedByThirdPartyChange(value: "oui" | "non") {
    clearSubmitError()
    setHostedByThirdParty(value)

    if (value === "non") {
      setSelectedFiles((current) => {
        const next = { ...current }
        delete next.hebergeur_identite_recto
        delete next.hebergeur_identite_verso
        delete next.attestation_hebergement
        return next
      })
    }
  }

  function handleVehicleBoughtFromProfessionalChange(value: "oui" | "non") {
    clearSubmitError()
    setVehicleBoughtFromProfessional(value)

    setSelectedFiles((current) => {
      const next = { ...current }
      if (value === "non") {
        delete next.recepisse_declaration_achat
        delete next.facture_achat
      } else {
        delete next.acte_de_vente
      }
      return next
    })
  }

  function handleAutomotiveProfessionalChange(value: "oui" | "non") {
    clearSubmitError()
    setIsAutomotiveProfessional(value)

    if (value === "non") {
      setSelectedFiles((current) => {
        const next = { ...current }
        delete next.justificatif_professionnel_automobile
        return next
      })
    }
  }

  function handleCompanyApplicantChange(value: "oui" | "non") {
    clearSubmitError()
    setCompanyApplicant(value)

    if (value === "non") {
      setSelectedFiles((current) => {
        const next = { ...current }
        delete next.justificatif_professionnel_automobile
        return next
      })
    }
  }

  function handlePermisScenarioChange(event: ChangeEvent<HTMLSelectElement>) {
    clearSubmitError()
    setPermisScenario(event.currentTarget.value as PermisScenario)
    setSelectedFiles({})
    scheduleDraftAutosave()
  }

  function buildCocClientSummary() {
    if (!isCocOrder || !cocEligibility?.orderable) return ""

    return [
      "Demande COC",
      `Marque: ${cocEligibility.brandLabel}`,
      `Modèle: ${cocModel}`,
      `Année: ${cocYear}`,
      `Pays d'immatriculation: ${cocCountry}`,
      `Type de véhicule: ${getCocVehicleTypeLabel(cocVehicleType)}`,
      "Origine UE / EEE: Oui",
      "Véhicule modifié: Non",
      `VIN: ${cocVin.toUpperCase().replace(/[^A-Z0-9]/g, "")}`,
      cocForeignPlate ? `Immatriculation étrangère: ${cocForeignPlate}` : "",
      `Prix TTC: ${formatCocPrice(cocEligibility.priceCents)}`,
      cocEligibility.delayLabel,
      `Documents demandés: ${cocEligibility.documents.map((document) => document.label).join(", ")}`,
    ]
      .filter(Boolean)
      .join("\n")
  }

  function submitOrderWithProgress(formData: FormData, onProgress: (progress: number) => void, activeDraftOrderId?: string) {
    return new Promise<{
      ok: boolean
      status: number
      contentType: string
      rawText: string
    }>((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.open("POST", "/api/orders")
      if (activeDraftOrderId) {
        xhr.setRequestHeader("x-draft-order-id", activeDraftOrderId)
      }
      xhr.responseType = "text"

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
      }

      xhr.onload = () => {
        resolve({
          ok: xhr.status >= 200 && xhr.status < 300,
          status: xhr.status,
          contentType: xhr.getResponseHeader("content-type") || "",
          rawText:
            typeof xhr.response === "string"
              ? xhr.response
              : typeof xhr.responseText === "string"
                ? xhr.responseText
                : "",
        })
      }

      xhr.onerror = () => {
        reject(new Error("Erreur reseau lors de l'envoi des documents."))
      }

      xhr.onabort = () => {
        reject(new Error("L'envoi a été interrompu."))
      }

      xhr.send(formData)
    })
  }

  function openCheckoutUrl() {
    if (!checkoutUrl) return
    window.location.assign(checkoutUrl)
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(ORDER_SUBMIT_ATTEMPT_STORAGE_KEY, new Date().toISOString())
    }
    const formEl = e.currentTarget
    const formData = new FormData(formEl)
    const activeDraftSessionId = getDraftSessionId()
    formData.set("draft_session_id", activeDraftSessionId)
    let redirectingToCheckout = false
    const uploadSummary = summarizeSelectedUploads(formData, docsByService)
    const contactDiagnosticDetails = {
      clientName: getFormText(formData, "full_name"),
      clientEmail: getFormText(formData, "email"),
      clientPhone: getFormText(formData, "phone"),
    }

    const reportOrderDiagnostic = (kind: string, details?: Record<string, unknown>) => {
      reportClientDiagnostic({
        kind,
        details: {
          serviceType,
          normalizedOrderType,
          documentSlots: docsByService.length,
          selectedDocumentCount: uploadSummary.selectedDocumentCount,
          totalUploadBytes: uploadSummary.totalUploadBytes,
          ...contactDiagnosticDetails,
          ...details,
        },
      })
    }

    if (isPermisConduireOrder && !permisScenario) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_permis_scenario",
      })
      showSubmitError({
        title: "Situation manquante",
        description: "Merci de choisir votre situation pour le permis de conduire.",
        target: { type: "field", id: "permis_scenario" },
      })
      toast({
        title: "Situation manquante",
        description: "Merci de choisir votre situation pour le permis de conduire.",
        variant: "destructive",
      })
      return
    }

    if (isImportBundleOrder) {
      if (!hasExistingCoc) {
        showSubmitError({
          title: "Information COC manquante",
          description: "Merci d'indiquer si vous avez déjà le certificat de conformité.",
          target: { type: "question", id: "import_has_coc" },
        })
        toast({
          title: "Information COC manquante",
          description: "Merci d'indiquer si vous avez déjà le certificat de conformité.",
          variant: "destructive",
        })
        return
      }

      if (isCarteGriseDefinitiveOrder && !hasExistingWw) {
        showSubmitError({
          title: "Information WW manquante",
          description: "Merci d'indiquer si vous avez déjà le certificat WW provisoire.",
          target: { type: "question", id: "import_has_ww" },
        })
        toast({
          title: "Information WW manquante",
          description: "Merci d'indiquer si vous avez déjà le certificat WW provisoire.",
          variant: "destructive",
        })
        return
      }

      if (isQuitusFiscalOrder && !wantsBundledWw) {
        showSubmitError({
          title: "Choix WW manquant",
          description: "Merci d'indiquer si vous souhaitez ajouter un CPI WW provisoire à 90 €.",
          target: { type: "question", id: "import_wants_ww_bundle" },
        })
        toast({
          title: "Choix WW manquant",
          description: "Merci d'indiquer si vous souhaitez ajouter un CPI WW provisoire à 90 €.",
          variant: "destructive",
        })
        return
      }
    }

    if (shouldRequestCocWithUs) {
      if (!cocEligibility?.orderable) {
        showSubmitError({
          title: "Commande immédiate indisponible",
          description: COC_NON_ORDERABLE_MESSAGE,
          target: { type: "question", id: "coc_eligibility" },
        })
        toast({
          title: "Commande immédiate indisponible",
          description: COC_NON_ORDERABLE_MESSAGE,
          variant: "destructive",
        })
        return
      }

      const normalizedVin = cocVin.toUpperCase().replace(/[^A-Z0-9]/g, "")
      if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalizedVin)) {
        showSubmitError({
          title: "VIN invalide",
          description: "Merci de renseigner un numéro VIN de 17 caractères.",
          target: { type: "field", id: "coc_vin" },
        })
        toast({
          title: "VIN invalide",
          description: "Merci de renseigner un numéro VIN de 17 caractères.",
          variant: "destructive",
        })
        return
      }
    }

    if (!isCocOrder && !hostedByThirdParty) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_hosting_answer",
      })
      showSubmitError({
        title: "Information manquante",
        description: "Merci d'indiquer si vous êtes hébergé chez un tiers.",
        target: { type: "question", id: "heberge_tiers" },
      })
      toast({
        title: "Information manquante",
        description: "Merci d'indiquer si vous êtes hébergé chez un tiers.",
        variant: "destructive",
      })
      return
    }

    if ((isCarteGriseOrder || isCpiWwOrder) && !vehicleBoughtFromProfessional) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_professional_purchase_answer",
      })
      showSubmitError({
        title: "Information manquante",
        description: "Merci d'indiquer si vous avez acheté le véhicule chez un professionnel.",
        target: { type: "question", id: "achat_professionnel" },
      })
      toast({
        title: "Information manquante",
        description: "Merci d'indiquer si vous avez acheté le véhicule chez un professionnel.",
        variant: "destructive",
      })
      return
    }

    if (isDeclarationAchatOrder && !isAutomotiveProfessional) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_automotive_professional_answer",
      })
      showSubmitError({
        title: "Information manquante",
        description: "Merci d'indiquer si vous êtes un professionnel de l'automobile.",
        target: { type: "question", id: "professionnel_auto" },
      })
      toast({
        title: "Information manquante",
        description: "Merci d'indiquer si vous êtes un professionnel de l'automobile.",
        variant: "destructive",
      })
      return
    }

    if (isCompanyCarteGriseOrder && !companyApplicant) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_company_applicant_answer",
      })
      showSubmitError({
        title: "Information manquante",
        description: "Merci d'indiquer si vous faites la démarche au nom d'une entreprise.",
        target: { type: "question", id: "entreprise_demande" },
      })
      toast({
        title: "Information manquante",
        description: "Merci d'indiquer si vous faites la démarche au nom d'une entreprise.",
        variant: "destructive",
      })
      return
    }

    const missingUpload = validateRequiredUploadGroups(formData, docsByService)
    if (missingUpload) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: missingUpload.documentGroupKey ? "missing_required_document_group" : "missing_required_document",
        documentKey: missingUpload.documentKey,
        documentGroupKey: missingUpload.documentGroupKey,
        missingDocumentLabel: missingUpload.label,
        missingDocumentHelp: missingUpload.description,
      })
      showSubmitError({
        title: "Documents manquants",
        description: missingUpload.description,
        target: missingUpload.documentGroupKey
          ? { type: "documentGroup", id: missingUpload.documentGroupKey }
          : { type: "document", id: missingUpload.documentKey || "" },
      })
      toast({
        title: "Documents manquants",
        description: missingUpload.description,
        variant: "destructive",
      })
      return
    }

    setSubmitError(null)
    reportOrderDiagnostic("order_form_submit_clicked")

    for (const doc of docsByService) {
      const file = formData.get(doc.name)
      if (file instanceof File && file.size > 0) {
        const validationError = validateSelectedDocumentUploadFile(doc.name, file)
        if (validationError) {
          reportOrderDiagnostic("order_form_submit_blocked", {
            reason: "invalid_selected_file",
            documentKey: doc.name,
            validationError,
          })
          toast({
            title: `Document invalide: ${doc.label}`,
            description: validationError,
            variant: "destructive",
          })
          return
        }
        if (doc.name.startsWith("coc_")) {
          if (file.size > 10 * 1024 * 1024) {
            toast({
              title: `Document trop volumineux: ${doc.label}`,
              description: "Chaque document COC doit faire 10 Mo maximum.",
              variant: "destructive",
            })
            return
          }
        }
      }
    }

    if (uploadSummary.totalUploadBytes > MAX_TOTAL_UPLOAD_BYTES) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "total_upload_too_large",
      })
      toast({
        title: "Fichiers trop volumineux",
        description: "La taille totale des documents dépasse 45 Mo. Merci de réduire leur taille avant l'envoi.",
        variant: "destructive",
      })
      return
    }

    if (serviceType) formData.set("service_type", serviceType)
    if (shouldRequestCocWithUs) {
      formData.set("coc_brand", cocBrand)
      formData.set("coc_model", cocModel)
      formData.set("coc_year", cocYear)
      formData.set("coc_country", cocCountry)
      formData.set("coc_vehicle_type", cocVehicleType)
      formData.set("coc_origin_eu", cocOriginEu)
      formData.set("coc_modified", cocModified)
      formData.set("coc_vin", cocVin.toUpperCase().replace(/[^A-Z0-9]/g, ""))
      formData.set("coc_foreign_plate", cocForeignPlate)
    }
    if (isImportBundleOrder) {
      formData.set("import_has_coc", hasExistingCoc)
      formData.set("import_has_ww", hasExistingWw)
      formData.set("import_wants_ww_bundle", wantsBundledWw)
    }
    const notes = String(formData.get("notes") || "").trim()
    const hostingNote = `Hébergé chez un tiers: ${hostedByThirdParty === "oui" ? "Oui" : "Non"}`
    const professionalPurchaseNote = isCarteGriseOrder || isCpiWwOrder
      ? `Véhicule acheté chez un professionnel: ${vehicleBoughtFromProfessional === "oui" ? "Oui" : "Non"}`
      : ""
    const automotiveProfessionalNote = isDeclarationAchatOrder
      ? `Professionnel de l'automobile: ${isAutomotiveProfessional === "oui" ? "Oui" : "Non"}`
      : ""
    const companyApplicantNote = isCompanyCarteGriseOrder
      ? `Démarche au nom d'une entreprise: ${companyApplicant === "oui" ? "Oui" : "Non"}`
      : ""
    const permisScenarioNote = isPermisConduireOrder
      ? `Situation permis de conduire: ${getPermisScenarioLabel(permisScenario)}`
      : ""
    const cocSummaryNote = shouldRequestCocWithUs ? buildCocClientSummary() : ""
    const importAddOnNote = isImportBundleOrder
      ? [
          `COC déjà disponible: ${hasExistingCoc === "oui" ? "Oui" : "Non"}`,
          isCarteGriseDefinitiveOrder ? `WW déjà disponible: ${hasExistingWw === "oui" ? "Oui" : "Non"}` : "",
          isCarteGriseDefinitiveOrder && hasExistingWw === "non" ? "WW à commander avec nous: Oui (+90 € TTC)" : "",
          isQuitusFiscalOrder ? `WW à commander avec nous: ${wantsBundledWw === "oui" ? "Oui (+90 € TTC)" : "Non"}` : "",
        ]
          .filter(Boolean)
          .join("\n")
      : ""
    formData.set("heberge_tiers", hostedByThirdParty)
    formData.set("achat_professionnel", vehicleBoughtFromProfessional)
    formData.set("professionnel_auto", isAutomotiveProfessional)
    formData.set("entreprise_demande", companyApplicant)
    formData.set("permis_scenario", permisScenario)
    formData.set(
      "notes",
      [
        notes,
        isCocOrder ? "" : hostingNote,
        professionalPurchaseNote,
        automotiveProfessionalNote,
        companyApplicantNote,
        permisScenarioNote,
        importAddOnNote,
        cocSummaryNote,
        simulationSummary,
      ].filter(Boolean).join("\n\n")
    )

    setLoading(true)
    setUploadProgress(0)
    setSubmissionStage("uploading")
    setCheckoutUrl("")
    setShowCheckoutFallback(false)
    try {
      reportOrderDiagnostic("order_form_upload_start")
      const res = await submitOrderWithProgress(formData, setUploadProgress, draftOrderId || getStoredDraftValue(ORDER_DRAFT_ID_STORAGE_KEY))
      setUploadProgress(100)
      const contentType = res.contentType
      const isJson = contentType.includes("application/json")
      const json = isJson ? JSON.parse(res.rawText || "{}") : null
      const rawText = isJson ? "" : res.rawText

      if (!res.ok) {
        if (res.status === 413) {
          throw new Error("Les documents sont trop volumineux pour l'envoi. Merci de réduire leur taille.")
        }

        const cleanedText = rawText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
        throw new Error(json?.error || cleanedText || "Erreur inconnue")
      }

      if (!json?.orderId) {
        throw new Error("La commande a été créée, mais son identifiant est introuvable.")
      }

      setSubmissionStage("checkout")
      const checkoutRes = await fetch(`/api/orders/${json.orderId}/checkout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      })
      const checkoutContentType = checkoutRes.headers.get("content-type") || ""
      const checkoutJson = checkoutContentType.includes("application/json") ? await checkoutRes.json().catch(() => ({})) : null

      if (!checkoutRes.ok) {
        throw new Error(checkoutJson?.error || "Vos documents ont été envoyés, mais la redirection vers le paiement a échoué.")
      }

      if (checkoutJson?.checkoutUrl) {
        const nextCheckoutUrl = String(checkoutJson.checkoutUrl)
        redirectingToCheckout = true
        reportOrderDiagnostic("order_form_checkout_redirect", {
          orderId: json.orderId,
        })
        setCheckoutUrl(nextCheckoutUrl)
        setLoading(false)
        setUploadProgress(100)
        setSubmissionStage("checkout")
        window.setTimeout(() => setShowCheckoutFallback(true), 1800)
        clearStoredDraft()
        window.location.assign(nextCheckoutUrl)
        return
      }

      throw new Error("La session de paiement Stripe est introuvable.")
    } catch (err: any) {
      reportOrderDiagnostic("order_form_submit_error", {
        message: err?.message || "Unknown submit error",
      })
      toast({
        title: "Échec de l'envoi",
        description: err?.message || "Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      if (!redirectingToCheckout) {
        setLoading(false)
        setUploadProgress(0)
        setSubmissionStage("idle")
      }
    }
  }

  return (
    <OrderFormContext.Provider value={{ openOrderForm }}>
      {children}
      <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? setOpen(true) : resetDialogState())}>
        <DialogContent className="!w-[calc(100vw-2rem)] !max-w-[calc(100vw-2rem)] flex max-h-[calc(100dvh-1rem)] flex-col overflow-y-auto overscroll-contain border border-slate-200 bg-[#fcf9f8] p-0 shadow-[0_24px_48px_rgba(0,45,105,0.08)] touch-pan-y sm:!w-[min(96vw,1500px)] sm:!max-w-[1500px] sm:max-h-[92vh] sm:overflow-hidden">
          <div className="h-1 bg-slate-200">
            <div className="h-full w-2/3 bg-[#c97900]" />
          </div>

          <DialogHeader className="border-b border-slate-200/80 px-6 pb-6 pt-8 text-left sm:px-8">
            <DialogTitle className="text-3xl font-extrabold tracking-tight text-[#11438e] sm:text-4xl">
              {serviceType ? `Commande - ${serviceType}` : "Commande - Documents à fournir"}
            </DialogTitle>
          </DialogHeader>

          <form
            ref={formRef}
            onSubmit={onSubmit}
            onInput={handleFormActivity}
            onChange={handleFormActivity}
            className="flex min-h-0 flex-1 flex-col"
          >
            <input type="hidden" name="service_type" value={serviceType} />
            <input type="hidden" name="simulation_summary" value={simulationSummary} />

            <div className="flex-1 overflow-visible px-6 py-6 touch-pan-y sm:min-h-0 sm:overflow-y-auto sm:px-8 sm:py-8">
              {simulationSummary && (
                <div className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-700">
                  <p className="mb-2 font-semibold text-slate-900">Simulation ajoutée à la commande</p>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{simulationSummary}</pre>
                  {isCarteGriseTaxEstimateOrder ? (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#11438e]">
                      À payer maintenant: uniquement les frais de service Bureau Immatriculation. Les taxes officielles estimées seront réglées plus tard par virement après validation du dossier.
                    </p>
                  ) : null}
                </div>
              )}

              {isImportBundleOrder ? (
                <div className="mb-8 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#11438e]">Diagnostic import</p>
                      <h2 className="mt-1 text-2xl font-black text-slate-950">Préparer mon dossier import</h2>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Dites-nous si vous avez déjà le COC et le WW. Les documents et options à joindre s'adaptent automatiquement à votre dossier.
                      </p>
                    </div>
                    <div className="grid gap-2 rounded-2xl border border-blue-100 bg-blue-50 p-3 text-xs text-slate-700 md:min-w-[260px]">
                      <ImportStatusPill label="COC" value={importCocSummary} active={hasExistingCoc !== ""} />
                      {importWwSummary ? <ImportStatusPill label="WW" value={importWwSummary} active={(isCarteGriseDefinitiveOrder ? hasExistingWw : wantsBundledWw) !== ""} /> : null}
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5">
                    <ImportDiagnosticStep
                      step="1"
                      title="COC - Certificat de conformité"
                      description="Ce document technique est souvent nécessaire pour un véhicule importé. Vous pouvez le fournir si vous l'avez déjà, ou nous demander de le préparer avec votre dossier."
                    >
                      <div className="grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="Avez-vous déjà le COC - Certificat de conformité ?">
                        <ImportChoiceCard
                          selected={hasExistingCoc === "oui"}
                          invalid={isSubmitErrorTarget("import_has_coc")}
                          onClick={() => {
                            clearSubmitError()
                            setHasExistingCoc("oui")
                          }}
                          ariaLabel="Oui, j'ai déjà le COC - Certificat de conformité"
                          title="Oui, je l'ai déjà"
                          description="Je pourrai joindre mon COC dans les documents demandés."
                        />
                        <ImportChoiceCard
                          selected={hasExistingCoc === "non"}
                          invalid={isSubmitErrorTarget("import_has_coc")}
                          onClick={() => {
                            clearSubmitError()
                            setHasExistingCoc("non")
                          }}
                          ariaLabel="Non, demander le COC - Certificat de conformité avec Bureau Immatriculation"
                          title="Non, le demander avec vous"
                          description="Nous afficherons les champs véhicule nécessaires pour vérifier l'éligibilité et calculer le tarif COC."
                          badge="Prix selon véhicule"
                        />
                      </div>
                      {hasExistingCoc === "oui" ? (
                        <ImportFeedback tone="neutral">Le document COC - Certificat de conformité sera demandé dans les pièces à joindre.</ImportFeedback>
                      ) : hasExistingCoc === "non" ? (
                        <ImportFeedback tone="success">Nous allons vous demander les informations nécessaires pour vérifier l'éligibilité et calculer le tarif COC.</ImportFeedback>
                      ) : null}
                    </ImportDiagnosticStep>

                    <ImportDiagnosticStep
                      step="2"
                      title="WW - Immatriculation provisoire"
                      description={
                        isCarteGriseDefinitiveOrder
                          ? "Pour une carte grise définitive, indiquez si vous possédez déjà un WW provisoire ou si vous souhaitez l'ajouter à votre demande."
                          : "Avec le quitus fiscal, vous pouvez aussi ajouter un WW provisoire à tarif préférentiel si vous souhaitez circuler temporairement."
                      }
                    >
                      {isCarteGriseDefinitiveOrder ? (
                        <>
                          <div className="grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="Avez-vous déjà le WW - Immatriculation provisoire ?">
                            <ImportChoiceCard
                              selected={hasExistingWw === "oui"}
                              invalid={isSubmitErrorTarget("import_has_ww")}
                              onClick={() => {
                                clearSubmitError()
                                setHasExistingWw("oui")
                              }}
                              ariaLabel="Oui, j'ai déjà le WW - Immatriculation provisoire"
                              title="Oui, je l'ai déjà"
                              description="Je pourrai joindre mon certificat WW provisoire dans les documents demandés."
                            />
                            <ImportChoiceCard
                              selected={hasExistingWw === "non"}
                              invalid={isSubmitErrorTarget("import_has_ww")}
                              onClick={() => {
                                clearSubmitError()
                                setHasExistingWw("non")
                              }}
                              ariaLabel="Non, ajouter le WW - Immatriculation provisoire avec Bureau Immatriculation"
                              title="Non, l'ajouter avec vous"
                              description="Nous ajoutons le WW à votre dossier de carte grise définitive."
                              badge="90 € TTC"
                            />
                          </div>
                          {hasExistingWw === "oui" ? (
                            <ImportFeedback tone="neutral">Le document WW - Immatriculation provisoire sera demandé dans les pièces à joindre.</ImportFeedback>
                          ) : hasExistingWw === "non" ? (
                            <ImportFeedback tone="success">Le WW sera ajouté à votre demande pour 90 € TTC.</ImportFeedback>
                          ) : null}
                        </>
                      ) : null}

                      {isQuitusFiscalOrder ? (
                        <>
                          <div className="grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="Souhaitez-vous ajouter un WW - Immatriculation provisoire ?">
                            <ImportChoiceCard
                              selected={wantsBundledWw === "oui"}
                              invalid={isSubmitErrorTarget("import_wants_ww_bundle")}
                              onClick={() => {
                                clearSubmitError()
                                setWantsBundledWw("oui")
                              }}
                              ariaLabel="Oui, ajouter le WW - Immatriculation provisoire à 90 euros"
                              title="Oui, ajouter le WW"
                              description="Option réservée aux clients qui font le quitus fiscal avec nous."
                              badge="90 € TTC"
                            />
                            <ImportChoiceCard
                              selected={wantsBundledWw === "non"}
                              invalid={isSubmitErrorTarget("import_wants_ww_bundle")}
                              onClick={() => {
                                clearSubmitError()
                                setWantsBundledWw("non")
                              }}
                              ariaLabel="Non, continuer sans WW - Immatriculation provisoire"
                              title="Non, continuer sans WW"
                              description="Je souhaite uniquement poursuivre ma demande de quitus fiscal."
                            />
                          </div>
                          {wantsBundledWw === "oui" ? (
                            <ImportFeedback tone="success">Le WW sera ajouté à votre demande pour 90 € TTC.</ImportFeedback>
                          ) : wantsBundledWw === "non" ? (
                            <ImportFeedback tone="neutral">Aucun WW ne sera ajouté à cette demande.</ImportFeedback>
                          ) : null}
                        </>
                      ) : null}
                    </ImportDiagnosticStep>
                  </div>
                </div>
              ) : null}

              {shouldRequestCocWithUs ? (
                <div className="mb-8 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#11438e]">Certificat COC</p>
                      <h2 className="mt-1 text-2xl font-black text-slate-950">Informations véhicule</h2>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Ce service concerne les véhicules d’origine Union européenne / EEE, non modifiés, disposant d’une carte grise étrangère complète.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-[#11438e]">
                      {cocEligibility?.orderable ? formatCocPrice(cocEligibility.priceCents) : "À partir de 139 € TTC"}
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <FormField label="Marque" htmlFor="coc_brand">
                      <select
                        id="coc_brand"
                        value={cocBrand}
                        onChange={(event) => {
                          setCocBrand(event.currentTarget.value)
                          setCocModel("")
                          setSelectedFiles({})
                        }}
                        required
                        className={[
                          "h-12 w-full rounded-xl border-0 bg-[#f0edec] px-3 text-sm text-slate-700 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[#11438e]",
                          getFieldErrorClassName("coc_brand"),
                        ].join(" ")}
                      >
                        <option value="">Choisir une marque</option>
                        {cocBrandOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Modèle" htmlFor="coc_model">
                      <select
                        id="coc_model"
                        value={cocModel}
                        onChange={(event) => setCocModel(event.currentTarget.value)}
                        required
                        disabled={!cocBrand}
                        className={[
                          "h-12 w-full rounded-xl border-0 bg-[#f0edec] px-3 text-sm text-slate-700 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[#11438e] disabled:cursor-not-allowed disabled:text-slate-400",
                          getFieldErrorClassName("coc_model"),
                        ].join(" ")}
                      >
                        <option value="">{cocBrand ? "Choisir un modèle" : "Choisissez d'abord une marque"}</option>
                        {cocModelOptions.map((model) => (
                          <option key={model} value={model}>{model}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Année de première mise en circulation" htmlFor="coc_year">
                      <Input id="coc_year" type="number" min="1900" max="2035" value={cocYear} onChange={(event) => setCocYear(event.currentTarget.value)} required placeholder="Ex. 2018" className={getFieldErrorClassName("coc_year")} />
                    </FormField>
                    <FormField label="Pays d’immatriculation actuel" htmlFor="coc_country">
                      <select
                        id="coc_country"
                        value={cocCountry}
                        onChange={(event) => setCocCountry(event.currentTarget.value)}
                        required
                        className={[
                          "h-12 w-full rounded-xl border-0 bg-[#f0edec] px-3 text-sm text-slate-700 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[#11438e]",
                          getFieldErrorClassName("coc_country"),
                        ].join(" ")}
                      >
                        <option value="">Choisir un pays</option>
                        {cocCountryOptions.map((country) => (
                          <option key={country} value={country}>{country}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Type de véhicule" htmlFor="coc_vehicle_type">
                      <select
                        id="coc_vehicle_type"
                        value={cocVehicleType}
                        onChange={(event) => setCocVehicleType(event.currentTarget.value as CocVehicleType)}
                        required
                        className={[
                          "h-12 w-full rounded-xl border-0 bg-[#f0edec] px-3 text-sm text-slate-700 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[#11438e]",
                          getFieldErrorClassName("coc_vehicle_type"),
                        ].join(" ")}
                      >
                        <option value="">Choisir un type</option>
                        <option value="voiture">Voiture particulière</option>
                        <option value="utilitaire">Utilitaire léger</option>
                        <option value="moto">Moto</option>
                        <option value="autre">Autre</option>
                      </select>
                    </FormField>
                    <FormField label="VIN / numéro de châssis" htmlFor="coc_vin" labelAccessory={<VinHelpBubble />}>
                      <Input id="coc_vin" value={cocVin} onChange={(event) => setCocVin(event.currentTarget.value.toUpperCase())} required maxLength={17} placeholder="17 caractères" className={getFieldErrorClassName("coc_vin")} />
                    </FormField>
                    <FormField label="Véhicule d’origine UE / EEE">
                      <div className="grid grid-cols-2 gap-3">
                        {(["oui", "non"] as CocOriginEuAnswer[]).map((value) => (
                          <BinaryChoiceButton key={value} selected={cocOriginEu === value} onClick={() => setCocOriginEu(value)} ariaLabel={value}>
                            {value === "oui" ? "Oui" : "Non"}
                          </BinaryChoiceButton>
                        ))}
                      </div>
                    </FormField>
                    <FormField label="Véhicule modifié techniquement">
                      <div className="grid grid-cols-2 gap-3">
                        {(["non", "oui"] as CocModifiedAnswer[]).map((value) => (
                          <BinaryChoiceButton key={value} selected={cocModified === value} onClick={() => setCocModified(value)} ariaLabel={value}>
                            {value === "oui" ? "Oui" : "Non"}
                          </BinaryChoiceButton>
                        ))}
                      </div>
                    </FormField>
                    <FormField label="Immatriculation étrangère actuelle" htmlFor="coc_foreign_plate">
                      <Input id="coc_foreign_plate" value={cocForeignPlate} onChange={(event) => setCocForeignPlate(event.currentTarget.value)} placeholder="Facultatif" />
                    </FormField>
                  </div>

                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                    {cocEligibility?.orderable ? (
                      <div className="space-y-2">
                        <p className="font-bold text-slate-950">Prix TTC : {formatCocPrice(cocEligibility.priceCents)}</p>
                        <p className="font-semibold text-[#11438e]">{cocEligibility.delayLabel}</p>
                        <p>Le tarif affiché est ferme pour les dossiers éligibles à une demande standard de certificat de conformité. Le délai indiqué est estimatif et commence à courir à partir de la réception d’un dossier complet et conforme.</p>
                        <p className="font-semibold text-slate-950">Documents nécessaires pour cette demande</p>
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {cocEligibility.documents.map((document) => (
                            <li key={document.key} className="rounded-lg bg-white px-3 py-2">{document.label}</li>
                          ))}
                        </ul>
                        <p className="text-xs text-slate-500">Certains fournisseurs peuvent demander des pièces complémentaires selon la marque, l’année ou les caractéristiques du véhicule.</p>
                      </div>
                    ) : (
                      <p className="font-semibold text-amber-900">
                        {cocBrand && cocYear && cocCountry && cocOriginEu && cocModified ? COC_NON_ORDERABLE_MESSAGE : "Sélectionnez la marque, l’année, le pays et l’éligibilité pour afficher le prix immédiat."}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(360px,0.9fr)_minmax(520px,1.25fr)] xl:gap-12">
                <section>
                  <h2 className="mb-6 text-sm font-bold uppercase tracking-[0.14em] text-[#11438e]">
                    Informations personnelles
                  </h2>

                  <div className="space-y-5">
                    <FormField label="Nom complet" htmlFor="full_name">
                      <Input
                        id="full_name"
                        name="full_name"
                        required
                        placeholder="Nom et prénom"
                        onInput={handleFieldInput}
                        onInvalid={handleFieldInvalid}
                        className={[
                          "h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400",
                          getFieldErrorClassName("full_name"),
                        ].join(" ")}
                      />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField label="Email*" htmlFor="email">
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder="exemple@mail.com"
                          onInput={handleFieldInput}
                          onInvalid={handleFieldInvalid}
                          className={[
                            "h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400",
                            getFieldErrorClassName("email"),
                          ].join(" ")}
                        />
                        <p className="text-[11px] leading-5 text-slate-500">
                          Cette adresse recevra automatiquement votre confirmation de commande.
                        </p>
                      </FormField>

                      <FormField label="Téléphone" htmlFor="phone">
                        <Input
                          id="phone"
                          name="phone"
                          placeholder="06 12 34 56 78"
                          onInput={handleFieldInput}
                          onInvalid={handleFieldInvalid}
                          className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
                        />
                      </FormField>
                    </div>

                    <FormField label="Adresse de livraison" htmlFor="address">
                      <Input
                        id="address"
                        name="address"
                        placeholder="Rue et numéro"
                        onInput={handleFieldInput}
                        onInvalid={handleFieldInvalid}
                        className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
                      />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField label="Ville" htmlFor="city">
                        <Input
                          id="city"
                          name="city"
                          placeholder="Ville"
                          onInput={handleFieldInput}
                          onInvalid={handleFieldInvalid}
                          className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
                        />
                      </FormField>

                      <FormField label="Code postal" htmlFor="postal_code">
                        <Input
                          id="postal_code"
                          name="postal_code"
                          placeholder="Code postal"
                          onInput={handleFieldInput}
                          onInvalid={handleFieldInvalid}
                          className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
                        />
                      </FormField>
                    </div>

                    <FormField label="Êtes-vous hébergé chez un tiers ?">
                      <input id="heberge_tiers" type="hidden" name="heberge_tiers" value={hostedByThirdParty} />
                      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Êtes-vous hébergé chez un tiers ?">
                        <BinaryChoiceButton
                          selected={hostedByThirdParty === "non"}
                          invalid={isSubmitErrorTarget("heberge_tiers")}
                          onClick={() => handleHostedByThirdPartyChange("non")}
                          ariaLabel="Non, je ne suis pas hébergé chez un tiers"
                        >
                          Non
                        </BinaryChoiceButton>
                        <BinaryChoiceButton
                          selected={hostedByThirdParty === "oui"}
                          invalid={isSubmitErrorTarget("heberge_tiers")}
                          onClick={() => handleHostedByThirdPartyChange("oui")}
                          ariaLabel="Oui, je suis hébergé chez un tiers"
                        >
                          Oui
                        </BinaryChoiceButton>
                      </div>
                      {hostedByThirdParty === "oui" ? (
                        <p className="text-[11px] leading-5 text-slate-500">
                          Ajoutez aussi la pièce d'identité de l'hébergeur recto-verso et l'attestation d'hébergement.
                        </p>
                      ) : null}
                    </FormField>

                    {isPermisConduireOrder ? (
                      <FormField label="Votre situation pour le permis de conduire*" htmlFor="permis_scenario">
                        <select
                          id="permis_scenario"
                          name="permis_scenario"
                          required
                          value={permisScenario}
                          onChange={handlePermisScenarioChange}
                          onInvalid={handleFieldInvalid}
                          className={[
                            "h-12 w-full rounded-xl border-0 bg-[#f0edec] px-3 text-sm text-slate-700 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[#11438e]",
                            getFieldErrorClassName("permis_scenario"),
                          ].join(" ")}
                        >
                          <option value="">Choisir votre situation</option>
                          {permisScenarioOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {permisScenario ? (
                          <p className="text-[11px] leading-5 text-slate-500">
                            {permisScenarioOptions.find((option) => option.value === permisScenario)?.help}
                          </p>
                        ) : (
                          <p className="text-[11px] leading-5 text-slate-500">
                            Ce choix adapte automatiquement les documents a transmettre.
                          </p>
                        )}
                      </FormField>
                    ) : null}

                    {(isCarteGriseOrder || isCpiWwOrder) ? (
                      <FormField label="Avez-vous acheté le véhicule chez un professionnel ?">
                        <input id="achat_professionnel" type="hidden" name="achat_professionnel" value={vehicleBoughtFromProfessional} />
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Avez-vous acheté le véhicule chez un professionnel ?">
                          <BinaryChoiceButton
                            selected={vehicleBoughtFromProfessional === "non"}
                            invalid={isSubmitErrorTarget("achat_professionnel")}
                            onClick={() => handleVehicleBoughtFromProfessionalChange("non")}
                            ariaLabel="Non, je n'ai pas acheté le véhicule chez un professionnel"
                          >
                            Non
                          </BinaryChoiceButton>
                          <BinaryChoiceButton
                            selected={vehicleBoughtFromProfessional === "oui"}
                            invalid={isSubmitErrorTarget("achat_professionnel")}
                            onClick={() => handleVehicleBoughtFromProfessionalChange("oui")}
                            ariaLabel="Oui, j'ai acheté le véhicule chez un professionnel"
                          >
                            Oui
                          </BinaryChoiceButton>
                        </div>
                        {vehicleBoughtFromProfessional === "oui" ? (
                          <p className="text-[11px] leading-5 text-slate-500">
                            {isCpiWwOrder
                              ? "Ajoutez la facture d'achat remise par le professionnel à la place de l'acte de vente."
                              : "Ajoutez aussi le récépissé de déclaration d'achat remis par le professionnel."}
                          </p>
                        ) : null}
                      </FormField>
                    ) : null}

                    {isCompanyCarteGriseOrder ? (
                      <FormField label="Faites-vous la démarche au nom d'une entreprise ?">
                        <input id="entreprise_demande" type="hidden" name="entreprise_demande" value={companyApplicant} />
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Faites-vous la démarche au nom d'une entreprise ?">
                          <BinaryChoiceButton
                            selected={companyApplicant === "non"}
                            invalid={isSubmitErrorTarget("entreprise_demande")}
                            onClick={() => handleCompanyApplicantChange("non")}
                            ariaLabel="Non, je ne fais pas la démarche au nom d'une entreprise"
                          >
                            Non
                          </BinaryChoiceButton>
                          <BinaryChoiceButton
                            selected={companyApplicant === "oui"}
                            invalid={isSubmitErrorTarget("entreprise_demande")}
                            onClick={() => handleCompanyApplicantChange("oui")}
                            ariaLabel="Oui, je fais la démarche au nom d'une entreprise"
                          >
                            Oui
                          </BinaryChoiceButton>
                        </div>
                        {companyApplicant === "oui" ? (
                          <p className="text-[11px] leading-5 text-slate-500">
                            Ajoutez un extrait Kbis récent ou un avis SIRENE/RNE de l'entreprise.
                          </p>
                        ) : null}
                      </FormField>
                    ) : null}

                    {isDeclarationAchatOrder ? (
                      <FormField label="Êtes-vous un professionnel de l'automobile ?">
                        <input id="professionnel_auto" type="hidden" name="professionnel_auto" value={isAutomotiveProfessional} />
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Êtes-vous un professionnel de l'automobile ?">
                          <BinaryChoiceButton
                            selected={isAutomotiveProfessional === "non"}
                            invalid={isSubmitErrorTarget("professionnel_auto")}
                            onClick={() => handleAutomotiveProfessionalChange("non")}
                            ariaLabel="Non, je ne suis pas un professionnel de l'automobile"
                          >
                            Non
                          </BinaryChoiceButton>
                          <BinaryChoiceButton
                            selected={isAutomotiveProfessional === "oui"}
                            invalid={isSubmitErrorTarget("professionnel_auto")}
                            onClick={() => handleAutomotiveProfessionalChange("oui")}
                            ariaLabel="Oui, je suis un professionnel de l'automobile"
                          >
                            Oui
                          </BinaryChoiceButton>
                        </div>
                        {isAutomotiveProfessional === "oui" ? (
                          <p className="text-[11px] leading-5 text-slate-500">
                            Ajoutez un extrait Kbis récent, ou un avis SIRENE/RNE équivalent si votre statut ne relève pas du RCS, avec une activité automobile identifiable.
                          </p>
                        ) : (
                          <p className="text-[11px] leading-5 text-slate-500">
                            La déclaration d'achat est une démarche destinée aux professionnels de l'automobile.
                          </p>
                        )}
                      </FormField>
                    ) : null}

                    <FormField label="Notes additionnelles" htmlFor="notes">
                      <Textarea
                        id="notes"
                        name="notes"
                        placeholder="Précisez ici toute information utile..."
                        onInput={handleFieldInput}
                        onInvalid={handleFieldInvalid}
                        className="min-h-32 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
                      />
                    </FormField>
                  </div>
                </section>

                <section>
                  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#11438e]">
                        Documents requis
                      </h2>
                      <p className="mt-2 text-xs text-slate-500">
                        Photos, PDF et fichiers acceptés: {ORDER_UPLOAD_FORMATS_LABEL}. COC: ZIP exclu.
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-[#e7eeff] px-3 py-2 text-xs font-semibold text-[#11438e]">
                      <Upload className="h-4 w-4" />
                      Dépôt sécurisé
                    </div>
                  </div>

                  {isPermisConduireOrder && !permisScenario ? (
                    <div className="rounded-2xl border border-blue-100 bg-blue-50 px-5 py-6 text-sm leading-6 text-blue-950">
                      Choisissez d'abord votre situation pour afficher les documents adaptes a votre demande de permis de conduire.
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {uploadCards.map((card, index) => {
                      const isLastOdd = uploadCards.length % 2 === 1 && index === uploadCards.length - 1

                      if (card.type === "group") {
                        const Icon = card.meta.icon
                        const isCardInvalid = isSubmitErrorTarget(card.id)

                        return (
                          <div
                            key={card.id}
                            aria-invalid={isCardInvalid}
                            className={[
                              "rounded-2xl border-2 border-dashed border-slate-200 bg-[#f6f3f2] px-5 py-6 transition-all hover:border-[#3467ff]/40 hover:bg-[#ebe7e7]",
                              isCardInvalid ? "border-red-500 bg-red-50 ring-2 ring-red-100" : "",
                              isLastOdd ? "sm:col-span-2" : "",
                            ].join(" ")}
                          >
                            <div className="flex flex-col items-center text-center">
                              <div className="mb-4 rounded-full bg-[#e7eeff] p-3 text-[#3467ff]">
                                <Icon className="h-6 w-6" />
                              </div>
                              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#11438e]">{card.label}</p>
                              {card.meta.hint ? <p className="mt-2 text-[11px] leading-4 text-slate-500">{card.meta.hint}</p> : null}
                            </div>

                            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              {card.documents.map((doc) => {
                                const fileName = selectedFiles[doc.name]
                                const isSlotInvalid = isCardInvalid || isSubmitErrorTarget(doc.name)

                                return (
                                  <label
                                    key={doc.name}
                                    htmlFor={doc.name}
                                    aria-invalid={isSlotInvalid}
                                    className={[
                                      "group/slot flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-4 text-center transition-all hover:border-[#3467ff]/40 hover:bg-[#f8fbff]",
                                      isSlotInvalid ? "border-red-500 ring-2 ring-red-100" : "",
                                    ].join(" ")}
                                  >
                                    <input
                                      id={doc.name}
                                      name={doc.name}
                                      type="file"
                                      accept={getDocumentUploadAccept(doc.name)}
                                      className="sr-only"
                                      onChange={(event) => handleFileChange(doc.name, event.currentTarget)}
                                    />

                                    <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#11438e]">
                                      {getGroupedSlotLabel(doc)}
                                    </p>
                                    {fileName ? (
                                      <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-slate-500">
                                        {fileName}
                                      </p>
                                    ) : (
                                      <p className="mt-2 text-[11px] leading-4 text-slate-500">Ajouter un document</p>
                                    )}
                                  </label>
                                )
                              })}
                            </div>
                          </div>
                        )
                      }

                      const doc = card.document
                      const meta = getDocumentMeta(doc)
                      const Icon = meta.icon
                      const isCardInvalid = isSubmitErrorTarget(doc.name)

                      return (
                        <label
                          key={doc.name}
                          htmlFor={doc.name}
                          aria-invalid={isCardInvalid}
                          className={[
                            "group relative flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-[#f6f3f2] px-5 py-6 text-center transition-all hover:border-[#3467ff]/40 hover:bg-[#ebe7e7]",
                            isCardInvalid ? "border-red-500 bg-red-50 ring-2 ring-red-100" : "",
                            isLastOdd ? "sm:col-span-2" : "",
                          ].join(" ")}
                        >
                          <input
                            id={doc.name}
                            name={doc.name}
                            type="file"
                            accept={getDocumentUploadAccept(doc.name)}
                            className="sr-only"
                            onChange={(event) => handleFileChange(doc.name, event.currentTarget)}
                          />

                          <div className="mb-4 rounded-full bg-[#e7eeff] p-3 text-[#3467ff] transition-transform group-hover:scale-105">
                            <Icon className="h-6 w-6" />
                          </div>

                          <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#11438e]">
                            {doc.label}
                          </p>
                          <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-slate-500">
                            {selectedFiles[doc.name] || meta.hint}
                          </p>
                          <div className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-[#3467ff]">
                            <Upload className="h-3.5 w-3.5" />
                            {selectedFiles[doc.name] ? "Document prêt" : "Ajouter un document"}
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </section>
              </div>
            </div>

            <div className="border-t border-slate-200/80 bg-[#f0edec] px-6 py-5 sm:px-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dce7ff] text-[#3467ff]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#11438e]">Paiement sécurisé par Stripe</p>
                    <p className="text-[11px] text-slate-500">
                      {checkoutUrl
                        ? showCheckoutFallback
                          ? "Si rien ne se passe, ouvrez le paiement."
                          : "Redirection vers le paiement..."
                        : shouldRequestCocWithUs && cocEligibility?.orderable
                          ? `COC: paiement en ligne de ${formatCocPrice(cocEligibility.priceCents)} TTC. ${cocEligibility.delayLabel}.`
                          : isCarteGriseTaxEstimateOrder
                          ? "Carte grise: paiement en ligne de nos frais de service uniquement. Les taxes seront réglées plus tard par virement."
                          : "Vos informations de paiement sont chiffrées et traitées en toute sécurité."}
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-3 md:w-auto">
                  {submitError ? (
                    <div
                      ref={submitErrorRef}
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm md:max-w-[27rem]"
                    >
                      <p className="font-bold">{submitError.title}</p>
                      <p className="mt-1 leading-5">{submitError.description}</p>
                    </div>
                  ) : null}

                  <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={resetDialogState}
                      disabled={loading || (shouldRequestCocWithUs && !cocEligibility?.orderable)}
                      className="h-12 rounded-xl border-0 bg-white px-8 text-slate-600 shadow-none hover:bg-slate-100"
                    >
                      Annuler
                    </Button>
                    <Button
                      type={checkoutUrl ? "button" : "submit"}
                      onClick={checkoutUrl ? openCheckoutUrl : undefined}
                      disabled={loading}
                      className="h-12 rounded-xl bg-gradient-to-r from-[#002d69] to-[#11438e] px-8 font-bold uppercase tracking-[0.12em]"
                    >
                      {checkoutUrl
                        ? "Ouvrir le paiement"
                        : loading
                          ? submissionStage === "checkout"
                            ? "Préparation du paiement..."
                            : `Envoi ${uploadProgress}%`
                          : "Envoyer la commande"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </OrderFormContext.Provider>
  )
}

function shouldGroupDocuments(current: DocumentDefinition, next: DocumentDefinition) {
  return current.name.endsWith("_recto") && next.name === current.name.replace(/_recto$/, "_verso")
}

function isOptionalUploadDocument(document: DocumentDefinition) {
  return (
    document.label.toLowerCase().includes("recommand") ||
    document.name.includes("controle") ||
    document.name.includes("avis_medical") ||
    document.name.includes("assr") ||
    document.name.includes("recensement") ||
    document.name.includes("japd") ||
    document.name.includes("autre_categorie") ||
    document.name.includes("permis_suspendu") ||
    document.name.includes("psychotechniques")
  )
}

function summarizeSelectedUploads(formData: FormData, documents: DocumentDefinition[]) {
  return documents.reduce(
    (summary, document) => {
      const file = formData.get(document.name)
      if (file instanceof File && file.size > 0) {
        summary.selectedDocumentCount += 1
        summary.totalUploadBytes += file.size
      }

      return summary
    },
    { selectedDocumentCount: 0, totalUploadBytes: 0 }
  )
}

function isCocUploadDocumentKey(name: string) {
  return name.startsWith("coc_")
}

function getDocumentUploadAccept(name: string) {
  return isCocUploadDocumentKey(name) ? COC_UPLOAD_ACCEPT : ORDER_UPLOAD_ACCEPT
}

function validateSelectedDocumentUploadFile(name: string, file: File) {
  return isCocUploadDocumentKey(name) ? validateSelectedCocUploadFile(file) : validateSelectedUploadFile(file)
}

function validateRequiredUploadGroups(formData: FormData, documents: DocumentDefinition[]): MissingRequiredUpload | null {
  for (let index = 0; index < documents.length; index += 1) {
    const current = documents[index]
    const next = documents[index + 1]

    if (next && shouldGroupDocuments(current, next)) {
      if (isOptionalUploadDocument(current) || isOptionalUploadDocument(next)) {
        index += 1
        continue
      }

      if (!hasSelectedUploadFile(formData, current) && !hasSelectedUploadFile(formData, next)) {
        const label = buildGroupedDocumentLabel(current, next)

        return {
          documentGroupKey: `${current.name}-${next.name}`,
          label,
          description: getMissingDocumentGroupDescription(label),
        }
      }

      index += 1
      continue
    }

    if (isOptionalUploadDocument(current)) continue

    if (!hasSelectedUploadFile(formData, current)) {
      return {
        documentKey: current.name,
        label: current.label,
        description: getMissingDocumentDescription(current),
      }
    }
  }

  return null
}

function hasSelectedUploadFile(formData: FormData, document: DocumentDefinition) {
  const file = formData.get(document.name)
  return file instanceof File && file.size > 0
}

function getMissingDocumentGroupDescription(label: string) {
  return `Merci d'ajouter au moins un fichier pour ${label}. Si le recto et le verso sont dans le meme PDF/scan, ajoutez-le dans l'un des deux emplacements.`
}

function getMissingDocumentDescription(document: DocumentDefinition) {
  return `Merci d'ajouter le document requis: ${document.label}.`
}

function getPermisScenarioLabel(value: PermisScenario) {
  return permisScenarioOptions.find((option) => option.value === value)?.label || ""
}

function getCocVehicleTypeLabel(value: CocVehicleType) {
  switch (value) {
    case "voiture":
      return "Voiture particulière"
    case "utilitaire":
      return "Utilitaire léger"
    case "moto":
      return "Moto"
    case "autre":
      return "Autre"
    default:
      return "Non renseigné"
  }
}

function buildGroupedDocumentLabel(current: DocumentDefinition, next: DocumentDefinition) {
  const currentBase = stripSideSuffix(current.label)
  const nextBase = stripSideSuffix(next.label)
  const baseLabel = currentBase === nextBase ? currentBase : current.label

  if (current.name.startsWith("permis_")) {
    return baseLabel === "Permis" ? "Permis de conduire (recto et verso)" : `${baseLabel} (recto et verso)`
  }

  return `${baseLabel} (recto et verso)`
}

function getGroupedDocumentMeta(document: DocumentDefinition): DocumentMeta {
  if (document.name.startsWith("permis_")) {
    return { icon: BadgeCheck, hint: "" }
  }

  return { icon: IdCard, hint: "" }
}

function getGroupedSlotLabel(document: DocumentDefinition) {
  return document.name.endsWith("_recto") ? "Recto" : "Verso"
}

function stripSideSuffix(label: string) {
  return label.replace(/\s*\((recto|verso)\)$/i, "").trim()
}

function ImportDiagnosticStep({
  step,
  title,
  description,
  children,
}: {
  step: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[42px_minmax(0,1fr)]">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#11438e] text-sm font-black text-white">
        {step}
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-black text-slate-950">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        <div className="mt-4 space-y-3">{children}</div>
      </div>
    </section>
  )
}

function ImportChoiceCard({
  selected,
  invalid = false,
  onClick,
  ariaLabel,
  title,
  description,
  badge,
}: {
  selected: boolean
  invalid?: boolean
  onClick: () => void
  ariaLabel: string
  title: string
  description: string
  badge?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      className={[
        "flex min-h-[116px] flex-col items-start justify-between rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11438e] focus-visible:ring-offset-2",
        invalid
          ? "border-red-500 bg-red-50 shadow-sm ring-2 ring-red-100"
          : selected
          ? "border-[#11438e] bg-[#e7eeff] shadow-sm"
          : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/60",
      ].join(" ")}
    >
      <span className="flex w-full items-start justify-between gap-3">
        <span>
          <span className="block text-sm font-black text-slate-950">{title}</span>
          <span className="mt-1 block text-xs leading-5 text-slate-600">{description}</span>
        </span>
        <span
          className={[
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-black",
            selected ? "border-[#11438e] bg-[#11438e] text-white" : "border-slate-300 bg-white text-transparent",
          ].join(" ")}
          aria-hidden="true"
        >
          ✓
        </span>
      </span>
      {badge ? (
        <span className="mt-3 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-black text-amber-900">
          {badge}
        </span>
      ) : null}
    </button>
  )
}

function ImportFeedback({ tone, children }: { tone: "neutral" | "success"; children: ReactNode }) {
  return (
    <p
      className={[
        "rounded-xl border px-3 py-2 text-xs font-semibold leading-5",
        tone === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-blue-100 bg-white text-slate-600",
      ].join(" ")}
    >
      {children}
    </p>
  )
}

function ImportStatusPill({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{label}</span>
      <span className={["text-right text-xs font-black", active ? "text-[#11438e]" : "text-slate-400"].join(" ")}>
        {value}
      </span>
    </div>
  )
}

function FormField({
  label,
  htmlFor,
  labelAccessory,
  children,
}: {
  label: string
  htmlFor?: string
  labelAccessory?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500" htmlFor={htmlFor}>
          {label}
        </Label>
        {labelAccessory}
      </div>
      {children}
    </div>
  )
}

function VinHelpBubble() {
  const vinLocations = [
    ["Allemagne", "Zulassungsbescheinigung Teil I, champ E."],
    ["Belgique", "Certificat d'immatriculation, rubrique E."],
    ["Espagne", "Permiso de circulación, champ E."],
    ["Italie", "Carta di circolazione, rubrique E."],
    ["Pays-Bas", "Kentekenbewijs, champ E."],
    ["Portugal", "Certificado de matrícula, rubrique E."],
  ]

  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label="Où trouver le VIN ?"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#11438e]/25 bg-[#e7eeff] text-[#11438e] shadow-sm transition hover:bg-[#d8e5ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11438e] focus-visible:ring-offset-2"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-7 z-50 hidden w-[min(22rem,80vw)] -translate-x-1/2 rounded-2xl border border-blue-100 bg-white p-4 text-left text-xs leading-5 text-slate-700 shadow-2xl group-focus-within:block group-hover:block"
      >
        <span className="block font-bold text-slate-950">Où trouver le VIN ?</span>
        <span className="mt-1 block">
          Le VIN, ou numéro de châssis, comporte généralement 17 caractères. Sur les cartes grises européennes, il se trouve souvent à la rubrique E.
        </span>
        <span className="mt-2 block space-y-1">
          {vinLocations.map(([country, location]) => (
            <span key={country} className="block">
              <span className="font-semibold text-[#11438e]">{country} :</span> {location}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

function BinaryChoiceButton({
  selected,
  invalid = false,
  onClick,
  ariaLabel,
  children,
}: {
  selected: boolean
  invalid?: boolean
  onClick: () => void
  ariaLabel: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      className={[
        "flex h-12 items-center justify-center rounded-xl border px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11438e] focus-visible:ring-offset-2",
        invalid
          ? "border-red-500 bg-red-50 text-red-700 ring-2 ring-red-100"
          : selected
          ? "border-[#11438e] bg-[#e7eeff] text-[#11438e]"
          : "border-transparent bg-[#f0edec] text-slate-600 hover:bg-[#e8e4e3]",
      ].join(" ")}
    >
      {children}
    </button>
  )
}

export function useOrderForm() {
  const ctx = useContext(OrderFormContext)
  if (!ctx) throw new Error("useOrderForm must be used within OrderFormProvider")
  return ctx
}

export function OrderNowButton({
  serviceType,
  children,
  className,
  size,
  variant,
  onClickCapture,
}: {
  serviceType: string
  children?: ReactNode
  className?: string
  size?: ComponentProps<typeof Button>["size"]
  variant?: ComponentProps<typeof Button>["variant"]
  onClickCapture?: ComponentProps<typeof Button>["onClickCapture"]
}) {
  const { openOrderForm } = useOrderForm()

  return (
    <Button className={className} size={size} variant={variant} onClickCapture={onClickCapture} onClick={() => openOrderForm(serviceType)}>
      {children ?? "Commander"}
    </Button>
  )
}
