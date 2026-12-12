# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Versions datées.

## [2.7.0] — 2026-12-12

### Ajouté

- Prévisions : **Pourquoi ce pronostic ?**, le match du labo démonté en six étapes avec ses vrais nombres, une phrase « en clair » et les probabilités dites en matchs (100 points de couleur).
- Prévisions : **Labo des modèles** (Poisson, Dixon-Coles, Elo, moyenne), notés hors échantillon sur un championnat ou les cinq, avec test apparié contre Poisson et lecture des prochains matchs par chaque modèle.
- Académie : module 13 « Lire et juger un modèle » (trois leçons, six questions), en anglais et en français, relié aux nouveaux écrans ; 39 leçons, 78 questions.
- Studio : gabarit **Pourquoi ce pronostic ?**, carrousel pédagogique en quatre visuels (22 gabarits) ; la miniature peut en partir.
- Palette : accès direct à l’explication et au labo des modèles.
- Tests : modèles (Dixon-Coles à ρ = 0 égal à Poisson, symétrie de Davidson, conservation des points Elo, probabilités valides, notation et comparaison appariée) et parcours associés.

## [2.6.0] — 2026-12-12

### Ajouté

- **Studio multi-plateforme** : Instagram, TikTok, YouTube, X, LinkedIn, Threads, Bluesky, Facebook et newsletter, chacun avec ses formats, tailles d’export et limites.
- Zones masquées par l’interface des applis (TikTok, Reels, Shorts, stories) respectées par la mise en page, et calque d’aperçu de l’interface, du recadrage de la grille Instagram et de la durée d’une miniature YouTube.
- Textes par plateforme : légendes, premier commentaire, texte à l’écran, scripts minutés, titre, description et tags YouTube, fils X numérotés, sondages, post LinkedIn, texte alternatif ; compteurs, partie visible, édition avant copie, export Markdown.
- Voix : ton, emoji, hashtags (dont les vôtres), appel à l’action, tutoiement ou vouvoiement, signature, lien.
- Kit de marque : logo importé, thème sur mesure, police des titres, motif de fond, kits multiples exportables en JSON.
- Gabarits **miniature**, **sondage** et **chiffre clé** (21 au total).
- Exports : PDF pour les documents LinkedIn, vidéo diaporama, kit complet, JPEG pour les miniatures.
- **Semaine de contenu** : sept publications prêtes avec textes et calendrier CSV.
- Tests : module de diffusion (limites, hashtags, fils, chapitres, zones, PDF, ton) et parcours du Studio en anglais et en français.

### Modifié

- Tous les textes et visuels du Studio sont en français quand l’interface l’est.
- Budget de taille porté à 1 800 Ko.

## [2.5.0] — 2026-12-11

### Ajouté

- **Interface en français** (et anglais) : langue du navigateur par défaut, bouton FR / EN et entrée de palette. Leçons, quiz, situations, glossaire, frise, innovations, parades, cas historiques, plan de match, semaine d’entraînement, rôles et situations du labo de mouvement, carnet et ses exports, relevé de l’académie, dates.
- **Causerie** : mode présentation plein écran construit à partir du tableau, du plan de match et du dernier match tagué ; accessible depuis le plan, le rapport du carnet et la palette.
- Tests : couverture de la traduction (sans changement des bonnes réponses), parcours en français, largeur d’écran en français, causerie.

### Modifié

- Le plan de match indique le nombre réel de systèmes modernes comparés (15).
- Captures : causerie et interface française.

## [2.4.0] — 2026-12-11

### Ajouté

- Prévisions : **Et si ?** (fixer des résultats et rejouer la saison, sans rien enregistrer) et **focus club** (places finales, points attendus, calendrier restant avec probabilités, matchs les plus difficiles) ; un clic sur un club du tableau l’ouvre.
- Labo d’innovation : mesure de proximité « zones atteintes en premier », en plus des comptages.
- Académie : séance du jour et série de jours consécutifs.
- Palette : scénario ; un club ouvre directement son focus.

## [2.3.0] — 2026-12-11

