import Link from "next/link"
import type { Metadata } from "next"

import { finalizePaidCheckoutSession } from "@/lib/order-processing"
import { formatAmountForDisplay, normalizeServiceType } from "@/lib/service-pricing"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Paiement confirmé",
  robots: { index: false, follow: false },
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string }
}) {
  const sessionId = searchParams.session_id

  if (!sessionId) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">Paiement introuvable</h1>
          <p className="mt-4 text-slate-600">
            Nous n'avons pas reçu d'identifiant de session Stripe. Merci de reprendre votre commande depuis le site.
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/">Retour à l'accueil</Link>
            </Button>
          </div>
        </div>
      </main>
    )
  }

  try {
    const result = await finalizePaidCheckoutSession(sessionId)
    const normalizedType = normalizeServiceType(result.serviceType)
    const isCarteGriseOrder = normalizedType === "carte-grise" || normalizedType === "carte-grise-finale-voiture-importee"

    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-600">Paiement confirmé</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Votre commande est bien enregistrée</h1>
          <p className="mt-4 text-slate-600">
            Référence dossier: <span className="font-semibold text-slate-900">{result.orderId}</span>
          </p>
          <p className="mt-2 text-slate-600">
            Montant réglé: <span className="font-semibold text-slate-900">{formatAmountForDisplay(result.amountTotal)}</span>
          </p>
          {isCarteGriseOrder ? (
            <p className="mt-2 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">
              Ce paiement correspond aux frais de service Bureau Immatriculation. Les taxes officielles de carte grise seront réglées plus tard par virement après validation du dossier.
            </p>
          ) : null}
          <p className="mt-4 text-slate-600">
            {result.alreadyPaid
              ? "Le paiement avait déjà été confirmé. Votre dossier reste bien enregistré."
              : "Votre paiement a été validé et les emails de confirmation ont été envoyés."}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/">Retour à l'accueil</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services">Voir nos services</Link>
            </Button>
          </div>
        </div>
      </main>
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : "Impossible de confirmer votre paiement."

    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-600">Vérification requise</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Paiement en cours de vérification</h1>
          <p className="mt-4 text-slate-600">{message}</p>
          <p className="mt-2 text-slate-600">
            Si le débit apparaît déjà sur votre compte, votre commande pourra encore être confirmée manuellement.
          </p>
          <div className="mt-8">
            <Button asChild>
              <Link href="/contact">Contacter le support</Link>
            </Button>
          </div>
        </div>
      </main>
    )
  }
}
