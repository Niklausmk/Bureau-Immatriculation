const fs = require("node:fs/promises")
const os = require("node:os")
const path = require("node:path")
const { execFile } = require("node:child_process")
const { promisify } = require("node:util")

const JSZip = require("jszip")
const sharp = require("sharp")

const execFileAsync = promisify(execFile)

const PDF_MIME_TYPES = new Set(["application/pdf"])
const ZIP_MIME_TYPES = new Set(["application/zip", "application/x-zip-compressed", "multipart/x-zip"])
const TEXT_MIME_TYPES = new Set(["text/plain", "text/csv", "application/json"])
const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/avif",
  "image/tiff",
  "image/bmp",
  "image/x-ms-bmp",
])

const SUPPORTED_EXTENSIONS = new Set([
  ".pdf",
  ".txt",
  ".csv",
  ".json",
  ".jpg",
  ".jpeg",
  ".jfif",
  ".png",
  ".heic",
  ".heif",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
  ".bmp",
  ".zip",
])

const DEFAULT_MAX_ZIP_ENTRIES = 30
const DEFAULT_MAX_PDF_OCR_PAGES = 5

async function extractTextFromStoredDocuments(documents, options = {}) {
  const extractedDocuments = []
  const warnings = []

  for (const document of documents) {
    const result = await extractTextFromDocument(document, options)
    extractedDocuments.push(...result.documents)
    warnings.push(...result.warnings)
  }

  return {
    documents: extractedDocuments.filter((document) => document.text.trim().length > 0),
    warnings,
  }
}

async function extractTextFromDocument(document, options = {}) {
  const mimeType = normalizeMimeType(document.mime_type)
  const originalName = document.original_name || document.originalName || `document-${document.id}`
  const extension = path.extname(originalName).toLowerCase()
  const data = Buffer.from(document.data || document.file_bytes || [])
  const label = document.doc_label || document.label || "Document"
  const warnings = []

  if (!data.length) {
    return {
      documents: [],
      warnings: [`${originalName}: document vide ou introuvable.`],
    }
  }

  if (isTextDocument(mimeType, extension)) {
    return {
      documents: [buildExtractedDocument(document.id, label, originalName, data.toString("utf8"))],
      warnings,
    }
  }

  if (isZipDocument(mimeType, extension)) {
    return extractZipText({ document, data, label, originalName, options })
  }

  if (isPdfDocument(mimeType, extension)) {
    return extractPdfText({ document, data, label, originalName, options })
  }

  if (isImageDocument(mimeType, extension)) {
    return extractImageText({ document, data, label, originalName, options })
  }

  return {
    documents: [],
    warnings: [`${originalName}: format non pris en charge pour l'analyse IA.`],
  }
}

async function extractZipText({ document, data, label, originalName, options }) {
  const warnings = []
  const extractedDocuments = []
  const maxEntries = positiveInteger(options.maxZipEntries, DEFAULT_MAX_ZIP_ENTRIES)
  let zip

  try {
    zip = await JSZip.loadAsync(data)
  } catch (error) {
    return {
      documents: [],
      warnings: [`${originalName}: archive ZIP illisible (${error.message}).`],
    }
  }

  const entries = Object.values(zip.files).filter((entry) => !entry.dir).slice(0, maxEntries)

  for (const entry of entries) {
    const entryData = await entry.async("nodebuffer")
    const nested = await extractTextFromDocument(
      {
        id: `${document.id}:${entry.name}`,
        doc_label: `${label} / ${entry.name}`,
        original_name: entry.name,
        mime_type: guessMimeType(entry.name),
        data: entryData,
      },
      options
    )
    extractedDocuments.push(...nested.documents)
    warnings.push(...nested.warnings)
  }

  if (Object.values(zip.files).filter((entry) => !entry.dir).length > maxEntries) {
    warnings.push(`${originalName}: archive limitee aux ${maxEntries} premiers fichiers.`)
  }

  return {
    documents: extractedDocuments,
    warnings,
  }
}

async function extractPdfText({ document, data, label, originalName, options }) {
  const warnings = []
  const preferOcr = shouldPreferOcrForPdf(label, originalName)
  const nativeText = await extractPdfTextWithPdftotext(data, originalName, options)
  const fallbackText = nativeText.trim().length >= 20 ? "" : await extractPdfTextWithPdfParse(data, originalName, options)
  const pdfText = pickBestText(nativeText, fallbackText)

  if (preferOcr && options.enableOcr !== false) {
    const ocrResult = await extractScannedPdfTextWithOcr(data, originalName, options)
    const text = ocrResult.text.trim().length >= 20 ? ocrResult.text : pdfText

    if (text.trim().length >= 20) {
      return {
        documents: [buildExtractedDocument(document.id, label, originalName, text)],
        warnings: [
          ...(fallbackText === text ? [`${originalName}: texte PDF extrait avec le fallback pdf-parse.`] : []),
          ...ocrResult.warnings,
        ],
      }
    }

    return {
      documents: [],
      warnings: [
        `${originalName}: aucun texte exploitable extrait du PDF.`,
        ...ocrResult.warnings,
      ],
    }
  }

  if (pdfText.trim().length >= 20) {
    return {
      documents: [buildExtractedDocument(document.id, label, originalName, pdfText)],
      warnings: fallbackText === pdfText ? [`${originalName}: texte PDF extrait avec le fallback pdf-parse.`] : warnings,
    }
  }

  if (options.enableOcr === false) {
    return {
      documents: pdfText.trim() ? [buildExtractedDocument(document.id, label, originalName, pdfText)] : [],
      warnings: [`${originalName}: aucun texte PDF exploitable; OCR desactive.`],
    }
  }

  const ocrResult = await extractScannedPdfTextWithOcr(data, originalName, options)

  if (ocrResult.text.trim()) {
    return {
      documents: [buildExtractedDocument(document.id, label, originalName, ocrResult.text)],
      warnings: ocrResult.warnings,
    }
  }

  return {
    documents: [],
    warnings: [
      `${originalName}: aucun texte exploitable extrait du PDF.`,
      ...ocrResult.warnings,
    ],
  }
}

