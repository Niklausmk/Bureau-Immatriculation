# Document Upload Camera-Friendly Support Design

Date: 2026-05-30

## Objective

Improve the product/order form document upload experience so users on mobile understand that they can add a document from the native picker, including taking a picture when their browser and device offer that option.

The selected direction is option A: keep one upload action per document slot. The action should stay simple and let the device/browser offer camera, photo library, and file choices.

## Context

The current order form renders document upload cards in `components/order-form-provider.tsx`.

Each card uses a hidden `<input type="file">` and a visible label/card. Clicking the card opens the browser file picker. Current copy says `Ajouter un fichier`, which can feel desktop-first and does not clearly signal that a phone photo is acceptable.

Regular order document uploads already support common photo formats, including HEIC/HEIF. COC-specific document slots are currently stricter in the frontend and server-side rules, accepting only PDF, JPG/JPEG, and PNG. This creates a mobile mismatch for iPhone users, because the native camera may produce HEIC.

For COC, the intended policy is PDF plus supported image/photo formats. ZIP remains allowed for regular non-COC uploads, but is excluded from COC slots because supplier-facing COC documents should stay directly viewable.

## Form Health And Friction Index

Estimated score: 76/100, usable with friction.

- Field Necessity and Efficiency: 27/30. The document slots are tied to required dossier pieces.
- Value-Effort Balance: 15/20. Uploading documents is necessary, but the mobile effort can feel higher than it is.
- Cognitive Load and Clarity: 14/20. `Ajouter un fichier` is functional but not phone-native.
- Error Handling and Recovery: 12/15. Invalid formats and missing documents are handled with toasts and submit errors.
- Trust and Friction Reduction: 8/10. The form explains secure payment and document handling enough for this change.
- Mobile Usability: 3/5. Touch targets exist, but the upload cue should better support phone use.

Primary bottleneck: users may not realize they can photograph a document from the upload picker.

## Scope

In scope:

- Update upload card copy from file-only language to document/photo-friendly language.
- Make the file input accept list consistent with phone-photo workflows.
- Update COC upload rules so COC slots accept PDF plus the same safe image formats already supported by stored upload validation, excluding ZIP.
- Keep one upload action per document slot.
- Preserve current required-document validation, selected-file display, upload size limits, autosave scheduling, and submit behavior.

Out of scope:

- Adding separate `Prendre une photo` and `Choisir un fichier` buttons.
- Adding an in-browser camera capture flow with live preview.
- Changing supplier logic, COC pricing, payment, emails, admin workflow, or official/legal copy.
- Making unsupported administrative claims.

## User Experience

Each document slot remains a single tappable card.

Default state copy should become:

```text
Ajouter un document
```

Supporting hint for regular upload slots:

```text
Photo, PDF ou fichier accepte
```

Supporting hint for COC upload slots after validation alignment:

```text
Photo, PDF ou fichier accepte
```

Selected state remains focused on the filename and file size. The existing `Fichier pret` wording can remain, or become `Document pret` for consistency.

On mobile, tapping the card should open the native picker. Depending on device/browser, users may see options such as camera, photo library, or files. The site should not promise a custom camera interface.

## Technical Design

### Frontend upload inputs

Use a shared helper for each document slot's `accept` value so regular and COC slots do not drift.

Regular documents should continue using `ORDER_UPLOAD_ACCEPT`.

COC documents should use a named COC accept constant that includes PDF and supported image/photo formats, but excludes ZIP. The selected design updates COC to support phone-photo formats without allowing archive uploads in COC slots.

Do not add `capture` by default. Using `capture` can force a camera flow on some mobile browsers and hide the file/photo-library path, which conflicts with option A.

### Frontend validation

`handleFileChange` and submit-time validation should rely on the same format expectations. COC-specific submit validation should no longer reject HEIC/HEIF/WEBP/AVIF/TIFF/BMP, but should continue rejecting ZIP for COC slots.

Recommended implementation: define a COC upload accept/validation policy next to the upload constants and use it in both UI and validation.

### Server validation

`lib/order-processing.ts` currently exposes `isAllowedCocMimeType`, used by `app/api/orders/route.ts`.

Update this COC MIME policy to include the same safe uploaded image MIME types already supported by `lib/upload-validation.ts`:

- `application/pdf`
- `image/jpeg`
- `image/png`
- `image/webp`
- `image/avif`
- `image/tiff`
- `image/bmp`
- `image/heic`
- `image/heif`

ZIP remains excluded for COC-specific supplier documents. Regular non-COC uploads can keep ZIP support.

### Compliance

This change does not add official claims, ANTS/France Titres claims, administrative deadlines, prices, ratings, or legal requirements.

The private independent service positioning is unchanged.

## Error Handling

Invalid file format errors should remain human-readable and specific.

The COC error message should say:

```text
Formats acceptes pour le COC: PDF, JPG, JPEG, PNG, HEIC, HEIF, WEBP, AVIF, TIFF, BMP.
```

## Testing

Run after implementation:

```powershell
npx tsc --noEmit
npm run lint
npm run build
```

Manual checks:

- Open a normal order form and confirm upload cards say `Ajouter un document`.
- Open a COC-related order form and confirm COC upload cards use the same clear upload copy.
- Select a PDF in a regular slot and confirm selected-file display works.
- Select a JPG/PNG in a COC slot and confirm it is accepted.
- Select a HEIC/HEIF sample in a COC slot if available and confirm frontend validation accepts it.
- Submit validation still blocks missing required documents.
- Total upload size limit remains unchanged.

## Open Decision Resolved

The user selected one combined upload action, option A.

The user also requested that COC uploads be updated to support phone-photo formats rather than staying stricter.
