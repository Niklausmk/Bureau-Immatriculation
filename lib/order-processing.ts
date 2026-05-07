import nodemailer from "nodemailer"
import * as tls from "node:tls"
import { revalidatePath } from "next/cache"

import { ensureSchema, getPool } from "@/lib/db"
import { buildCustomerOrderEmail, buildInternalOrderEmail } from "@/lib/order-email"
import { formatAmountForDisplay, getCheckoutPricing, normalizeServiceType } from "@/lib/service-pricing"
import { readStoredFile, storeUploadedFile } from "@/lib/storage"
import { getSiteUrl, getStripe } from "@/lib/stripe"
import { validateStoredUpload } from "@/lib/upload-validation"

const PENDING_PAYMENT_INTERNAL_NOTIFICATION_DELAY_MS = 15 * 60 * 1000

export type DocKey =
  | "permis_recto"
  | "permis_verso"
  | "identite_recto"
  | "identite_verso"
  | "hebergeur_identite_recto"
  | "hebergeur_identite_verso"
  | "attestation_hebergement"
  | "justificatif_domicile"
  | "assurance"
  | "controle_technique"
  | "acte_de_vente"
  | "facture_achat"
  | "recepisse_declaration_achat"
  | "cerfa_declaration_achat"
  | "justificatif_professionnel_automobile"
  | "acte_notarial"
  | "acte_deces_titulaire"
  | "cerfa_13750"
  | "attestation_conformite_transformateur"
  | "proces_verbal_rti"
  | "bulletins_pesee"
  | "carte_grise"
  | "carte_grise_barree"
  | "carte_grise_ou_depot_plainte"
  | "fiche_immobilisation"
  | "cession"
  | "certificat_conformite"

const docLabels: Record<DocKey, string> = {
  permis_recto: "Permis de conduire (recto)",
  permis_verso: "Permis de conduire (verso)",
  identite_recto: "Pièce d'identité (recto)",
  identite_verso: "Pièce d'identité (verso)",
  hebergeur_identite_recto: "Pièce d'identité de l'hébergeur (recto)",
  hebergeur_identite_verso: "Pièce d'identité de l'hébergeur (verso)",
  attestation_hebergement: "Attestation d'hébergement",
  justificatif_domicile: "Justificatif de domicile (<6 mois)",
  assurance: "Attestation d'assurance",
  controle_technique: "Contrôle technique",
  acte_de_vente: "Acte de vente",
  facture_achat: "Facture d'achat",
  recepisse_declaration_achat: "Récépissé de déclaration d'achat",
  cerfa_declaration_achat: "Déclaration d'achat Cerfa n°13751",
  justificatif_professionnel_automobile: "Extrait Kbis ou justificatif d'activité automobile",
  acte_notarial: "Acte notarial",
  acte_deces_titulaire: "Acte de décès du titulaire",
  cerfa_13750: "Cerfa 13750",
  attestation_conformite_transformateur: "Attestation de conformité du transformateur",
  proces_verbal_rti: "Procès-verbal RTI",
  bulletins_pesee: "Bulletins de pesée",
  carte_grise: "Carte grise (CI)",
  carte_grise_barree: "Carte grise barrée",
  carte_grise_ou_depot_plainte: "Carte grise ou dépôt de plainte",
  fiche_immobilisation: "Fiche d'immobilisation",
  cession: "Déclaration de cession",
  certificat_conformite: "Certificat de conformité",
}

export const ORDER_DOCUMENT_KEYS = Object.keys(docLabels) as DocKey[]

type PendingOrderPayload = {
  orderId: string
}

export type StoredDocumentInput = {
  documentId?: string
  key: DocKey
  originalName: string
  mimeType: string
  filePath: string
}

export type OrderSubmissionFields = {
  full_name: string
  service_type: string
  email: string
  phone: string
  address: string
  city: string
  postal_code: string
  notes: string
  simulationSummary: string
}

type OrderEmailPayload = {
  orderId: string
  full_name: string
  email: string
  phone: string
  service_type: string
  address: string
  city: string
  postal_code: string
  notes: string
  documentCount: number
  submittedAt: Date
}

type OrderDocumentRow = {
  doc_label: string | null
  original_name: string | null
  mime_type: string | null
  file_path: string | null
  file_bytes: Buffer | null
  uploaded_at: Date
}

type OrderRow = {
  id: string
  service_type: string | null
  full_name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  notes: string | null
  payment_status: string | null
  amount_total: number | null
  currency: string | null
  created_at?: Date
  pending_payment_internal_notified_at?: Date | null
}

type MailMessageOptions = {
  from: string
  to: string
  replyTo?: string
  subject: string
  html: string
  text: string
}

type PendingInternalNotificationPayload = OrderEmailPayload & {
  amountTotal: number
}

export async function createPendingOrderFromForm(form: FormData): Promise<PendingOrderPayload> {
  const fields = extractSubmissionFields({
    full_name: form.get("full_name"),
    service_type: form.get("service_type"),
    email: form.get("email"),
    phone: form.get("phone"),
    address: form.get("address"),
    city: form.get("city"),
    postal_code: form.get("postal_code"),
    notes: form.get("notes"),
    simulation_summary: form.get("simulation_summary"),
  })
  const orderId = crypto.randomUUID()
  const documents = await collectStoredDocumentsFromForm(orderId, form)

  return createPendingOrderFromSubmission({
    orderId,
    fields,
    documents,
  })
}

