# Document Upload Camera-Friendly Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make order-form document uploads feel camera-friendly on mobile while allowing COC document slots to accept phone-photo image formats and continue rejecting ZIP archives.

**Architecture:** Add a shared COC upload policy in `lib/upload-formats.ts`, then consume it from the order form and the order upload API. Keep the existing one-card-per-document UI and native file picker behavior; do not add a custom camera flow or the `capture` attribute.

**Tech Stack:** Next.js App Router, React client component, TypeScript, Node verification script, existing Busboy upload route.

---

## File Structure

- Create: `scripts/verify-upload-camera-support.mjs`
  - Source-level regression check for COC upload policy, UI copy, and API error wiring.
- Modify: `lib/upload-formats.ts`
  - Own the regular upload policy and the new COC-specific upload policy.
- Modify: `lib/order-processing.ts`
  - Keep `isAllowedCocMimeType` as the server-facing COC policy function, backed by the shared upload-format helper.
- Modify: `app/api/orders/route.ts`
  - Use the shared COC formats label in the server error message.
- Modify: `components/order-form-provider.tsx`
  - Use the shared COC accept list and validation helper.
  - Change upload copy from file-first to document/photo-friendly wording.
  - Preserve existing required-document, file-size, selected-file, autosave, and submit behavior.

## Task 1: Add A Failing Upload Policy Verification Script

**Files:**
- Create: `scripts/verify-upload-camera-support.mjs`

- [ ] **Step 1: Create the verification script**

Add this file exactly:

```js
import { readFileSync } from "node:fs"

const files = {
  uploadFormats: readFileSync("lib/upload-formats.ts", "utf8"),
  orderProcessing: readFileSync("lib/order-processing.ts", "utf8"),
  ordersRoute: readFileSync("app/api/orders/route.ts", "utf8"),
  orderFormProvider: readFileSync("components/order-form-provider.tsx", "utf8"),
}

const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

function getStringConstant(source, name) {
  const match = source.match(new RegExp(`export const ${name} = "([^"]+)"`))
  return match?.[1] || ""
}

const cocAccept = getStringConstant(files.uploadFormats, "COC_UPLOAD_ACCEPT")
const cocFormatsLabel = getStringConstant(files.uploadFormats, "COC_UPLOAD_FORMATS_LABEL")

for (const token of [".pdf", ".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp", ".avif", ".tif", ".tiff", ".bmp"]) {
  assert(cocAccept.includes(token), `COC_UPLOAD_ACCEPT should include ${token}`)
}

assert(!cocAccept.includes(".zip"), "COC_UPLOAD_ACCEPT should not include .zip")

for (const token of ["PDF", "JPG", "JPEG", "PNG", "HEIC", "HEIF", "WEBP", "AVIF", "TIFF", "BMP"]) {
  assert(cocFormatsLabel.includes(token), `COC_UPLOAD_FORMATS_LABEL should include ${token}`)
}

assert(!cocFormatsLabel.includes("ZIP"), "COC_UPLOAD_FORMATS_LABEL should not include ZIP")
assert(files.uploadFormats.includes("export function validateSelectedCocUploadFile"), "Missing validateSelectedCocUploadFile export")
assert(files.uploadFormats.includes("export function isSupportedCocUploadMimeType"), "Missing isSupportedCocUploadMimeType export")
assert(files.orderProcessing.includes("isSupportedCocUploadMimeType"), "order-processing should use the shared COC MIME helper")
assert(!files.orderProcessing.includes('return mimeType === "application/pdf" || mimeType === "image/jpeg" || mimeType === "image/png"'), "Old COC MIME-only whitelist should be removed")
assert(files.ordersRoute.includes("COC_UPLOAD_FORMATS_LABEL"), "orders route should use the shared COC formats label")
assert(!files.ordersRoute.includes("Formats acceptés pour le COC: PDF, JPG, JPEG, PNG."), "Old COC API error should be removed")
assert(files.orderFormProvider.includes("COC_UPLOAD_ACCEPT"), "order form should use COC_UPLOAD_ACCEPT")
assert(files.orderFormProvider.includes("validateSelectedCocUploadFile"), "order form should use COC-specific selected-file validation")
assert(!files.orderFormProvider.includes('accept={doc.name.startsWith("coc_") ? ".pdf,.jpg,.jpeg,.png" : ORDER_UPLOAD_ACCEPT}'), "Hard-coded COC accept list should be removed")
assert(!files.orderFormProvider.includes("Ajouter un fichier"), "Upload copy should use document-friendly wording")
assert(!files.orderFormProvider.includes("Fichier prêt"), "Selected copy should say Document prêt")
assert(!/<input[\s\S]{0,280}\bcapture\b/.test(files.orderFormProvider), "Upload inputs should not add capture")

