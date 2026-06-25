/**
 * Mistral OCR 4 document extractor.
 *
 * Replaces the legacy Tesseract -> text -> DeepSeek chain for the `mistral`
 * extraction provider. For each order document it calls Mistral's /v1/ocr
 * endpoint with a `document_annotation_format` JSON schema, which performs OCR
 * AND structured field extraction in a single call, then merges the per-document
 * results into one DocumentAnalysisResult and runs deterministic validation.
 *
 * Authored as CommonJS (.js + .d.ts) to match the repo convention for logic
 * imported by both server code and the scripts/verify-*.mjs tests, and to make
 * the merge/validation deterministic and unit-testable with an injected
 * `fetchImpl` (no live API key required).
 *
 * API contract verified against:
 *   https://docs.mistral.ai/api/endpoint/ocr
 *   https://docs.mistral.ai/studio-api/document-processing/annotations
 */

const {
  buildDocumentAnalysisChecklist,
  buildDocumentAnalysisCustomerEmailDraft,
  isControleTechniqueLessThanSixMonthsOld,
  summarizeDocumentTextsForPrompt,
} = require("./document-ai-extraction")
const {
  validateVin,
  validateFrenchPlate,
  validateNotFutureDate,
  parseCalendarDate,
} = require("./document-validation")

const MISTRAL_API_BASE_URL = "https://api.mistral.ai"
const DEFAULT_MISTRAL_OCR_MODEL = "mistral-ocr-latest"
const MAX_MISTRAL_DOCUMENTS = 15

const CONFIDENCE_RANK = { high: 3, medium: 2, low: 1, computed: 0 }

// Person resolution priority by source document. The BUYER (new owner) must come
// from the piece d'identite + justificatif de domicile, NEVER the carte grise
// (whose titulaire is the SELLER on an import/resale). Name favours the ID;
// address favours the justificatif de domicile.
// A permis de conduire is also an identity document carrying name/DOB/birthplace.
const BUYER_NAME_PRIORITY = { piece_identite: 4, permis_conduire: 3, certificat_cession: 2, justificatif_domicile: 1 }
const BUYER_ADDRESS_PRIORITY = { justificatif_domicile: 4, piece_identite: 3, certificat_cession: 2, permis_conduire: 1 }

// Mistral OCR natively accepts these image mime types; anything else (notably
// HEIC/HEIF from phones) is transcoded to PNG via sharp before sending.
const MISTRAL_NATIVE_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/tiff",
  "image/bmp",
  "image/avif",
])

const PRESENCE_BY_DOCUMENT_TYPE = {
  carte_grise: "carteGrise",
  certificat_cession: "certificatCession",
  justificatif_domicile: "justificatifDomicile",
  controle_technique: "controleTechnique",
  piece_identite: "pieceIdentite",
  permis_conduire: "permisConduire",
  attestation_assurance: "assurance",
}

const PRESENCE_KEYS = [
  "carteGrise",
  "certificatCession",
  "justificatifDomicile",
  "controleTechnique",
  "pieceIdentite",
  "permisConduire",
  "assurance",
]

/* -------------------------------------------------------------------------- */
/* Annotation schema (sent to Mistral as document_annotation_format)          */
/* -------------------------------------------------------------------------- */

function annotationField(valueType, description) {
  return {
    type: "object",
    description,
    properties: {
      value: { type: [valueType, "null"], description: "Valeur lisible, sinon null. N'invente rien." },
      confidence: { type: "string", enum: ["high", "medium", "low"] },
      evidence: { type: "string", description: "Courte citation du texte source justifiant la valeur." },
    },
    required: ["value", "confidence", "evidence"],
  }
}

