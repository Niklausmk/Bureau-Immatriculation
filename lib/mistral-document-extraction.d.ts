import type { DocumentAnalysisResult, DocumentTextForPrompt, ExtractedDocumentText } from "./document-ai-extraction"

export const MISTRAL_API_BASE_URL: string
export const DEFAULT_MISTRAL_OCR_MODEL: string
export const MISTRAL_DOCUMENT_ANNOTATION_SCHEMA: Record<string, unknown>

export type MistralReadableDocument = {
  id: string
  doc_label?: string | null
  label?: string | null
  original_name?: string | null
  originalName?: string | null
  mime_type?: string | null
  data?: Buffer | Uint8Array | null
  file_bytes?: Buffer | Uint8Array | null
}

export type MistralDocumentAnalysisResult = {
  result: DocumentAnalysisResult
  model: string
  usage: { pages_processed: number; documents: number }
  promptDocuments: Array<DocumentTextForPrompt & { truncated: boolean }>
  textDocuments: ExtractedDocumentText[]
  warnings: string[]
}

export function requestMistralDocumentAnalysis(input: {
  orderId: string
  documents: MistralReadableDocument[]
  apiKey?: string
  referenceDateIso?: string
  model?: string
  fetchImpl?: typeof fetch
  baseUrl?: string
  deps?: { sharp?: unknown }
}): Promise<MistralDocumentAnalysisResult>

export function buildDocumentChunk(
  document: MistralReadableDocument,
  deps?: { sharp?: unknown }
): Promise<{ chunk?: { type: string; document_url?: string; image_url?: string }; warning?: string }>

export function buildMistralOcrRequestBody(input: {
  chunk: unknown
  model?: string
  withAnnotation?: boolean
}): Record<string, unknown>

export function mergeDocumentAnnotations(
  annotatedDocuments: Array<{ documentId: string; annotation: unknown }>
): {
  branches: Record<string, unknown>
  documentPresence: DocumentAnalysisResult["documentPresence"]
  warnings: string[]
}

export function applyExtractionValidation(branches: Record<string, unknown>, referenceDateIso: string): string[]

export function parseDocumentAnnotation(raw: unknown): Record<string, unknown> | null
