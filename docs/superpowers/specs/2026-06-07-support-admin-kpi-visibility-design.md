# Support admin KPI visibility

## Goal

Create `support@bureau-immatriculation.fr` with admin-like access while hiding only the dashboard KPI cards for paid order count and 30-day revenue.

## Current behavior

The admin account table stores `email`, `password_hash`, and `password_salt`. Login signs an admin session containing only the email. All authenticated admins see the same `/admin` dashboard, including the "Payees" KPI and "CA 30 jours" KPI.

## Requirements

- Seed `support@bureau-immatriculation.fr` with password `carte_immatri@2026`.
- Preserve the existing main admin account.
- Give support the same admin access and actions as the main admin.
- Hide only the dashboard KPI cards for:
  - paid order count
  - 30-day revenue
- Keep all other dashboard filters, order list rows, detail pages, and actions unchanged.

## Recommended approach

Add a role column to `admins`, defaulting to `admin`, and use `support` for the support account. Include the role in the signed admin session and expose a small permission helper such as `canViewDashboardFinancialKpis`.

This avoids hard-coding support behavior by email and keeps future role rules easy to extend.

## Data and auth design

- `ensureSchema()` and database init scripts add `admins.role TEXT NOT NULL DEFAULT 'admin'`.
- Existing admin rows are backfilled by the default.
- `scripts/seed-admin.mjs` seeds:
  - `contact@bureau-immatriculation.fr` with role `admin`
  - `support@bureau-immatriculation.fr` with role `support`
- Login selects `role` and signs it into the admin session.
- `requireAdminSession()` returns `email`, `role`, and `canViewDashboardFinancialKpis`.

## UI design

On `/admin`, render the existing KPI grid as-is for `admin`. For `support`, omit the "Payees" and "CA 30 jours" KPI cards. The page should not show placeholder cards for the hidden values.

## Testing and verification

- Add a focused verification script that checks:
  - schema setup includes the `admins.role` column
  - seed script creates the support account and assigns role `support`
  - login includes role in the session
  - dashboard conditionally hides the two KPI cards for support
- Run available project checks after implementation: targeted verification script, lint, and build.

## Out of scope

- Hiding per-order payment status or amounts outside the dashboard KPI cards.
- Restricting admin routes or write actions for support.
- Adding a role management UI.