// Field guidance is carried in JSON-schema `description`s (read by the annotation
// model) rather than an undocumented top-level `document_annotation_prompt` field.
const MISTRAL_DOCUMENT_ANNOTATION_SCHEMA = {
  type: "object",
  description:
    "Extraction d'un document administratif francais ou europeen lie a l'immatriculation d'un vehicule. " +
    "Codes carte grise: D.1=marque, D.3=denomination commerciale (modele), D.2=type/variante/version, " +
    "J.1=genre national, E=numero d'identification (VIN), A=numero d'immatriculation, B=date de 1re immatriculation, " +
    "P.3=energie, P.6=puissance fiscale. Extrais uniquement les valeurs reellement visibles; si une valeur n'est " +
    "pas lisible ou absente, mets value=null et confidence=\"low\".",
  properties: {
    documentType: {
      type: "string",
      description:
        "Type du document analyse: carte_grise (certificat d'immatriculation), certificat_cession, " +
        "justificatif_domicile (facture energie/telecom, etc.), controle_technique, piece_identite (CNI/passeport), " +
        "permis_conduire, attestation_assurance, ou autre.",
      enum: [
        "carte_grise",
        "certificat_cession",
        "justificatif_domicile",
        "controle_technique",
        "piece_identite",
        "permis_conduire",
        "attestation_assurance",
        "autre",
      ],
    },
    buyer: {
      type: "object",
      description:
        "Le NOUVEAU titulaire / acquereur du vehicule. Le TITULAIRE d'une PIECE D'IDENTITE (CNI/passeport), " +
        "d'un PERMIS DE CONDUIRE ou d'un JUSTIFICATIF DE DOMICILE EST cet acquereur: extrais TOUJOURS son nom, " +
        "sa date de naissance, son lieu de naissance et son sexe depuis ces documents, meme si le document ne " +
        "parle pas de vehicule. ATTENTION: sur une carte grise (surtout etrangere) le titulaire est le VENDEUR, " +
        "pas l'acheteur -> ne mets PAS le titulaire de la carte grise ici.",
      properties: {
        name: annotationField("string", "Nom et prenom du NOUVEAU proprietaire (piece d'identite / justificatif de domicile)."),
        fullAddress: annotationField("string", "Adresse du nouveau proprietaire (de preference celle du justificatif de domicile)."),
        dateOfBirth: annotationField("string", "Date de naissance du nouveau proprietaire (piece d'identite). JJ/MM/AAAA."),
        birthPlace: annotationField("string", "Commune / lieu de naissance du nouveau proprietaire (piece d'identite)."),
        sexe: annotationField("string", "Sexe du nouveau proprietaire: \"M\" ou \"F\" (piece d'identite)."),
      },
      required: ["name", "fullAddress"],
    },
    seller: {
      type: "object",
      description: "Le titulaire ACTUEL / vendeur / cedant: figure sur la carte grise actuelle ou cote vendeur d'un certificat de cession.",
      properties: {
        name: annotationField("string", "Nom du titulaire actuel / vendeur / cedant."),
        fullAddress: annotationField("string", "Adresse du titulaire actuel / vendeur."),
      },
      required: ["name", "fullAddress"],
    },
    vehicle: {
      type: "object",
      properties: {
        vin: annotationField("string", "Numero d'identification du vehicule (VIN), repere E. 17 caracteres."),
        registration: annotationField("string", "Numero d'immatriculation actuel, repere A."),
      },
      required: ["vin", "registration"],
    },
    vehicleDetails: {
      type: "object",
      properties: {
        marque: annotationField("string", "Marque, repere D.1 (ex: VOLKSWAGEN, PEUGEOT)."),
        denominationCommerciale: annotationField("string", "Denomination commerciale / modele, repere D.3 (ex: GOLF, 308)."),
        typeVarianteVersion: annotationField("string", "Type/Variante/Version, repere D.2 (ou D.2.1/D.2.2/D.2.3 combines)."),
        genreNational: annotationField("string", "Genre national, repere J.1 (ex: VP, CTTE, Break)."),
        couleur: annotationField("string", "Couleur dominante du vehicule si indiquee."),
        firstRegistrationDate: annotationField("string", "Date de 1re immatriculation, repere B (JJ/MM/AAAA)."),
        dateCertificatActuel: annotationField("string", "Date du certificat d'immatriculation actuel (carte grise etrangere: 'date derniere immatriculation'). JJ/MM/AAAA."),
        numeroFormule: annotationField("string", "Numero de formule / numero du document du certificat d'immatriculation actuel."),
        energie: annotationField("string", "Energie / carburant, repere P.3 (ex: GO/Gasoil, ES/Essence, EL)."),
        puissanceFiscale: annotationField("string", "Puissance fiscale en CV, repere P.6."),
      },
      required: [
        "marque",
        "denominationCommerciale",
        "typeVarianteVersion",
        "genreNational",
        "couleur",
        "firstRegistrationDate",
        "energie",
        "puissanceFiscale",
      ],
    },
    transaction: {
      type: "object",
      description: "Informations de la transaction (vente/achat).",
      properties: {
        dateAchat: annotationField("string", "Date d'achat / d'acquisition (attestation de vente, facture, certificat de cession). JJ/MM/AAAA."),
      },
      required: ["dateAchat"],
    },
    controleTechnique: {
      type: "object",
      properties: {
        controlDate: annotationField("string", "Date du champ DATE DU CONTROLE du proces-verbal; ignore la limite de validite. JJ/MM/AAAA."),
        hasDefaillanceMajeure: annotationField("boolean", "true uniquement si le RESULTAT DU CONTROLE est explicitement defavorable / defaillance majeure."),
      },
      required: ["controlDate", "hasDefaillanceMajeure"],
    },
    warnings: { type: "array", items: { type: "string" }, description: "Anomalies ou incoherences relevees." },
  },
  required: ["documentType", "buyer", "vehicle", "vehicleDetails", "controleTechnique"],
}

