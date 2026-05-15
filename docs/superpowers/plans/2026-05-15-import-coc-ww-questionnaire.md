# Import COC / WW Questionnaire Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the COC / WW import questions in the Quitus fiscal and Carte grise définitive forms using the approved guided mini-diagnostic layout.

**Architecture:** Keep the current form state and server fields unchanged. Replace only the visual block in `components/order-form-provider.tsx` and add small local presentational helpers in the same file so the existing submit and validation flow continues to work.

**Tech Stack:** Next.js App Router, React client component, Tailwind CSS, TypeScript.

---

### Task 1: Replace Import Questions UI

**Files:**
- Modify: `components/order-form-provider.tsx`

- [ ] **Step 1: Replace the current `isImportBundleOrder` block**

Find the block that starts with:

```tsx
{isImportBundleOrder ? (
  <div className="mb-8 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
```

Replace it with a guided section titled `Préparer mon dossier import`.

- [ ] **Step 2: Keep existing state writes**

The new UI must continue to call:

```tsx
setHasExistingCoc("oui")
setHasExistingCoc("non")
setHasExistingWw("oui")
setHasExistingWw("non")
setWantsBundledWw("oui")
setWantsBundledWw("non")
```

- [ ] **Step 3: Add a visible summary inside the section**

Render a small summary panel showing selected COC and WW status:

```tsx
COC: fourni / à demander / en attente
WW: fourni / ajouté à 90 € TTC / non demandé / en attente
```

### Task 2: Add Local Presentation Helpers

**Files:**
- Modify: `components/order-form-provider.tsx`

- [ ] **Step 1: Add `ImportDiagnosticStep`**

Add a helper near `FormField` and `BinaryChoiceButton` that renders a numbered step with title, description, and children.

- [ ] **Step 2: Add `ImportChoiceCard`**

Add a helper that renders the card-style radio choice with a title and description while preserving `role="radio"` and `aria-checked`.

- [ ] **Step 3: Add `ImportStatusPill`**

Add a helper for the compact summary lines.

### Task 3: Verify Behavior

**Files:**
- Test: existing TypeScript and service verification scripts

- [ ] **Step 1: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no TypeScript errors.

- [ ] **Step 2: Run service checks**

Run:

```powershell
node scripts/verify-coc-service.mjs
node scripts/verify-coc-pricing.mjs
```

Expected: both scripts pass.

- [ ] **Step 3: Verify locally**

Open the local app, start a `Quitus fiscal` order and a `Carte grise définitive` order, and confirm:

- COC choices appear in the guided step;
- WW choices appear with the correct wording for each service;
- choosing COC `Non` reveals the COC vehicle fields;
- choosing WW add-on keeps the `90 € TTC` wording visible.
