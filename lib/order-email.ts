type OrderEmailDetails = {
  orderId: string
  fullName: string
  email: string
  phone: string
  serviceType: string
  address: string
  city: string
  postalCode: string
  notes: string
  documentCount: number
  submittedAt: Date
}

type OrderEmailDocument = {
  id?: string | null
  docLabel: string | null
  originalName: string | null
}

type CocAdminEmailData = {
  primarySupplier: string
  supplierUrl: string
  backupSupplier: string
  backupSupplierUrl: string
  brand: string
  model: string
  year: number
  country: string
  vin: string
  publicPrice: string
  estimatedSupplierCost: string
  marginEstimate: string
  delayLabel: string
  documents: Array<{ label: string; url: string }>
}

type EmailBranding = {
  brandName: string
  supportEmail: string
  supportPhone: string
  siteUrl: string
}

type EmailContent = {
  subject: string
  html: string
  text: string
}

const DEFAULT_SITE_URL = "https://bureau-immatriculation.fr"
const DEFAULT_SUPPORT_PHONE = "+33 07 56 89 89 50"
const FRANCE_TIME_ZONE = "Europe/Paris"

export function buildCustomerOrderEmail(order: OrderEmailDetails, branding: EmailBranding): EmailContent {
  const serviceLabel = order.serviceType.trim() || "Service"
  const subject = `${branding.brandName} - Confirmation de commande - ${serviceLabel}`
  const preheader = `Votre demande ${serviceLabel} a bien été reçue sous la référence ${order.orderId}.`
  const summaryRows: Array<[string, string]> = [
    ["Référence", order.orderId],
    ["Service", serviceLabel],
    ["Client", order.fullName],
    ["Email", order.email],
    ["Téléphone", order.phone || "Non renseigné"],
    ["Adresse", formatAddress(order)],
    ["Documents reçus", String(order.documentCount)],
    ["Date de demande", formatFrenchDateTime(order.submittedAt)],
  ]
  const supportEmail = branding.supportEmail || order.email
  const supportPhone = branding.supportPhone || DEFAULT_SUPPORT_PHONE
  const safeSiteUrl = branding.siteUrl || DEFAULT_SITE_URL

  const html = wrapEmail({
    title: "Votre dossier est en cours de prise en charge",
    preheader,
    eyebrow: "Confirmation automatique",
    intro: `
      <p style="margin:0 0 14px;font-size:16px;line-height:1.7;color:#20314c;">
        Bonjour ${escapeHtml(order.fullName)},
      </p>
      <p style="margin:0 0 14px;font-size:16px;line-height:1.7;color:#20314c;">
        Nous avons bien reçu votre commande pour <strong>${escapeHtml(serviceLabel)}</strong>.
        Votre dossier vient d'être transmis à notre équipe et sera vérifié rapidement.
      </p>
    `,
    highlight: `
      <div style="padding:20px 22px;border-radius:20px;background:linear-gradient(135deg,#0d2f6f 0%,#1b63d7 100%);color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;opacity:0.78;">Référence dossier</div>
        <div style="margin-top:8px;font-size:28px;font-weight:800;line-height:1.1;">#${escapeHtml(order.orderId)}</div>
        <div style="margin-top:10px;font-size:14px;line-height:1.6;opacity:0.9;">
          Conservez cet email: il confirme automatiquement la bonne réception de votre demande.
        </div>
      </div>
    `,
    body: `
      ${renderSummaryCard("Récapitulatif de votre commande", summaryRows)}
      ${order.notes ? renderMessageCard("Informations transmises", order.notes) : ""}
      ${renderStepsCard([
        "Vérification de vos documents par notre équipe.",
        "Prise de contact si un élément complémentaire est nécessaire.",
        "Traitement du dossier dans les meilleurs délais.",
      ])}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;">
        <tr>
          <td style="padding:0;">
            <table role="presentation" cellspacing="0" cellpadding="0">
              <tr>
                <td style="border-radius:999px;background:#c98210;">
                  <a href="${escapeAttribute(safeSiteUrl)}" style="display:inline-block;padding:14px 22px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
                    Retour au site
                  </a>
                </td>
                <td style="width:12px;"></td>
                <td style="border-radius:999px;border:1px solid #d8e0ef;background:#ffffff;">
                  <a href="mailto:${escapeAttribute(supportEmail)}" style="display:inline-block;padding:14px 22px;font-size:14px;font-weight:700;color:#15305f;text-decoration:none;">
                    Contacter l'équipe
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
      ${renderSupportCard(branding.brandName, supportPhone, supportEmail)}
    `,
    branding,
  })

  const text = [
    `${branding.brandName}`,
    "",
    `Bonjour ${order.fullName},`,
    "",
    `Nous avons bien reçu votre commande pour ${serviceLabel}.`,
    `Référence dossier: ${order.orderId}`,
    `Date: ${formatFrenchDateTime(order.submittedAt)}`,
    "",
    "Récapitulatif:",
    ...summaryRows.map(([label, value]) => `- ${label}: ${value}`),
    order.notes ? "" : "",
    order.notes ? `Informations transmises: ${normalizeText(order.notes)}` : "",
    "",
    "Étapes suivantes:",
    "- Vérification de vos documents.",
    "- Contact si une pièce manque.",
    "- Traitement du dossier dans les meilleurs délais.",
    "",
    `Site: ${safeSiteUrl}`,
    `Support: ${supportEmail}`,
    `Téléphone: ${supportPhone}`,
  ]
    .filter(Boolean)
    .join("\n")

  return { subject, html, text }
}