/* -------------------------------------------------------------------------- */
/* Request building                                                           */
/* -------------------------------------------------------------------------- */

function normalizeMimeType(mimeType, originalName) {
  const normalized = String(mimeType || "").trim().toLowerCase()
  if (normalized) return normalized
  const ext = String(originalName || "").toLowerCase().match(/\.([a-z0-9]+)$/)
  switch (ext && ext[1]) {
    case "pdf":
      return "application/pdf"
    case "jpg":
    case "jpeg":
    case "jfif":
      return "image/jpeg"
    case "png":
      return "image/png"
    case "webp":
      return "image/webp"
    case "gif":
      return "image/gif"
    case "tif":
    case "tiff":
      return "image/tiff"
    case "bmp":
      return "image/bmp"
    case "avif":
      return "image/avif"
    case "heic":
      return "image/heic"
    case "heif":
      return "image/heif"
    default:
      return ""
  }
}

function isPdfMime(mime, name) {
  return mime === "application/pdf" || /\.pdf$/i.test(String(name || ""))
}

function isImageMime(mime, name) {
  return mime.startsWith("image/") || /\.(jpe?g|jfif|png|webp|gif|tiff?|bmp|avif|heic|heif)$/i.test(String(name || ""))
}

/**
 * Build the Mistral OCR `document` chunk for a stored document, transcoding
 * unsupported images (HEIC/HEIF) to PNG. Returns { chunk } or { warning }.
 */
async function buildDocumentChunk(document, deps = {}) {
  const name = document.original_name || document.doc_label || `document-${document.id}`
  const data = Buffer.from(document.data || document.file_bytes || [])
  if (!data.length) {
    return { warning: `${name}: document vide ou introuvable.` }
  }

  const mime = normalizeMimeType(document.mime_type, name)

  if (isPdfMime(mime, name)) {
    return { chunk: { type: "document_url", document_url: `data:application/pdf;base64,${data.toString("base64")}` } }
  }

  if (isImageMime(mime, name)) {
    if (MISTRAL_NATIVE_IMAGE_MIME.has(mime)) {
      return { chunk: { type: "image_url", image_url: `data:${mime};base64,${data.toString("base64")}` } }
    }
    // HEIC/HEIF or unknown image -> transcode to PNG so Mistral can read it.
    try {
      const sharp = deps.sharp || require("sharp")
      const png = await sharp(data, { limitInputPixels: 12000 * 12000 }).rotate().png().toBuffer()
      return { chunk: { type: "image_url", image_url: `data:image/png;base64,${png.toString("base64")}` } }
    } catch (error) {
      return { warning: `${name}: image ${mime || "inconnue"} non convertible (${error.message}).` }
    }
  }

  return { warning: `${name}: format ${mime || "inconnu"} non pris en charge par l'OCR Mistral.` }
}

