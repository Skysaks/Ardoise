# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Versions datées.

## [2.9.1] — 2026-12-24

### Corrigé

- Accueil en français : la légende du terrain restait en anglais.

## [2.9.0] — 2026-12-12

### Ajouté

- Prévisions : **calendrier de pression**. Pour chaque club et chaque match restant, le déplacement moyen attendu de son objectif (titre, qualification ou maintien), chaque résultat pondéré par sa probabilité. Grille 6, 12 matchs ou fin de saison, période de trois matchs la plus lourde, matchs où la rotation coûte le moins, détail match par match.
- Prévisions : depuis chaque carte d’enjeu, rejeu de la saison avec le résultat choisi (victoire, nul ou défaite) dans le module de scénarios.
- Prévisions : trajectoire de la chance match après match pour chaque club.
- Prévisions : duel en **série de dix matchs**, sans doublon, avec score, verdict et conseil.
- Studio : gabarit **Calendrier de pression** (24 gabarits).
- Académie : leçon « Planifier une saison par la pression » (43 leçons, 86 questions).
- Tests : cohérence exacte de la pression avec les probabilités globales pour chaque match restant, trajectoire de la chance ; parcours associés en anglais et en français.

### Données

- Instantané privé mis à jour le 12 décembre 2026 : classements et résultats du vendredi 11 décembre (Elche–Séville, Udinese–Frosinone, Hambourg–Schalke, Auxerre–Toulouse) et probabilités du marché pour le week-end.
- openfootball : jeu public régénéré ; la source s’arrête encore au 20 septembre 2026.

## [2.8.0] — 2026-12-12

### Ajouté

- Prévisions : **point de départ 2025-26**. Les notes de chaque club partent de la saison précédente (rapprochée de la moyenne), les promus du niveau des clubs descendus, l’Elo de la note de fin de saison ramenée d’un tiers vers 1500. Données openfootball 2025-26 (domaine public) ajoutées au jeu de données.
- Prévisions : **Les enjeux de la journée**, chaque match de la prochaine journée trié par ce qu’il change aux chances de titre, de qualification et de relégation de chaque club, y compris des clubs qui ne jouent pas.
- Prévisions : **Les lignes de points**, totaux du champion, du dernier qualifié et du premier maintenu, courbes de chance par total final avec lecture au survol, et points manquants par club face au rythme prévu.
- Prévisions : **Qui a eu de la chance ?**, points pris moins points attendus avec bande de bruit par club.
- Prévisions : **Vous contre le modèle**, jeu de calibrage sur de vrais matchs au résultat caché, score de Brier, bilan et calibrage personnel.
- Tactique : **recherche automatique** des meilleures innovations seules ou par paires contre l’adversaire choisi, avec robustesse face à tous les systèmes et essai en un clic.
- Studio : gabarit **Les enjeux** (23 gabarits), avec sondage et textes par plateforme.
- Académie : module 14 « Lire une saison » (ce que vaut un match, la part de chance, entraîner son jugement) ; 42 leçons, 84 questions.
- Palette : accès direct aux enjeux, aux lignes de points, à la chance et au duel.
- Tests : point de départ (centrage, promus, absence de saison précédente), cohérence exacte des enjeux avec les probabilités globales, ordre des lignes de points, comptes de la chance, gain hors échantillon ; parcours associés en anglais et en français.

### Modifié

- Sur les 131 matchs que l’ancienne version savait déjà prévoir, la log loss hors échantillon passe de 1,015 à 0,984 (z apparié = −1,7) ; les 102 matchs des premières journées sont désormais prévus aussi. Elo reste le moins bon des quatre modèles (écart avec Poisson z = 1,9).
- Correction : le sélecteur de périmètre du labo des modèles ajoutait un écouteur à chaque bascule de la vue 3D.
- Budget de taille porté à 2 000 Ko.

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
