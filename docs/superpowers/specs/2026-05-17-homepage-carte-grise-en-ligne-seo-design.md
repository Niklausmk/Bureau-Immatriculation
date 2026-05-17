# Optimisation homepage pour carte grise en ligne

Date: 2026-05-17

## Objectif

Optimiser la page d'accueil de Bureau Immatriculation pour la requete principale `carte grise en ligne`, en appliquant le playbook Google Guide Work sauf les parties 5 et 6.

Le travail doit aider Google Search, AI Overviews et AI Mode a comprendre clairement que la page traite des demarches de carte grise en ligne, tout en ameliorant le contenu utile pour les visiteurs.

## Perimetre

Le changement concerne uniquement la homepage :

- `app/page.tsx`
- `app/client-page.tsx`

Un ajustement limite dans une configuration partagee est autorise seulement si une donnee business visible doit rester centralisee.

Les parties suivantes du playbook sont hors perimetre :

- partie 5 : UX et design ;
- partie 6 : parite multilingue.

Le changement ne doit pas refondre la structure visuelle de la homepage, deplacer le simulateur, ni modifier le tunnel de commande.

## Constat actuel

La homepage locale expose deja :

- un H1 unique : `Carte grise en ligne, sans deplacement` ;
- une meta title ciblee : `Carte grise en ligne | Bureau Immatriculation` ;
- une meta description orientee carte grise en ligne ;
- des sections visibles pour le simulateur, les demarches disponibles, les questions frequentes et l'appel final ;
- un schema `ProfessionalService` et un schema `FAQPage`.

Les points a renforcer sont :

- corriger les textes encodes de facon defectueuse dans les fichiers source concernes ;
- rendre le contenu visible plus complet sur le processus de carte grise en ligne ;
- enrichir les questions frequentes avec des objections utiles ;
- rendre les donnees structurees coherentes avec le contenu visible ;
- eviter toute revendication non verifiee, notamment autour de l'agrement SIV, des avis ou des garanties.

## Contenu Homepage

La page doit rester centree sur la requete `carte grise en ligne`.

Le H1 peut rester proche de l'existant :

> Carte grise en ligne, sans deplacement

Le texte d'introduction doit mentionner clairement :

- les demarches disponibles en ligne ;
- le devis avant paiement ;
- l'accompagnement humain par telephone ou WhatsApp ;
- le fait que Bureau Immatriculation est un service prive independant.

Une section de contenu HTML sous la zone principale ou pres des services doit renforcer les informations suivantes sans alourdir le premier ecran :

- comment demarrer une carte grise en ligne ;
- quels types de dossiers sont traites ;
- quels documents sont habituellement demandes ;
- ce qui se passe apres l'envoi du dossier ;
- les limites du service prive par rapport a l'ANTS.

## FAQ

La FAQ doit repondre a des questions utiles pour un utilisateur cherchant une carte grise en ligne.

Les themes a couvrir sont :

- comment faire une carte grise en ligne ;
- documents pour un changement de titulaire ;
- delai de traitement apres dossier complet ;
- duplicata en cas de perte ou vol ;
- disponibilite du service en France ;
- difference entre Bureau Immatriculation et l'ANTS ;
- prix et distinction entre frais de prestation et taxes officielles ;
- vehicule importe, COC, quitus fiscal ou CPI WW lorsque c'est pertinent.

Chaque reponse doit rester prudente, verifiable et conforme au parcours reel du site.

## Donnees Structurees

Le schema `ProfessionalService` de la homepage doit rester coherent avec les informations visibles :

- nom de l'entreprise ;
- url canonique ;
- telephone ;
- email ;
- adresse ;
- zone servie : France ;
- types de services ;
- mention du statut de service prive independant.

Le schema `FAQPage` doit etre genere a partir de la FAQ visible sur la page.

Aucun avis, note, prix garanti ou agrement ne doit etre ajoute aux donnees structurees si l'information n'est pas verifiee et visible.

## Technique SEO

La homepage doit conserver :

- une URL canonique vers `https://bureau-immatriculation.fr` ;
- un H1 unique ;
- des H2/H3 utiles et crawlables ;
- une meta title et une meta description qui contiennent naturellement `carte grise en ligne` ;
- un Open Graph coherent avec le sujet ;
- du contenu important rendu en HTML.

Le travail doit inclure un scan contre le mojibake dans les fichiers modifies.

## Tests et Validation

Validation locale prevue :

- ouvrir `http://localhost:3005/` avec le navigateur integre ;
- verifier le title, la meta description, le canonical, le H1, les H2 et une partie des H3 ;
- verifier que la FAQ visible correspond au schema `FAQPage` ;
- verifier que le contenu important est rendu sans interaction ;
- lancer la verification TypeScript ou lint disponible ;
- lancer le script SEO local si l'environnement le permet.

## Hors Perimetre

Ce changement ne traite pas :

- les pages villes ;
- les pages services hors homepage ;
- les pages actualites ;
- les changements de design visuel ;
- la parite multilingue ;
- les tarifs internes ;
- les emails ;
- le paiement ;
- l'administration ;
- les modifications de formulaire.
