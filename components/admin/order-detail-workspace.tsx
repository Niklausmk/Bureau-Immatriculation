"use client"

import type { ReactNode } from "react"
import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Copy, Download, ExternalLink, FileText, History, Loader2, Save, Send, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  ORDER_PRIORITIES,
  ORDER_PRIORITY_LABELS,
  ORDER_STATUS_LABELS,
  formatAdminDate,
  formatCurrencyAmount,
  getOrderStatusesForService,
  getPriorityBadgeClass,
  getOrderPriorityLabel,
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
  normalizeOrderStatus,
} from "@/lib/admin"

type OrderWorkspaceOrder = {
  id: string
  service_type: string | null
  full_name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  notes: string | null
  created_at: string
  updated_at: string | null
  payment_status: string | null
  paid_at: string | null
  amount_total: number | null
  currency: string | null
  stripe_checkout_session_id: string | null
  stripe_payment_intent_id: string | null
  order_status: string | null
  priority: string | null
  coc_status: string | null
  coc_metadata: Record<string, unknown> | null
  coc_internal_notes: string | null
}

type OrderWorkspaceDocument = {
  id: string
  doc_label: string
  original_name: string | null
  uploaded_at: string
}

type OrderWorkspaceGroupedPdf = {
  filename: string
  page_count: number
  size_bytes: number
  generated_at: string
  sent_at: string | null
  sent_to: string | null
  warnings: string[] | null
} | null

type PartnerTarget = {
  key: string
  label: string
  to: string
  greeting: string
  category: string
}

type PartnerRecipient = {
  key: string
  label: string
  to: string
  greeting: string
}

type OrderWorkspaceActivity = {
  id: string
  type: string
  actor_email: string | null
  message: string
  created_at: string
}

const activityTypeLabels: Record<string, string> = {
  status_changed: "Statut",
  priority_changed: "Priorité",
  order_edited: "Modification",
  note_added: "Note interne",
  payment_link_generated: "Paiement",
  pending_payment_email_sent: "Relance paiement",
  partner_dossier_sent: "Envoi dossier",
}

const cocStatusLabels: Record<string, string> = {
  not_applicable: "Non applicable",
  a_commander_fournisseur: "À commander fournisseur",
  commande_fournisseur: "Commandé fournisseur",
  recu_fournisseur: "Reçu fournisseur",
  envoye_client: "Envoyé client",
  annule_rembourse: "Annulé / remboursé",
}