export async function createPendingOrderFromSubmission({
  orderId,
  fields,
  documents,
  draftSessionId,
}: {
  orderId: string
  fields: OrderSubmissionFields
  documents: StoredDocumentInput[]
  draftSessionId?: string
}): Promise<PendingOrderPayload> {
  await ensureSchema()
  const pool = getPool()
  const { full_name, service_type, email, phone, address, city, postal_code, notes, simulationSummary } = fields
  if (!full_name) {
    throw new Error("Le nom complet est requis.")
  }

  if (!email) {
    throw new Error("L'adresse email est requise pour envoyer la confirmation.")
  }

  if (!isValidEmail(email)) {
    throw new Error("Merci de saisir une adresse email valide.")
  }

  const pricing = getCheckoutPricing(service_type, simulationSummary)
  if (!pricing) {
    throw new Error("Impossible de déterminer le tarif pour ce service.")
  }

  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO orders (
      id,
      draft_session_id,
      is_draft,
      service_type,
      full_name,
      email,
      phone,
      address,
      city,
      postal_code,
      notes,
      payment_status,
      amount_total,
      currency
    )
     VALUES ($1, $2, FALSE, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11, 'eur')
     ON CONFLICT (id) DO UPDATE
     SET draft_session_id = COALESCE(EXCLUDED.draft_session_id, orders.draft_session_id),
         is_draft = FALSE,
         service_type = EXCLUDED.service_type,
         full_name = EXCLUDED.full_name,
         email = EXCLUDED.email,
         phone = EXCLUDED.phone,
         address = EXCLUDED.address,
         city = EXCLUDED.city,
         postal_code = EXCLUDED.postal_code,
         notes = EXCLUDED.notes,
         payment_status = 'pending',
         amount_total = EXCLUDED.amount_total,
         currency = EXCLUDED.currency,
         created_at = NOW(),
         updated_at = NOW()
     WHERE orders.is_draft = TRUE
     RETURNING id`,
    [orderId, draftSessionId || null, service_type, full_name, email, phone, address, city, postal_code, notes, pricing.amountCents]
  )

  if (!rows[0]) {
    throw new Error("Impossible de convertir le brouillon en commande.")
  }

  await saveStoredDocuments(orderId, documents)

  schedulePendingOrderInternalNotification(orderId)

  return {
    orderId,
  }
}

function schedulePendingOrderInternalNotification(orderId: string) {
  const timer = setTimeout(() => {
    void sendPendingOrderInternalNotificationIfStillPending(orderId).catch((error) => {
      console.error("Pending order internal notification failed:", error)
    })
  }, PENDING_PAYMENT_INTERNAL_NOTIFICATION_DELAY_MS)

  const nodeTimer = timer as NodeJS.Timeout
  if (typeof nodeTimer.unref === "function") {
    nodeTimer.unref()
  }
}

export async function sendPendingOrderInternalNotificationIfStillPending(orderId: string) {
  await ensureSchema()
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `UPDATE orders
     SET pending_payment_internal_notified_at = NOW(),
         updated_at = NOW()
     WHERE id = $1
       AND COALESCE(payment_status, 'pending') <> 'paid'
       AND pending_payment_internal_notified_at IS NULL
       AND created_at <= NOW() - INTERVAL '15 minutes'
     RETURNING id, service_type, full_name, email, phone, address, city, postal_code, notes, payment_status, amount_total, currency, created_at, pending_payment_internal_notified_at`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    return false
  }

  try {
    await sendPendingOrderInternalNotification({
      orderId: order.id,
      full_name: order.full_name,
      email: order.email || "",
      phone: order.phone || "",
      service_type: order.service_type || "",
      address: order.address || "",
      city: order.city || "",
      postal_code: order.postal_code || "",
      notes: order.notes || "",
      documentCount: await countOrderDocuments(order.id),
      submittedAt: order.created_at || new Date(),
      amountTotal: order.amount_total || 0,
    })
  } catch (error) {
    await pool.query(
      `UPDATE orders
       SET pending_payment_internal_notified_at = NULL,
           updated_at = NOW()
       WHERE id = $1
         AND COALESCE(payment_status, 'pending') <> 'paid'
         AND pending_payment_internal_notified_at IS NOT NULL`,
      [order.id]
    )
    throw error
  }

  return true
}

export async function sendDuePendingOrderInternalNotifications(limit = 25) {
  await ensureSchema()
  const pool = getPool()
  const { rows } = await pool.query<{ id: string }>(
    `SELECT id
     FROM orders
     WHERE COALESCE(payment_status, 'pending') <> 'paid'
       AND pending_payment_internal_notified_at IS NULL
       AND created_at <= NOW() - INTERVAL '15 minutes'
     ORDER BY created_at ASC
     LIMIT $1`,
    [limit]
  )

  let sent = 0
  const failed: Array<{ orderId: string; message: string }> = []

  for (const order of rows) {
    try {
      if (await sendPendingOrderInternalNotificationIfStillPending(order.id)) {
        sent += 1
      }
    } catch (error) {
      failed.push({
        orderId: order.id,
        message: error instanceof Error ? error.message : "Unknown error",
      })
    }
  }

  return {
    checked: rows.length,
    sent,
    failed,
  }
}

export function isOrderDocumentKey(value: string): value is DocKey {
  return ORDER_DOCUMENT_KEYS.includes(value as DocKey)
}

export async function createCheckoutSessionForExistingOrder(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT id, service_type, full_name, email, phone, address, city, postal_code, notes, payment_status, amount_total, currency
     FROM orders
     WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  if (order.payment_status === "paid") {
    throw new Error("Cette commande a déjà été payée.")
  }

  if (!order.amount_total || order.amount_total <= 0) {
    throw new Error("Le montant de cette commande est invalide.")
  }

  const stripe = getStripe()
  const isCarteGriseOrder = normalizeServiceType(order.service_type || "") === "carte-grise"
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${getSiteUrl()}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getSiteUrl()}/commande/paiement-annule?order_id=${orderId}`,
    customer_email: order.email || undefined,
    locale: "fr",
    client_reference_id: orderId,
    metadata: {
      order_id: orderId,
      service_type: order.service_type || "",
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: order.currency || "eur",
          unit_amount: order.amount_total,
          product_data: {
            name: order.service_type || "Commande",
            description: isCarteGriseOrder
              ? `Frais de service TTC ${formatAmountForDisplay(order.amount_total)} - taxes officielles à régler plus tard par virement`
              : `Tarif TTC ${formatAmountForDisplay(order.amount_total)}`,
          },
        },
      },
    ],
  })

  if (!session.url) {
    throw new Error("Stripe n'a pas retourné d'URL de paiement.")
  }

  await pool.query(
    `UPDATE orders
     SET stripe_checkout_session_id = $2,
         updated_at = NOW()
     WHERE id = $1`,
    [orderId, session.id]
  )

  return session.url
}

