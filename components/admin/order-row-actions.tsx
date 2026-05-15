"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, Mail, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { canSendPaymentReminderForStatus } from "@/lib/admin"

type AdminOrderRowActionsProps = {
  orderId: string
  paymentStatus: string | null
  customerName: string
  customerEmail: string | null
}

export function AdminOrderRowActions({
  orderId,
  paymentStatus,
  customerName,
  customerEmail,
}: AdminOrderRowActionsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  const [sendingEmail, setSendingEmail] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const canSendPendingEmail = canSendPaymentReminderForStatus(paymentStatus) && Boolean(customerEmail)

  function refreshAdmin() {
    startTransition(() => {
      router.refresh()
    })
  }

  async function handleSendPendingEmail() {
    setSendingEmail(true)

    try {
      const response = await fetch(`/api/admin/orders/${orderId}/pending-email`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible d'envoyer l'email de relance.")
      }

      toast({
        title: "Email envoyé",
        description: json?.savedToSent
          ? `La relance a été envoyée à ${json?.email || customerEmail} et copiée dans ${json.sentMailbox || "Envoyés"}.`
          : `La relance a été envoyée à ${json?.email || customerEmail}. Copie Envoyés non confirmée.`,
      })
      refreshAdmin()
    } catch (error) {
      toast({
        title: "Relance impossible",
        description: error instanceof Error ? error.message : "Veuillez reessayer.",
        variant: "destructive",
      })
    } finally {
      setSendingEmail(false)
    }
  }

  async function handleDeleteOrder() {
    const confirmed = window.confirm(
      `Supprimer definitivement la commande de ${customerName || "ce client"} ? Cette action supprimera aussi les documents associes.`
    )

    if (!confirmed) return

    setDeleting(true)

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible de supprimer la commande.")
      }

      toast({
        title: "Commande supprimee",
        description: "La commande et ses documents associés ont été supprimés.",
      })
      refreshAdmin()
    } catch (error) {
      toast({
        title: "Suppression impossible",
        description: error instanceof Error ? error.message : "Veuillez reessayer.",
        variant: "destructive",
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button asChild size="sm" variant="outline" className="border-slate-200 bg-white">
        <Link href={`/admin/orders/${orderId}`}>Voir</Link>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={handleSendPendingEmail}
        disabled={!canSendPendingEmail || sendingEmail || deleting || isPending}
        title={
          canSendPendingEmail
            ? "Envoyer l'email de relance"
            : "Disponible uniquement pour les commandes brouillon ou en attente avec email client"
        }
        className="border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
      >
        {sendingEmail ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
        Relance
      </Button>
      <Button
        type="button"
        size="sm"
        variant="destructive"
        onClick={handleDeleteOrder}
        disabled={sendingEmail || deleting || isPending}
      >
        {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        Supprimer
      </Button>
    </div>
  )
}
