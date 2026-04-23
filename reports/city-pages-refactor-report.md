# City Pages Refactor Report

## Archive
- Previous live city-page implementation archived in `.codex-backups/city-pages-20260408-pre-refactor`.

## Main Issues Fixed
- Replaced cloned city-page metadata and fake `LocalBusiness` blocks with one reusable city-page template and shared metadata helpers.
- Removed fake local-address patterns such as generic center-city wording and fake contact sections on pages without a verified address.
- Restricted internal linking to existing destination pages only: `/carte-grise`, `/services`, `/certificat-provisoire`, `/vehicules-importes`, `/guide`, and `/contact`.
- Removed footer pollution from unrelated city/location references and normalized the shared business identity to `Bureau Immatriculation`.
- Added visible FAQ, nearby-towns context, trust messaging, documents guidance, and a city-specific "comment faire" section for every existing city page.
- Added `BreadcrumbList`, `Organization`, and `FAQPage` schema helpers driven by one shared config.

## Verified Office Pages
- Amiens
- Annecy
- Avignon
- Bayonne
- Besancon
- Bordeaux
- Cergy
- Clermont-Ferrand
- Le Havre
- Le Mans
- Lille
- Lyon
- Marne-la-Vallee
- Meaux
- Nancy
- Nantes
- Reims
- Rennes
- Rouen
- Strasbourg
- Toulouse
- Tours
- Versailles

## Online-First Pages Without Published Maps Address Yet
- Bourges
- Dijon
- La Rochelle
- Limoges
- Metz
- Orleans
- Plaisir

## Deliverables
- Reusable city-page template: `components/carte-grise-city-page.tsx`
- Shared city config: `lib/carte-grise-city-pages.json`
- Config helpers and schema builders: `lib/carte-grise-city-page-config.ts`
- Fully rewritten example page path: `app/carte-grise-lyon/page.tsx`
- Validation script: `scripts/validate-city-pages.mjs`

## Validation Targets
- Duplicate title, H1, and intro detection
- Missing nearby towns
- Missing city-specific FAQ template
- Footer/entity consistency
- Leftover fake-office wording
- Unrelated city-link pollution in shared files
