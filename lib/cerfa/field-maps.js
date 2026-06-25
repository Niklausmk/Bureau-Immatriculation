/**
 * Maps order + extraction data onto the exact AcroForm field names of the two
 * CERFA templates:
 *   - cerfa-13757 (mandat d'immatriculation a un tiers)
 *   - cerfa-13750 (demande de certificat d'immatriculation)
 *
 * Person data (titulaire / mandant) is taken from the ORDER row (customer-entered,
 * reliable); vehicle data from the AI extraction; mandataire from company config.
 * Returns instruction lists consumed by lib/cerfa/fill.js. Forms stay editable so
 * the admin verifies/corrects before sending — fields we cannot map confidently
 * (e.g. the demande "Certificat" operation radio, gender) are left blank.
 */
const FIELD_PREFIX = "topmostSubform[0].Page1[0]."

const CERFA_TEMPLATES = {
  mandat: "cerfa-13757-mandat.pdf",
  demandeImmatriculation: "cerfa-13750-demande-immatriculation.pdf",
}

// RoadType / Pays dropdowns only accept their option lists; map common inputs.
const ROAD_TYPES = {
  rue: "Rue",
  avenue: "Avenue",
  av: "Avenue",
  ave: "Avenue",
  bd: "Boulevard",
  boulevard: "Boulevard",
  allee: "Allée",
  place: "Place",
  pl: "Place",
  route: "Route",
  rte: "Route",
  impasse: "Impasse",
  imp: "Impasse",
  passage: "Passage",
  lotissement: "Lotissement",
  residence: "Résidence",
  square: "Square",
  village: "Village",
}

const COLOR_CHECKBOXES = {
  blanc: "blanc",
  gris: "gris",
  beige: "beige",
  bleu: "bleu",
  vert: "vert",
  jaune: "jaune",
  orange: "orange",
  rouge: "rouge",
  marron: "marron",
  noir: "noir",
}

function f(shortName) {
  return FIELD_PREFIX + shortName
}

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\.$/, "")
    .trim()
}

function capitalize(value) {
  const s = String(value || "")
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : ""
}

/**
 * Split a single full-name string into prenom (given) / nom (family).
 * Convention heuristics: "NOM, Prenom"; or an all-caps token is the family name
 * (common French data entry); else the last token is the family name. `confident`
 * is false when the split is a guess (admin should verify).
 */
function splitFullName(fullName) {
  const s = String(fullName || "").trim().replace(/\s+/g, " ")
  if (!s) return { firstName: "", lastName: "", confident: false }

  if (s.includes(",")) {
    const [last, first] = s.split(",")
    return { firstName: (first || "").trim(), lastName: (last || "").trim(), confident: true }
  }

  const tokens = s.split(" ")
  if (tokens.length === 1) return { firstName: "", lastName: s, confident: false }

  const capsTokens = tokens.filter((t) => t.length > 1 && t === t.toUpperCase() && /[A-ZÀ-Ÿ]/.test(t))
  if (capsTokens.length && capsTokens.length < tokens.length) {
    const capsSet = new Set(capsTokens)
    return {
      firstName: tokens.filter((t) => !capsSet.has(t)).join(" "),
      lastName: capsTokens.join(" "),
      confident: true,
    }
  }

  return { firstName: tokens.slice(0, -1).join(" "), lastName: tokens[tokens.length - 1], confident: false }
}

/**
 * Parse a street line + separate postcode/city/country into CERFA address parts.
 * Returns { number, extension, type (dropdown value or ""), street, postcode, city, country }.
 */
function parseAddress({ line, postcode, city, country }) {
  const raw = String(line || "").trim().replace(/\s+/g, " ")
  let number = ""
  let extension = ""
  let type = ""
  let street = raw

  const match = raw.match(/^(\d+)\s*(bis|ter|quater)?\s+(.*)$/i)
  if (match) {
    number = match[1]
    extension = match[2] ? capitalize(match[2]) : ""
    const rest = match[3]
    const firstWord = rest.split(" ")[0]
    const mapped = ROAD_TYPES[normalize(firstWord)]
    if (mapped) {
      type = mapped
      street = rest.slice(firstWord.length).trim()
    } else {
      street = rest
    }
  }

  return {
    number,
    extension,
    type,
    street,
    postcode: String(postcode || "").trim(),
    city: String(city || "").trim().toUpperCase(),
    country: String(country || "FRANCE").trim().toUpperCase() || "FRANCE",
  }
}

function colorCheckbox(couleur) {
  const norm = normalize(couleur)
  for (const [key, name] of Object.entries(COLOR_CHECKBOXES)) {
    if (norm.includes(key)) return name
  }
  return null
}