if (failures.length > 0) {
  console.error("Upload camera support verification failed:")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("Upload camera support verification passed.")
```

- [ ] **Step 2: Run the script and confirm it fails before implementation**

Run:

```powershell
node scripts/verify-upload-camera-support.mjs
```

Expected: FAIL, with messages about missing `COC_UPLOAD_ACCEPT`, missing `validateSelectedCocUploadFile`, old COC format copy, and old `Ajouter un fichier` wording.

- [ ] **Step 3: Commit the failing verification script**

Run:

```powershell
git add scripts/verify-upload-camera-support.mjs
git commit -m "test: add upload camera support verification"
```

## Task 2: Add Shared COC Upload Format Policy

**Files:**
- Modify: `lib/upload-formats.ts`
- Test: `scripts/verify-upload-camera-support.mjs`

- [ ] **Step 1: Add COC-specific extension and MIME constants**

In `lib/upload-formats.ts`, after `ALLOWED_UPLOAD_MIME_TYPES`, add:

```ts
const COC_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".heic",
  ".heif",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
  ".bmp",
])

const COC_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/avif",
  "image/tiff",
  "image/bmp",
  "image/x-ms-bmp",
])
```

- [ ] **Step 2: Export COC accept and label constants**

In `lib/upload-formats.ts`, after the existing `ORDER_UPLOAD_FORMATS_LABEL` export, add:

```ts
export const COC_UPLOAD_ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,.avif,.tif,.tiff,.bmp"
export const COC_UPLOAD_FORMATS_LABEL = "PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, TIFF, BMP"
```

- [ ] **Step 3: Export COC policy helpers**

In `lib/upload-formats.ts`, after `isSupportedUploadMimeType`, add:

```ts
export function isSupportedCocUploadExtension(name: string) {
  return COC_UPLOAD_EXTENSIONS.has(getUploadFileExtension(name))
}