function buildMistralOcrRequestBody({ chunk, model, withAnnotation = true }) {
  const body = {
    model: model || DEFAULT_MISTRAL_OCR_MODEL,
    document: chunk,
    include_image_base64: false,
  }
  if (withAnnotation) {
    body.document_annotation_format = {
      type: "json_schema",
      json_schema: {
        name: "bi_vehicle_document",
        schema: MISTRAL_DOCUMENT_ANNOTATION_SCHEMA,
        strict: false,
      },
    }
  }
  return body
}

/* -------------------------------------------------------------------------- */
/* Field normalization + merge                                                */
/* -------------------------------------------------------------------------- */

function emptyField() {
  return { value: null, confidence: "low", evidence: "", sourceDocumentId: null }
}

function normalizeConfidence(raw, hasValue) {
  const c = String(raw || "").trim().toLowerCase()
  if (c === "high" || c === "medium" || c === "low") return c
  return hasValue ? "medium" : "low"
}

function normalizeValue(raw, kind) {
  if (raw === null || typeof raw === "undefined" || raw === "") return null
  if (kind === "boolean") {
    if (typeof raw === "boolean") return raw
    const s = String(raw).trim().toLowerCase()
    if (["true", "oui", "yes"].includes(s)) return true
    if (["false", "non", "no"].includes(s)) return false
    return null
  }
  if (kind === "date") {
    const parsed = parseCalendarDate(String(raw))
    return parsed ? parsed.toISOString().slice(0, 10) : null
  }
  return String(raw).trim() || null
}

/** Convert a raw annotation field {value,confidence,evidence} into an ExtractionField. */
function toExtractionField(raw, kind, sourceDocumentId) {
  const source = raw && typeof raw === "object" ? raw : {}
  const value = normalizeValue(source.value, kind)
  return {
    value,
    confidence: normalizeConfidence(source.confidence, value !== null),
    evidence: typeof source.evidence === "string" ? source.evidence.slice(0, 500) : "",
    sourceDocumentId: value === null ? null : sourceDocumentId || null,
  }
}

/** Keep the better of two fields: a present value beats null; higher confidence wins ties. */
function pickBestField(current, candidate) {
  if (!candidate || candidate.value === null) return current
  if (!current || current.value === null) return candidate
  const a = CONFIDENCE_RANK[current.confidence] ?? 0
  const b = CONFIDENCE_RANK[candidate.confidence] ?? 0
  return b > a ? candidate : current
}

/** First field that has a non-null value, else the first field (or an empty one). */
function firstWithValue(...fields) {
  for (const field of fields) {
    if (field && field.value !== null) return field
  }
  return fields[0] || emptyField()
}

/** Pick among {field, prio} candidates by source priority first, then confidence. */
function pickByPriority(candidates) {
  const withValue = candidates.filter((c) => c.field && c.field.value !== null)
  if (!withValue.length) return emptyField()
  withValue.sort((x, y) => {
    if (y.prio !== x.prio) return y.prio - x.prio
    return (CONFIDENCE_RANK[y.field.confidence] || 0) - (CONFIDENCE_RANK[x.field.confidence] || 0)
  })
  return withValue[0].field
}

// vehicleDetails keys that hold dates (normalised to ISO during merge).
const VEHICLE_DETAIL_DATE_KEYS = new Set(["firstRegistrationDate", "dateCertificatActuel"])

