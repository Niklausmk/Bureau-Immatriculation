import { NextResponse } from "next/server"

import { createCheckoutSessionForExistingOrder } from "@/lib/order-processing"

export const runtime = "nodejs"

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const checkoutUrl = await createCheckoutSessionForExistingOrder(params.id)
    return NextResponse.json({ success: true, checkoutUrl })
  } catch (err: any) {
    console.error(`Checkout session creation failed for order ${params.id}:`, err)
    const message = err instanceof Error ? err.message : "Impossible de relancer le paiement."
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
