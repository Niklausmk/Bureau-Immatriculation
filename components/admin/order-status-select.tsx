"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ORDER_STATUS_LABELS, ORDER_STATUSES, normalizeOrderStatus, type OrderStatus } from "@/lib/admin"

type AdminOrderStatusSelectProps = {
  orderId: string
  status: string | null
}

export function AdminOrderStatusSelect({ orderId, status }: AdminOrderStatusSelectProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isRefreshing, startRefreshing] = useTransition()
  const [value, setValue] = useState<OrderStatus>(normalizeOrderStatus(status))
  const [saving, setSaving] = useState(false)

  async function handleChange(nextStatus: string) {
    const normalizedStatus = normalizeOrderStatus(nextStatus)
    const previousStatus = value

    if (normalizedStatus === previousStatus) {
      return
    }

    setValue(normalizedStatus)
    setSaving(true)

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ order_status: normalizedStatus }),
      })
      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(json?.error || "Impossible de mettre a jour le statut.")
      }

      toast({
        title: "Statut mis a jour",
        description: `La commande est maintenant ${ORDER_STATUS_LABELS[normalizedStatus].toLowerCase()}.`,
      })
      startRefreshing(() => {
        router.refresh()
      })
    } catch (error) {
      setValue(previousStatus)
      toast({
        title: "Mise a jour impossible",
        description: error instanceof Error ? error.message : "Veuillez reessayer.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={value} onValueChange={handleChange} disabled={saving || isRefreshing}>
        <SelectTrigger
          size="sm"
          className="h-8 w-[118px] border-blue-200 bg-blue-50 px-2 text-xs font-semibold text-blue-700 shadow-none hover:bg-blue-100 focus:ring-blue-200 data-[placeholder]:text-blue-700"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          {ORDER_STATUSES.map((item) => (
            <SelectItem key={item} value={item}>
              {ORDER_STATUS_LABELS[item]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {saving || isRefreshing ? <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" /> : null}
    </div>
  )
}
