export type DocumentTextForPrompt = {
  documentId: string
  label: string
  originalName: string | null
  text: string
}

export type DocumentAnalysisCandidateInput = {
  id?: string
  doc_label?: string | null
  label?: string | null
  original_name?: string | null
  originalName?: string | null
}

export type ExtractionConfidence = "high" | "medium" | "low" | "computed"

export type ExtractionField<T> = {
  value: T | null
  confidence: ExtractionConfidence
  evidence: string
  sourceDocumentId: string | null
}

export type DocumentAnalysisResult = {
  buyer: {
    name: ExtractionField<string>
    fullAddress: ExtractionField<string>
  }
  vehicle: {
    vin: ExtractionField<string>
    registration: ExtractionField<string>
  }
  controleTechnique: {
    controlDate: ExtractionField<string>
    isLessThanSixMonthsOld: ExtractionField<boolean>
    hasDefaillanceMajeure: ExtractionField<boolean>
  }
  documentPresence: {
    carteGrise: ExtractionField<boolean>
    certificatCession: ExtractionField<boolean>
    justificatifDomicile: ExtractionField<boolean>
    controleTechnique: ExtractionField<boolean>
    pieceIdentite: ExtractionField<boolean>
    permisConduire: ExtractionField<boolean>
    assurance: ExtractionField<boolean>
  }
  checklist: DocumentAnalysisChecklist
  customerEmailDraft: DocumentAnalysisCustomerEmailDraft
  warnings: string[]
}

export type DocumentAnalysisChecklistItemStatus = "ok" | "missing" | "incoherent" | "needs_review"

export type DocumentAnalysisChecklistStatus = "ok" | "missing_documents" | "incoherent" | "needs_review"

export type DocumentAnalysisChecklistItem = {
  key: string
  label: string
  status: DocumentAnalysisChecklistItemStatus
  value: string | null
  message: string
  evidence: string
  sourceDocumentId: string | null
}

export type DocumentAnalysisChecklist = {
  status: DocumentAnalysisChecklistStatus
  items: DocumentAnalysisChecklistItem[]
  warnings: string[]
}

export type DocumentAnalysisCustomerEmailDraft = {
  recommended: boolean
  subject: string
  body: string
  reasons: string[]
}

export function summarizeDocumentTextsForPrompt(
  documents: DocumentTextForPrompt[],
  options?: { maxCharsPerDocument?: number; maxTotalChars?: number }
): Array<DocumentTextForPrompt & { truncated: boolean }>

export function selectDocumentAnalysisCandidates<T extends DocumentAnalysisCandidateInput>(documents: T[]): T[]

export function buildDeepSeekDocumentPrompt(input: {
  orderId: string
  referenceDateIso: string
  documents: DocumentTextForPrompt[]
}): {
  system: string
  user: string
  documents: Array<DocumentTextForPrompt & { truncated: boolean }>
}

export function parseDeepSeekExtractionResponse(
  content: string,
  options?: { referenceDateIso?: string }
): DocumentAnalysisResult

export function buildDocumentAnalysisChecklist(result: Partial<DocumentAnalysisResult>): DocumentAnalysisChecklist

export function buildDocumentAnalysisCustomerEmailDraft(input: {
  customerName?: string | null
  checklist: DocumentAnalysisChecklist
}): DocumentAnalysisCustomerEmailDraft

export function extractControleTechniqueDocumentHints(documents: DocumentTextForPrompt[]): {
  controlDate: ExtractionField<string>
}

export function applyDocumentAnalysisHints(
  result: DocumentAnalysisResult,
  documents: DocumentTextForPrompt[],
  options?: { referenceDateIso?: string }
): DocumentAnalysisResult

export function isControleTechniqueLessThanSixMonthsOld(
  controlDateIso: string | null,
  referenceDateIso: string | null
): boolean | null

export function formatDocumentAnalysisActivityMessage(result: DocumentAnalysisResult): string