export function buildInternalOrderEmail(
  order: OrderEmailDetails,
  branding: EmailBranding,
  documents: OrderEmailDocument[],
  cocAdminData?: CocAdminEmailData | null
): EmailContent {
  const serviceLabel = order.serviceType.trim() || "Service"
  const subject = `${branding.brandName} - Nouvelle commande - ${serviceLabel} - ${order.orderId}`
  const preheader = `Nouvelle commande ${serviceLabel} reçue pour ${order.fullName}.`
  const summaryRows: Array<[string, string]> = [
    ["Référence", order.orderId],
    ["Service", serviceLabel],
    ["Nom", order.fullName],
    ["Email", order.email],
    ["Téléphone", order.phone || "Non renseigné"],
    ["Adresse", formatAddress(order)],
    ["Documents reçus", String(order.documentCount)],
    ["Date de demande", formatFrenchDateTime(order.submittedAt)],
  ]

  const html = wrapEmail({
    title: "Nouvelle commande reçue sur le site",
    preheader,
    eyebrow: "Notification interne",
    intro: `
      <p style="margin:0 0 14px;font-size:16px;line-height:1.7;color:#20314c;">
        Une nouvelle commande a été enregistrée pour <strong>${escapeHtml(serviceLabel)}</strong>.
      </p>
    `,
    highlight: `
      <div style="padding:20px 22px;border-radius:20px;background:linear-gradient(135deg,#1e293b 0%,#0f766e 100%);color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;opacity:0.78;">Client</div>
        <div style="margin-top:8px;font-size:28px;font-weight:800;line-height:1.1;">${escapeHtml(order.fullName)}</div>
        <div style="margin-top:10px;font-size:14px;line-height:1.6;opacity:0.9;">
          ${escapeHtml(order.email)}${order.phone ? ` - ${escapeHtml(order.phone)}` : ""}
        </div>
      </div>
    `,
    body: `
      ${renderSummaryCard("Détails de la commande", summaryRows)}
      ${renderDocumentsCard(documents)}
      ${cocAdminData ? renderCocAdminSupplierCard(cocAdminData) : ""}
      ${order.notes ? renderMessageCard("Notes client", order.notes) : ""}
      ${renderSupportCard(branding.brandName, branding.supportPhone, branding.supportEmail)}
    `,
    branding,
  })

  const text = [
    `${branding.brandName} - nouvelle commande`,
    "",
    ...summaryRows.map(([label, value]) => `- ${label}: ${value}`),
    "",
    "Documents:",
    ...(documents.length
      ? documents.map((document) =>
          `- ${document.docLabel || "Document"}${document.originalName ? ` (${document.originalName})` : ""}`
        )
      : ["- Aucun document joint"]),
    cocAdminData ? "" : "",
    cocAdminData ? "Action fournisseur COC:" : "",
    cocAdminData ? `- Fournisseur prioritaire: ${cocAdminData.primarySupplier}` : "",
    cocAdminData ? `- Lien de commande fournisseur: ${cocAdminData.supplierUrl}` : "",
    cocAdminData ? `- Fournisseur backup: ${cocAdminData.backupSupplier}` : "",
    cocAdminData ? `- Lien backup: ${cocAdminData.backupSupplierUrl}` : "",
    cocAdminData ? `- Marque: ${cocAdminData.brand}` : "",
    cocAdminData ? `- Modèle: ${cocAdminData.model}` : "",
    cocAdminData ? `- Année: ${cocAdminData.year}` : "",
    cocAdminData ? `- Pays d'immatriculation: ${cocAdminData.country}` : "",
    cocAdminData ? `- VIN: ${cocAdminData.vin}` : "",
    cocAdminData ? `- Prix client encaissé: ${cocAdminData.publicPrice}` : "",
    cocAdminData ? `- Coût fournisseur estimé: ${cocAdminData.estimatedSupplierCost}` : "",
    cocAdminData ? `- Marge estimée: ${cocAdminData.marginEstimate}` : "",
    cocAdminData ? `- Délai client affiché: ${cocAdminData.delayLabel}` : "",
    cocAdminData ? "- Commentaire: Commander le COC chez le fournisseur prioritaire. Si le fournisseur refuse ou augmente le prix, utiliser le backup." : "",
    order.notes ? "" : "",
    order.notes ? `Notes client: ${normalizeText(order.notes)}` : "",
  ]
    .filter(Boolean)
    .join("\n")

  return { subject, html, text }
}

