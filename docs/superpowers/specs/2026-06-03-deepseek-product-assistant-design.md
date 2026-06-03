# DeepSeek Product Assistant Design

## Goal

Add a public-facing DeepSeek assistant that opens from the lower-right corner of the Bureau Immatriculation website and guides visitors toward the right Bureau Immatriculation product.

The assistant starts with:

> Bonjour, Je suis l'assistant IA de Bureau Immatriculation, merci d'expliquer votre besoin, je saurai vous guider.

The assistant is not a dossier-status tool. It is a product-selection assistant for visitors who are unsure whether they need carte grise, CPI WW, quitus fiscal, COC, duplicata, changement d'adresse, cession, declaration d'achat, FIV, succession, transformation, lever d'immobilisation, or permis support.

## Scope

This MVP includes:

- A floating chat widget on public pages, hidden from `/admin`.
- A server-side chat API route that calls DeepSeek with a product-routing prompt.
- A local anonymized knowledge base built from existing site product data and observed business workflows.
- Quick-reply prompts for frequent needs.
- Product recommendation cards with a short explanation and CTA.
- Safety rules that prevent the assistant from claiming official status, legal certainty, official tax prices, guarantees, or administrative validation.
- Analytics events for open, message sent, product recommended, and CTA clicked.

This MVP does not include:

- Live mailbox search during visitor conversations.
- Live customer order lookup in the public widget.
- Reading customer documents from the public widget.
- Automatic order creation from chat.
- Automatic email sending from chat.
- Admin-side dossier assistant.

## Data Strategy

The selected approach is Option A: an anonymized product knowledge base.

The assistant can learn from:

- Existing product and service configuration in the repository.
- Existing page copy and document lists.
- Existing pricing disclaimers and private-service positioning.
- Anonymized business patterns extracted from Hostinger email history.

The assistant must not include raw customer emails, names, phone numbers, addresses, vehicle registration numbers, VINs, attachments, or document text in its public prompt. Email-derived knowledge must be transformed into general rules before being used.

## Hostinger Email Findings

Hostinger IMAP is available through the existing mail configuration. The mailbox scan searched relevant folders in read-only mode and redacted personal data before analysis.

### Carte Grise Center Patterns

Observed workflows:

- For carte grise / changement de titulaire, the partner often replies with a tax or amount to pay after receiving the grouped dossier.
- The workflow can involve RIB/payment confirmation before final validation.
- After validation, the partner can send an accuse d'enregistrement, and the final document is expected to be sent through the normal administrative flow.
- For CPI WW, the partner can return a CPI WW document and an amount to settle.
- For foreign documents, especially when the document is in another language, missing technical fields can block WW processing.

Rules for the assistant:

- If the visitor says they bought a used vehicle in France and need the carte grise in their name, recommend `Carte grise / changement de titulaire`.
- If the visitor has an imported vehicle and needs to circulate quickly before definitive registration, recommend `CPI WW`.
- If a visitor mentions foreign documents that are incomplete or hard to read, warn that additional vehicle details may be needed, without promising eligibility.
- If a visitor asks about final taxes, say the assistant can guide the product choice but the final amount depends on dossier validation and official/tax components.

### Garage Culeux Patterns

Observed workflows:

- Declaration d'achat and cession dossiers often fail when the buyer name, buyer address, purchase date, or previous declaration chain is unclear.
- The partner may request the last declaration d'achat in the seller's name.
- A cession can be blocked if it has already been recorded.
- Low document legibility is a recurring blocker.
- Wrong purchase dates or false/inconsistent cession data are recurring blockers.

Rules for the assistant:

- If the visitor is a professional buying a vehicle for resale or stock, ask whether the vehicle is being bought by a professional and recommend `Declaration d'achat`.
- If the visitor is selling or declaring a sale to a buyer, recommend `Cession de vehicule`.
- For declaration d'achat, ask for seller continuity and whether the last DA or cession is available.
- For cession, emphasize that buyer identity, buyer address, vehicle identity, and sale date must be readable and coherent.
- If the visitor says a cession is already done, ask whether they need correction, follow-up, or another product rather than recommending a duplicate cession blindly.

## Product Routing Model

The assistant should classify each conversation into:

- `recommendedProduct`: one normalized product key.
- `confidence`: `high`, `medium`, or `low`.
- `reason`: short visitor-facing explanation.
- `questions`: remaining qualification questions when confidence is not high.
- `cta`: label and URL for the next step.
- `warnings`: compliance or uncertainty messages.

Expected product keys:

- `carte-grise`
- `cpi-ww`
- `quitus-fiscal`
- `carte-grise-finale-voiture-importee`
- `certificat-conformite-coc`
- `duplicata-carte-grise`
- `changement-adresse`
- `cession`
- `declaration-achat`
- `fiche-identification-vehicule`
- `succession-heritage`
- `transformation-2-5-places`
- `lever-immobilisation`
- `permis-de-conduire`
- `autre`

