# Mistral OCR extraction + CERFA autofill

Date: 2026-06-25

## Objectif

Optimiser le pipeline documentaire des commandes payées (notamment CPI WW / véhicules importés) :

1. **Extraction enrichie** des documents client (carte grise même étrangère, contrôle technique, pièce d'identité, justificatif de domicile, attestation de vente, quitus) via **Mistral OCR 4**, avec extraction structurée en un seul appel par document.
2. **Pré-remplissage automatique** des CERFA officiels **13750** (demande de certificat d'immatriculation) et **13757** (mandat) à partir des données extraites + de la commande.

Tout reste **revu par un humain** : les formulaires générés restent éditables, l'admin vérifie avant envoi au partenaire d'immatriculation.

## Avant / après

- **Avant** : `upload → Tesseract OCR → texte → DeepSeek (≈7 champs)` — uniquement de la *vérification* (checklist + email « documents manquants »). Le partenaire ressaisissait tout à la main.
- **Après** : `upload → Mistral OCR + schéma JSON → champs structurés (+confiance) → validation déterministe → checklist/email ET CERFA 13750 + 13757 pré-remplis.`

## Architecture

### Extraction (`lib/mistral-document-extraction.js` + `.d.ts`)
- Appelle `POST https://api.mistral.ai/v1/ocr` (`mistral-ocr-latest`) avec `document_annotation_format` (schéma JSON) : OCR **et** extraction structurée en un appel par document.
- PDF → chunk `document_url` (base64) ; images → `image_url` ; HEIC/HEIF transcodés en PNG via sharp.
- **Fusion multi-documents** : chaque document est annoté séparément puis fusionné. Les champs personne sont résolus par **source** (voir ci-dessous), les champs véhicule par meilleure confiance.
- Champs extraits : acheteur (nom, adresse, date/lieu de naissance, sexe), vendeur, véhicule (VIN E, immat A, marque D.1, dénomination D.3, type/variante/version D.2, genre J.1, couleur, 1ʳᵉ immat B, date du certificat actuel, n° de formule, énergie P.3, puissance P.6), contrôle technique, transaction (date d'achat), présence des pièces.

### Règle métier clé : acheteur ≠ vendeur
Sur un import, le **titulaire de la carte grise est le VENDEUR**. L'**acheteur** (nouveau titulaire) provient de la **pièce d'identité / permis / justificatif de domicile**. La fusion applique une **priorité par source** (`BUYER_NAME_PRIORITY`, `BUYER_ADDRESS_PRIORITY`) pour ne jamais mettre le vendeur à la place de l'acheteur.

### Validation déterministe (`lib/document-validation.js` + `.d.ts`)
Indépendante du modèle : VIN (ISO 3779 — le chiffre de contrôle est un **drapeau souple** car souvent absent sur les VIN UE), plaques FR (SIV / **WW transit** / FNI), code postal, dates (date réelle, pas dans le futur). Alimente les drapeaux `needs_review`.

### Intégration (`lib/order-document-analysis.ts`)
- Sélecteur de provider via **`DOCUMENT_EXTRACTION_PROVIDER` = `mistral` | `deepseek`** (par défaut `mistral` si `MISTRAL_API_KEY` est défini, sinon legacy). C'est le **levier coût/qualité** : repasser à `deepseek` annule le changement instantanément.
- Le résultat conserve les branches enrichies (`vehicleDetails`, `seller`, `transaction`, infos acheteur) ; `applyDocumentAnalysisHints` recalcule la checklist / l'email / la date de CT par-dessus.
- DeepSeek reste comme **fallback** et pour l'assistant produit public (inchangé).

### Autofill CERFA (`lib/cerfa/`)
- `fill.js` — remplisseur AcroForm générique (text/checkbox/radio/dropdown). Les formulaires restent **éditables** (non aplatis).
- `field-maps.js` — `buildCerfaContext(order, extraction, company)` puis `buildMandatFields` / `buildDemandeImmatFields`. **Personne depuis la commande** (fiable, saisie client) ; **véhicule depuis l'extraction** ; **mandataire depuis le gabarit** (constante pré-remplie).
- `templates/` — gabarits CERFA officiels (13750\*05, 13757\*03).

#### Points de mapping vérifiés (13750)
- Cases en haut : opération « **Certificat** » (valeur radio `1`) pour une immatriculation/import.
- Ligne véhicule : `Vehiculenumeroimmaactuel`=A, `Jour1`=date d'achat, `Jour2`=date du certificat actuel (I), `Jour3`=date 1ʳᵉ immat (B), `Newformatimma`=n° de formule.
- Bloc titulaire : `Gender` (H/F), `Jour4`=né(e) le, `CityName1`=né(e) à.
- **Champs date = 8 cellules → format `DDMMYYYY` (8 chiffres)** ; pdf-lib applique le `maxLength`.
- **Gabarit MANDAT pré-rempli** : mandataire = « SAND SERVICES » + SIRET + « DEMANDE DE CERTIFICAT » → **non écrasés**.

## Signature
Pipeline prouvé : extraction d'une région signature via Mistral OCR → fond rendu transparent (sharp) → apposée dans la case signature du CERFA (pdf-lib `drawImage`). Source de la signature = la **CNI** du client. À cadrer : isolation fiable de la signature du titulaire + coordonnées exactes des cases (par formulaire).

## Configuration
- `MISTRAL_API_KEY` (la clé reste dans `.env.local`, non versionnée).
- `DOCUMENT_EXTRACTION_PROVIDER` (`mistral` par défaut si la clé est présente).
- `MISTRAL_OCR_MODEL` (optionnel, défaut `mistral-ocr-latest`).

## Coût
Mistral OCR ≈ 1 $/1000 pages (OCR simple), tarif « annoté » supérieur en mode extraction structurée. En pratique ≈ **0,01–0,05 $ par dossier** (~38 s sur l'exemple réel).

## Tests / vérification
- `node --test scripts/verify-mistral-extraction.mjs` (extraction, fusion, validation, e2e mocké — sans clé)
- `node --test scripts/verify-cerfa-autofill.mjs` (maps + remplissage réel des gabarits)
- `node scripts/benchmark-mistral-extraction.mjs <docs…>` (benchmark réel, nécessite la clé)
- `node scripts/demo-cerfa-fill.mjs` (démo de remplissage, données fictives)

## Hors périmètre (suites)
- Génération serveur par commande + stockage `order_generated_documents` + UI admin (bouton « Générer les CERFA pré-remplis »).
- Capture/sourcing fiable de la signature et coordonnées finales des cases.
- Extraction DOB/lieu/sexe : fiable depuis une CNI ; le permis seul est moins fiable.
