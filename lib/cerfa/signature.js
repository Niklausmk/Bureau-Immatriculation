/**
 * Client signature: source it from the pièce d'identité (CNI / permis / passeport)
 * and stamp it into the CERFA signature boxes.
 *
 * Sourcing: Mistral OCR (`include_image_base64`) returns the document's extracted
 * image regions (photo, signature, flag…). We pick the SIGNATURE region with a
 * cheap, dependency-free heuristic calibrated on real IDs — a signature is mostly
 * white, near-zero saturation (grey ink), with sparse dark strokes — then make its
 * background transparent and trim it. Placement coordinates are confirmed per form.
 *
 * Human-in-the-loop: if no signature is confidently found, the forms are still
 * generated (without a signature) and a warning is surfaced for the admin.
 */
const sharp = require("sharp")
const { PDFDocument } = require("pdf-lib")

const { buildDocumentChunk } = require("../mistral-document-extraction")

const MISTRAL_API_BASE_URL = "https://api.mistral.ai"
const DEFAULT_MISTRAL_OCR_MODEL = "mistral-ocr-latest"

// Confirmed signature-box placements (pdf-lib bottom-left origin), keyed by the
// generated-document kind. width drives the scale; height is derived from aspect.
const SIGNATURE_PLACEMENTS = {
  cerfa_demande_immat: { x: 56, y: 58, width: 85 },
  cerfa_mandat: { x: 430, y: 105, width: 115 },
}

// Only take the signature from an identity document (so we get the TITULAIRE's
// signature, never the seller's signature on an attestation/cession).
const ID_DOCUMENT_PATTERNS = [/\bcni\b/i, /carte nationale/i, /identit/i, /passeport/i, /permis/i, /\bpiece\b/i]

async function regionStats(buffer) {
  const meta = await sharp(buffer).metadata()
  const { data, info } = await sharp(buffer).removeAlpha().resize(64, 64, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true })
  const n = info.width * info.height
  let rs = 0
  let gs = 0
  let bs = 0
  let white = 0
  let dark = 0
  for (let i = 0; i < n; i++) {
    const o = i * 3
    const r = data[o]
    const g = data[o + 1]
    const b = data[o + 2]
    rs += r
    gs += g
    bs += b
    const m = (r + g + b) / 3
    if (m > 200) white += 1
    if (m < 90) dark += 1
  }
  const mr = rs / n
  const mg = gs / n
  const mb = bs / n
  const maxc = Math.max(mr, mg, mb)
  const minc = Math.min(mr, mg, mb)
  return {
    width: meta.width || 0,
    height: meta.height || 0,
    aspect: (meta.width || 1) / (meta.height || 1),
    brightness: (mr + mg + mb) / 3 / 255,
    saturation: maxc ? (maxc - minc) / maxc : 0,
    whitePct: white / n,
    darkPct: dark / n,
  }
}

/** Calibrated on real IDs: signature ≈ mostly white, grey ink, sparse strokes. */
function isSignatureStats(s) {
  return (
    s.whitePct >= 0.6 &&
    s.saturation <= 0.12 &&
    s.brightness >= 0.75 &&
    s.darkPct >= 0.01 &&
    s.darkPct <= 0.45 &&
    s.aspect >= 0.8 &&
    s.aspect <= 8
  )
}

/** Pick the best signature region from `[{ buffer, width, height }]`, or null. */
async function pickSignatureRegion(regions) {
  let best = null
  for (const region of Array.isArray(regions) ? regions : []) {
    if (!region || !region.buffer || !region.buffer.length) continue
    let stats
    try {
      stats = await regionStats(region.buffer)
    } catch {
      continue
    }
    if (!isSignatureStats(stats)) continue
    const score = stats.whitePct * (1 - stats.saturation)
    if (!best || score > best.score) best = { region, stats, score }
  }
  return best
}