export async function finalizePaidCheckoutSession(sessionId: string) {
  const pool = getPool()
  const stripe = getStripe()
  const session = await stripe.checkout.sessions.retrieve(sessionId)
  const orderId = session.metadata?.order_id || session.client_reference_id

  if (!orderId) {
    throw new Error("Session Stripe invalide: commande introuvable.")
  }

  if (session.payment_status !== "paid") {
    throw new Error("Le paiement Stripe n'est pas confirmé.")
  }

  const { rows } = await pool.query<OrderRow>(
    `SELECT id, service_type, full_name, email, phone, address, city, postal_code, notes, payment_status, amount_total, currency
     FROM orders
     WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  if (order.payment_status === "paid") {
    return {
      orderId,
      alreadyPaid: true,
      amountTotal: order.amount_total || session.amount_total || 0,
      serviceType: order.service_type || "",
    }
  }

  const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null
  const amountTotal = session.amount_total ?? order.amount_total ?? 0
  const currency = session.currency || order.currency || "eur"

  await pool.query(
    `UPDATE orders
     SET payment_status = 'paid',
         paid_at = NOW(),
         amount_total = $2,
         currency = $3,
         stripe_checkout_session_id = $4,
         stripe_payment_intent_id = $5,
         updated_at = NOW()
     WHERE id = $1`,
    [orderId, amountTotal, currency, session.id, paymentIntentId]
  )

  await sendOrderEmails({
    orderId,
    full_name: order.full_name,
    email: order.email || "",
    phone: order.phone || "",
    service_type: order.service_type || "",
    address: order.address || "",
    city: order.city || "",
    postal_code: order.postal_code || "",
    notes: order.notes || "",
    documentCount: await countOrderDocuments(orderId),
    submittedAt: new Date(),
  })

  revalidatePath("/admin")
  revalidatePath(`/admin/orders/${orderId}`)

  return {
    orderId,
    alreadyPaid: false,
    amountTotal,
    serviceType: order.service_type || "",
  }
}

export async function markCheckoutSessionStatus(
  session: {
    id: string
    metadata?: Record<string, string | undefined> | null
    client_reference_id?: string | null
    payment_intent?: string | { id?: string | null } | null
    amount_total?: number | null
    currency?: string | null
  },
  paymentStatus: "failed" | "expired",
) {
  const pool = getPool()
  const orderId = session.metadata?.order_id || session.client_reference_id
  if (!orderId) {
    throw new Error("Session Stripe invalide: commande introuvable.")
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null

  await pool.query(
    `UPDATE orders
     SET payment_status = $2,
         amount_total = COALESCE($3, amount_total),
         currency = COALESCE($4, currency),
         stripe_checkout_session_id = $5,
         stripe_payment_intent_id = COALESCE($6, stripe_payment_intent_id),
         updated_at = NOW()
     WHERE id = $1`,
    [orderId, paymentStatus, session.amount_total ?? null, session.currency ?? null, session.id, paymentIntentId]
  )

  revalidatePath("/admin")
  revalidatePath(`/admin/orders/${orderId}`)

  return { orderId }
}

async function countOrderDocuments(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM order_documents
     WHERE order_id = $1`,
    [orderId]
  )

  return Number(rows[0]?.count || 0)
}

async function saveUploadedDocuments(orderId: string, form: FormData) {
  const documents = await collectStoredDocumentsFromForm(orderId, form)
  await saveStoredDocuments(orderId, documents)
}

async function collectStoredDocumentsFromForm(orderId: string, form: FormData) {
  const documents: StoredDocumentInput[] = []

  for (const key of ORDER_DOCUMENT_KEYS) {
    const file = form.get(key) as File | null
    if (file && typeof file.stream === "function" && file.size > 0 && file.name) {
      const originalName = sanitizeFilename(file.name)
      const mimeType = file.type || "application/octet-stream"
      const docId = crypto.randomUUID()
      const filePath = await storeUploadedFile({
        orderId,
        documentId: docId,
        originalName,
        file,
      })
      const validatedFile = await validateStoredUpload({
        filePath,
        originalName,
      })
      documents.push({
        documentId: docId,
        key,
        originalName,
        mimeType: validatedFile.mimeType,
        filePath,
      })
    }
  }

  return documents
}