function wrapEmail({
  title,
  preheader,
  eyebrow,
  intro,
  highlight,
  body,
  branding,
}: {
  title: string
  preheader: string
  eyebrow: string
  intro: string
  highlight: string
  body: string
  branding: EmailBranding
}) {
  const supportEmail = branding.supportEmail || ""
  const supportPhone = branding.supportPhone || DEFAULT_SUPPORT_PHONE

  return `
    <!doctype html>
    <html lang="fr">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(title)}</title>
      </head>
      <body style="margin:0;padding:0;background:#eef3fb;font-family:Arial,Helvetica,sans-serif;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
          ${escapeHtml(preheader)}
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:
          radial-gradient(circle at top left,#dbe8ff 0,#eef3fb 42%,#eef3fb 100%);
          padding:28px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;">
                <tr>
                  <td style="padding:0 0 18px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:11px;line-height:1.6;letter-spacing:0.14em;text-transform:uppercase;color:#47628f;font-weight:700;">
                          ${escapeHtml(branding.brandName)}
                        </td>
                        <td align="right" style="font-size:12px;line-height:1.6;color:#4a648d;">
                          ${escapeHtml(supportPhone)}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="border-radius:28px;background:#ffffff;overflow:hidden;box-shadow:0 24px 70px rgba(17,45,94,0.12);">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding:0;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:
                            linear-gradient(135deg,#0d2f6f 0%,#1f65d8 58%,#3ca0ff 100%);">
                            <tr>
                              <td style="padding:34px 34px 30px;color:#ffffff;">
                                <div style="display:inline-block;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,0.14);font-size:11px;line-height:1;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;">
                                  ${escapeHtml(eyebrow)}
                                </div>
                                <h1 style="margin:18px 0 10px;font-size:34px;line-height:1.14;font-weight:800;color:#ffffff;">
                                  ${escapeHtml(title)}
                                </h1>
                                <p style="margin:0;max-width:540px;font-size:16px;line-height:1.7;color:rgba(255,255,255,0.88);">
                                  ${escapeHtml(preheader)}
                                </p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:32px 34px 16px;">
                          ${intro}
                          ${highlight}
                          ${body}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:0 34px 34px;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e2e8f5;">
                            <tr>
                              <td style="padding-top:20px;font-size:12px;line-height:1.8;color:#60738f;">
                                ${escapeHtml(branding.brandName)}<br />
                                ${supportEmail ? `<a href="mailto:${escapeAttribute(supportEmail)}" style="color:#15305f;text-decoration:none;">${escapeHtml(supportEmail)}</a><br />` : ""}
                                <a href="tel:${escapeAttribute(normalizePhoneLink(supportPhone))}" style="color:#15305f;text-decoration:none;">${escapeHtml(supportPhone)}</a>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `
}

