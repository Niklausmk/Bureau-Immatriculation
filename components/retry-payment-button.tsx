"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"

export function RetryPaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleRetry() {
    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/orders/${orderId}/checkout`, { method: "POST" })
      const json = await response.json()

      if (!response.ok || !json?.checkoutUrl) {
        throw new Error(json?.error || "Impossible de relancer le paiement.")
      }

      router.push(json.checkoutUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de relancer le paiement.")
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <Button onClick={handleRetry} disabled={loading} className="w-full sm:w-auto">
        {loading ? "Redirection..." : "Reprendre le paiement"}
      </Button>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  )
}
