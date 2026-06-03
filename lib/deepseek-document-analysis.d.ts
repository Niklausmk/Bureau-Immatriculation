import type { DocumentAnalysisResult, DocumentTextForPrompt } from "./document-ai-extraction"

export const DEFAULT_DEEPSEEK_MODEL: string
export const DEEPSEEK_CHAT_COMPLETIONS_URL: string

export function requestDeepSeekDocumentAnalysis(input: {
  orderId: string
  documents: DocumentTextForPrompt[]
  apiKey: string | undefined
  referenceDateIso: string
  model?: string
  fetchImpl?: typeof fetch
}): Promise<{
  result: DocumentAnalysisResult
  model: string
  usage: unknown
  promptDocuments: Array<DocumentTextForPrompt & { truncated: boolean }>
}>