export function AdminOrderDetailWorkspace({
  order,
  documents,
  activity,
  groupedPdf,
  partnerTarget,
  partnerRecipients,
}: {
  order: OrderWorkspaceOrder
  documents: OrderWorkspaceDocument[]
  activity: OrderWorkspaceActivity[]
  groupedPdf: OrderWorkspaceGroupedPdf
  partnerTarget: PartnerTarget
  partnerRecipients: PartnerRecipient[]
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [isRefreshing, startRefreshing] = useTransition()
  const [formState, setFormState] = useState({
    service_type: order.service_type || "",
    full_name: order.full_name,
    email: order.email || "",
    phone: order.phone || "",
    address: order.address || "",
    city: order.city || "",
    postal_code: order.postal_code || "",
    notes: order.notes || "",
    order_status: normalizeOrderStatus(order.order_status),
    priority: order.priority || "normal",
    coc_status: order.coc_status || "not_applicable",
    coc_internal_notes: order.coc_internal_notes || "",
  })
  const [internalNote, setInternalNote] = useState("")
  const [generatedPaymentLink, setGeneratedPaymentLink] = useState("")
  const [saving, setSaving] = useState(false)
  const [savingNote, setSavingNote] = useState(false)
  const [creatingLink, setCreatingLink] = useState(false)
  const [sendingPartnerDossier, setSendingPartnerDossier] = useState(false)
  const [selectedPartnerRecipientKey, setSelectedPartnerRecipientKey] = useState(partnerTarget.key)
  const selectedPartnerRecipient =
    partnerRecipients.find((recipient) => recipient.key === selectedPartnerRecipientKey) || partnerRecipients[0] || partnerTarget
  const statusesForService = getOrderStatusesForService(formState.service_type || order.service_type)
  const selectableOrderStatuses = statusesForService.includes(formState.order_status)
    ? statusesForService
    : [formState.order_status, ...statusesForService]

  async function refreshView() {
    startRefreshing(() => {
      router.refresh()
    })
  }

  async function handleSave() {
    setSaving(true)

    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formState),
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible d'enregistrer la commande.")
      }

      toast({
        title: json?.unchanged ? "Aucun changement" : "Commande mise à jour",
        description: json?.unchanged
          ? "Les informations étaient déjà à jour."
          : "Les informations de la commande ont été enregistrées.",
      })
      await refreshView()
    } catch (error) {
      toast({
        title: "Enregistrement impossible",
        description: error instanceof Error ? error.message : "Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleAddNote() {
    setSavingNote(true)

    try {
      const response = await fetch(`/api/admin/orders/${order.id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ note: internalNote }),
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible d'ajouter la note.")
      }

      setInternalNote("")
      toast({
        title: "Note ajoutée",
        description: "La note interne a été enregistrée dans l'activité de la commande.",
      })
      await refreshView()
    } catch (error) {
      toast({
        title: "Ajout impossible",
        description: error instanceof Error ? error.message : "Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      setSavingNote(false)
    }
  }

  async function handleGeneratePaymentLink() {
    setCreatingLink(true)

    try {
      const response = await fetch(`/api/admin/orders/${order.id}/payment-link`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok || !json?.checkoutUrl) {
        throw new Error(json?.error || "Impossible de générer le lien de paiement.")
      }

      setGeneratedPaymentLink(json.checkoutUrl)
      window.open(json.checkoutUrl, "_blank", "noopener,noreferrer")
      toast({
        title: "Lien de paiement généré",
        description: "Le lien Stripe a été ouvert dans un nouvel onglet et reste disponible ci-dessous.",
      })
      await refreshView()
    } catch (error) {
      toast({
        title: "Génération impossible",
        description: error instanceof Error ? error.message : "Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      setCreatingLink(false)
    }
  }

  async function handleCopyPaymentLink() {
    if (!generatedPaymentLink) return

    try {
      await navigator.clipboard.writeText(generatedPaymentLink)
      toast({
        title: "Lien copié",
        description: "Le lien de paiement a été copié dans le presse-papiers.",
      })
    } catch {
      toast({
        title: "Copie impossible",
        description: "Le navigateur a refusé l'accès au presse-papiers.",
        variant: "destructive",
      })
    }
  }

  async function handleSendPartnerDossier() {
    setSendingPartnerDossier(true)

    try {
      const response = await fetch(`/api/admin/orders/${order.id}/partner-dossier`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          recipientKey: selectedPartnerRecipientKey,
        }),
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible d'envoyer le dossier.")
      }

      const copyDetails = json?.savedToSent
        ? ` Copie ajoutée dans ${json?.sentMailbox || "Envoyés"} sur Hostinger.`
        : " Copie dans Envoyés Hostinger non confirmée."

      toast({
        title: "Dossier envoyé",
        description: `Le dossier ${json?.category || partnerTarget.category} a été envoyé à ${
          json?.to || selectedPartnerRecipient.to
        }.${copyDetails}`,
      })
      await refreshView()
    } catch (error) {
      toast({
        title: "Envoi impossible",
        description: error instanceof Error ? error.message : "Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      setSendingPartnerDossier(false)
    }
  }

  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList className="h-auto w-full justify-start rounded-2xl bg-[#e8eef8] p-1">
        <TabsTrigger value="overview" className="rounded-xl px-4 py-2">
          Vue d'ensemble
        </TabsTrigger>
        <TabsTrigger value="documents" className="rounded-xl px-4 py-2">
          Documents
        </TabsTrigger>
        <TabsTrigger value="activity" className="rounded-xl px-4 py-2">
          Activité
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.9fr)]">
          <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
            <CardHeader className="border-b border-slate-100">
              <CardTitle>Informations de commande</CardTitle>
              <CardDescription>
                Modifiez les informations client et le suivi interne sans toucher aux champs Stripe.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Nom complet">
                  <Input
                    value={formState.full_name}
                    onChange={(event) => setFormState((current) => ({ ...current, full_name: event.target.value }))}
                  />
                </Field>
                <Field label="Service">
                  <Input
                    value={formState.service_type}
                    onChange={(event) => setFormState((current) => ({ ...current, service_type: event.target.value }))}
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    value={formState.email}
                    onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
                  />
                </Field>
                <Field label="Téléphone">
                  <Input
                    value={formState.phone}
                    onChange={(event) => setFormState((current) => ({ ...current, phone: event.target.value }))}
                  />
                </Field>
                <Field label="Ville">
                  <Input
                    value={formState.city}
                    onChange={(event) => setFormState((current) => ({ ...current, city: event.target.value }))}
                  />
                </Field>
                <Field label="Code postal">
                  <Input
                    value={formState.postal_code}
                    onChange={(event) => setFormState((current) => ({ ...current, postal_code: event.target.value }))}
                  />
                </Field>
                <Field label="Statut interne">
                  <Select
                    value={formState.order_status}
                    onValueChange={(value) =>
                      setFormState((current) => ({ ...current, order_status: normalizeOrderStatus(value) }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choisir un statut" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectableOrderStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Priorité">
                  <Select
                    value={formState.priority}
                    onValueChange={(value) => setFormState((current) => ({ ...current, priority: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choisir une priorité" />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_PRIORITIES.map((priority) => (
                        <SelectItem key={priority} value={priority}>
                          {ORDER_PRIORITY_LABELS[priority]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Adresse" className="md:col-span-2">
                  <Input
                    value={formState.address}
                    onChange={(event) => setFormState((current) => ({ ...current, address: event.target.value }))}
                  />
                </Field>
                <Field label="Notes client" className="md:col-span-2">
                  <Textarea
                    value={formState.notes}
                    onChange={(event) => setFormState((current) => ({ ...current, notes: event.target.value }))}
                    className="min-h-32"
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={saving || isRefreshing}
                  className="bg-[#11438e] text-white hover:bg-[#0d3571]"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Enregistrer
                </Button>
                <p className="text-sm text-slate-500">
                  Dernière mise à jour : {formatAdminDate(order.updated_at || order.created_at)}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
              <CardHeader className="border-b border-slate-100">
                <CardTitle>État du dossier</CardTitle>
                <CardDescription>Gardez un œil sur les métadonnées de paiement et les actions rapides.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pt-6">
                <div className="flex flex-wrap gap-2">
                  <Badge className={getOrderStatusBadgeClass(order.order_status)}>{getOrderStatusLabel(order.order_status)}</Badge>
                  <Badge className={getPaymentStatusBadgeClass(order.payment_status)}>{getPaymentStatusLabel(order.payment_status)}</Badge>
                  <Badge className={getPriorityBadgeClass(order.priority)}>{getOrderPriorityLabel(order.priority)}</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <MetaBlock label="Montant" value={formatCurrencyAmount(order.amount_total, order.currency || "eur")} />
                  <MetaBlock label="Paiement confirmé" value={formatAdminDate(order.paid_at)} />
                  <MetaBlock label="Créée le" value={formatAdminDate(order.created_at)} />
                  <MetaBlock label="Documents" value={`${documents.length}`} />
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Wallet className="h-4 w-4 text-[#11438e]" />
                    Paiement Stripe
                  </div>
                  <p className="text-sm text-slate-500">
                    Générez un lien de paiement pour relancer le client sans modifier les montants Stripe.
                  </p>
                  <Button
                    onClick={handleGeneratePaymentLink}
                    disabled={creatingLink || order.payment_status === "paid"}
                    className="w-full bg-[#c97900] text-white hover:bg-[#a76400]"
                  >
                    {creatingLink ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
                    {order.payment_status === "paid" ? "Commande déjà payée" : "Générer un lien de paiement"}
                  </Button>

                  {generatedPaymentLink ? (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
                      <Label className="text-xs uppercase tracking-[0.14em] text-slate-500">Lien généré</Label>
                      <Input readOnly value={generatedPaymentLink} className="font-mono text-xs" />
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={handleCopyPaymentLink} className="flex-1">
                          <Copy className="h-4 w-4" />
                          Copier
                        </Button>
                        <Button asChild type="button" variant="outline" className="flex-1">
                          <Link href={generatedPaymentLink} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            Ouvrir
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  <MetaBlock label="Session Checkout" value={order.stripe_checkout_session_id || "-"} compact />
                  <MetaBlock label="Payment Intent" value={order.stripe_payment_intent_id || "-"} compact />
                </div>
              </CardContent>
            </Card>

            {order.coc_metadata ? (
              <Card className="border-amber-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
                <CardHeader className="border-b border-amber-100">
                  <CardTitle>Dossier COC</CardTitle>
                  <CardDescription>Données internes fournisseur, visibles uniquement dans l'administration.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <Field label="Statut dossier COC">
                    <Select
                      value={formState.coc_status}
                      onValueChange={(value) => setFormState((current) => ({ ...current, coc_status: value }))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir un statut COC" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(cocStatusLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className="grid gap-3">
                    <MetaBlock label="Fournisseur prioritaire" value={String(order.coc_metadata.primarySupplier || "-")} compact />
                    <MetaBlock label="Lien fournisseur" value={String(order.coc_metadata.supplierUrl || "-")} compact />
                    <MetaBlock label="Fournisseur backup" value={String(order.coc_metadata.backupSupplier || "-")} compact />
                    <MetaBlock label="Lien backup" value={String(order.coc_metadata.backupSupplierUrl || "-")} compact />
                    <MetaBlock label="Prix client" value={formatCurrencyAmount(Number(order.coc_metadata.publicPriceCents || 0), "eur")} compact />
                    <MetaBlock label="Coût fournisseur estimé" value={formatCurrencyAmount(Number(order.coc_metadata.estimatedSupplierCostCents || 0), "eur")} compact />
                    <MetaBlock label="Marge estimée" value={formatCurrencyAmount(Number(order.coc_metadata.marginEstimateCents || 0), "eur")} compact />
                    <MetaBlock label="VIN" value={String(order.coc_metadata.vin || "-")} compact />
                    <MetaBlock label="Délai client" value={String(order.coc_metadata.delayLabel || "-")} compact />
                  </div>
                  <Field label="Notes internes COC">
                    <Textarea
                      value={formState.coc_internal_notes}
                      onChange={(event) => setFormState((current) => ({ ...current, coc_internal_notes: event.target.value }))}
                      className="min-h-24"
                    />
                  </Field>
                </CardContent>
              </Card>
            ) : null}

            <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
              <CardHeader className="border-b border-slate-100">
                <CardTitle>Note interne</CardTitle>
                <CardDescription>Ajoutez un commentaire interne visible uniquement dans l'administration.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <Textarea
                  value={internalNote}
                  onChange={(event) => setInternalNote(event.target.value)}
                  placeholder="Ex. client rappelle demain, document manquant, dossier prioritaire..."
                  className="min-h-28"
                />
                <Button
                  onClick={handleAddNote}
                  disabled={savingNote || isRefreshing}
                  className="w-full bg-[#11438e] text-white hover:bg-[#0d3571]"
                >
                  {savingNote ? <Loader2 className="h-4 w-4 animate-spin" /> : <History className="h-4 w-4" />}
                  Ajouter la note
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="documents">
        <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle>Documents téléversés</CardTitle>
                <CardDescription>Ouvrez rapidement les justificatifs transmis par le client.</CardDescription>
              </div>
              {documents.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className="shrink-0">
                    <a href={`/api/admin/orders/${order.id}/documents`}>
                      <Download className="h-4 w-4" />
                      Télécharger tout
                    </a>
                  </Button>
                  {groupedPdf ? (
                    <>
                      <div className="min-w-[230px]">
                        <Select value={selectedPartnerRecipientKey} onValueChange={setSelectedPartnerRecipientKey}>
                          <SelectTrigger className="h-10 bg-white">
                            <SelectValue placeholder="Destinataire" />
                          </SelectTrigger>
                          <SelectContent>
                            {partnerRecipients.map((recipient) => (
                              <SelectItem key={recipient.key} value={recipient.key}>
                                {recipient.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button asChild variant="outline" className="shrink-0">
                        <a href={`/api/admin/orders/${order.id}/grouped-pdf`}>
                          <FileText className="h-4 w-4" />
                          PDF regroupé
                        </a>
                      </Button>
                      <Button
                        type="button"
                        onClick={handleSendPartnerDossier}
                        disabled={sendingPartnerDossier || isRefreshing}
                        className="shrink-0 bg-[#11438e] text-white hover:bg-[#0d3571]"
                      >
                        {sendingPartnerDossier ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        Envoyer le dossier
                      </Button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {groupedPdf ? (
              <div className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
                PDF regroupé prêt: {groupedPdf.page_count} page{groupedPdf.page_count > 1 ? "s" : ""}, {formatFileSize(groupedPdf.size_bytes)}.
                Envoi prévu: {partnerTarget.category} vers {selectedPartnerRecipient.to}.
                {groupedPdf.sent_at ? ` Dernier envoi: ${formatAdminDate(groupedPdf.sent_at)}.` : ""}
              </div>
            ) : order.payment_status === "paid" && documents.length > 0 ? (
              <div className="mb-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                PDF regroupé non disponible pour le moment. Le ZIP reste disponible.
              </div>
            ) : null}
            {documents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                Aucun document n'a été ajouté à cette commande.
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((document) => (
                  <div
                    key={document.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">{document.doc_label}</p>
                      <p className="text-sm text-slate-500">{document.original_name || "Nom d'origine indisponible"}</p>
                      <p className="text-xs text-slate-400">Téléversé le {formatAdminDate(document.uploaded_at)}</p>
                    </div>
                    <Button asChild variant="outline" className="shrink-0">
                      <Link href={`/api/documents/${document.id}`} target="_blank" rel="noopener noreferrer">
                        <FileText className="h-4 w-4" />
                        Ouvrir
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="activity">
        <Card className="border-slate-200 bg-white/90 shadow-[0_20px_45px_rgba(17,67,142,0.08)]">
          <CardHeader className="border-b border-slate-100">
            <CardTitle>Historique d'activité</CardTitle>
            <CardDescription>Consultez les actions internes effectuées sur la commande.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {activity.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                Aucune activité interne n'a encore été enregistrée.
              </div>
            ) : (
              <div className="space-y-4">
                {activity.map((entry) => (
                  <div key={entry.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="border-slate-200 bg-white text-slate-700">
                        {activityTypeLabels[entry.type] || entry.type}
                      </Badge>
                      <span className="text-xs text-slate-500">{formatAdminDate(entry.created_at)}</span>
                      {entry.actor_email ? <span className="text-xs text-slate-500">par {entry.actor_email}</span> : null}
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{entry.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

function Field({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <Label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</Label>
      {children}
    </div>
  )
}

function MetaBlock({
  label,
  value,
  compact = false,
}: {
  label: string
  value: string
  compact?: boolean
}) {
  return (
    <div className={compact ? "space-y-1" : "rounded-2xl border border-slate-200 bg-slate-50 p-4"}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="break-all text-sm font-medium text-slate-900">{value}</p>
    </div>
  )
}

function formatFileSize(sizeBytes: number) {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return "0 Ko"
  if (sizeBytes < 1024 * 1024) return `${Math.round(sizeBytes / 1024)} Ko`

  return `${(sizeBytes / 1024 / 1024).toFixed(2)} Mo`
}