export function isSupportedCocUploadMimeType(mimeType: string) {
  return COC_UPLOAD_MIME_TYPES.has(mimeType.trim().toLowerCase())
}
```

- [ ] **Step 4: Export COC selected-file validation**

In `lib/upload-formats.ts`, after `validateSelectedUploadFile`, add:

```ts
export function validateSelectedCocUploadFile(file: File) {
  if (file.size <= 0) {
    return "Le fichier sélectionné est vide."
  }

  if (!isSupportedCocUploadExtension(file.name)) {
    return `Formats acceptés pour le COC: ${COC_UPLOAD_FORMATS_LABEL}.`
  }

  if (file.type && !isSupportedCocUploadMimeType(file.type)) {
    return `Le format détecté n'est pas pris en charge pour le COC. Formats acceptés: ${COC_UPLOAD_FORMATS_LABEL}.`
  }

  return null
}
```

- [ ] **Step 5: Run the verification script**

Run:

```powershell
node scripts/verify-upload-camera-support.mjs
```

Expected: still FAIL, because the server route and order form are not wired yet. The upload-format-specific failures should be gone.

## Task 3: Wire COC Policy Into Server Validation

**Files:**
- Modify: `lib/order-processing.ts`
- Modify: `app/api/orders/route.ts`
- Test: `scripts/verify-upload-camera-support.mjs`

- [ ] **Step 1: Import the shared COC MIME helper**

In `lib/order-processing.ts`, add this import near the existing upload validation import:

```ts
import { isSupportedCocUploadMimeType } from "@/lib/upload-formats"
```

- [ ] **Step 2: Replace the hard-coded COC MIME whitelist**

In `lib/order-processing.ts`, replace:

```ts
export function isAllowedCocMimeType(mimeType: string) {
  return mimeType === "application/pdf" || mimeType === "image/jpeg" || mimeType === "image/png"
}
```

with:

```ts
export function isAllowedCocMimeType(mimeType: string) {
  return isSupportedCocUploadMimeType(mimeType)
}
```

- [ ] **Step 3: Import the shared COC formats label in the order route**

In `app/api/orders/route.ts`, add this import after the existing upload validation import:

```ts
import { COC_UPLOAD_FORMATS_LABEL } from "@/lib/upload-formats"
```

- [ ] **Step 4: Replace the COC API error message**

In `app/api/orders/route.ts`, replace:

```ts
throw new Error("Formats acceptés pour le COC: PDF, JPG, JPEG, PNG.")
```

with:

```ts
throw new Error(`Formats acceptés pour le COC: ${COC_UPLOAD_FORMATS_LABEL}.`)
```

- [ ] **Step 5: Run the verification script**

Run:

```powershell
node scripts/verify-upload-camera-support.mjs
```

Expected: still FAIL, because the order form is not wired yet. The server-specific failures should be gone.

## Task 4: Update Order Form Upload UX And Validation

**Files:**
- Modify: `components/order-form-provider.tsx`
- Test: `scripts/verify-upload-camera-support.mjs`

- [ ] **Step 1: Update upload-format imports**

In `components/order-form-provider.tsx`, replace:

```ts
import { ORDER_UPLOAD_ACCEPT, validateSelectedUploadFile } from "@/lib/upload-formats"
```

with:

```ts
import {
  COC_UPLOAD_ACCEPT,
  ORDER_UPLOAD_ACCEPT,
  ORDER_UPLOAD_FORMATS_LABEL,
  validateSelectedCocUploadFile,
  validateSelectedUploadFile,
} from "@/lib/upload-formats"
```

- [ ] **Step 2: Add local helpers for document upload policy**

In `components/order-form-provider.tsx`, add these helpers near `summarizeSelectedUploads`:

```ts
function isCocUploadDocumentKey(name: string) {
  return name.startsWith("coc_")
}

function getDocumentUploadAccept(name: string) {
  return isCocUploadDocumentKey(name) ? COC_UPLOAD_ACCEPT : ORDER_UPLOAD_ACCEPT
}

