const path = require("node:path")

const JSZip = require("jszip")
const { PDFDocument, rgb } = require("pdf-lib")
const sharp = require("sharp")

const A4_PORTRAIT = { width: 595.28, height: 841.89 }
const A4_LANDSCAPE = { width: 841.89, height: 595.28 }
const PAGE_MARGIN = 28.35
const MAX_OUTPUT_PAGES = 300
const SUPPORTED_IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".bmp", ".heic", ".heif", ".jfif", ".avif"])
const SUPPORTED_EXTENSIONS = new Set([".pdf", ".zip", ...SUPPORTED_IMAGE_EXTENSIONS])

async function createGroupedOrderPdf({ documents }) {
  const output = await PDFDocument.create()
  const warnings = []
  let pageCount = 0

  for (const document of documents) {
    const entries = await expandDocumentEntries(document, warnings)

    for (const entry of entries) {
      if (pageCount >= MAX_OUTPUT_PAGES) {
        warnings.push(`Limite de ${MAX_OUTPUT_PAGES} pages atteinte, fichiers suivants ignores.`)
        break
      }

      const extension = getFileExtension(entry.originalName)

      if (extension === ".pdf" || entry.mimeType === "application/pdf") {
        pageCount += await appendPdfPages(output, entry, warnings, MAX_OUTPUT_PAGES - pageCount)
      } else if (SUPPORTED_IMAGE_EXTENSIONS.has(extension) || String(entry.mimeType || "").startsWith("image/")) {
        const added = await appendImagePage(output, entry, warnings)
        pageCount += added
      } else {
        warnings.push(`Fichier non pris en charge ignore: ${entry.originalName}`)
      }
    }
  }

  if (pageCount === 0) {
    throw new Error("Aucun document compatible pour generer le PDF regroupe.")
  }

  const data = Buffer.from(await output.save())
  return { data, pageCount, warnings }
}

async function expandDocumentEntries(document, warnings) {
  const extension = getFileExtension(document.originalName)
  if (extension !== ".zip" && document.mimeType !== "application/zip") {
    return [document]
  }

  const zip = await JSZip.loadAsync(document.data)
  const entries = []

  for (const file of Object.values(zip.files)) {
    if (file.dir) continue

    const normalizedName = file.name.replace(/\\/g, "/")
    const baseName = path.basename(normalizedName)
    const extension = getFileExtension(baseName)

    if (!SUPPORTED_EXTENSIONS.has(extension)) {
      warnings.push(`Fichier ZIP non pris en charge ignore: ${normalizedName}`)
      continue
    }

    entries.push({
      originalName: baseName,
      mimeType: mimeTypeFromExtension(extension),
      data: await file.async("nodebuffer"),
    })
  }

  return entries
}

async function appendPdfPages(output, entry, warnings, remainingPages) {
  try {
    const source = await PDFDocument.load(entry.data, {
      ignoreEncryption: true,
    })
    const indexes = source.getPageIndices().slice(0, remainingPages)
    const copiedPages = await output.copyPages(source, indexes)

    for (const page of copiedPages) {
      output.addPage(page)
    }

    if (source.getPageCount() > indexes.length) {
      warnings.push(`PDF tronque apres ${indexes.length} pages: ${entry.originalName}`)
    }

    return copiedPages.length
  } catch (error) {
    warnings.push(`PDF impossible a lire ignore: ${entry.originalName}`)
    return 0
  }
}

async function appendImagePage(output, entry, warnings) {
  try {
    const metadata = await sharp(entry.data).rotate().metadata()
    const pageSize = (metadata.width || 0) > (metadata.height || 0) ? A4_LANDSCAPE : A4_PORTRAIT
    const maxWidth = pageSize.width - PAGE_MARGIN * 2
    const maxHeight = pageSize.height - PAGE_MARGIN * 2
    const normalized = await sharp(entry.data, { limitInputPixels: 12000 * 12000 })
      .rotate()
      .flatten({ background: "#ffffff" })
      .resize({
        width: Math.round(maxWidth * 4),
        height: Math.round(maxHeight * 4),
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer()
    const image = await output.embedJpg(normalized)
    const fitted = image.scaleToFit(maxWidth, maxHeight)
    const page = output.addPage([pageSize.width, pageSize.height])

    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageSize.width,
      height: pageSize.height,
      color: rgb(1, 1, 1),
    })
    page.drawImage(image, {
      x: (pageSize.width - fitted.width) / 2,
      y: (pageSize.height - fitted.height) / 2,
      width: fitted.width,
      height: fitted.height,
    })

    return 1
  } catch (error) {
    warnings.push(`Image impossible a convertir ignoree: ${entry.originalName}`)
    return 0
  }
}

function getFileExtension(name) {
  return path.extname(String(name || "")).toLowerCase()
}

function mimeTypeFromExtension(extension) {
  switch (extension) {
    case ".pdf":
      return "application/pdf"
    case ".zip":
      return "application/zip"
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

exports.createGroupedOrderPdf = createGroupedOrderPdf