async function extractImageText({ document, data, label, originalName, options }) {
  if (options.enableOcr === false) {
    return {
      documents: [],
      warnings: [`${originalName}: OCR desactive pour cette image.`],
    }
  }

  const result = await ocrImageBuffer(data, originalName, options)

  if (!result.text.trim()) {
    return {
      documents: [],
      warnings: [`${originalName}: OCR image sans texte exploitable.`, ...result.warnings],
    }
  }

  return {
    documents: [buildExtractedDocument(document.id, label, originalName, result.text)],
    warnings: result.warnings,
  }
}

async function extractPdfTextWithPdftotext(data, originalName, options) {
  const pdftotextBin = options.pdftotextBin || process.env.PDFTOTEXT_BIN || "pdftotext"
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "bureau-doc-pdf-"))
  const inputPath = path.join(tempDir, "input.pdf")

  try {
    await fs.writeFile(inputPath, data)
    const { stdout } = await execFileAsync(pdftotextBin, ["-layout", "-enc", "UTF-8", inputPath, "-"], {
      timeout: positiveInteger(options.commandTimeoutMs, 30_000),
      maxBuffer: positiveInteger(options.maxCommandBufferBytes, 3_000_000),
    })

    return stdout || ""
  } catch {
    return ""
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true })
  }
}

async function extractPdfTextWithPdfParse(data, originalName, options) {
  if (options.enablePdfParse === false) {
    return ""
  }

  try {
    const pdfParse = require("pdf-parse")
    const result = await pdfParse(data, {
      max: positiveInteger(options.maxPdfParsePages, 0),
    })

    return result && result.text ? String(result.text) : ""
  } catch {
    return ""
  }
}

async function extractScannedPdfTextWithOcr(data, originalName, options) {
  const pdftoppmBin = options.pdftoppmBin || process.env.PDFTOPPM_BIN || "pdftoppm"
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "bureau-doc-pdf-ocr-"))
  const inputPath = path.join(tempDir, "input.pdf")
  const outputPrefix = path.join(tempDir, "page")
  const maxPages = positiveInteger(options.maxPdfOcrPages, DEFAULT_MAX_PDF_OCR_PAGES)
  const warnings = []
  const pageTexts = []

  try {
    await fs.writeFile(inputPath, data)
    await execFileAsync(pdftoppmBin, ["-png", "-r", "180", "-f", "1", "-l", String(maxPages), inputPath, outputPrefix], {
      timeout: positiveInteger(options.commandTimeoutMs, 30_000),
      maxBuffer: positiveInteger(options.maxCommandBufferBytes, 3_000_000),
    })

    const files = (await fs.readdir(tempDir))
      .filter((file) => /^page-\d+\.png$/.test(file))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

    for (const file of files) {
      const imagePath = path.join(tempDir, file)
      const imageData = await fs.readFile(imagePath)
      const ocrResult = await ocrImageBuffer(imageData, `${originalName} ${file}`, options)
      pageTexts.push(ocrResult.text)
      warnings.push(...ocrResult.warnings)
    }
  } catch (error) {
    warnings.push(`${originalName}: OCR PDF indisponible (${error.message}). Installez poppler-utils sur le VPS pour les scans PDF.`)
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true })
  }

  return {
    text: pageTexts.join("\n\n").trim(),
    warnings,
  }
}

async function ocrImageBuffer(data, originalName, options) {
  const tesseractBin = options.tesseractBin || process.env.TESSERACT_BIN || "tesseract"
  const language = options.ocrLanguage || process.env.OCR_LANGUAGE || "fra+eng"
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "bureau-doc-ocr-"))
  const inputPath = path.join(tempDir, "input.png")
  let normalized = null

  try {
    normalized = await sharp(data, { limitInputPixels: 12000 * 12000 })
      .rotate()
      .png()
      .toBuffer()
    await fs.writeFile(inputPath, normalized)
    const { stdout } = await execFileAsync(tesseractBin, [inputPath, "stdout", "-l", language, "--psm", "6"], {
      timeout: positiveInteger(options.ocrTimeoutMs || options.commandTimeoutMs, 45_000),
      maxBuffer: positiveInteger(options.maxCommandBufferBytes, 3_000_000),
    })

    return {
      text: stdout || "",
      warnings: [],
    }
  } catch (error) {
    const fallback = normalized
      ? await ocrImageBufferWithTesseractJs(normalized, originalName, options)
      : { text: "", warnings: [] }

    if (fallback.text.trim()) {
      return {
        text: fallback.text,
        warnings: [
          `${originalName}: OCR systeme indisponible, fallback tesseract.js utilise.`,
          ...fallback.warnings,
        ],
      }
    }

    return {
      text: "",
      warnings: [
        `${originalName}: OCR indisponible (${error.message}). Installez tesseract-ocr et la langue francaise sur le VPS.`,
        ...fallback.warnings,
      ],
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true })
  }
}

