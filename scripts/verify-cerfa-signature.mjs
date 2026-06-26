import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"

import sharp from "sharp"
import { PDFDocument } from "pdf-lib"

import {
  SIGNATURE_PLACEMENTS,
  isSignatureStats,
  pickSignatureRegion,
  makeTransparentSignature,
  stampSignatureOnPdf,
  idDocumentCandidates,
  extractSignatureFromDocuments,
} from "../lib/cerfa/signature.js"

const generateSource = fs.readFileSync(new URL("../lib/cerfa/generate.ts", import.meta.url), "utf8")

// White background + a thin dark squiggle = signature-like.
const signatureBuf = await sharp({ create: { width: 90, height: 60, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([
    {
      input: Buffer.from(
        `<svg width="90" height="60"><path d="M5,40 C20,10 40,50 60,20 S85,45 88,30" stroke="black" stroke-width="2" fill="none"/></svg>`
      ),
      top: 0,
      left: 0,
    },
  ])
  .png()
  .toBuffer()
// Dark, saturated portrait = photo-like.
const photoBuf = await sharp({ create: { width: 90, height: 120, channels: 3, background: { r: 60, g: 40, b: 120 } } }).png().toBuffer()

test("isSignatureStats accepts white/low-saturation strokes, rejects photos/flags", () => {
  assert.equal(isSignatureStats({ whitePct: 0.86, saturation: 0.01, brightness: 0.91, darkPct: 0.05, aspect: 1.44 }), true)
  assert.equal(isSignatureStats({ whitePct: 0.0, saturation: 0.36, brightness: 0.16, darkPct: 0.85, aspect: 1.39 }), false) // flag
  assert.equal(isSignatureStats({ whitePct: 0.0, saturation: 0.24, brightness: 0.43, darkPct: 0.37, aspect: 0.62 }), false) // photo
})

test("pickSignatureRegion selects the signature over the photo", async () => {
  const best = await pickSignatureRegion([
    { buffer: photoBuf, width: 90, height: 120 },
    { buffer: signatureBuf, width: 90, height: 60 },
  ])
  assert.ok(best, "a signature region should be picked")
  assert.equal(best.region.buffer, signatureBuf)
})

test("pickSignatureRegion returns null when no region looks like a signature", async () => {
  assert.equal(await pickSignatureRegion([{ buffer: photoBuf, width: 90, height: 120 }]), null)
})

test("makeTransparentSignature returns a PNG buffer", async () => {
  const png = await makeTransparentSignature(signatureBuf)
  assert.ok(Buffer.isBuffer(png))
  assert.equal(png.subarray(1, 4).toString(), "PNG")
})

test("stampSignatureOnPdf draws onto the real 13757 template", async () => {
  const template = fs.readFileSync(new URL("../lib/cerfa/templates/cerfa-13757-mandat.pdf", import.meta.url))
  const png = await makeTransparentSignature(signatureBuf)
  const out = await stampSignatureOnPdf(template, png, SIGNATURE_PLACEMENTS.cerfa_mandat)
  const pdf = await PDFDocument.load(out, { ignoreEncryption: true })
  assert.equal(pdf.getPageCount(), 1)
  // pdf-lib strips the template's XFA layer on save, so size vs. template is not a
  // useful check; assert a valid, non-trivial PDF embedding an image XObject instead.
  assert.ok(out.length > 1000, "stamped PDF should be a real PDF")
  assert.ok(out.includes(Buffer.from("/Image")), "stamped PDF should embed an image")
})

test("placements exist for both CERFA kinds", () => {
  assert.ok(SIGNATURE_PLACEMENTS.cerfa_demande_immat)
  assert.ok(SIGNATURE_PLACEMENTS.cerfa_mandat)
})

test("idDocumentCandidates keeps identity docs only (never the cession/attestation)", () => {
  const docs = [
    { id: "a", doc_label: "Pièce d'identité", original_name: "cni.pdf" },
    { id: "b", doc_label: "Attestation de vente", original_name: "vente.pdf" },
    { id: "c", doc_label: "Permis de conduire", original_name: "permis.pdf" },
  ]
  const ids = idDocumentCandidates(docs).map((d) => d.id)
  assert.deepEqual(ids.sort(), ["a", "c"])
})

test("extractSignatureFromDocuments pulls the signature from an ID doc (mocked OCR)", async () => {
  const sigDataUri = `data:image/png;base64,${signatureBuf.toString("base64")}`
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      pages: [
        {
          index: 0,
          images: [
            { id: "img-0", top_left_x: 0, top_left_y: 0, bottom_right_x: 90, bottom_right_y: 120, image_base64: `data:image/png;base64,${photoBuf.toString("base64")}` },
            { id: "img-1", top_left_x: 0, top_left_y: 0, bottom_right_x: 90, bottom_right_y: 60, image_base64: sigDataUri },
          ],
        },
      ],
    }),
  })
  const out = await extractSignatureFromDocuments({
    documents: [{ id: "cni", doc_label: "Pièce d'identité", original_name: "cni.pdf", mime_type: "application/pdf", data: Buffer.from("%PDF-1.4 id") }],
    apiKey: "test-key",
    fetchImpl,
  })
  assert.ok(out.png, "a signature PNG should be returned")
  assert.equal(out.sourceDocumentId, "cni")
})

test("extractSignatureFromDocuments degrades gracefully without a key or ID doc", async () => {
  const noKey = await extractSignatureFromDocuments({ documents: [{ id: "x", doc_label: "Pièce d'identité" }], apiKey: "" })
  assert.equal(noKey.png, null)
  assert.match(noKey.warnings.join(" "), /MISTRAL_API_KEY/)

  const noId = await extractSignatureFromDocuments({ documents: [{ id: "y", doc_label: "Carte grise" }], apiKey: "k" })
  assert.equal(noId.png, null)
  assert.match(noId.warnings.join(" "), /identite/i)
})

test("generate.ts stamps the signature onto each form", () => {
  assert.match(generateSource, /prepareClientSignature/)
  assert.match(generateSource, /stampSignatureOnPdf\(bytes, signature\.png, placement\)/)
  assert.match(generateSource, /client-signature\.png/)
})