function createEmptyBranches() {
  return {
    buyer: {
      name: emptyField(),
      fullAddress: emptyField(),
      dateOfBirth: emptyField(),
      birthPlace: emptyField(),
      sexe: emptyField(),
    },
    seller: { name: emptyField(), fullAddress: emptyField() },
    vehicle: { vin: emptyField(), registration: emptyField() },
    vehicleDetails: {
      marque: emptyField(),
      denominationCommerciale: emptyField(),
      typeVarianteVersion: emptyField(),
      genreNational: emptyField(),
      couleur: emptyField(),
      firstRegistrationDate: emptyField(),
      dateCertificatActuel: emptyField(),
      numeroFormule: emptyField(),
      energie: emptyField(),
      puissanceFiscale: emptyField(),
    },
    transaction: { dateAchat: emptyField() },
    controleTechnique: {
      controlDate: emptyField(),
      hasDefaillanceMajeure: emptyField(),
    },
  }
}

/**
 * Merge per-document annotations into one set of result branches.
 * `annotatedDocuments` = [{ documentId, annotation }].
 */
function mergeDocumentAnnotations(annotatedDocuments) {
  const branches = createEmptyBranches()
  const detectedTypes = new Set()
  const warnings = []
  // Person candidates are resolved by SOURCE document (see *_PRIORITY), not raw
  // confidence, so the carte grise titulaire becomes the seller, not the buyer.
  const buyerNames = []
  const buyerAddresses = []
  const buyerDobs = []
  const buyerBirthPlaces = []
  const buyerSexes = []
  const sellerNames = []
  const sellerAddresses = []

  for (const entry of annotatedDocuments) {
    const docId = entry.documentId
    const a = entry.annotation && typeof entry.annotation === "object" ? entry.annotation : {}
    const docType = typeof a.documentType === "string" ? a.documentType : "autre"

    if (PRESENCE_BY_DOCUMENT_TYPE[docType]) {
      detectedTypes.add(PRESENCE_BY_DOCUMENT_TYPE[docType])
    }

    // --- Person: buyer (new owner) vs seller (current titulaire) by source ---
    const annBuyerName = toExtractionField(a.buyer && a.buyer.name, "string", docId)
    const annBuyerAddress = toExtractionField(a.buyer && a.buyer.fullAddress, "string", docId)
    const annSellerName = toExtractionField(a.seller && a.seller.name, "string", docId)
    const annSellerAddress = toExtractionField(a.seller && a.seller.fullAddress, "string", docId)

    if (BUYER_NAME_PRIORITY[docType] !== undefined) {
      const prio = BUYER_NAME_PRIORITY[docType]
      buyerNames.push({ field: annBuyerName, prio })
      buyerAddresses.push({ field: annBuyerAddress, prio: BUYER_ADDRESS_PRIORITY[docType] })
      buyerDobs.push({ field: toExtractionField(a.buyer && a.buyer.dateOfBirth, "date", docId), prio })
      buyerBirthPlaces.push({ field: toExtractionField(a.buyer && a.buyer.birthPlace, "string", docId), prio })
      buyerSexes.push({ field: toExtractionField(a.buyer && a.buyer.sexe, "string", docId), prio })
    }
    if (docType === "carte_grise") {
      // The carte grise person is the SELLER whatever schema slot the model used.
      sellerNames.push({ field: firstWithValue(annSellerName, annBuyerName), prio: 2 })
      sellerAddresses.push({ field: firstWithValue(annSellerAddress, annBuyerAddress), prio: 2 })
    } else if (docType === "certificat_cession") {
      sellerNames.push({ field: annSellerName, prio: 1 })
      sellerAddresses.push({ field: annSellerAddress, prio: 1 })
    }

    branches.vehicle.vin = pickBestField(branches.vehicle.vin, toExtractionField(a.vehicle && a.vehicle.vin, "string", docId))
    branches.vehicle.registration = pickBestField(branches.vehicle.registration, toExtractionField(a.vehicle && a.vehicle.registration, "string", docId))

    const vd = a.vehicleDetails || {}
    for (const key of Object.keys(branches.vehicleDetails)) {
      const kind = VEHICLE_DETAIL_DATE_KEYS.has(key) ? "date" : "string"
      branches.vehicleDetails[key] = pickBestField(branches.vehicleDetails[key], toExtractionField(vd[key], kind, docId))
    }

    const tx = a.transaction || {}
    branches.transaction.dateAchat = pickBestField(branches.transaction.dateAchat, toExtractionField(tx.dateAchat, "date", docId))

    const ct = a.controleTechnique || {}
    branches.controleTechnique.controlDate = pickBestField(branches.controleTechnique.controlDate, toExtractionField(ct.controlDate, "date", docId))
    branches.controleTechnique.hasDefaillanceMajeure = pickBestField(branches.controleTechnique.hasDefaillanceMajeure, toExtractionField(ct.hasDefaillanceMajeure, "boolean", docId))

    if (Array.isArray(a.warnings)) {
      for (const w of a.warnings) {
        const s = String(w || "").trim()
        if (s) warnings.push(s)
      }
    }
  }

  branches.buyer.name = pickByPriority(buyerNames)
  branches.buyer.fullAddress = pickByPriority(buyerAddresses)
  branches.buyer.dateOfBirth = pickByPriority(buyerDobs)
  branches.buyer.birthPlace = pickByPriority(buyerBirthPlaces)
  branches.buyer.sexe = pickByPriority(buyerSexes)
  branches.seller.name = pickByPriority(sellerNames)
  branches.seller.fullAddress = pickByPriority(sellerAddresses)

  const documentPresence = {}
  for (const key of PRESENCE_KEYS) {
    // OCR can assert presence reliably from a document's type, but it CANNOT assert
    // absence: the documentType classifier may mislabel a present doc as "autre".
    // So undetected types stay unknown (null) and are never reported "missing" to
    // the customer (a value:false would render as a hard "<doc> manquant" email line,
    // matching the legacy DeepSeek path which also leaves unknown presence null).
    documentPresence[key] = detectedTypes.has(key)
      ? { value: true, confidence: "high", evidence: "Document detecte par l'OCR.", sourceDocumentId: null }
      : { value: null, confidence: "low", evidence: "", sourceDocumentId: null }
  }

  return { branches, documentPresence, warnings }
}