function serviceToNatureOperation(serviceType) {
  const norm = normalize(serviceType)
  if (norm.includes("cpi") || norm.includes("ww") || norm.includes("importe") || norm.includes("import"))
    return "Immatriculation d'un vehicule importe"
  if (norm.includes("changement") && norm.includes("adresse")) return "Changement d'adresse"
  if (norm.includes("duplicata")) return "Duplicata du certificat d'immatriculation"
  if (norm.includes("cession")) return "Cession de vehicule"
  if (norm.includes("declaration") && norm.includes("achat")) return "Declaration d'achat"
  if (norm.includes("carte") && norm.includes("grise")) return "Changement de titulaire"
  return String(serviceType || "Immatriculation").trim()
}

function pad2(n) {
  return String(n).padStart(2, "0")
}

function formatDateParts(date) {
  const d = date instanceof Date ? date : new Date(date)
  const day = pad2(d.getDate())
  const month = pad2(d.getMonth() + 1)
  const year = String(d.getFullYear())
  return { day, month, year, short: `${day}/${month}/${year.slice(2)}` }
}

/**
 * Assemble the CERFA fill context from the order row, the AI extraction result,
 * the company config and a reference date. Person from order; vehicle from extraction.
 */
function buildCerfaContext({ order = {}, extraction = {}, company = {}, today = new Date() }) {
  const vehicle = extraction.vehicle || {}
  const details = extraction.vehicleDetails || {}
  const buyerEx = extraction.buyer || {}
  const tx = extraction.transaction || {}
  const name = splitFullName(order.full_name)
  const address = parseAddress({
    line: order.address,
    postcode: order.postal_code,
    city: order.city,
    country: order.country || "FRANCE",
  })

  return {
    buyer: {
      fullName: String(order.full_name || "").trim(),
      firstName: name.firstName,
      lastName: name.lastName,
      nameConfident: name.confident,
      email: String(order.email || "").trim(),
      phone: String(order.phone || "").trim(),
      address,
      // Personal details not collected on the order form -> from the ID extraction.
      // The demande date boxes are 8-cell segmented fields -> DDMMYYYY (8 digits).
      dateOfBirth: formatDateDigits8(valueOf(buyerEx.dateOfBirth)),
      birthPlace: valueOf(buyerEx.birthPlace),
      sexe: mapSexe(valueOf(buyerEx.sexe)),
    },
    vehicle: {
      registration: valueOf(vehicle.registration),
      vin: valueOf(vehicle.vin),
      marque: valueOf(details.marque),
      modele: valueOf(details.denominationCommerciale),
      typeVarianteVersion: valueOf(details.typeVarianteVersion),
      genreNational: valueOf(details.genreNational),
      couleur: valueOf(details.couleur),
      firstRegistrationDate: formatDateDigits8(valueOf(details.firstRegistrationDate)),
      dateCertificatActuel: formatDateDigits8(valueOf(details.dateCertificatActuel)),
      numeroFormule: valueOf(details.numeroFormule),
    },
    transaction: {
      dateAchat: formatDateDigits8(valueOf(tx.dateAchat)),
    },
    service: {
      type: order.service_type || "",
      nature: serviceToNatureOperation(order.service_type),
    },
    company: {
      name: company.legalName || company.name || "",
      siret: company.siret || "",
      city: (company.legalAddress && company.legalAddress.city) || company.city || "",
    },
    date: formatDateParts(today),
  }
}

/** Format an ISO (YYYY-MM-DD) or passthrough value as DD/MM/YYYY. */
function formatFrDate(value) {
  const s = String(value || "").trim()
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : s
}

/** Format a date as 8 digits DDMMYYYY for the segmented CERFA date cells. */
function formatDateDigits8(value) {
  const s = String(value || "").trim()
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) return `${iso[3]}${iso[2]}${iso[1]}`
  const fr = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (fr) return `${fr[1].padStart(2, "0")}${fr[2].padStart(2, "0")}${fr[3]}`
  return s.replace(/\D/g, "").slice(0, 8)
}

/** Map a sexe value (M/F/Masculin/...) to the CERFA Gender radio export (H/F). */
function mapSexe(value) {
  const s = normalize(value)
  if (s === "m" || s === "h" || s.startsWith("masc") || s.startsWith("homme")) return "H"
  if (s === "f" || s.startsWith("fem")) return "F"
  return ""
}

function valueOf(field) {
  if (field && typeof field === "object" && "value" in field) return field.value || ""
  return field || ""
}

/**
 * Build the 13757 (mandat) instruction list.
 *
 * The mandataire block (txt_IdentitéMandataire / num_SIRETMandataire) and the
 * operation (txt_NatureOpération) are PRE-FILLED constants in the template
 * (mandataire = the registration partner, e.g. "SAND SERVICES"; nature =
 * "DEMANDE DE CERTIFICAT"). We intentionally do NOT map them so the template's
 * original values are preserved — only the per-dossier mandant + vehicle + date
 * are filled.
 */