async function saveStoredDocuments(orderId: string, documents: StoredDocumentInput[]) {
  const pool = getPool()

  for (const document of documents) {
    await pool.query(
      `INSERT INTO order_documents (id, order_id, doc_label, original_name, mime_type, file_path)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        document.documentId || crypto.randomUUID(),
        orderId,
        docLabels[document.key],
        document.originalName,
        document.mimeType,
        document.filePath,
      ]
    )
  }
}

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9_.-]/g, "_")
}

export function extractSubmissionFields(fields: {
  full_name?: FormDataEntryValue | null
  service_type?: FormDataEntryValue | null
  email?: FormDataEntryValue | null
  phone?: FormDataEntryValue | null
  address?: FormDataEntryValue | null
  city?: FormDataEntryValue | null
  postal_code?: FormDataEntryValue | null
  notes?: FormDataEntryValue | null
  simulation_summary?: FormDataEntryValue | null
}): OrderSubmissionFields {
  return {
    full_name: String(fields.full_name || "").trim(),
    service_type: String(fields.service_type || "").trim(),
    email: String(fields.email || "").trim(),
    phone: String(fields.phone || "").trim(),
    address: String(fields.address || "").trim(),
    city: String(fields.city || "").trim(),
    postal_code: String(fields.postal_code || "").trim(),
    notes: String(fields.notes || "").trim(),
    simulationSummary: String(fields.simulation_summary || "").trim(),
  }
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function escapeEmailHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function escapeEmailAttribute(value: string) {
  return escapeEmailHtml(value)
}

async function createMailRuntime() {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com"
  const portEnv = Number(process.env.SMTP_PORT || 465)
  const secureEnv = String(process.env.SMTP_SECURE || "true") === "true"
  const user = process.env.SMTP_USER || "contact@bureau-immatriculation.fr"
  const pass = process.env.SMTP_PASS || ""
  const brandName = process.env.MAIL_BRAND_NAME || "Bureau Immatriculation"
  const fromEmail = process.env.SMTP_FROM_EMAIL || user
  const notifyEmail = process.env.NOTIFY_EMAIL || user
  const supportPhone = process.env.CONTACT_PHONE || "+33 07 56 89 89 50"
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bureau-immatriculation.fr"

  function createTransport(config: { host: string; port: number; secure: boolean }) {
    return nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user, pass },
      authMethod: "LOGIN",
      ...(config.port === 587 ? { requireTLS: true } : {}),
      tls: { rejectUnauthorized: false },
    })
  }

  const candidates: { host: string; port: number; secure: boolean }[] = [
    { host, port: portEnv, secure: secureEnv },
    { host, port: portEnv === 465 ? 587 : 465, secure: portEnv !== 465 },
    { host: "mail.bureau-immatriculation.com", port: 465, secure: true },
    { host: "mail.bureau-immatriculation.com", port: 587, secure: false },
    { host: "smtp.titan.email", port: 465, secure: true },
    { host: "smtp.titan.email", port: 587, secure: false },
  ]

  let transporter: nodemailer.Transporter | null = null
  let lastErr: unknown = null

  for (const cfg of candidates) {
    try {
      const transport = createTransport(cfg)

      try {
        await transport.verify()
      } catch (verifyError) {
        console.warn(`SMTP verify warning on ${cfg.host}:${cfg.port} (secure=${cfg.secure})`, verifyError)
      }

      transporter = transport
      break
    } catch (err) {
      lastErr = err
      console.warn(`SMTP transport creation failed on ${cfg.host}:${cfg.port} (secure=${cfg.secure})`, err)
    }
  }

  if (!transporter) {
    try {
      const first = candidates[0]
      transporter = createTransport(first)
      console.warn(`Using fallback SMTP transport ${first.host}:${first.port} (secure=${first.secure}) without verify`)
    } catch (err) {
      throw lastErr || err || new Error("SMTP configuration failed")
    }
  }

  return {
    transporter,
    brandName,
    user,
    pass,
    fromEmail,
    notifyEmail,
    supportPhone,
    siteUrl,
    from: `${brandName} <${fromEmail}>`,
  }
}

export async function sendOrderFailureDiagnosticEmail(diagnostic: {
  kind?: string
  message?: string
  stack?: string
  source?: string
  url?: string
  userAgent?: string
  ip?: string
  details?: Record<string, unknown>
}) {
  const { transporter, brandName, from, notifyEmail } = await createMailRuntime()
  const to = process.env.ORDER_FAILURE_NOTIFY_EMAIL || "bouzyplease@gmail.com"
  const kind = diagnostic.kind || "client_diagnostic"
  const details = diagnostic.details ? JSON.stringify(diagnostic.details, null, 2) : ""
  const subject = `${brandName} - Echec formulaire commande - ${kind}`
  const rows = [
    ["Type", kind],
    ["Message", diagnostic.message || "-"],
    ["Nom client", diagnosticDetailText(diagnostic.details, "clientName")],
    ["Email client", diagnosticDetailText(diagnostic.details, "clientEmail")],
    ["Telephone client", diagnosticDetailText(diagnostic.details, "clientPhone")],
    ["URL", diagnostic.url || "-"],
    ["Source", diagnostic.source || "-"],
    ["IP", diagnostic.ip || "-"],
    ["Navigateur", diagnostic.userAgent || "-"],
    ["Details", details || "-"],
    ["Stack", diagnostic.stack || "-"],
  ]

  const html = `
    <div style="margin:0;padding:24px;background:#f5f8fc;font-family:Arial,sans-serif;color:#20314c;">
      <div style="max-width:760px;margin:0 auto;border-radius:22px;background:#ffffff;border:1px solid #e3eaf5;overflow:hidden;">
        <div style="padding:22px 26px;background:#8a1f1f;color:#ffffff;">
          <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.82;">${escapeEmailHtml(brandName)}</div>
          <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;">Echec ou blocage du formulaire commande</h1>
        </div>
        <div style="padding:24px 26px;">
          <p style="margin:0 0 18px;font-size:15px;line-height:1.7;">
            Un client a clique sur le formulaire de commande, mais la commande n'est pas allee jusqu'au flux complet.
          </p>
          <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;">
            ${rows
              .map(
                ([label, value]) => `
                  <tr>
                    <td style="vertical-align:top;width:150px;padding:10px 0;border-top:1px solid #e7edf7;font-size:13px;font-weight:700;color:#60738f;">${escapeEmailHtml(label)}</td>
                    <td style="padding:10px 0;border-top:1px solid #e7edf7;white-space:pre-wrap;font-size:14px;line-height:1.6;color:#20314c;">${escapeEmailHtml(value)}</td>
                  </tr>
                `
              )
              .join("")}
          </table>
        </div>
      </div>
    </div>
  `

  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n\n")

  await transporter.sendMail({
    from,
    to,
    replyTo: notifyEmail,
    subject,
    html,
    text,
  } satisfies MailMessageOptions)
}

function diagnosticDetailText(details: Record<string, unknown> | undefined, key: string) {
  const value = details?.[key]

  if (typeof value === "string") {
    const normalized = value.trim()
    return normalized || "-"
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  return "-"
}

async function appendMailToSentFolder(mailOptions: MailMessageOptions, auth: { user: string; pass: string }) {
  if (!auth.user || !auth.pass) {
    throw new Error("Identifiants IMAP indisponibles.")
  }

  const rawMessage = await compileRawEmail(mailOptions)
  const hostCandidates = uniqueNonEmpty([
    process.env.IMAP_HOST,
    "imap.hostinger.com",
    "mail.bureau-immatriculation.com",
    "imap.titan.email",
  ])
  const sentMailboxCandidates = uniqueNonEmpty([
    process.env.IMAP_SENT_MAILBOX,
    "INBOX.Sent",
    "Sent",
    "Sent Items",
    "INBOX.Sent Items",
    "Envoyes",
    "INBOX.Envoyes",
  ])
  const port = Number(process.env.IMAP_PORT || 993)
  let lastError: unknown = null

  for (const host of hostCandidates) {
    try {
      const client = await connectImapClient({
        host,
        port,
        user: process.env.IMAP_USER || auth.user,
        pass: process.env.IMAP_PASS || auth.pass,
      })

      try {
        for (const mailbox of sentMailboxCandidates) {
          try {
            await client.append(mailbox, rawMessage)
            return { host, mailbox }
          } catch (error) {
            lastError = error
          }
        }
      } finally {
        client.close()
      }
    } catch (error) {
      lastError = error
    }
  }

  throw lastError || new Error("Impossible d'ajouter l'email au dossier Envoyes.")
}

async function compileRawEmail(mailOptions: MailMessageOptions) {
  const streamTransport = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
    newline: "unix",
  } as any)
  const result = (await streamTransport.sendMail(mailOptions)) as { message?: Buffer | string }

  if (Buffer.isBuffer(result.message)) {
    return result.message
  }

  return Buffer.from(String(result.message || ""), "utf8")
}

function uniqueNonEmpty(values: Array<string | undefined>) {
  return Array.from(new Set(values.map((value) => value?.trim()).filter((value): value is string => Boolean(value))))
}

function formatImapDate(value: Date) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const day = String(value.getUTCDate()).padStart(2, "0")
  const month = months[value.getUTCMonth()]
  const year = value.getUTCFullYear()
  const hours = String(value.getUTCHours()).padStart(2, "0")
  const minutes = String(value.getUTCMinutes()).padStart(2, "0")
  const seconds = String(value.getUTCSeconds()).padStart(2, "0")

  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds} +0000`
}

function quoteImap(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
}

function connectImapClient({
  host,
  port,
  user,
  pass,
}: {
  host: string
  port: number
  user: string
  pass: string
}) {
  return new Promise<{
    append: (mailbox: string, message: Buffer) => Promise<void>
    close: () => void
  }>((resolve, reject) => {
    const socket = tls.connect({
      host,
      port,
      servername: host,
      rejectUnauthorized: false,
    })
    let buffer = ""
    let commandIndex = 1
    let settled = false

    socket.setEncoding("utf8")
    socket.setTimeout(15000)

    function fail(error: unknown) {
      if (!settled) {
        settled = true
        reject(error instanceof Error ? error : new Error(String(error)))
      }
      socket.destroy()
    }

    function nextTag() {
      const tag = `A${String(commandIndex).padStart(3, "0")}`
      commandIndex += 1
      return tag
    }

    function send(command: string) {
      const tag = nextTag()
      buffer = ""
      socket.write(`${tag} ${command}\r\n`)
      return tag
    }

    function waitFor(predicate: (value: string) => boolean) {
      return new Promise<string>((resolveWait, rejectWait) => {
        const timeout = setTimeout(() => {
          cleanup()
          rejectWait(new Error("IMAP timeout."))
        }, 15000)

        function cleanup() {
          clearTimeout(timeout)
          socket.off("data", onData)
          socket.off("error", onError)
          socket.off("timeout", onTimeout)
        }

        function complete() {
          const output = buffer
          buffer = ""
          cleanup()
          resolveWait(output)
        }

        function onData(chunk: string | Buffer) {
          buffer += chunk.toString()
          if (predicate(buffer)) {
            complete()
          }
        }

        function onError(error: Error) {
          cleanup()
          rejectWait(error)
        }

        function onTimeout() {
          cleanup()
          rejectWait(new Error("IMAP timeout."))
        }

        socket.on("data", onData)
        socket.on("error", onError)
        socket.on("timeout", onTimeout)

        if (predicate(buffer)) {
          complete()
        }
      })
    }

    function taggedResponseDone(tag: string) {
      return (value: string) => new RegExp(`(^|\\r?\\n)${tag} (OK|NO|BAD)`, "i").test(value)
    }

    function taggedResponseOk(tag: string, value: string) {
      return new RegExp(`(^|\\r?\\n)${tag} OK`, "i").test(value)
    }

    async function sendTagged(command: string) {
      const tag = send(command)
      const response = await waitFor(taggedResponseDone(tag))

      if (!taggedResponseOk(tag, response)) {
        throw new Error(response.trim() || "Commande IMAP refusee.")
      }

      return response
    }

    async function append(mailbox: string, message: Buffer) {
      const tag = nextTag()
      buffer = ""
      socket.write(
        `${tag} APPEND ${quoteImap(mailbox)} (\\Seen) "${formatImapDate(new Date())}" {${message.length}}\r\n`
      )
      const continuation = await waitFor((value) => /^\+ /m.test(value) || taggedResponseDone(tag)(value))

      if (!/^\+ /m.test(continuation)) {
        throw new Error(continuation.trim() || "Append IMAP refuse.")
      }

      buffer = ""
      socket.write(message)
      socket.write("\r\n")
      const response = await waitFor(taggedResponseDone(tag))

      if (!taggedResponseOk(tag, response)) {
        throw new Error(response.trim() || "Append IMAP refuse.")
      }
    }

    socket.once("error", fail)
    socket.once("timeout", () => fail(new Error("IMAP timeout.")))
    socket.once("secureConnect", async () => {
      try {
        await waitFor((value) => /^\* OK/im.test(value))
        await sendTagged(`LOGIN ${quoteImap(user)} ${quoteImap(pass)}`)

        if (!settled) {
          settled = true
          resolve({
            append,
            close: () => {
              const tag = nextTag()
              socket.write(`${tag} LOGOUT\r\n`)
              socket.end()
            },
          })
        }
      } catch (error) {
        fail(error)
      }
    })
  })
}

export async function sendPendingOrderPaymentReminder(orderId: string) {
  const pool = getPool()
  const { rows } = await pool.query<OrderRow>(
    `SELECT id, service_type, full_name, email, phone, address, city, postal_code, notes, payment_status, amount_total, currency
     FROM orders
     WHERE id = $1`,
    [orderId]
  )
  const order = rows[0]

  if (!order) {
    throw new Error("Commande introuvable.")
  }

  if (order.payment_status && order.payment_status !== "pending") {
    throw new Error("La relance email est disponible uniquement pour les commandes en attente.")
  }

  if (!order.email) {
    throw new Error("Cette commande n'a pas d'adresse email client.")
  }

  const checkoutUrl = await createCheckoutSessionForExistingOrder(orderId)
  const { transporter, brandName, notifyEmail, supportPhone, siteUrl, from, user, pass } = await createMailRuntime()
  const serviceLabel = order.service_type?.trim() || "votre demarche"
  const amount = formatAmountForDisplay(order.amount_total || 0)
  const isCarteGriseOrder = normalizeServiceType(order.service_type || "") === "carte-grise"
  const subject = `${brandName} - Votre commande est en attente de paiement`
  const html = `
    <div style="margin:0;padding:0;background:#f5f8fc;font-family:Arial,sans-serif;color:#20314c;">
      <div style="max-width:640px;margin:0 auto;padding:28px 16px;">
        <div style="border-radius:24px;background:#ffffff;overflow:hidden;border:1px solid #e3eaf5;">
          <div style="padding:26px 28px;background:#0d2f6f;color:#ffffff;">
            <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;opacity:0.82;">${escapeEmailHtml(brandName)}</div>
            <h1 style="margin:10px 0 0;font-size:26px;line-height:1.2;">Votre commande est en attente de paiement</h1>
          </div>
          <div style="padding:28px;">
            <p style="margin:0 0 14px;font-size:16px;line-height:1.7;">Bonjour ${escapeEmailHtml(order.full_name)},</p>
            <p style="margin:0 0 14px;font-size:16px;line-height:1.7;">
              Votre demande pour <strong>${escapeEmailHtml(serviceLabel)}</strong> est bien enregistrée, mais le paiement n'a pas encore été finalisé.
            </p>
            <p style="margin:0 0 20px;font-size:16px;line-height:1.7;">
              Vous pouvez finaliser le paiement sécurisé en ligne via Stripe avec le lien ci-dessous.
            </p>
            <div style="margin:22px 0;padding:18px 20px;border-radius:18px;background:#f3f7ff;border:1px solid #dbe7ff;">
              <div style="font-size:13px;color:#60738f;">Référence dossier</div>
              <div style="margin-top:6px;font-size:20px;font-weight:800;color:#0d2f6f;">#${escapeEmailHtml(order.id)}</div>
              <div style="margin-top:12px;font-size:13px;color:#60738f;">Montant à régler</div>
              <div style="margin-top:6px;font-size:20px;font-weight:800;color:#0d2f6f;">${escapeEmailHtml(amount)}</div>
              ${
                isCarteGriseOrder
                  ? `<p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#60738f;">Pour une carte grise, ce paiement correspond aux frais de service Bureau Immatriculation. Les taxes officielles seront réglées plus tard par virement après validation du dossier.</p>`
                  : ""
              }
            </div>
            <p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#42526e;">
              Si vous avez déjà finalisé le paiement entre-temps, vous pouvez ignorer cet email.
            </p>
            <table role="presentation" cellspacing="0" cellpadding="0">
              <tr>
                <td style="border-radius:999px;background:#c98210;">
                  <a href="${escapeEmailAttribute(checkoutUrl)}" style="display:inline-block;padding:14px 22px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
                    Finaliser le paiement
                  </a>
                </td>
              </tr>
            </table>
            <p style="margin:24px 0 0;font-size:14px;line-height:1.7;color:#60738f;">
              Besoin d'aide ? Contactez-nous à ${escapeEmailHtml(notifyEmail)} ou au ${escapeEmailHtml(supportPhone)}.
            </p>
            <p style="margin:10px 0 0;font-size:14px;line-height:1.7;color:#60738f;">
              Site: ${escapeEmailHtml(siteUrl)}
            </p>
          </div>
        </div>
      </div>
    </div>
  `
  const text = [
    `${brandName}`,
    "",
    `Bonjour ${order.full_name},`,
    "",
    `Votre demande pour ${serviceLabel} est bien enregistrée, mais le paiement n'a pas encore été finalisé.`,
    `Référence dossier: ${order.id}`,
    `Montant à régler: ${amount}`,
    isCarteGriseOrder
      ? "Pour une carte grise, ce paiement correspond aux frais de service Bureau Immatriculation. Les taxes officielles seront réglées plus tard par virement après validation du dossier."
      : "",
    "",
    `Finaliser le paiement: ${checkoutUrl}`,
    "",
    "Si vous avez déjà finalisé le paiement entre-temps, vous pouvez ignorer cet email.",
    `Contact: ${notifyEmail} - ${supportPhone}`,
  ]
    .filter(Boolean)
    .join("\n")

  const mailOptions = {
    from,
    to: order.email,
    replyTo: notifyEmail,
    subject,
    html,
    text,
  } satisfies MailMessageOptions

  await transporter.sendMail(mailOptions)

  let sentCopy: Awaited<ReturnType<typeof appendMailToSentFolder>> | null = null

  try {
    sentCopy = await appendMailToSentFolder(mailOptions, { user, pass })
  } catch (error) {
    console.warn("Failed to append pending payment reminder to IMAP sent folder.", error)
  }

  return {
    checkoutUrl,
    email: order.email,
    savedToSent: Boolean(sentCopy),
    sentMailbox: sentCopy?.mailbox || null,
  }
}