/* -------------------------------------------------------------------------- */
/* Deterministic validation of merged fields                                  */
/* -------------------------------------------------------------------------- */

function referenceDate(referenceDateIso) {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(String(referenceDateIso || "")) ? referenceDateIso : new Date().toISOString().slice(0, 10)
  return new Date(`${iso}T00:00:00Z`)
}

/** Run VIN / plate / date validators over merged fields; returns warnings, mutates confidence in place. */
function applyExtractionValidation(branches, referenceDateIso) {
  const warnings = []
  const now = referenceDate(referenceDateIso)

  const vin = branches.vehicle.vin
  if (vin.value) {
    const r = validateVin(vin.value)
    if (!r.valid) {
      vin.confidence = "low"
      warnings.push(`VIN au format invalide (${r.reasons.join(", ")}) : ${vin.value}. A verifier manuellement.`)
    } else if (r.needsReview) {
      warnings.push("VIN : chiffre de controle non concordant (frequent sur les vehicules importes UE) - a verifier.")
    }
  }

  const plate = branches.vehicle.registration
  if (plate.value) {
    const r = validateFrenchPlate(plate.value)
    if (!r.valid) {
      plate.confidence = "low"
      warnings.push(`Immatriculation au format inattendu : ${plate.value}. A verifier.`)
    } else if (r.needsReview) {
      warnings.push(`Immatriculation a verifier (${r.reasons.join(", ")}).`)
    }
  }

  const controlDate = branches.controleTechnique.controlDate
  if (controlDate.value) {
    const r = validateNotFutureDate(controlDate.value, now)
    if (!r.valid) {
      controlDate.confidence = "low"
      warnings.push(`Date de controle technique incoherente (${r.reasons.join(", ")}).`)
    }
  }

  const futureDateChecks = [
    [branches.vehicleDetails && branches.vehicleDetails.firstRegistrationDate, "Date de 1re immatriculation"],
    [branches.vehicleDetails && branches.vehicleDetails.dateCertificatActuel, "Date du certificat actuel"],
    [branches.transaction && branches.transaction.dateAchat, "Date d'achat"],
    [branches.buyer && branches.buyer.dateOfBirth, "Date de naissance"],
  ]
  for (const [field, label] of futureDateChecks) {
    if (!field || !field.value) continue
    const r = validateNotFutureDate(field.value, now)
    if (!r.valid) {
      field.confidence = "low"
      warnings.push(`${label} incoherente (${r.reasons.join(", ")}).`)
    }
  }

  return warnings
}

