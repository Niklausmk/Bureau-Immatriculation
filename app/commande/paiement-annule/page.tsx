import Link from "next/link"
import type { Metadata } from "next"

import { RetryPaymentButton } from "@/components/retry-payment-button"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Paiement annulé",
  robots: { index: false, follow: false },
}

export default function PaymentCancelledPage({
  searchParams,
}: {
  searchParams: { order_id?: string }
}) {
  const orderId = searchParams.order_id

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-600">Paiement annulé</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Votre commande est en attente de paiement</h1>
        <p className="mt-4 text-slate-600">
          Vos informations et vos documents ont bien été enregistrés, mais le paiement n'a pas été finalisé.
        </p>
        {orderId ? (
          <div className="mt-6">
            <RetryPaymentButton orderId={orderId} />
          </div>
        ) : null}
        <div className="mt-8">
          <Button asChild variant="outline">
            <Link href="/">Retour à l'accueil</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