async function ocrImageBufferWithTesseractJs(data, originalName, options) {
  if (options.enableTesseractJs === false) {
    return {
      text: "",
      warnings: [`${originalName}: fallback tesseract.js desactive.`],
    }
  }

  const language = options.tesseractJsLanguage || options.ocrLanguage || process.env.OCR_LANGUAGE || "fra+eng"
  const cachePath = options.tesseractJsCachePath || process.env.TESSERACT_JS_CACHE_PATH || path.join(os.tmpdir(), "bureau-tesseract-cache")

  try {
    await fs.mkdir(cachePath, { recursive: true })
    const { recognize } = require("tesseract.js")
    const result = await recognize(data, language, {
      cachePath,
      logger: options.tesseractJsLogger || (() => {}),
    })

    return {
      text: result && result.data && result.data.text ? String(result.data.text) : "",
      warnings: [],
    }
  } catch (error) {
    return {
      text: "",
      warnings: [`${originalName}: fallback tesseract.js indisponible (${error.message}).`],
    }
  }
}

function isSupportedDocumentAnalysisMimeType(mimeType) {
  const normalized = normalizeMimeType(mimeType)

  return (
    PDF_MIME_TYPES.has(normalized) ||
    ZIP_MIME_TYPES.has(normalized) ||
    TEXT_MIME_TYPES.has(normalized) ||
    IMAGE_MIME_TYPES.has(normalized)
  )
}

function isTextDocument(mimeType, extension) {
  return TEXT_MIME_TYPES.has(mimeType) || extension === ".txt" || extension === ".csv" || extension === ".json"
}

function isZipDocument(mimeType, extension) {
  return ZIP_MIME_TYPES.has(mimeType) || extension === ".zip"
}

function isPdfDocument(mimeType, extension) {
  return PDF_MIME_TYPES.has(mimeType) || extension === ".pdf"
}

function isImageDocument(mimeType, extension) {
  return IMAGE_MIME_TYPES.has(mimeType) || [".jpg", ".jpeg", ".jfif", ".png", ".heic", ".heif", ".webp", ".avif", ".tif", ".tiff", ".bmp"].includes(extension)
}

function buildExtractedDocument(documentId, label, originalName, text) {
  return {
    documentId: String(documentId || ""),
    label: String(label || "Document"),
    originalName: originalName ? String(originalName) : null,
    text: normalizeWhitespace(String(text || "")),
  }
}

function normalizeMimeType(mimeType) {
  return String(mimeType || "").trim().toLowerCase()
}

function guessMimeType(name) {
  const extension = path.extname(name || "").toLowerCase()

  switch (extension) {
    case ".pdf":
      return "application/pdf"
    case ".zip":
      return "application/zip"
    case ".txt":
      return "text/plain"
    case ".csv":
      return "text/csv"
    case ".json":
      return "application/json"
    case ".jpg":
    case ".jpeg":
    case ".jfif":
      return "image/jpeg"
    case ".png":
      return "image/png"
    case ".webp":
      return "image/webp"
    case ".tif":
    case ".tiff":
      return "image/tiff"
    case ".bmp":
      return "image/bmp"
    case ".heic":
      return "image/heic"
    case ".heif":
      return "image/heif"
    case ".avif":
      return "image/avif"
    default:
      return "application/octet-stream"
  }
}

function normalizeWhitespace(value) {
  return value.replace(/\r\n/g, "\n").replace(/\t/g, " ").replace(/[ \f\v]+/g, " ").trim()
}

function pickBestText(primary, fallback) {
  const normalizedPrimary = String(primary || "")
  const normalizedFallback = String(fallback || "")

  if (normalizedPrimary.trim().length >= normalizedFallback.trim().length) {
    return normalizedPrimary
  }

  return normalizedFallback
}

function shouldPreferOcrForPdf(label, originalName) {
  const searchableText = normalizeSearchText(`${label || ""} ${originalName || ""}`)

  return searchableText.includes("controle") && searchableText.includes("technique")
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback
}

exports.extractTextFromStoredDocuments = extractTextFromStoredDocuments
exports.isSupportedDocumentAnalysisMimeType = isSupportedDocumentAnalysisMimeType
exports.shouldPreferOcrForPdf = shouldPreferOcrForPdf
exports.SUPPORTED_DOCUMENT_ANALYSIS_EXTENSIONS = SUPPORTED_EXTENSIONS