/* -------------------------------------------------------------------------- */
/* Result assembly                                                            */
/* -------------------------------------------------------------------------- */

function buildResultFromBranches(branches, documentPresence, warnings, referenceDateIso) {
  const controlDate = branches.controleTechnique.controlDate
  const isRecent = isControleTechniqueLessThanSixMonthsOld(controlDate.value, referenceDateIso)

  const baseResult = {
    buyer: branches.buyer,
    seller: branches.seller,
    vehicle: branches.vehicle,
    vehicleDetails: branches.vehicleDetails,
    transaction: branches.transaction,
    controleTechnique: {
      controlDate,
      isLessThanSixMonthsOld: {
        value: isRecent,
        confidence: "computed",
        evidence: controlDate.value ? `Calcule avec la date de reference ${referenceDateIso}` : "Date de controle non exploitable.",
        sourceDocumentId: null,
      },
      hasDefaillanceMajeure: branches.controleTechnique.hasDefaillanceMajeure,
    },
    documentPresence,
    warnings: Array.from(new Set(warnings.map((w) => String(w)).filter(Boolean))),
  }

  const checklist = buildDocumentAnalysisChecklist(baseResult)
  const customerEmailDraft = buildDocumentAnalysisCustomerEmailDraft({
    customerName: baseResult.buyer.name.value,
    checklist,
  })

  return { ...baseResult, checklist, customerEmailDraft }
}

/* -------------------------------------------------------------------------- */
/* Main entry                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Run Mistral OCR + structured extraction over an order's documents.
 *
 * @param {object} input
 * @param {string} input.orderId
 * @param {Array}  input.documents  readable docs: { id, doc_label, original_name, mime_type, data: Buffer }
 * @param {string} input.apiKey     MISTRAL_API_KEY
 * @param {string} input.referenceDateIso  YYYY-MM-DD used for CT-age + date validation
 * @param {string} [input.model]    defaults to mistral-ocr-latest
 * @param {function} [input.fetchImpl]  injectable fetch (for tests)
 * @param {string} [input.baseUrl]  defaults to https://api.mistral.ai
 * @param {object} [input.deps]     { sharp } injectable for tests
 * @returns {Promise<{ result, model, usage, promptDocuments, textDocuments, warnings }>}
 */
