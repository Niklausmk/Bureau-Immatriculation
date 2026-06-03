const DEFAULT_MAX_CHARS_PER_DOCUMENT = 12_000
const DEFAULT_MAX_TOTAL_CHARS = 60_000

const CONFIDENCE_VALUES = new Set(["high", "medium", "low", "computed"])
const DOCUMENT_ANALYSIS_CANDIDATE_PATTERNS = [
  /\bcontr[oô]le\s+technique\b/i,
  /\bcertificat\s+de\s+cession\b/i,
  /\bacte\s+de\s+vente\b/i,
  /\bcession\b/i,
  /\bjustificatif\s+de\s+domicile\b/i,
  /\bdomicile\b/i,
  /\bh[eé]bergement\b/i,
  /\bidentit[eé]\b/i,
]

function selectDocumentAnalysisCandidates(documents) {
  const sourceDocuments = Array.isArray(documents) ? documents : []
  const candidates = sourceDocuments.filter((document) => {
    const searchableText = [
      document?.doc_label,
      document?.label,
      document?.original_name,
      document?.originalName,
    ]
      .filter(Boolean)
      .join(" ")

    return DOCUMENT_ANALYSIS_CANDIDATE_PATTERNS.some((pattern) => pattern.test(searchableText))
  })

  return candidates.length ? candidates : sourceDocuments
}

function summarizeDocumentTextsForPrompt(documents, options = {}) {
  const maxCharsPerDocument = positiveInteger(options.maxCharsPerDocument, DEFAULT_MAX_CHARS_PER_DOCUMENT)
  const maxTotalChars = positiveInteger(options.maxTotalChars, DEFAULT_MAX_TOTAL_CHARS)
  const summaries = []
  let remainingChars = maxTotalChars

  for (const document of documents) {
    if (remainingChars <= 0) break

    const normalizedText = normalizeWhitespace(String(document.text || ""))
    const limit = Math.min(maxCharsPerDocument, remainingChars)
    const text = normalizedText.slice(0, limit)

    summaries.push({
      documentId: String(document.documentId || ""),
      label: String(document.label || "Document"),
      originalName: document.originalName ? String(document.originalName) : null,
      text,
      truncated: normalizedText.length > text.length,
    })

    remainingChars -= text.length
  }

  return summaries
}

