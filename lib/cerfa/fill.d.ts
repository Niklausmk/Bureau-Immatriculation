export type CerfaFillInstruction = {
  name: string
  type: "text" | "checkbox" | "radio" | "dropdown"
  value: unknown
}

export function fillPdfForm(
  templateBytes: Buffer | Uint8Array,
  instructions: CerfaFillInstruction[]
): Promise<{ bytes: Buffer; warnings: string[]; filled: number }>