### Ajouté

- **Carnet de match** : saisie d’un match en un clic par événement (et au clavier), chronomètre, notes observation / interprétation, élan du match, tableau comparatif, rapport par les trois questions d’un rapport d’opposition, points de mi-temps, pistes reliées au labo d’innovation et à l’académie, exports PNG, Markdown, CSV et JSON, import JSON, match de démonstration.
- Palette : carnet et match de démonstration ; la leçon « Watching like an analyst » ouvre le carnet.

### Modifié

- Accueil et navigation à six outils.

## [2.2.0] — 2026-12-11

### Ajouté

- Académie : quatre modules (coups de pied arrêtés, recrutement, diriger des joueurs, concevoir l’entraînement), soit 12 modules et 36 leçons.
- Exercices sur le terrain générés par le modèle structurel (zone en surnombre, zone menacée, système qui contre, effet d’une innovation), avec score et série.
- 8 situations de match à trancher par métier, chaque option justifiée et reliée au labo d’innovation et à une leçon.
- 48 termes en cartes à répétition espacée ; révision des questions manquées.
- Palette : exercices, situations, cartes, révision et chaque terme du glossaire.

## [2.1.0] — 2026-12-11

### Ajouté

- **Académie** : trois parcours (analyste, entraîneur, manager) avec livrables et chemin d’accès, 8 modules, 24 leçons avec figure, conséquences par métier, lien vers l’outil et quiz ; frise de 14 innovations tactiques ; contrôle final de 15 questions et relevé de fin de parcours.
- **Labo d’innovation** en tactique : 18 innovations de rôle et d’équipe, combinables par trois, mesurées avant / après par le modèle structurel, avec fiches de conséquences et application au tableau.
- **Sept systèmes** : 4-3-2-1, 4-4-1-1, 4-2-2-2, 3-4-1-2, 3-1-4-2, et les historiques 2-3-5 et 4-2-4 (1958), avec leurs conseils pour les contrer.
- Palette : leçons, innovations et contrôle final.

### Modifié

- Un gardien qui sort de son but compte désormais dans les zones du modèle structurel.
- Accueil et navigation à cinq outils.

## [2.0.0] — 2026-12-11

Première version publiée du dépôt. Elle réunit et refond quatre outils construits séparément (Matchday Intelligence, Coach’s Room, Movement Lab, Content Studio).

### Ajouté

- **3D** (three.js r187, sous-ensemble embarqué) : stade vivant en page d’accueil, laboratoire de mouvement en stade 3D avec cinq caméras dont la vue du joueur, terrain 3D des surnombres en tactique, skyline 3D des places finales en prévisions.
- **Studio** : trois gabarits 3D (replay en stade, skyline de saison, carte des surnombres), exportables en image, carrousel et vidéo ; 18 gabarits au total.
- **Données ouvertes** : calendrier complet et résultats openfootball (domaine public), actualisation hebdomadaire par la CI, ajout de résultats dans l’outil avec rejet des doublons.
- **Modèle de prévision v2** : notes d’attaque et de défense ajustées sur les buts, pondération des matchs récents, simulation sur le calendrier réel score par score, départage à la différence de buts.
- **Auto-évaluation** : log loss, RPS et calibration hors échantillon, face à une référence naïve.
- **Palette de commandes** (Ctrl K, ⌘ K ou /) : outils, clubs, systèmes, situations, gabarits, duels « 352 v 4231 ».
- Routes profondes pour la tactique (`#coach-352-4231`), transitions de vue entre outils.
- Build privé (`npm run prive`) pour un instantané sous licence, jamais versionné.
- Tests du cœur de calcul (node:test), parcours 3D de bout en bout (Playwright avec WebGL logiciel), captures et carte de partage.

### Modifié

- Polices embarquées (Barlow Condensed, Source Sans 3, IBM Plex Mono), y compris dans les visuels du Studio.
- Page d’accueil refondue : héros 3D, l’essentiel de la saison par championnat, accès directs.
- Table de puissance : forme, xG pour et contre, différence de buts.