function validateSelectedDocumentUploadFile(name: string, file: File) {
  return isCocUploadDocumentKey(name) ? validateSelectedCocUploadFile(file) : validateSelectedUploadFile(file)
}
```

- [ ] **Step 3: Use the local validator in `handleFileChange`**

In `components/order-form-provider.tsx`, inside `handleFileChange`, replace:

```ts
const validationError = validateSelectedUploadFile(file)
```

with:

```ts
const validationError = validateSelectedDocumentUploadFile(name, file)
```

- [ ] **Step 4: Use the local validator during submit**

In `components/order-form-provider.tsx`, inside the submit loop over `docsByService`, replace:

```ts
const validationError = validateSelectedUploadFile(file)
```

with:

```ts
const validationError = validateSelectedDocumentUploadFile(doc.name, file)
```

- [ ] **Step 5: Remove the old COC MIME check from submit-time validation**

In `components/order-form-provider.tsx`, remove this block from the COC submit validation:

```ts
if (file.type && !["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
  toast({
    title: `Format invalide: ${doc.label}`,
    description: "Formats acceptés pour le COC: PDF, JPG, JPEG, PNG.",
    variant: "destructive",
  })
  return
}
```

Keep the existing COC size check:

```ts
if (file.size > 10 * 1024 * 1024) {
  toast({
    title: `Document trop volumineux: ${doc.label}`,
    description: "Chaque document COC doit faire 10 Mo maximum.",
    variant: "destructive",
  })
  return
}
```

- [ ] **Step 6: Update document metadata hints**

In `getDocumentMeta`, replace the COC hint:

```ts
return { icon: FileCheck2, hint: "PDF, JPG ou PNG - 10 Mo max" }
```

with:

```ts
return { icon: FileCheck2, hint: "Photo ou PDF - 10 Mo max" }
```

- [ ] **Step 7: Update the documents section format hint**

In the `Documents requis` section, replace:

```tsx
Formats acceptés: PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, ZIP.
```

with:

```tsx
Photos, PDF et fichiers acceptés: {ORDER_UPLOAD_FORMATS_LABEL}. COC: ZIP exclu.
```

- [ ] **Step 8: Use the shared accept helper in grouped upload slots**

In grouped document slot inputs, replace:

```tsx
accept={doc.name.startsWith("coc_") ? ".pdf,.jpg,.jpeg,.png" : ORDER_UPLOAD_ACCEPT}
```

with:

```tsx
accept={getDocumentUploadAccept(doc.name)}
```

- [ ] **Step 9: Use the shared accept helper in single upload cards**

In single document card inputs, replace:

```tsx
accept={doc.name.startsWith("coc_") ? ".pdf,.jpg,.jpeg,.png" : ORDER_UPLOAD_ACCEPT}
```

with:

```tsx
accept={getDocumentUploadAccept(doc.name)}
```

- [ ] **Step 10: Change grouped slot empty-state copy**

In grouped document slots, replace:

```tsx
<p className="mt-2 text-[11px] leading-4 text-slate-500">Ajouter un fichier</p>
```

with:

```tsx
<p className="mt-2 text-[11px] leading-4 text-slate-500">Ajouter un document</p>
```

- [ ] **Step 11: Change single-card CTA copy**

In single document cards, replace:

```tsx
{selectedFiles[doc.name] ? "Fichier prêt" : "Ajouter un fichier"}
```

with:

```tsx
{selectedFiles[doc.name] ? "Document prêt" : "Ajouter un document"}
```

- [ ] **Step 12: Run the verification script**

Run:

```powershell
node scripts/verify-upload-camera-support.mjs
```

Expected: PASS with `Upload camera support verification passed.`

## Task 5: Full Verification And Manual QA

**Files:**
- Test: `scripts/verify-upload-camera-support.mjs`
- Verify: existing Next.js app

- [ ] **Step 1: Run source-level verification**

Run:

```powershell
node scripts/verify-upload-camera-support.mjs
```

Expected: PASS with `Upload camera support verification passed.`

- [ ] **Step 2: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no TypeScript errors.

- [ ] **Step 3: Run lint**

Run:

```powershell
npm run lint
```

Expected: no lint errors. If the repository's Next lint command is unavailable or deprecated, record the exact output before continuing.

- [ ] **Step 4: Run build**

Run:

```powershell
npm run build
```

Expected: successful Next.js production build.

- [ ] **Step 5: Start the local dev server**

Run:

```powershell
npm run dev
```

Expected: local URL such as `http://localhost:3000` or the next available port.

- [ ] **Step 6: Verify the order form in the browser**

Open the local site and confirm:

- A normal service order form shows `Ajouter un document`.
- A COC service order form shows `Ajouter un document`.
- No upload input includes a `capture` attribute.
- COC upload inputs include HEIC/HEIF/WEBP/AVIF/TIFF/BMP extensions in their `accept` attribute and do not include ZIP.
- Regular upload inputs still include ZIP.
- Missing required documents still trigger the existing missing-document error.
- Selecting a JPG or PNG in a COC slot is accepted.
- Selecting a HEIC or HEIF sample in a COC slot is accepted if a local sample is available.

- [ ] **Step 7: Commit the implementation**

Run:

```powershell
git add lib/upload-formats.ts lib/order-processing.ts app/api/orders/route.ts components/order-form-provider.tsx scripts/verify-upload-camera-support.mjs
git commit -m "feat: support camera-friendly document uploads"
```