function renderSummaryCard(title: string, rows: Array<[string, string]>) {
  const content = rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:12px 0 10px;font-size:12px;line-height:1.4;color:#60738f;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:12px 0 10px;font-size:15px;line-height:1.6;color:#1f2f46;vertical-align:top;">
            ${escapeHtml(value)}
          </td>
        </tr>
      `
    )
    .join("")

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border:1px solid #e3eaf5;border-radius:22px;background:#f8fbff;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#15305f;font-weight:800;">${escapeHtml(title)}</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;">
            ${content}
          </table>
        </td>
      </tr>
    </table>
  `
}

function renderMessageCard(title: string, message: string) {
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border:1px solid #e3eaf5;border-radius:22px;background:#ffffff;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#15305f;font-weight:800;">${escapeHtml(title)}</div>
          <div style="margin-top:12px;font-size:15px;line-height:1.8;color:#24364f;white-space:pre-line;">
            ${escapeHtml(message)}
          </div>
        </td>
      </tr>
    </table>
  `
}

function renderStepsCard(steps: string[]) {
  const items = steps
    .map(
      (step, index) => `
        <tr>
          <td width="36" style="padding:0 0 12px;vertical-align:top;">
            <div style="width:26px;height:26px;border-radius:50%;background:#d9e8ff;color:#0d2f6f;font-size:13px;font-weight:800;line-height:26px;text-align:center;">
              ${index + 1}
            </div>
          </td>
          <td style="padding:0 0 12px;font-size:15px;line-height:1.7;color:#24364f;">
            ${escapeHtml(step)}
          </td>
        </tr>
      `
    )
    .join("")

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border:1px solid #e3eaf5;border-radius:22px;background:#fffaf1;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#15305f;font-weight:800;">Prochaines étapes</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;">
            ${items}
          </table>
        </td>
      </tr>
    </table>
  `
}

