import assert from "node:assert/strict"
import { test } from "node:test"

import { PDFDocument } from "pdf-lib"
import sharp from "sharp"

import { createGroupedOrderPdf } from "../lib/order-document-bundle.js"

test("creates a grouped PDF from an existing PDF page and an image page", async () => {
  const sourcePdf = await PDFDocument.create()
  sourcePdf.addPage([320, 240])
  const sourcePdfBytes = Buffer.from(await sourcePdf.save())
  const imageBytes = await sharp({
    create: {
      width: 120,
      height: 80,
      channels: 3,
      background: "#11438e",
    },
  })
    .jpeg()
    .toBuffer()

  const result = await createGroupedOrderPdf({
    documents: [
      {
        originalName: "carte-grise.pdf",
        mimeType: "application/pdf",
        data: sourcePdfBytes,
      },
      {
        originalName: "photo.jpg",
        mimeType: "image/jpeg",
        data: imageBytes,
      },
    ],
  })

  const generatedPdf = await PDFDocument.load(result.data)

  assert.equal(result.pageCount, 2)
  assert.equal(generatedPdf.getPageCount(), 2)
  assert.deepEqual(result.warnings, [])
})