async function requestMistralDocumentAnalysis({
  orderId,
  documents,
  apiKey,
  referenceDateIso = new Date().toISOString().slice(0, 10),
  model = process.env.MISTRAL_OCR_MODEL || DEFAULT_MISTRAL_OCR_MODEL,
  fetchImpl = globalThis.fetch,
  baseUrl = process.env.MISTRAL_API_BASE_URL || MISTRAL_API_BASE_URL,
  deps = {},
}) {
  if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
    throw withStatus(new Error("MISTRAL_API_KEY manquant."), 400)
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch API indisponible pour appeler Mistral.")
  }

  const sourceDocuments = Array.isArray(documents) ? documents : []
  const limited = sourceDocuments.slice(0, MAX_MISTRAL_DOCUMENTS)
  const warnings = []
  if (sourceDocuments.length > limited.length) {
    warnings.push(`Analyse limitee aux ${MAX_MISTRAL_DOCUMENTS} premiers documents.`)
  }

  const textDocuments = []
  const annotatedDocuments = []
  let pagesProcessed = 0
  let responseModel = model

  for (const document of limited) {
    const label = document.doc_label || document.label || "Document"
    const originalName = document.original_name || document.originalName || null

    const { chunk, warning } = await buildDocumentChunk(document, deps)
    if (!chunk) {
      if (warning) warnings.push(warning)
      continue
    }

    let json
    try {
      const response = await fetchImpl(`${baseUrl}/v1/ocr`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildMistralOcrRequestBody({ chunk, model })),
      })
      json = await response.json().catch(() => null)
      if (!response.ok) {
        const message = json && json.message ? json.message : `HTTP ${response.status}`
        warnings.push(`${originalName || label}: OCR Mistral en echec (${message}).`)
        continue
      }
    } catch (error) {
      warnings.push(`${originalName || label}: appel OCR Mistral impossible (${error.message}).`)
      continue
    }

    const pages = Array.isArray(json && json.pages) ? json.pages : []
    const text = pages.map((page) => String((page && page.markdown) || "")).join("\n\n").trim()
    if (json && typeof json.model === "string") responseModel = json.model
    if (json && json.usage_info && Number.isFinite(json.usage_info.pages_processed)) {
      pagesProcessed += json.usage_info.pages_processed
    } else {
      pagesProcessed += pages.length || 1
    }

    if (text) {
      textDocuments.push({ documentId: String(document.id || ""), label, originalName, text })
    }

    const annotation = parseDocumentAnnotation(json && json.document_annotation)
    if (annotation) {
      annotatedDocuments.push({ documentId: String(document.id || ""), annotation })
    } else if (text) {
      warnings.push(`${originalName || label}: extraction structuree indisponible, seul le texte OCR a ete recupere.`)
    }
  }

  const merged = mergeDocumentAnnotations(annotatedDocuments)
  const validationWarnings = applyExtractionValidation(merged.branches, referenceDateIso)
  // Two disjoint buckets to avoid duplication once the orchestrator merges them:
  //  - result.warnings  = analysis-layer (annotation + deterministic validation)
  //  - top-level warnings = per-document fetch/transcode issues (the `warnings` array)
  const resultWarnings = [...merged.warnings, ...validationWarnings]

  const result = buildResultFromBranches(merged.branches, merged.documentPresence, resultWarnings, referenceDateIso)
  const promptDocuments = summarizeDocumentTextsForPrompt(textDocuments)

  return {
    result,
    model: responseModel,
    usage: { pages_processed: pagesProcessed, documents: annotatedDocuments.length },
    promptDocuments,
    textDocuments,
    warnings,
  }
}

function parseDocumentAnnotation(raw) {
  if (!raw) return null
  if (typeof raw === "object") return raw
  if (typeof raw !== "string") return null
  try {
    return JSON.parse(raw)
  } catch {
    // Mistral returns the annotation as a JSON string; tolerate a fenced block.
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
    if (fenced) {
      try {
        return JSON.parse(fenced[1])
      } catch {
        return null
      }
    }
    const first = raw.indexOf("{")
    const last = raw.lastIndexOf("}")
    if (first >= 0 && last > first) {
      try {
        return JSON.parse(raw.slice(first, last + 1))
      } catch {
        return null
      }
    }
    return null
  }
}

function withStatus(error, status) {
  return Object.assign(error, { status })
}

module.exports = {
  MISTRAL_API_BASE_URL,
  DEFAULT_MISTRAL_OCR_MODEL,
  MISTRAL_DOCUMENT_ANNOTATION_SCHEMA,
  requestMistralDocumentAnalysis,
  buildDocumentChunk,
  buildMistralOcrRequestBody,
  mergeDocumentAnnotations,
  applyExtractionValidation,
  parseDocumentAnnotation,
}
