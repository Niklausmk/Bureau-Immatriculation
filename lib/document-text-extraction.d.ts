export type StoredDocumentForTextExtraction = {
  id: string
  doc_label?: string | null
  label?: string | null
  original_name?: string | null
  originalName?: string | null
  mime_type?: string | null
  file_bytes?: Buffer | null
  data?: Buffer | Uint8Array | null
}

export type ExtractedDocumentText = {
  documentId: string
  label: string
  originalName: string | null
  text: string
}

export function extractTextFromStoredDocuments(
  documents: StoredDocumentForTextExtraction[],
  options?: {
    enableOcr?: boolean
    maxZipEntries?: number
    maxPdfOcrPages?: number
    maxPdfParsePages?: number
    pdftotextBin?: string
    pdftoppmBin?: string
    tesseractBin?: string
    ocrLanguage?: string
    tesseractJsLanguage?: string
    tesseractJsCachePath?: string
    tesseractJsLogger?: (message: unknown) => void
    enablePdfParse?: boolean
    enableTesseractJs?: boolean
    commandTimeoutMs?: number
    ocrTimeoutMs?: number
    maxCommandBufferBytes?: number
  }
): Promise<{
  documents: ExtractedDocumentText[]
  warnings: string[]
}>

export function isSupportedDocumentAnalysisMimeType(mimeType: string | null | undefined): boolean

export function shouldPreferOcrForPdf(label: string | null | undefined, originalName: string | null | undefined): boolean

export const SUPPORTED_DOCUMENT_ANALYSIS_EXTENSIONS: Set<string>
