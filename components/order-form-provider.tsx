"use client"

import type { ComponentProps, FormEvent, ReactNode } from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import {
  BadgeCheck,
  CarFront,
  CreditCard,
  FileBadge2,
  FileCheck2,
  Home,
  IdCard,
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
import { ORDER_UPLOAD_ACCEPT, validateSelectedUploadFile } from "@/lib/upload-formats"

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

type FormControlElement = HTMLInputElement | HTMLTextAreaElement

const ORDER_DRAFT_SESSION_STORAGE_KEY = "bureau-immatriculation.orderDraftSessionId"
const ORDER_DRAFT_ID_STORAGE_KEY = "bureau-immatriculation.orderDraftId"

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
  const [selectedFiles, setSelectedFiles] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [submissionStage, setSubmissionStage] = useState<"idle" | "uploading" | "checkout">("idle")
  const [checkoutUrl, setCheckoutUrl] = useState("")
  const [showCheckoutFallback, setShowCheckoutFallback] = useState(false)
  const { toast } = useToast()
  const formRef = useRef<HTMLFormElement | null>(null)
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
  }, [open, serviceType, simulationSummary, hostedByThirdParty, vehicleBoughtFromProfessional, isAutomotiveProfessional])

  const resetDialogState = useCallback(() => {
    setOpen(false)
    setLoading(false)
    setUploadProgress(0)
    setSubmissionStage("idle")
    setCheckoutUrl("")
    setShowCheckoutFallback(false)
    setServiceType("")
    setSimulationSummary("")
    setHostedByThirdParty("")
    setVehicleBoughtFromProfessional("")
    setIsAutomotiveProfessional("")
    setSelectedFiles({})
  }, [])

  const openOrderForm = useCallback((config?: string | { serviceType?: string; simulationSummary?: string }) => {
    setSelectedFiles({})
    setLoading(false)
    setUploadProgress(0)
    setSubmissionStage("idle")
    setCheckoutUrl("")
    setShowCheckoutFallback(false)
    setHostedByThirdParty("")
    setVehicleBoughtFromProfessional("")
    setIsAutomotiveProfessional("")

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

  function normalizeServiceType(type: string): "cpi-ww" | "duplicata-carte-grise" | "succession-heritage" | "transformation-2-5-places" | "carte-grise-finale-voiture-importee" | "carte-grise" | "cession" | "kbis" | "changement-adresse" | "quitus-fiscal" | "lever-immobilisation" | "declaration-achat" | "autre" {
    const t = (type || "").toLowerCase()
    if (t.includes("cpi") && t.includes("ww")) return "cpi-ww"
    if (t.includes("immobilisation")) return "lever-immobilisation"
    if (t.includes("duplicata")) return "duplicata-carte-grise"
    if (t.includes("2 places") && t.includes("5 places")) return "transformation-2-5-places"
    if ((t.includes("declaration") || t.includes("déclaration")) && t.includes("achat")) return "declaration-achat"
    if (t.includes("succession") || t.includes("heritage") || t.includes("héritage")) return "succession-heritage"
    if (t.includes("succession") || t.includes("heritage") || t.includes("héritage")) return "carte-grise"
    if (t.includes("carte grise finale") || (t.includes("voiture import") && t.includes("finale"))) return "carte-grise-finale-voiture-importee"
    if (t.includes("carte") && t.includes("grise")) return "carte-grise"
    if (t.includes("cession")) return "cession"
    if (t.includes("kbis")) return "kbis"
    if (t.includes("changement") && t.includes("adresse")) return "changement-adresse"
    if (t.includes("quitus")) return "quitus-fiscal"
    return "autre"
  }

  const normalizedOrderType = normalizeServiceType(serviceType)
  const isCarteGriseOrder = normalizedOrderType === "carte-grise"
  const isCpiWwOrder = normalizedOrderType === "cpi-ww"
  const isDeclarationAchatOrder = normalizedOrderType === "declaration-achat"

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
      { name: "certificat_conformite", label: "Certificat de conformité" },
      { name: "acte_de_vente", label: "Acte de vente" },
      { name: "assurance", label: "Assurance" },
    ]

    const carteGriseFinaleVoitureImportee = [
      { name: "identite_recto", label: "Pièce d'identité (recto)" },
      { name: "identite_verso", label: "Pièce d'identité (verso)" },
      { name: "permis_recto", label: "Permis (recto)" },
      { name: "permis_verso", label: "Permis (verso)" },
      { name: "quitus_fiscal", label: "Quitus fiscal" },
      { name: "certificat_ww_provisoire", label: "Certificat WW provisoire" },
      { name: "controle_technique_francais", label: "Contrôle technique français de moins de 6 mois" },
      { name: "assurance", label: "Assurance" },
      { name: "justificatif_domicile", label: "Justificatif de domicile (<6 mois)" },
      { name: "certificat_conformite", label: "Certificat de conformité" },
    ]

    const leverImmobilisation = [
      { name: "carte_grise", label: "Carte grise" },
      { name: "fiche_immobilisation", label: "Fiche d'immobilisation" },
    ]

    switch (normalizeServiceType(serviceType)) {
      case "cession":
        return withHostingDocuments(cession)
      case "declaration-achat":
        return withHostingDocuments(withAutomotiveProfessionalDocument(declarationAchat))
      case "cpi-ww":
        return withHostingDocuments(cpiWw)
      case "duplicata-carte-grise":
        return withHostingDocuments(duplicataCarteGrise)
      case "succession-heritage":
        return withHostingDocuments(successionHeritage)
      case "transformation-2-5-places":
        return withHostingDocuments(transformationDeuxPlacesCinqPlaces)
      case "lever-immobilisation":
        return withHostingDocuments(leverImmobilisation)
      case "carte-grise":
        return withHostingDocuments(withProfessionalPurchaseDocument(carteGrise))
      case "kbis":
        return withHostingDocuments(kbis)
      case "changement-adresse":
        return withHostingDocuments(changementAdresse)
      case "quitus-fiscal":
        return withHostingDocuments(quitusFiscal)
      case "carte-grise-finale-voiture-importee":
        return withHostingDocuments(carteGriseFinaleVoitureImportee)
      default:
        return withHostingDocuments(common)
    }
  }, [serviceType, hostedByThirdParty, vehicleBoughtFromProfessional, isAutomotiveProfessional])

  function getDocumentMeta(doc: DocumentDefinition): DocumentMeta {
    if (doc.name.includes("permis")) {
      return { icon: BadgeCheck, hint: "Recto, verso ou scan complet" }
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
      return `Merci de saisir au moins ${field.minLength} caractères.`
    }

    if (validity.tooLong) {
      return `Merci de saisir au maximum ${field.maxLength} caractères.`
    }

    if (validity.patternMismatch) {
      return "Le format saisi n'est pas valide."
    }

    return ""
  }

  function handleFieldInvalid(event: FormEvent<FormControlElement>) {
    event.currentTarget.setCustomValidity(getFrenchValidationMessage(event.currentTarget))
  }

  function handleFieldInput(event: FormEvent<FormControlElement>) {
    event.currentTarget.setCustomValidity("")
    scheduleDraftAutosave()
  }

  function handleFileChange(name: string, input: HTMLInputElement) {
    const file = input.files?.[0] ?? null

    if (file) {
      const validationError = validateSelectedUploadFile(file)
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
    scheduleDraftAutosave()
  }

  function handleHostedByThirdPartyChange(value: "oui" | "non") {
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
    setIsAutomotiveProfessional(value)

    if (value === "non") {
      setSelectedFiles((current) => {
        const next = { ...current }
        delete next.justificatif_professionnel_automobile
        return next
      })
    }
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

    if (!hostedByThirdParty) {
      reportOrderDiagnostic("order_form_submit_blocked", {
        reason: "missing_hosting_answer",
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
      toast({
        title: "Information manquante",
        description: "Merci d'indiquer si vous êtes un professionnel de l'automobile.",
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
      toast({
        title: "Documents manquants",
        description: missingUpload.description,
        variant: "destructive",
      })
      return
    }

    reportOrderDiagnostic("order_form_submit_clicked")

    for (const doc of docsByService) {
      const file = formData.get(doc.name)
      if (file instanceof File && file.size > 0) {
        const validationError = validateSelectedUploadFile(file)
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
    const notes = String(formData.get("notes") || "").trim()
    const hostingNote = `Hébergé chez un tiers: ${hostedByThirdParty === "oui" ? "Oui" : "Non"}`
    const professionalPurchaseNote = isCarteGriseOrder || isCpiWwOrder
      ? `Véhicule acheté chez un professionnel: ${vehicleBoughtFromProfessional === "oui" ? "Oui" : "Non"}`
      : ""
    const automotiveProfessionalNote = isDeclarationAchatOrder
      ? `Professionnel de l'automobile: ${isAutomotiveProfessional === "oui" ? "Oui" : "Non"}`
      : ""
    formData.set("heberge_tiers", hostedByThirdParty)
    formData.set("achat_professionnel", vehicleBoughtFromProfessional)
    formData.set("professionnel_auto", isAutomotiveProfessional)
    formData.set(
      "notes",
      [notes, hostingNote, professionalPurchaseNote, automotiveProfessionalNote, simulationSummary].filter(Boolean).join("\n\n")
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
                  {isCarteGriseOrder ? (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#11438e]">
                      À payer maintenant: uniquement les frais de service Bureau Immatriculation. Les taxes officielles estimées seront réglées plus tard par virement après validation du dossier.
                    </p>
                  ) : null}
                </div>
              )}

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
                        className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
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
                          className="h-12 rounded-xl border-0 bg-[#f0edec] shadow-none placeholder:text-slate-400"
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
                          onClick={() => handleHostedByThirdPartyChange("non")}
                          ariaLabel="Non, je ne suis pas hébergé chez un tiers"
                        >
                          Non
                        </BinaryChoiceButton>
                        <BinaryChoiceButton
                          selected={hostedByThirdParty === "oui"}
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

                    {(isCarteGriseOrder || isCpiWwOrder) ? (
                      <FormField label="Avez-vous acheté le véhicule chez un professionnel ?">
                        <input id="achat_professionnel" type="hidden" name="achat_professionnel" value={vehicleBoughtFromProfessional} />
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Avez-vous acheté le véhicule chez un professionnel ?">
                          <BinaryChoiceButton
                            selected={vehicleBoughtFromProfessional === "non"}
                            onClick={() => handleVehicleBoughtFromProfessionalChange("non")}
                            ariaLabel="Non, je n'ai pas acheté le véhicule chez un professionnel"
                          >
                            Non
                          </BinaryChoiceButton>
                          <BinaryChoiceButton
                            selected={vehicleBoughtFromProfessional === "oui"}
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

                    {isDeclarationAchatOrder ? (
                      <FormField label="Êtes-vous un professionnel de l'automobile ?">
                        <input id="professionnel_auto" type="hidden" name="professionnel_auto" value={isAutomotiveProfessional} />
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Êtes-vous un professionnel de l'automobile ?">
                          <BinaryChoiceButton
                            selected={isAutomotiveProfessional === "non"}
                            onClick={() => handleAutomotiveProfessionalChange("non")}
                            ariaLabel="Non, je ne suis pas un professionnel de l'automobile"
                          >
                            Non
                          </BinaryChoiceButton>
                          <BinaryChoiceButton
                            selected={isAutomotiveProfessional === "oui"}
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
                        Formats acceptés: PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, ZIP.
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-[#e7eeff] px-3 py-2 text-xs font-semibold text-[#11438e]">
                      <Upload className="h-4 w-4" />
                      Dépôt sécurisé
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {uploadCards.map((card, index) => {
                      const isLastOdd = uploadCards.length % 2 === 1 && index === uploadCards.length - 1

                      if (card.type === "group") {
                        const Icon = card.meta.icon

                        return (
                          <div
                            key={card.id}
                            className={[
                              "rounded-2xl border-2 border-dashed border-slate-200 bg-[#f6f3f2] px-5 py-6 transition-all hover:border-[#3467ff]/40 hover:bg-[#ebe7e7]",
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

                                return (
                                  <label
                                    key={doc.name}
                                    htmlFor={doc.name}
                                    className="group/slot flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-4 text-center transition-all hover:border-[#3467ff]/40 hover:bg-[#f8fbff]"
                                  >
                                    <input
                                      id={doc.name}
                                      name={doc.name}
                                      type="file"
                                      accept={ORDER_UPLOAD_ACCEPT}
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
                                      <p className="mt-2 text-[11px] leading-4 text-slate-500">Ajouter un fichier</p>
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

                      return (
                        <label
                          key={doc.name}
                          htmlFor={doc.name}
                          className={[
                            "group relative flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-[#f6f3f2] px-5 py-6 text-center transition-all hover:border-[#3467ff]/40 hover:bg-[#ebe7e7]",
                            isLastOdd ? "sm:col-span-2" : "",
                          ].join(" ")}
                        >
                          <input
                            id={doc.name}
                            name={doc.name}
                            type="file"
                            accept={ORDER_UPLOAD_ACCEPT}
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
                            {selectedFiles[doc.name] ? "Fichier prêt" : "Ajouter un fichier"}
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
                        : isCarteGriseOrder
                          ? "Carte grise: paiement en ligne de nos frais de service uniquement. Les taxes seront réglées plus tard par virement."
                          : "Vos informations de paiement sont chiffrées et traitées en toute sécurité."}
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={resetDialogState}
                    disabled={loading}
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
          </form>
        </DialogContent>
      </Dialog>
    </OrderFormContext.Provider>
  )
}

function shouldGroupDocuments(current: DocumentDefinition, next: DocumentDefinition) {
  return (
    (current.name === "permis_recto" && next.name === "permis_verso") ||
    (current.name === "identite_recto" && next.name === "identite_verso") ||
    (current.name === "hebergeur_identite_recto" && next.name === "hebergeur_identite_verso")
  )
}

function isOptionalUploadDocument(document: DocumentDefinition) {
  return document.name.includes("controle")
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

function validateRequiredUploadGroups(formData: FormData, documents: DocumentDefinition[]): MissingRequiredUpload | null {
  for (let index = 0; index < documents.length; index += 1) {
    const current = documents[index]
    const next = documents[index + 1]

    if (next && shouldGroupDocuments(current, next)) {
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

function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500" htmlFor={htmlFor}>
        {label}
      </Label>
      {children}
    </div>
  )
}

function BinaryChoiceButton({
  selected,
  onClick,
  ariaLabel,
  children,
}: {
  selected: boolean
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
        selected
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
