"use client"

import Link from "next/link"
import { createContext, type ComponentProps, type FormEvent, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { MessageCircle, Phone, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

type CallbackContextValue = {
  openCallback: (source?: string, params?: Record<string, unknown>) => void
}

const CallbackContext = createContext<CallbackContextValue | null>(null)

const phonePattern = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/

export function CallbackProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState("unknown")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [error, setError] = useState("")
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  const openCallback = useCallback((nextSource = "unknown", params?: Record<string, unknown>) => {
    setSource(nextSource)
    setStatus("idle")
    setError("")
    setOpen(true)
    trackEvent("callback_modal_opened", { source: nextSource, ...(params || {}) })
  }, [])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => closeButtonRef.current?.focus(), 0)
    }
  }, [open])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const firstName = String(formData.get("firstName") || "").trim()
    const phone = String(formData.get("phone") || "").trim()

    if (!firstName) {
      setError("Merci de renseigner votre prénom.")
      return
    }

    if (!phonePattern.test(phone)) {
      setError("Merci de saisir un numéro de téléphone français valide.")
      return
    }

    setStatus("loading")
    setError("")
    trackEvent("callback_form_submit", { source })

    try {
      const response = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          firstName,
          phone,
          city: String(formData.get("city") || "").trim(),
          service: String(formData.get("service") || "").trim(),
          message: String(formData.get("message") || "").trim(),
        }),
      })

      if (!response.ok) {
        throw new Error("callback_failed")
      }

      setStatus("success")
      trackEvent("callback_form_success", { source })
      form.reset()
    } catch {
      setStatus("error")
      setError("Une erreur est survenue. Vous pouvez aussi nous contacter par téléphone ou WhatsApp.")
      trackEvent("callback_form_error", { source })
    }
  }

  const contextValue = useMemo(() => ({ openCallback }), [openCallback])

  return (
    <CallbackContext.Provider value={contextValue}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[92vh] overflow-y-auto rounded-lg sm:max-w-xl"
          aria-describedby="callback-modal-description"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 outline-none transition hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-700"
            aria-label="Fermer la fenêtre de rappel"
          >
            <X className="h-5 w-5" />
          </button>

          <DialogHeader className="pr-12">
            <DialogTitle className="text-2xl font-bold text-slate-950">Vous souhaitez être rappelé ?</DialogTitle>
            <p id="callback-modal-description" className="text-sm leading-6 text-slate-600">
              Laissez votre numéro, un conseiller Bureau Immatriculation vous rappelle pour vous aider dans votre démarche.
            </p>
          </DialogHeader>

          <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
            <a
              href={companyConfig.phoneHref}
              onClick={() => trackEvent("phone_click", { source: "callback_modal" })}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-white px-4 font-semibold text-blue-800 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Phone className="h-4 w-4" />
              {companyConfig.phoneDisplay}
            </a>
            <a
              href={companyConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", { source: "callback_modal" })}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-green-600 px-4 font-semibold text-white shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          {status === "success" ? (
            <div role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              Votre demande a bien été envoyée. Un conseiller vous rappellera prochainement.
            </div>
          ) : null}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="callback-first-name">Prénom *</Label>
                <Input id="callback-first-name" name="firstName" autoComplete="given-name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="callback-phone">Téléphone *</Label>
                <Input id="callback-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="06 12 34 56 78" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="callback-city">Ville</Label>
                <Input id="callback-city" name="city" autoComplete="address-level2" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="callback-service">Démarche souhaitée</Label>
                <Input id="callback-service" name="service" placeholder="Carte grise, duplicata..." />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="callback-message">Message</Label>
              <Textarea id="callback-message" name="message" rows={4} />
            </div>

            <p className="text-xs leading-5 text-slate-500">
              En envoyant ce formulaire, vous acceptez d'être contacté par Bureau Immatriculation au sujet de votre demande.
              {" "}
              <Link href="/rgpd" className="font-semibold text-blue-700 underline underline-offset-2">
                Voir notre politique RGPD
              </Link>
              .
            </p>

            {error ? (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <Button type="submit" disabled={status === "loading"} className="w-full">
              {status === "loading" ? "Envoi en cours..." : "Demander un rappel"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </CallbackContext.Provider>
  )
}

export function useCallbackModal() {
  const context = useContext(CallbackContext)
  if (!context) {
    throw new Error("useCallbackModal must be used within CallbackProvider")
  }
  return context
}

export function CallbackButton({
  children = "Être rappelé",
  source,
  eventName,
  eventParams,
  className,
  variant,
  size,
}: {
  children?: ReactNode
  source: string
  eventName?: string
  eventParams?: Record<string, unknown>
  className?: string
  variant?: ComponentProps<typeof Button>["variant"]
  size?: ComponentProps<typeof Button>["size"]
}) {
  const { openCallback } = useCallbackModal()

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={() => {
        if (eventName) trackEvent(eventName, eventParams)
        openCallback(source, eventParams)
      }}
    >
      {children}
    </Button>
  )
}
