export type GroupedOrderPdfDocument = {
  originalName: string
  mimeType?: string | null
  data: Buffer
}

export type GroupedOrderPdfResult = {
  data: Buffer
  pageCount: number
  warnings: string[]
}

export function createGroupedOrderPdf(input: {
  documents: GroupedOrderPdfDocument[]
}): Promise<GroupedOrderPdfResult>