function renderDocumentsCard(documents: OrderEmailDocument[]) {
  const content = documents.length
    ? documents
        .map(
          (document) => `
            <tr>
              <td style="padding:10px 0;border-top:1px solid #e7edf7;font-size:15px;line-height:1.6;color:#24364f;">
                <strong>${escapeHtml(document.docLabel || "Document")}</strong>
                ${document.originalName ? `<br /><span style="color:#60738f;">${escapeHtml(document.originalName)}</span>` : ""}
              </td>
            </tr>
          `
        )
        .join("")
    : `
      <tr>
        <td style="padding:10px 0;border-top:1px solid #e7edf7;font-size:15px;line-height:1.6;color:#60738f;">
          Aucun document joint.
        </td>
      </tr>
    `

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border:1px solid #e3eaf5;border-radius:22px;background:#f8fbff;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#15305f;font-weight:800;">Documents reçus</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;">
            ${content}
          </table>
        </td>
      </tr>
    </table>
  `
}

function renderCocAdminSupplierCard(data: CocAdminEmailData) {
  const documentRows = data.documents.length
    ? data.documents
        .map(
          (document) => `
            <tr>
              <td style="padding:8px 0;border-top:1px solid #e7edf7;font-size:14px;color:#24364f;">
                ${escapeHtml(document.label)}
              </td>
              <td style="padding:8px 0;border-top:1px solid #e7edf7;font-size:14px;">
                <a href="${escapeAttribute(document.url)}" style="color:#0d2f6f;text-decoration:none;">Ouvrir</a>
              </td>
            </tr>
          `
        )
        .join("")
    : `<tr><td colspan="2" style="padding:8px 0;border-top:1px solid #e7edf7;color:#60738f;">Aucun document reçu.</td></tr>`

  const rows: Array<[string, string]> = [
    ["Fournisseur prioritaire", data.primarySupplier],
    ["Fournisseur backup", data.backupSupplier],
    ["Marque", data.brand],
    ["Modèle", data.model],
    ["Année", String(data.year)],
    ["Pays d'immatriculation", data.country],
    ["VIN", data.vin],
    ["Prix client encaissé", data.publicPrice],
    ["Coût fournisseur estimé", data.estimatedSupplierCost],
    ["Marge estimée", data.marginEstimate],
    ["Délai client affiché", data.delayLabel],
  ]

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border:2px solid #f1d19f;border-radius:22px;background:#fff8ec;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#8a5a00;font-weight:800;">Action fournisseur COC</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;">
            ${rows
              .map(
                ([label, value]) => `
                  <tr>
                    <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#8a5a00;">${escapeHtml(label)}</td>
                    <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:14px;line-height:1.6;color:#20314c;">${escapeHtml(value)}</td>
                  </tr>
                `
              )
              .join("")}
            <tr>
              <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#8a5a00;">Lien fournisseur</td>
              <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:14px;"><a href="${escapeAttribute(data.supplierUrl)}" style="color:#0d2f6f;text-decoration:none;">${escapeHtml(data.supplierUrl)}</a></td>
            </tr>
            <tr>
              <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#8a5a00;">Lien backup</td>
              <td style="padding:9px 0;border-top:1px solid #f1d19f;font-size:14px;"><a href="${escapeAttribute(data.backupSupplierUrl)}" style="color:#0d2f6f;text-decoration:none;">${escapeHtml(data.backupSupplierUrl)}</a></td>
            </tr>
          </table>
          <div style="margin-top:16px;font-size:15px;font-weight:800;color:#8a5a00;">Documents reçus</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:8px;">
            ${documentRows}
          </table>
          <p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#8a5a00;">
            Commander le COC chez le fournisseur prioritaire. Si le fournisseur refuse ou augmente le prix, utiliser le backup.
          </p>
        </td>
      </tr>
    </table>
  `
}

function renderSupportCard(brandName: string, supportPhone: string, supportEmail: string) {
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border-radius:22px;background:#f3f6fb;">
      <tr>
        <td style="padding:22px 24px;">
          <div style="font-size:18px;line-height:1.3;color:#15305f;font-weight:800;">Besoin d'aide ?</div>
          <div style="margin-top:10px;font-size:15px;line-height:1.8;color:#24364f;">
            ${escapeHtml(brandName)} reste joignable pour le suivi de votre dossier.<br />
            <a href="tel:${escapeAttribute(normalizePhoneLink(supportPhone))}" style="color:#15305f;text-decoration:none;">${escapeHtml(supportPhone)}</a><br />
            <a href="mailto:${escapeAttribute(supportEmail)}" style="color:#15305f;text-decoration:none;">${escapeHtml(supportEmail)}</a>
          </div>
        </td>
      </tr>
    </table>
  `
}

function formatAddress(order: Pick<OrderEmailDetails, "address" | "postalCode" | "city">) {
  return [order.address, [order.postalCode, order.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "Non renseignée"
}

function formatFrenchDateTime(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: FRANCE_TIME_ZONE,
  }).format(value)
}

function normalizePhoneLink(phone: string) {
  return phone.replace(/[^\d+]/g, "")
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim()
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function escapeAttribute(value: string) {
  return escapeHtml(value)
}