/** Make a signature image's white background transparent and trim it to a PNG. */
async function makeTransparentSignature(buffer) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < info.width * info.height; i++) {
    const o = i * 4
    if (data[o] > 175 && data[o + 1] > 175 && data[o + 2] > 175) data[o + 3] = 0
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).trim().png().toBuffer()
}

/** Embed a transparent signature PNG into a filled PDF at the given placement. */
async function stampSignatureOnPdf(pdfBytes, signaturePng, placement) {
  const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  const png = await pdf.embedPng(signaturePng)
  const width = placement.width
  const height = width * (png.height / png.width)
  pdf.getPages()[0].drawImage(png, { x: placement.x, y: placement.y, width, height })
  return Buffer.from(await pdf.save())
}

function idDocumentCandidates(documents) {
  const source = Array.isArray(documents) ? documents : []
  return source.filter((doc) =>
    ID_DOCUMENT_PATTERNS.some((pattern) => pattern.test(`${doc.doc_label || ""} ${doc.original_name || ""}`))
  )
}

/**
 * Extract the titulaire's signature from the order's identity document(s).
 * @returns {Promise<{ png: Buffer|null, sourceDocumentId: string|null, warnings: string[] }>}
 */
async function extractSignatureFromDocuments({
  documents,
  apiKey,
  fetchImpl = globalThis.fetch,
  baseUrl = process.env.MISTRAL_API_BASE_URL || MISTRAL_API_BASE_URL,
  model = process.env.MISTRAL_OCR_MODEL || DEFAULT_MISTRAL_OCR_MODEL,
  deps = {},
}) {
  const warnings = []
  if (!apiKey) {
    return { png: null, sourceDocumentId: null, warnings: ["MISTRAL_API_KEY manquant: signature non extraite."] }
  }

  const candidates = idDocumentCandidates(documents)
  if (!candidates.length) {
    return { png: null, sourceDocumentId: null, warnings: ["Aucune piece d'identite identifiee pour extraire la signature."] }
  }

  for (const document of candidates) {
    const { chunk, warning } = await buildDocumentChunk(document, deps)
    if (!chunk) {
      if (warning) warnings.push(warning)
      continue
    }

    let json
    try {
      const response = await fetchImpl(`${baseUrl}/v1/ocr`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ model, document: chunk, include_image_base64: true }),
      })
      json = await response.json().catch(() => null)
      if (!response.ok) {
        warnings.push(`${document.original_name || document.id}: OCR signature en echec.`)
        continue
      }
    } catch (error) {
      warnings.push(`${document.original_name || document.id}: appel OCR signature impossible (${error.message}).`)
      continue
    }

    const regions = []
    for (const page of (json && json.pages) || []) {
      for (const image of (page && page.images) || []) {
        if (!image.image_base64) continue
        const b64 = String(image.image_base64).replace(/^data:image\/\w+;base64,/, "")
        regions.push({
          buffer: Buffer.from(b64, "base64"),
          width: (image.bottom_right_x - image.top_left_x) || 0,
          height: (image.bottom_right_y - image.top_left_y) || 0,
        })
      }
    }

    const best = await pickSignatureRegion(regions)
    if (best) {
      try {
        const png = await makeTransparentSignature(best.region.buffer)
        return { png, sourceDocumentId: String(document.id || ""), warnings }
      } catch (error) {
        warnings.push(`${document.original_name || document.id}: signature illisible (${error.message}).`)
      }
    }
  }

  warnings.push("Aucune signature exploitable detectee sur la piece d'identite (a verifier / ajouter manuellement).")
  return { png: null, sourceDocumentId: null, warnings }
}

module.exports = {
  SIGNATURE_PLACEMENTS,
  ID_DOCUMENT_PATTERNS,
  regionStats,
  isSignatureStats,
  pickSignatureRegion,
  makeTransparentSignature,
  stampSignatureOnPdf,
  idDocumentCandidates,
  extractSignatureFromDocuments,
}
