export type SignaturePlacement = { x: number; y: number; width: number }

export const SIGNATURE_PLACEMENTS: Record<string, SignaturePlacement>
export const ID_DOCUMENT_PATTERNS: RegExp[]

export type SignatureRegion = { buffer: Buffer; width: number; height: number }

export type RegionStats = {
  width: number
  height: number
  aspect: number
  brightness: number
  saturation: number
  whitePct: number
  darkPct: number
}

export type SignatureDocument = {
  id: string
  doc_label?: string | null
  original_name?: string | null
  mime_type?: string | null
  data?: Buffer | Uint8Array | null
  file_bytes?: Buffer | Uint8Array | null
}

export function regionStats(buffer: Buffer | Uint8Array): Promise<RegionStats>
export function isSignatureStats(stats: RegionStats): boolean
export function pickSignatureRegion(
  regions: SignatureRegion[]
): Promise<{ region: SignatureRegion; stats: RegionStats; score: number } | null>
export function makeTransparentSignature(buffer: Buffer | Uint8Array): Promise<Buffer>
export function stampSignatureOnPdf(
  pdfBytes: Buffer | Uint8Array,
  signaturePng: Buffer | Uint8Array,
  placement: SignaturePlacement
): Promise<Buffer>
export function idDocumentCandidates(documents: SignatureDocument[]): SignatureDocument[]
export function extractSignatureFromDocuments(input: {
  documents: SignatureDocument[]
  apiKey?: string
  fetchImpl?: typeof fetch
  baseUrl?: string
  model?: string
  deps?: { sharp?: unknown }
}): Promise<{ png: Buffer | null; sourceDocumentId: string | null; warnings: string[] }>