function buildMandatFields(ctx) {
  const { buyer, vehicle, date } = ctx
  return [
    { name: f("txt_IdentitéMandant[0]"), type: "text", value: buyer.fullName },
    { name: f("num_VoieAdresse[0]"), type: "text", value: buyer.address.number },
    { name: f("txt_TypeVoieAdresse[0]"), type: "text", value: buyer.address.type },
    { name: f("txt_ExtensionAdresse[0]"), type: "text", value: buyer.address.extension },
    { name: f("txt_NomVoieAdresse[0]"), type: "text", value: buyer.address.street },
    { name: f("num_CodePostalAdresse[0]"), type: "text", value: buyer.address.postcode },
    { name: f("txt_CommuneAdresse[0]"), type: "text", value: buyer.address.city },
    { name: f("txt_PaysAdresse[0]"), type: "text", value: buyer.address.country },
    { name: f("txt_MarqueVéhicule[0]"), type: "text", value: vehicle.marque },
    { name: f("txt_MarqueImmatriculation[0]"), type: "text", value: vehicle.registration },
    { name: f("txt_NumVinVéhicule[0]"), type: "text", value: vehicle.vin },
    { name: f("txt_LieuDéclaration[0]"), type: "text", value: buyer.address.city },
    { name: f("num_DateJourDéclaration[0]"), type: "text", value: date.day },
    { name: f("num_DateMoisDéclaration[0]"), type: "text", value: date.month },
    { name: f("num_DateAnnéeDéclaration[0]"), type: "text", value: date.year },
    { name: f("ckb_ConfirmationInformation[0]"), type: "checkbox", value: true },
  ]
}

/** Build the 13750 (demande de certificat d'immatriculation) instruction list. */
function buildDemandeImmatFields(ctx) {
  const { buyer, vehicle, transaction, date } = ctx
  const fields = [
    // Operation = "Certificat" (new certificate, incl. first FR registration of an import).
    { name: f("Certificat[0]"), type: "radio", value: "1" },
    // Titulaire (personne physique) + sexe + naissance.
    { name: f("Personne[0]"), type: "radio", value: "PP" },
    { name: f("Gender[0]"), type: "radio", value: buyer.sexe },
    { name: f("FamilyName[0]"), type: "text", value: buyer.lastName },   // Nom de naissance
    { name: f("Name[0]"), type: "text", value: buyer.firstName },        // Prénom
    { name: f("Jour4[0]"), type: "text", value: buyer.dateOfBirth },     // Né(e) le
    { name: f("CityName1[0]"), type: "text", value: buyer.birthPlace },  // Né(e) à (commune)
    // Domicile.
    { name: f("BuildingNumber[0]"), type: "text", value: buyer.address.number },
    { name: f("BlockName[0]"), type: "dropdown", value: buyer.address.extension },
    { name: f("RoadType[0]"), type: "dropdown", value: buyer.address.type },
    { name: f("StreetName[0]"), type: "text", value: buyer.address.street },
    { name: f("Postcode[0]"), type: "text", value: buyer.address.postcode },
    { name: f("CityName2[0]"), type: "text", value: buyer.address.city },
    { name: f("Pays[0]"), type: "dropdown", value: buyer.address.country },
    { name: f("telPorTitulaire[0]"), type: "text", value: buyer.phone },
    { name: f("mailTitulaire[0]"), type: "text", value: buyer.email },
    // Vehicle identity block + the top date row.
    { name: f("Vehiculenumeroimmaactuel[0]"), type: "text", value: vehicle.registration }, // A
    { name: f("Jour1[0]"), type: "text", value: transaction.dateAchat },                   // Date d'achat
    { name: f("Jour2[0]"), type: "text", value: vehicle.dateCertificatActuel },            // I - date du certificat actuel
    { name: f("Jour3[0]"), type: "text", value: vehicle.firstRegistrationDate },           // B - date 1re immat
    { name: f("Newformatimma[0]"), type: "text", value: vehicle.numeroFormule },           // N° de formule
    { name: f("Marque[0]"), type: "text", value: vehicle.marque },                         // D.1
    { name: f("DenominationCommerciale[0]"), type: "text", value: vehicle.modele },        // D.3
    { name: f("TypeVarianteVersion[0]"), type: "text", value: vehicle.typeVarianteVersion }, // D.2
    { name: f("GenreNational[0]"), type: "text", value: vehicle.genreNational },           // J.1
    { name: f("NumeroIdentificationVehicule[0]"), type: "text", value: vehicle.vin },      // E
    // Signature block (place + date; image stamped separately).
    { name: f("FaitATitulaire[0]"), type: "text", value: buyer.address.city },
    { name: f("LeTitulaire[0]"), type: "text", value: date.short },
    { name: f("Case_à_cocher_titulaire[0]"), type: "checkbox", value: true },
  ]

  const color = colorCheckbox(vehicle.couleur)
  if (color) fields.push({ name: f(`${color}[0]`), type: "checkbox", value: true })

  return fields
}

module.exports = {
  FIELD_PREFIX,
  CERFA_TEMPLATES,
  splitFullName,
  parseAddress,
  serviceToNatureOperation,
  buildCerfaContext,
  buildMandatFields,
  buildDemandeImmatFields,
}
