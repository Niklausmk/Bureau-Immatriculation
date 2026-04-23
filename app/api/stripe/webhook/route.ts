import type Stripe from "stripe"
import { NextResponse } from "next/server"

import { ensureSchema } from "@/lib/db"
import { finalizePaidCheckoutSession, markCheckoutSessionStatus } from "@/lib/order-processing"
import { getStripe } from "@/lib/stripe"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook Stripe non configure." }, { status: 500 })
  }

  const signature = req.headers.get("stripe-signature")
  if (!signature) {
    return NextResponse.json({ error: "Signature Stripe manquante." }, { status: 400 })
  }

  const rawBody = await req.text()

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (error) {
    return NextResponse.json({ error: "Signature Stripe invalide." }, { status: 400 })
  }

  try {
    await ensureSchema()

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session
        await finalizePaidCheckoutSession(session.id)
        break
      }

      case "checkout.session.async_payment_failed": {
        const session = event.data.object as Stripe.Checkout.Session
        await markCheckoutSessionStatus(session, "failed")
        break
      }

      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session
        await markCheckoutSessionStatus(session, "expired")
        break
      }

      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Stripe webhook handling failed:", error)
    return NextResponse.json({ error: "Traitement webhook impossible." }, { status: 500 })
  }
}
