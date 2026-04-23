import Stripe from "stripe"

let stripeClient: Stripe | null = null

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw new Error("La cle Stripe secrete est manquante.")
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey)
  }

  return stripeClient
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://bureau-immatriculation.fr"
}
