# Redesign du questionnaire import COC / WW

Date: 2026-05-15

## Objectif

Améliorer le bloc de questions import dans les formulaires `Quitus fiscal` et `Carte grise définitive`, afin que l'utilisateur comprenne clairement s'il doit fournir ou commander avec Bureau Immatriculation :

- le COC - Certificat de conformité ;
- le WW - Immatriculation provisoire.

Le redesign choisi est l'option B : un mini diagnostic import, plus guidé et pédagogique que le bloc actuel, sans être trop commercial.

## Périmètre

Le changement concerne uniquement l'interface du formulaire client dans `components/order-form-provider.tsx`.

La logique métier existante reste conservée :

- le COC est demandé ou fourni selon `import_has_coc` ;
- le WW est fourni ou ajouté selon `import_has_ww` et `import_wants_ww_bundle` ;
- le prix du WW additionnel reste `90 € TTC` ;
- le prix COC reste recalculé par le moteur COC existant ;
- la validation serveur dans `lib/order-processing.ts` reste source de vérité.

## Expérience Utilisateur

Le bloc actuel `Documents import` devient une section plus claire intitulée :

> Préparer mon dossier import

Cette section apparaît uniquement pour :

- `Quitus fiscal` ;
- `Carte grise définitive`.

Elle contient deux étapes visuelles.

## Étape 1 : COC - Certificat de conformité

Question affichée :

> Avez-vous déjà le COC - Certificat de conformité ?

Choix possibles :

- `Oui, je l'ai déjà`
  - Le formulaire demandera ensuite le document `COC - Certificat de conformité` dans la section documents.

- `Non, le demander avec Bureau Immatriculation`
  - Le formulaire affiche les champs COC déjà existants :
    - marque ;
    - modèle ;
    - année ;
    - pays d'immatriculation actuel ;
    - type de véhicule ;
    - origine UE / EEE ;
    - véhicule modifié ;
    - VIN ;
    - immatriculation étrangère actuelle.
  - Le tarif et le délai COC restent calculés par la logique existante.

Message de confirmation si l'utilisateur choisit `Oui` :

> Le document COC sera demandé dans les pièces à joindre.

Message de confirmation si l'utilisateur choisit `Non` :

> Nous allons vous demander les informations nécessaires pour vérifier l'éligibilité et calculer le tarif COC.

## Étape 2 : WW - Immatriculation provisoire

### Carte grise définitive

Question affichée :

> Avez-vous déjà le WW - Immatriculation provisoire ?

Choix possibles :

- `Oui, je l'ai déjà`
  - Le formulaire demandera ensuite le document `WW - Immatriculation provisoire`.

- `Non, l'ajouter avec Bureau Immatriculation`
  - Le formulaire ajoute l'option WW à `90 € TTC`.

Message de confirmation si l'utilisateur choisit `Oui` :

> Le document WW sera demandé dans les pièces à joindre.

Message de confirmation si l'utilisateur choisit `Non` :

> Le WW sera ajouté à votre demande pour 90 € TTC.

### Quitus fiscal

Question affichée :

> Souhaitez-vous ajouter un WW - Immatriculation provisoire ?

Choix possibles :

- `Oui, ajouter le WW à 90 € TTC`
  - Le formulaire ajoute l'option WW à `90 € TTC`.

- `Non, continuer sans WW`
  - Aucun supplément WW n'est ajouté.

Message de confirmation si l'utilisateur choisit `Oui` :

> Le WW sera ajouté à votre demande pour 90 € TTC.

## Récapitulatif

Le bloc doit afficher une synthèse lisible des réponses :

- COC fourni ;
- COC demandé avec Bureau Immatriculation ;
- WW fourni ;
- WW ajouté à 90 € TTC ;
- WW non demandé.

Le récapitulatif doit rester informatif. Le calcul final de prix reste celui du serveur.

## Design

La section utilise une présentation en mini parcours :

- titre court ;
- sous-texte rassurant ;
- deux étapes numérotées ;
- choix sous forme de cartes ;
- état sélectionné très visible ;
- message conditionnel après chaque choix ;
- couleurs cohérentes avec le site : bleu principal, fond bleu très clair, vert pour les options ajoutées ou confirmées.

Les cartes doivent être accessibles :

- `button` natifs ou éléments interactifs équivalents ;
- libellés explicites ;
- focus visible ;
- état sélectionné lisible sans dépendre uniquement de la couleur.

## Données et validation

Aucun nouveau champ serveur n'est requis.

Les champs existants restent utilisés :

- `import_has_coc`;
- `import_has_ww`;
- `import_wants_ww_bundle`;
- champs `coc_*` existants.

La validation front conserve les règles actuelles :

- COC obligatoire : l'utilisateur doit répondre oui ou non ;
- WW obligatoire pour carte grise définitive ;
- choix WW obligatoire pour quitus fiscal ;
- si COC demandé avec Bureau Immatriculation, les champs COC requis doivent être complétés ;
- si le COC n'est pas éligible à la commande immédiate, le paiement reste bloqué.

La validation serveur reste inchangée et prioritaire.

## Tests

Vérifier manuellement et/ou par scripts :

- Quitus fiscal, COC fourni, WW refusé ;
- Quitus fiscal, COC demandé, WW ajouté ;
- Carte grise définitive, COC fourni, WW fourni ;
- Carte grise définitive, COC demandé, WW ajouté ;
- COC demandé avec marque éligible : prix COC affiché ;
- COC demandé avec cas non éligible : bouton paiement bloqué ;
- documents demandés adaptés aux réponses ;
- montant WW additionnel bien à 90 € TTC ;
- `npx tsc --noEmit` passe.

## Hors Périmètre

Ce redesign ne change pas :

- la matrice de prix COC ;
- les fournisseurs COC internes ;
- les emails admin/client ;
- le moteur de paiement ;
- les documents serveur ;
- les pages SEO.