async function sendPendingOrderInternalNotification(order: PendingInternalNotificationPayload) {
  const { transporter, brandName, notifyEmail, supportPhone, siteUrl, from, user, pass } = await createMailRuntime()
  const serviceLabel = order.service_type.trim() || "Service"
  const amount = formatAmountForDisplay(order.amountTotal)
  const adminUrl = `${siteUrl.replace(/\/$/, "")}/admin/orders/${order.orderId}`
  const isCarteGriseOrder = normalizeServiceType(order.service_type) === "carte-grise"
  const subject = `${brandName} - Commande toujours en attente de paiement - ${serviceLabel}`
  const html = `
    <div style="margin:0;padding:0;background:#f5f8fc;font-family:Arial,sans-serif;color:#20314c;">
      <div style="max-width:680px;margin:0 auto;padding:28px 16px;">
        <div style="border-radius:24px;background:#ffffff;overflow:hidden;border:1px solid #e3eaf5;">
          <div style="padding:26px 28px;background:#0d2f6f;color:#ffffff;">
            <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;opacity:0.82;">${escapeEmailHtml(brandName)}</div>
            <h1 style="margin:10px 0 0;font-size:26px;line-height:1.2;">Commande toujours en attente de paiement</h1>
          </div>
          <div style="padding:28px;">
            <p style="margin:0 0 14px;font-size:16px;line-height:1.7;">
              Une nouvelle commande a été enregistrée sur le site il y a plus de 15 minutes, mais le paiement Stripe n'est pas encore confirmé.
            </p>
            <div style="margin:22px 0;padding:18px 20px;border-radius:18px;background:#fff8ec;border:1px solid #f1d19f;">
              <div style="font-size:13px;color:#8a5a00;">Statut</div>
              <div style="margin-top:6px;font-size:20px;font-weight:800;color:#8a5a00;">En attente de paiement</div>
              <div style="margin-top:12px;font-size:13px;color:#8a5a00;">Montant Stripe attendu</div>
              <div style="margin-top:6px;font-size:20px;font-weight:800;color:#8a5a00;">${escapeEmailHtml(amount)}</div>
              ${
                isCarteGriseOrder
                  ? `<p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#8a5a00;">Carte grise: ce montant correspond aux frais de service Bureau Immatriculation; les taxes officielles seront réglées plus tard par virement.</p>`
                  : ""
              }
            </div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;border-collapse:collapse;">
              ${renderPendingNotificationRow("Référence", `#${order.orderId}`)}
              ${renderPendingNotificationRow("Service", serviceLabel)}
              ${renderPendingNotificationRow("Client", order.full_name)}
              ${renderPendingNotificationRow("Email", order.email)}
              ${renderPendingNotificationRow("Téléphone", order.phone || "Non renseigné")}
              ${renderPendingNotificationRow("Ville", [order.postal_code, order.city].filter(Boolean).join(" ") || "Non renseignée")}
              ${renderPendingNotificationRow("Documents reçus", String(order.documentCount))}
              ${renderPendingNotificationRow(
                "Date",
                order.submittedAt.toLocaleString("fr-FR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Europe/Paris",
                })
              )}
            </table>
            ${
              order.notes
                ? `<div style="margin-top:22px;padding:16px 18px;border-radius:16px;background:#f8fbff;border:1px solid #e3eaf5;"><div style="font-size:13px;font-weight:700;color:#15305f;">Notes client</div><div style="margin-top:8px;white-space:pre-line;font-size:14px;line-height:1.7;color:#42526e;">${escapeEmailHtml(order.notes)}</div></div>`
                : ""
            }
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:26px;">
              <tr>
                <td style="border-radius:999px;background:#c98210;">
                  <a href="${escapeEmailAttribute(adminUrl)}" style="display:inline-block;padding:14px 22px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
                    Ouvrir dans l'admin
                  </a>
                </td>
              </tr>
            </table>
            <p style="margin:24px 0 0;font-size:14px;line-height:1.7;color:#60738f;">
              Si le client finalise le paiement ensuite, une notification de paiement confirmé sera envoyée séparément.
            </p>
            <p style="margin:10px 0 0;font-size:14px;line-height:1.7;color:#60738f;">
              Contact support: ${escapeEmailHtml(notifyEmail)} - ${escapeEmailHtml(supportPhone)}
            </p>
          </div>
        </div>
      </div>
    </div>
  `
  const text = [
    `${brandName}`,
    "",
    "Commande toujours en attente de paiement après 15 minutes.",
    "",
    `Référence: ${order.orderId}`,
    `Service: ${serviceLabel}`,
    `Client: ${order.full_name}`,
    `Email: ${order.email}`,
    `Téléphone: ${order.phone || "Non renseigné"}`,
    `Ville: ${[order.postal_code, order.city].filter(Boolean).join(" ") || "Non renseignée"}`,
    `Documents reçus: ${order.documentCount}`,
    `Montant Stripe attendu: ${amount}`,
    isCarteGriseOrder
      ? "Carte grise: ce montant correspond aux frais de service Bureau Immatriculation; les taxes officielles seront réglées plus tard par virement."
      : "",
    order.notes ? `Notes client:\n${order.notes}` : "",
    "",
    `Admin: ${adminUrl}`,
    "",
    "Si le client finalise le paiement ensuite, une notification de paiement confirmé sera envoyée séparément.",
  ]
    .filter(Boolean)
    .join("\n")
  const mailOptions = {
    from,
    to: notifyEmail,
    replyTo: order.email,
    subject,
    html,
    text,
  } satisfies MailMessageOptions

  await transporter.sendMail(mailOptions)

  try {
    await appendMailToSentFolder(mailOptions, { user, pass })
  } catch (error) {
    console.warn("Failed to append pending order internal notification to IMAP sent folder.", error)
  }
}

function renderPendingNotificationRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-top:1px solid #e7edf7;font-size:13px;font-weight:700;color:#60738f;width:170px;">${escapeEmailHtml(label)}</td>
      <td style="padding:10px 0;border-top:1px solid #e7edf7;font-size:14px;color:#20314c;">${escapeEmailHtml(value)}</td>
    </tr>
  `
}

