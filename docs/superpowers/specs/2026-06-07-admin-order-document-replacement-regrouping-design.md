# Admin order document replacement and regrouping

## Goal

Allow an admin to open an order, add a missing document, replace an existing document, and then regenerate the grouped PDF before sending the dossier to a partner.

## Current behavior

The admin order detail page has a Documents tab that lists `order_documents`, opens each file through `/api/documents/[id]`, downloads a raw ZIP, downloads a cached grouped PDF through `/api/admin/orders/[id]/grouped-pdf`, and sends the prepared grouped PDF through the partner-send route. `prepareOrderGroupedPdf(orderId)` returns the cached generated document unless called with `{ force: true }`.

## Requirements

- Admins can add a new document to an existing order from the Documents tab.
- Admins can replace an existing document from that document row.
- A replaced document disappears from the active document list and from future grouped PDFs. The replacement keeps the active row current rather than showing both old and new files.
- After an add or replace, the UI clearly prompts the admin to regenerate the grouped PDF before partner sending.
- Admins can force-regenerate the grouped PDF from the Documents tab.
- Activity history records document additions, replacements, and grouped PDF regeneration with the admin email and filename metadata.
- Existing document open/download, ZIP download, AI analysis, and partner send flows continue to work.

## Recommended approach

Use "replace in place" for document replacement. Adding a document inserts a new `order_documents` row. Replacing a document updates the existing row's `doc_label`, `original_name`, `mime_type`, `file_path`, clears `file_bytes`, and refreshes `uploaded_at`.

This keeps admin views, analysis queries, ZIP generation, and grouped PDF generation working with the existing active-document queries. It also avoids a schema migration for archived documents while satisfying the requirement that the old file disappears.

## UI design

In `components/admin/order-detail-workspace.tsx`, extend the Documents tab:

- Add an "Ajouter un document" compact form with a label input and file input.
- Add a "Remplacer" action on each document row with a file input and optional label reuse.
- Show upload/replace loading states and toast feedback.
- After a successful add or replace, refresh the route and show a stale-grouped-PDF notice when the grouped PDF was generated before the latest document upload.
- Add a "Regrouper a nouveau" action that calls the forced grouped PDF endpoint and refreshes the order detail.
- Keep "Envoyer le dossier" visible only when a grouped PDF exists, but make the stale notice prominent so the admin regenerates before sending.

## API design

Extend `/api/admin/orders/[id]/documents`:

- `POST`: accept multipart form data with `docLabel` and `file`, store the file using the existing upload storage convention, insert a new `order_documents` row, record `document_added`, and revalidate `/admin` and `/admin/orders/[id]`.
- `PATCH`: accept multipart form data with `documentId`, optional `docLabel`, and `file`, verify the document belongs to the order, store the replacement file, update that row, record `document_replaced`, and revalidate admin paths.

Add or extend `/api/admin/orders/[id]/grouped-pdf`:

- Keep `GET` as the download behavior.
- Add `POST` to call `prepareOrderGroupedPdf(orderId, { force: true })`, record `grouped_pdf_regenerated`, revalidate admin paths, and return grouped PDF metadata as JSON.

## Data flow

1. Admin uploads or replaces a file in the Documents tab.
2. The API stores the file under the existing order upload directory and writes the active `order_documents` row.
3. The order detail page refreshes and receives the updated documents list.
4. If the current grouped PDF is older than the newest document upload, the UI asks the admin to regenerate.
5. Admin clicks "Regrouper a nouveau".
6. The grouped PDF is rebuilt from current active `order_documents`.
7. Partner send uses the regenerated grouped PDF already stored in `order_generated_documents`.

## Error handling

- Missing file, missing label on add, invalid document id, non-owned document id, unknown order, and unauthenticated admin requests return JSON errors.
- Upload storage or validation errors are surfaced in destructive toasts.
- Grouped PDF regeneration errors preserve the existing generated PDF if one exists and show the backend error.

## Testing and verification

- Add a route-level verification script or focused tests that assert the admin document route contains add and replace handlers, records activity, and uses existing storage helpers.
- Add a grouped PDF verification that forced regeneration calls `prepareOrderGroupedPdf` with `{ force: true }` and records activity.
- Run available project checks after implementation: lint, typecheck if available, build, and relevant existing verification scripts such as `scripts/verify-pdf-grouping.mjs`.

## Out of scope

- Soft-archiving old document versions.
- Deleting physical old files immediately after replacement.
- Changing customer-side upload behavior.
- Automatically sending the dossier after regeneration.