function buildDeepSeekDocumentPrompt({ orderId, referenceDateIso, documents }) {
  const summarizedDocuments = summarizeDocumentTextsForPrompt(documents)
  const system = [
    "Tu es un assistant administratif interne pour Bureau Immatriculation.",
    "Tu analyses du texte OCR extrait de documents client. Reponds uniquement en JSON valide.",
    "N'invente aucune information: si une valeur n'est pas visible ou certaine, retourne null avec confidence \"low\".",
    "Ne donne pas de conseil legal, ne promets pas de validation administrative, et ne modifie pas les prix.",
    "Utilise seulement les extraits fournis. Cite une preuve courte pour chaque valeur trouvee.",
    "Pour les dates, retourne le format ISO YYYY-MM-DD quand la date est lisible.",
    "Pour controleTechnique.controlDate, utilise uniquement la date du champ DATE DU CONTROLE du proces-verbal; ignore la limite de validite et les dates des precedents controles.",
    "Ne signale un controle defavorable que si RESULTAT DU CONTROLE indique explicitement defavorable; ignore les titres de rubrique comme INFORMATIONS SUR LE CONTROLE TECHNIQUE DEFAVORABLE.",
  ].join("\n")
  const expectedJson = {
    buyer: {
      name: {
        value: "string|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      fullAddress: {
        value: "string|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
    },
    vehicle: {
      vin: {
        value: "string|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      registration: {
        value: "string|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
    },
    controleTechnique: {
      controlDate: {
        value: "YYYY-MM-DD|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      hasDefaillanceMajeure: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
    },
    documentPresence: {
      carteGrise: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      certificatCession: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      justificatifDomicile: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      controleTechnique: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      pieceIdentite: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      permisConduire: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
      assurance: {
        value: "boolean|null",
        confidence: "high|medium|low",
        evidence: "short text excerpt",
        sourceDocumentId: "document id|null",
      },
    },
    warnings: ["short warning strings"],
  }
  const renderedDocuments = summarizedDocuments
    .map((document, index) => {
      return [
        `DOCUMENT ${index + 1}`,
        `id: ${document.documentId}`,
        `label: ${document.label}`,
        `original_name: ${document.originalName || ""}`,
        `truncated: ${document.truncated ? "yes" : "no"}`,
        "text:",
        document.text,
      ].join("\n")
    })
    .join("\n\n---\n\n")
  const user = [
    `Order id: ${orderId}`,
    `Reference date for context only: ${referenceDateIso}`,
    "Return exactly this JSON shape, using JSON null for unknown values:",
    JSON.stringify(expectedJson, null, 2),
    "",
    "Documents:",
    renderedDocuments || "No document text was extracted.",
  ].join("\n")

  return { system, user, documents: summarizedDocuments }
}

function parseDeepSeekExtractionResponse(content, options = {}) {
  const parsed = JSON.parse(extractJsonObject(String(content || "")))
  const referenceDateIso = normalizeIsoDate(options.referenceDateIso) || todayIsoDate()
  const buyerName = normalizeExtractionField(parsed?.buyer?.name, "string")
  const buyerAddress = normalizeExtractionField(parsed?.buyer?.fullAddress, "string")
  const vehicleVin = normalizeExtractionField(parsed?.vehicle?.vin, "string")
  const vehicleRegistration = normalizeExtractionField(parsed?.vehicle?.registration, "string")
  const controlDate = normalizeExtractionField(parsed?.controleTechnique?.controlDate, "date")
  const hasMajorFailure = normalizeExtractionField(parsed?.controleTechnique?.hasDefaillanceMajeure, "boolean")
  const isRecent = isControleTechniqueLessThanSixMonthsOld(controlDate.value, referenceDateIso)
  const result = {
    buyer: {
      name: buyerName,
      fullAddress: buyerAddress,
    },
    vehicle: {
      vin: vehicleVin,
      registration: vehicleRegistration,
    },
    controleTechnique: {
      controlDate,
      isLessThanSixMonthsOld: {
        value: isRecent,
        confidence: "computed",
        evidence: controlDate.value
          ? `Calcule avec la date de reference ${referenceDateIso}`
          : "Date de controle non exploitable.",
        sourceDocumentId: null,
      },
      hasDefaillanceMajeure: hasMajorFailure,
    },
    documentPresence: normalizeDocumentPresence(parsed?.documentPresence),
    warnings: Array.isArray(parsed?.warnings) ? parsed.warnings.map((warning) => String(warning)).filter(Boolean) : [],
  }
  const checklist = buildDocumentAnalysisChecklist(result)

  return {
    ...result,
    checklist,
    customerEmailDraft: buildDocumentAnalysisCustomerEmailDraft({
      customerName: buyerName.value,
      checklist,
    }),
  }
}

function extractControleTechniqueDocumentHints(documents) {
  const sourceDocuments = Array.isArray(documents) ? documents : []

  for (const document of sourceDocuments) {
    if (!isControleTechniqueDocument(document)) continue

    const hint = extractControlDateHintFromText(document)
    if (hint) {
      return {
        controlDate: hint,
      }
    }
  }

  return {
    controlDate: {
      value: null,
      confidence: "low",
      evidence: "",
      sourceDocumentId: null,
    },
  }
}

function applyDocumentAnalysisHints(result, documents, options = {}) {
  const referenceDateIso = normalizeIsoDate(options.referenceDateIso) || todayIsoDate()
  const hints = extractControleTechniqueDocumentHints(documents)
  const hintedControlDate = hints.controlDate
  const currentControlDate = result?.controleTechnique?.controlDate || {
    value: null,
    confidence: "low",
    evidence: "",
    sourceDocumentId: null,
  }
  const warnings = Array.isArray(result?.warnings) ? [...result.warnings] : []
  const shouldReplaceControlDate =
    hintedControlDate.value &&
    hintedControlDate.value !== currentControlDate.value

  if (shouldReplaceControlDate && currentControlDate.value) {
    warnings.push(
      `Date controle technique corrigee depuis le champ DATE DU CONTROLE (${currentControlDate.value} -> ${hintedControlDate.value}).`
    )
  }

  const controlDate = shouldReplaceControlDate ? hintedControlDate : currentControlDate
  const hasMajorFailure = result?.controleTechnique?.hasDefaillanceMajeure || {
    value: null,
    confidence: "low",
    evidence: "",
    sourceDocumentId: null,
  }
  const isRecent = isControleTechniqueLessThanSixMonthsOld(controlDate.value, referenceDateIso)

  const resultWithHints = {
    buyer: {
      name: result?.buyer?.name || { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
      fullAddress: result?.buyer?.fullAddress || { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
    },
    vehicle: {
      vin: result?.vehicle?.vin || { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
      registration: result?.vehicle?.registration || { value: null, confidence: "low", evidence: "", sourceDocumentId: null },
    },
    controleTechnique: {
      controlDate,
      isLessThanSixMonthsOld: {
        value: isRecent,
        confidence: "computed",
        evidence: controlDate.value
          ? `Calcule avec la date de reference ${referenceDateIso}`
          : "Date de controle non exploitable.",
        sourceDocumentId: null,
      },
      hasDefaillanceMajeure: hasMajorFailure,
    },
    documentPresence: normalizeDocumentPresence(result?.documentPresence),
    warnings: Array.from(new Set(filterControleTechniqueWarnings(warnings, hasMajorFailure))),
  }
  const checklist = buildDocumentAnalysisChecklist(resultWithHints)

  return {
    ...resultWithHints,
    checklist,
    customerEmailDraft: buildDocumentAnalysisCustomerEmailDraft({
      customerName: resultWithHints.buyer.name.value,
      checklist,
    }),
  }
}

function normalizeDocumentPresence(value) {
  const source = value && typeof value === "object" ? value : {}

  return {
    carteGrise: normalizeExtractionField(source.carteGrise, "boolean"),
    certificatCession: normalizeExtractionField(source.certificatCession, "boolean"),
    justificatifDomicile: normalizeExtractionField(source.justificatifDomicile, "boolean"),
    controleTechnique: normalizeExtractionField(source.controleTechnique, "boolean"),
    pieceIdentite: normalizeExtractionField(source.pieceIdentite, "boolean"),
    permisConduire: normalizeExtractionField(source.permisConduire, "boolean"),
    assurance: normalizeExtractionField(source.assurance, "boolean"),
  }
}

function buildDocumentAnalysisChecklist(result) {
  const items = []
  const warnings = Array.isArray(result?.warnings) ? Array.from(new Set(result.warnings.map(String).filter(Boolean))) : []

  addValueItem(items, {
    key: "buyer_name",
    label: "Nom acheteur",
    field: result?.buyer?.name,
    missingLabel: "Nom acheteur non trouve",
  })
  addValueItem(items, {
    key: "buyer_address",
    label: "Adresse acheteur / domicile",
    field: result?.buyer?.fullAddress,
    missingLabel: "Justificatif de domicile ou adresse acheteur non trouve",
  })
  addValueItem(items, {
    key: "vehicle_vin",
    label: "VIN",
    field: result?.vehicle?.vin,
    missingLabel: "VIN non trouve",
    missingStatus: "needs_review",
  })
  addValueItem(items, {
    key: "vehicle_registration",
    label: "Immatriculation",
    field: result?.vehicle?.registration,
    missingLabel: "Immatriculation non trouvee",
    missingStatus: "needs_review",
  })

  const controlDate = result?.controleTechnique?.controlDate
  const isRecent = result?.controleTechnique?.isLessThanSixMonthsOld
  if (!controlDate?.value) {
    items.push({
      key: "controle_technique_date",
      label: "Date controle technique",
      status: "missing",
      value: null,
      message: "Date du controle technique non trouvee",
      evidence: controlDate?.evidence || "",
      sourceDocumentId: controlDate?.sourceDocumentId || null,
    })
  } else if (isRecent?.value === false) {
    items.push({
      key: "controle_technique_date",
      label: "Date controle technique",
      status: "incoherent",
      value: controlDate.value,
      message: "Controle technique hors delai de 6 mois selon la date de reference",
      evidence: controlDate.evidence || isRecent?.evidence || "",
      sourceDocumentId: controlDate.sourceDocumentId || null,
    })
  } else {
    items.push({
      key: "controle_technique_date",
      label: "Date controle technique",
      status: "ok",
      value: controlDate.value,
      message: "Date controle technique exploitable",
      evidence: controlDate.evidence || "",
      sourceDocumentId: controlDate.sourceDocumentId || null,
    })
  }

  const majorFailure = result?.controleTechnique?.hasDefaillanceMajeure
  if (majorFailure?.value === true) {
    items.push({
      key: "controle_technique_major_failure",
      label: "Defaillance majeure",
      status: "incoherent",
      value: "Oui",
      message: "Defaillance majeure detectee sur le controle technique",
      evidence: majorFailure.evidence || "",
      sourceDocumentId: majorFailure.sourceDocumentId || null,
    })
  } else if (majorFailure?.value === false) {
    items.push({
      key: "controle_technique_major_failure",
      label: "Defaillance majeure",
      status: "ok",
      value: "Non",
      message: "Aucune defaillance majeure detectee",
      evidence: majorFailure.evidence || "",
      sourceDocumentId: majorFailure.sourceDocumentId || null,
    })
  } else {
    items.push({
      key: "controle_technique_major_failure",
      label: "Defaillance majeure",
      status: "needs_review",
      value: null,
      message: "Resultat du controle technique a verifier",
      evidence: majorFailure?.evidence || "",
      sourceDocumentId: majorFailure?.sourceDocumentId || null,
    })
  }

  addPresenceItems(items, result?.documentPresence)

  const status = deriveChecklistStatus(items, warnings)

  return {
    status,
    items,
    warnings,
  }
}

function addValueItem(items, { key, label, field, missingLabel, missingStatus = "missing" }) {
  if (field?.value) {
    items.push({
      key,
      label,
      status: "ok",
      value: String(field.value),
      message: `${label}: ${field.value}`,
      evidence: field.evidence || "",
      sourceDocumentId: field.sourceDocumentId || null,
    })
    return
  }

  items.push({
    key,
    label,
    status: missingStatus,
    value: null,
    message: missingLabel,
    evidence: field?.evidence || "",
    sourceDocumentId: field?.sourceDocumentId || null,
  })
}

function addPresenceItems(items, documentPresence) {
  const presenceLabels = {
    carteGrise: "Carte grise",
    certificatCession: "Certificat de cession",
    justificatifDomicile: "Justificatif de domicile",
    controleTechnique: "Controle technique",
    pieceIdentite: "Piece d'identite",
    permisConduire: "Permis de conduire",
    assurance: "Attestation d'assurance",
  }

  for (const [key, label] of Object.entries(presenceLabels)) {
    const field = documentPresence?.[key]
    if (!field || field.value === null) continue

    items.push({
      key: `document_${key}`,
      label,
      status: field.value ? "ok" : "missing",
      value: field.value ? "Present" : "Manquant",
      message: field.value ? `${label} visible` : `${label} manquant ou non exploitable`,
      evidence: field.evidence || "",
      sourceDocumentId: field.sourceDocumentId || null,
    })
  }
}

function deriveChecklistStatus(items, warnings) {
  if (items.some((item) => item.status === "incoherent")) return "incoherent"
  if (items.some((item) => item.status === "missing")) return "missing_documents"
  if (items.some((item) => item.status === "needs_review") || warnings.length) return "needs_review"
  return "ok"
}

function buildDocumentAnalysisCustomerEmailDraft({ customerName, checklist }) {
  const actionItems = Array.isArray(checklist?.items)
    ? checklist.items.filter((item) => ["missing", "incoherent", "needs_review"].includes(item.status))
    : []
  const importantItems = actionItems.filter((item) => item.status !== "needs_review" || item.key.startsWith("controle_technique"))
  const reasons = importantItems.map((item) => item.message).filter(Boolean)

  if (!reasons.length) {
    return {
      recommended: false,
      subject: "",
      body: "",
      reasons: [],
    }
  }

  const greetingName = customerName || "Madame, Monsieur"
  const subject = "Documents complementaires pour votre dossier"
  const body = [
    `Bonjour ${greetingName},`,
    "",
    "Lors de la verification de votre dossier, certains elements doivent etre completes ou verifies avant la suite du traitement :",
    "",
    ...reasons.map((reason) => `- ${reason}`),
    "",
    "Merci de nous renvoyer les documents ou precisions necessaires en repondant directement a cet email.",
    "",
    "Cordialement,",
    "Bureau Immatriculation",
  ].join("\n")

  return {
    recommended: true,
    subject,
    body,
    reasons,
  }
}

function isControleTechniqueLessThanSixMonthsOld(controlDateIso, referenceDateIso) {
  const controlDate = parseIsoDate(controlDateIso)
  const referenceDate = parseIsoDate(referenceDateIso)

  if (!controlDate || !referenceDate) return null
  if (controlDate.getTime() > referenceDate.getTime()) return false

  const threshold = new Date(referenceDate.getTime())
  threshold.setUTCMonth(threshold.getUTCMonth() - 6)

  return controlDate.getTime() >= threshold.getTime()
}

function isControleTechniqueDocument(document) {
  const searchableText = [
    document?.label,
    document?.doc_label,
    document?.originalName,
    document?.original_name,
  ]
    .filter(Boolean)
    .join(" ")

  return normalizeSearchText(searchableText).includes("controle technique")
}

function extractControlDateHintFromText(document) {
  const text = String(document?.text || "")
  const normalizedText = normalizeSearchText(text)
  const markerIndex = normalizedText.indexOf("date du controle")

  if (markerIndex < 0) return null

  const context = normalizedText.slice(markerIndex, markerIndex + 350)
  const match = context.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/)

  if (!match) return null

  const rawDate = `${match[1]}/${match[2]}/${match[3]}`
  const value = normalizeIsoDate(rawDate)

  if (!value) return null

  return {
    value,
    confidence: "high",
    evidence: buildControlDateEvidence(text, rawDate),
    sourceDocumentId: String(document?.documentId || document?.id || ""),
  }
}

function buildControlDateEvidence(text, rawDate) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const markerLineIndex = lines.findIndex((line) => normalizeSearchText(line).includes("date du controle"))
  const dateLineIndex = lines.findIndex((line, index) => {
    return index >= markerLineIndex && index <= markerLineIndex + 4 && normalizeSearchText(line).includes(rawDate)
  })
  const evidenceLines = []

  if (markerLineIndex >= 0) evidenceLines.push(lines[markerLineIndex])
  if (dateLineIndex >= 0 && dateLineIndex !== markerLineIndex) evidenceLines.push(lines[dateLineIndex])

  return (evidenceLines.length ? evidenceLines.join(" | ") : `DATE DU CONTROLE: ${rawDate}`).slice(0, 500)
}

function filterControleTechniqueWarnings(warnings, hasMajorFailure) {
  const sourceWarnings = Array.isArray(warnings) ? warnings : []

  return sourceWarnings.filter((warning) => {
    const normalizedWarning = normalizeSearchText(warning)
    const contradictoryDefavorableWarning =
      hasMajorFailure?.value === false &&
      normalizedWarning.includes("defavorable") &&
      (
        normalizedWarning.includes("no defaillance majeure") ||
        normalizedWarning.includes("aucune defaillance majeure") ||
        normalizedWarning.includes("sans defaillance majeure") ||
        normalizedWarning.includes("no major failure") ||
        normalizedWarning.includes("no major")
      )

    return !contradictoryDefavorableWarning
  })
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9/.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function formatDocumentAnalysisActivityMessage(result) {
  const buyerName = valueOrMissing(result?.buyer?.name?.value)
  const buyerAddress = valueOrMissing(result?.buyer?.fullAddress?.value)
  const controlDate = valueOrMissing(result?.controleTechnique?.controlDate?.value)
  const recent = booleanLabel(result?.controleTechnique?.isLessThanSixMonthsOld?.value)
  const hasMajorFailure = booleanLabel(result?.controleTechnique?.hasDefaillanceMajeure?.value)
  const warnings = Array.isArray(result?.warnings) && result.warnings.length
    ? `\nAlertes: ${result.warnings.join(" | ")}`
    : ""

  return [
    "Analyse IA des documents (a verifier manuellement).",
    `Acheteur: ${buyerName}`,
    `Adresse acheteur: ${buyerAddress}`,
    `Date controle technique: ${controlDate}`,
    `CT moins de 6 mois: ${recent}`,
    `Defaillance majeure: ${hasMajorFailure}`,
    warnings,
  ]
    .filter(Boolean)
    .join("\n")
}

function normalizeExtractionField(field, kind) {
  const source = field && typeof field === "object" ? field : {}
  const rawValue = Object.prototype.hasOwnProperty.call(source, "value") ? source.value : null
  const value = normalizeFieldValue(rawValue, kind)
  const confidence = CONFIDENCE_VALUES.has(source.confidence) ? source.confidence : value === null ? "low" : "medium"

  return {
    value,
    confidence,
    evidence: typeof source.evidence === "string" ? source.evidence.slice(0, 500) : "",
    sourceDocumentId: source.sourceDocumentId ? String(source.sourceDocumentId) : null,
  }
}

function normalizeFieldValue(value, kind) {
  if (value === null || typeof value === "undefined" || value === "") return null

  if (kind === "boolean") {
    if (typeof value === "boolean") return value
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase()
      if (["true", "oui", "yes"].includes(normalized)) return true
      if (["false", "non", "no"].includes(normalized)) return false
    }
    return null
  }

  if (kind === "date") {
    return normalizeIsoDate(String(value))
  }

  return String(value).trim() || null
}

function normalizeIsoDate(value) {
  const text = String(value || "").trim()
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (isoMatch && parseIsoDate(text)) return text

  const frenchMatch = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/)
  if (!frenchMatch) return null

  const day = frenchMatch[1].padStart(2, "0")
  const month = frenchMatch[2].padStart(2, "0")
  const year = frenchMatch[3]
  const normalized = `${year}-${month}-${day}`

  return parseIsoDate(normalized) ? normalized : null
}

function parseIsoDate(value) {
  const text = String(value || "")
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return date
}

function extractJsonObject(content) {
  const trimmed = content.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  const candidate = fenced ? fenced[1].trim() : trimmed
  const firstBrace = candidate.indexOf("{")
  const lastBrace = candidate.lastIndexOf("}")

  if (firstBrace < 0 || lastBrace <= firstBrace) {
    throw new Error("DeepSeek response did not contain a JSON object.")
  }

  return candidate.slice(firstBrace, lastBrace + 1)
}

function normalizeWhitespace(value) {
  return value.replace(/\r\n/g, "\n").replace(/\t/g, " ").replace(/[ \f\v]+/g, " ").trim()
}

function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function valueOrMissing(value) {
  return value === null || typeof value === "undefined" || value === "" ? "Non trouvee" : String(value)
}

function booleanLabel(value) {
  if (value === true) return "Oui"
  if (value === false) return "Non"
  return "Non trouvee"
}

exports.buildDeepSeekDocumentPrompt = buildDeepSeekDocumentPrompt
exports.applyDocumentAnalysisHints = applyDocumentAnalysisHints
exports.buildDocumentAnalysisChecklist = buildDocumentAnalysisChecklist
exports.buildDocumentAnalysisCustomerEmailDraft = buildDocumentAnalysisCustomerEmailDraft
exports.extractControleTechniqueDocumentHints = extractControleTechniqueDocumentHints
exports.formatDocumentAnalysisActivityMessage = formatDocumentAnalysisActivityMessage
exports.isControleTechniqueLessThanSixMonthsOld = isControleTechniqueLessThanSixMonthsOld
exports.parseDeepSeekExtractionResponse = parseDeepSeekExtractionResponse
exports.selectDocumentAnalysisCandidates = selectDocumentAnalysisCandidates
exports.summarizeDocumentTextsForPrompt = summarizeDocumentTextsForPrompt