async function sendOrderEmails(order: OrderEmailPayload) {
  const pool = getPool()
  const { transporter, brandName, notifyEmail, supportPhone, siteUrl, from } = await createMailRuntime()

  const { rows: docRows } = await pool.query<OrderDocumentRow>(
    `SELECT doc_label, original_name, mime_type, file_path, file_bytes, uploaded_at
     FROM order_documents
     WHERE order_id = $1
     ORDER BY uploaded_at ASC`,
    [order.orderId]
  )

  const branding = {
    brandName,
    supportEmail: notifyEmail,
    supportPhone,
    siteUrl,
  }
  const emailOrder = {
    orderId: order.orderId,
    fullName: order.full_name,
    email: order.email,
    phone: order.phone,
    serviceType: order.service_type,
    address: order.address,
    city: order.city,
    postalCode: order.postal_code,
    notes: order.notes,
    documentCount: order.documentCount,
    submittedAt: order.submittedAt,
  }
  const customerEmail = buildCustomerOrderEmail(emailOrder, branding)
  const internalEmail = buildInternalOrderEmail(
    emailOrder,
    branding,
    docRows.map((document) => ({
      docLabel: document.doc_label,
      originalName: document.original_name,
    }))
  )

  try {
    await transporter.sendMail({
      from,
      to: order.email,
      replyTo: notifyEmail,
      subject: customerEmail.subject,
      html: customerEmail.html,
      text: customerEmail.text,
    })
  } catch (err) {
    console.error("Client email send failed:", err)
  }

  const attachments = await Promise.all(
    docRows.map(async (document) => {
      const filename = document.original_name || `${document.doc_label || "document"}.bin`

      if (document.file_path) {
        try {
          const content = await readStoredFile(document.file_path)
          return {
            filename,
            content,
            contentType: document.mime_type || "application/octet-stream",
          }
        } catch (err) {
          console.error(`Failed to read stored document for email: ${document.file_path}`, err)
        }
      }

      if (document.file_bytes && document.file_bytes.length > 0) {
        return {
          filename,
          content: document.file_bytes as Buffer,
          contentType: document.mime_type || "application/octet-stream",
        }
      }

      return null
    })
  )

  try {
    await transporter.sendMail({
      from,
      to: notifyEmail,
      replyTo: order.email,
      subject: internalEmail.subject,
      html: internalEmail.html,
      text: internalEmail.text,
      attachments: attachments.filter((attachment): attachment is NonNullable<typeof attachment> => attachment !== null),
    })
  } catch (err) {
    console.error("Internal email send failed:", err)
  }
}