## Conversation Behavior

The assistant should:

- Start immediately with the required greeting.
- Ask one short question at a time when the user intent is unclear.
- Prefer product routing over long administrative explanations.
- Use plain French, short messages, and practical next steps.
- Offer quick choices such as:
  - `J'ai achete un vehicule`
  - `Vehicule importe`
  - `Carte grise perdue`
  - `Je vends un vehicule`
  - `Je suis professionnel auto`
  - `Je change d'adresse`
- Recommend a product only when enough context exists.
- Always keep manual/human review clear for sensitive cases.

The assistant must not:

- Claim to be ANTS, France Titres, SIV, government, or officially authorized unless a verified source is explicitly present.
- Invent administrative deadlines, legal requirements, official tax amounts, official price calculations, guarantees, review counts, or validation certainty.
- Ask visitors to upload private documents in the chat MVP.
- Display private mailbox/order/document data.

## UI Design

Use the UI UX Pro Max `Trust & Authority` direction:

- Professional navy and blue palette.
- White assistant panel with restrained shadow.
- No purple AI gradients.
- Lucide icons only.
- Clear focus states.
- Touch targets at least 44px.
- Animation duration 150-300ms and reduced-motion support.

Desktop behavior:

- Widget opens automatically at bottom right.
- The user can minimize or close it.
- It must not cover essential CTA content.
- Existing floating WhatsApp should be replaced, moved, or made secondary to avoid two competing bottom-right widgets.

Mobile behavior:

- Widget appears above the existing mobile sticky CTA.
- It must fit within the viewport width and avoid horizontal scrolling.
- The chat body should have a bounded height and internal scroll.

## Architecture

Proposed files:

- `lib/ai-product-assistant-knowledge.ts`
  - Exports product cards, routing rules, Hostinger-derived anonymized workflow rules, disclaimers, and allowed CTAs.
- `lib/deepseek-product-assistant.ts`
  - Builds the DeepSeek prompt, calls Chat Completions, validates JSON, and applies deterministic fallback routing.
- `app/api/product-assistant/route.ts`
  - Public POST endpoint with rate limiting and input length bounds.
- `components/product-assistant-widget.tsx`
  - Client widget UI, message state, quick replies, recommendation rendering.
- `scripts/verify-product-assistant.mjs`
  - Tests prompt guardrails, deterministic routing, response parsing, privacy restrictions, and known scenarios.

The route should send only:

- Recent user messages.
- Anonymized product knowledge base.
- Public product metadata.
- Compliance instructions.

The route should never send:

- Mailbox content.
- Customer records.
- Uploaded documents.
- Admin notes.
- Raw order data.

## DeepSeek Use

Use the existing DeepSeek Chat Completions style:

- `https://api.deepseek.com/chat/completions`
- `DEEPSEEK_API_KEY`
- Default model from `DEEPSEEK_MODEL` or `deepseek-v4-flash`
- `temperature: 0.2` or lower for routing consistency.
- `response_format: { type: "json_object" }`
- Prompt must explicitly request JSON.

DeepSeek output is not trusted blindly. The application should validate the product key and CTA against local allowlists.

## Error Handling

If DeepSeek is unavailable:

- Use deterministic keyword fallback for common cases.
- Show a short message offering products and WhatsApp/phone support.

If confidence is low:

- Ask a clarifying question instead of recommending a product.

If the user asks for dossier status:

- Explain that the public assistant cannot access private dossiers.
- Offer contact/WhatsApp or future authenticated follow-up flow.

## Compliance

The assistant is public-facing and can affect conversion and regulated administrative understanding.

Required guardrails:

- Private independent service positioning remains visible where relevant.
- No invented official status or government affiliation.
- No invented deadlines, tax calculations, ratings, or legal guarantees.
- Distinguish Bureau Immatriculation service fees from official taxes where price or payment is discussed.
- For specific legal/administrative edge cases, ask the user to contact a human advisor.

## Verification

Targeted verification:

- `node scripts/verify-product-assistant.mjs`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

Manual browser verification:

- Desktop: assistant opens bottom right, can minimize/close, sends message, renders recommendation.
- Mobile: assistant sits above sticky CTA, no overlap, no horizontal scroll.
- Admin: assistant hidden under `/admin`.
- Reduced motion: widget remains usable.

## Open Notes

- The current worktree has no database connection variable available, so order aggregates were not used in this spec.
- Hostinger mailbox findings were available and are included as anonymized workflow rules.
- If later order analytics access is provided, add a script that exports only aggregate product frequencies and common missing-document reasons.

