export type DocumentAnalysisStreamResult =
  | {
      type: "result"
      payload: Record<string, unknown>
    }
  | {
      type: "error"
      error: string
    }

export function parseDocumentAnalysisStreamText(text: string): DocumentAnalysisStreamResult
