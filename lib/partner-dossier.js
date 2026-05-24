const PARTNER_DOSSIER_RECIPIENTS = [
  {
    key: "carte-grise-center",
    label: "Carte Grise Center",
    to: "contact@cartegrisecenter.fr",
    greeting: "Salut Quentin,",
  },
  {
    key: "garage-culeux",
    label: "Garage Culeux",
    to: "garageculeux@yahoo.fr",
    greeting: "Bonjour Sabrina,",
  },
]

function getPartnerDossierServiceCategory(serviceType) {
  const normalized = normalizeServiceTypeText(serviceType)

  if (normalized.includes("succession") || normalized.includes("heritage")) return "Carte grise"
  if (normalized.includes("2 places") && normalized.includes("5 places")) return "Carte grise"
  if (normalized.includes("declaration") && normalized.includes("achat")) return "DA"
  if (normalized.includes("cession")) return "cession"
  if (normalized.includes("cpi") && normalized.includes("ww")) return "WW"
  if (normalized.includes("ww")) return "WW"
  if (normalized.includes("quitus")) return "Quitus fiscal"
  if (normalized.includes("duplicata")) return "Duplicata"
  if (
    normalized.includes("fiv") ||
    (normalized.includes("fiche") && normalized.includes("identification") && normalized.includes("vehicule"))
  ) {
    return "FIV"
  }
  if (normalized.includes("changement") && normalized.includes("adresse")) return "changement d'adresse"

  return "Carte grise"
}

function getPartnerDossierEmailTarget(serviceType, recipientKey) {
  const category = getPartnerDossierServiceCategory(serviceType)
  const recipient = recipientKey ? getPartnerDossierRecipientByKey(recipientKey) : getDefaultRecipientForCategory(category)

  return { ...recipient, category }
}

function getPartnerDossierRecipients() {
  return PARTNER_DOSSIER_RECIPIENTS.map((recipient) => ({ ...recipient }))
}

function getDefaultRecipientForCategory(category) {
  if (category === "DA" || category === "cession") {
    return getPartnerDossierRecipientByKey("garage-culeux")
  }

  return getPartnerDossierRecipientByKey("carte-grise-center")
}

function getPartnerDossierRecipientByKey(key) {
  const recipient = PARTNER_DOSSIER_RECIPIENTS.find((item) => item.key === key)

  if (!recipient) {
    throw new Error("Destinataire partenaire inconnu.")
  }

  return recipient
}

function normalizeServiceTypeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}

exports.getPartnerDossierEmailTarget = getPartnerDossierEmailTarget
exports.getPartnerDossierRecipients = getPartnerDossierRecipients
exports.getPartnerDossierServiceCategory = getPartnerDossierServiceCategory
