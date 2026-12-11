# Ardoise — lire le jeu, le préparer, le montrer

[![CI](https://github.com/Skysaks/Ardoise/actions/workflows/ci.yml/badge.svg)](https://github.com/Skysaks/Ardoise/actions/workflows/ci.yml)

> **EN** — Five football tools on one slate, in 3D: season forecasts from 10,000 simulations per league, a tactics room with 19 systems, an innovation lab that measures what each role change costs and a 3D overload terrain, a movement lab in a floodlit 3D stadium, a content studio, and an academy (8 modules, 24 lessons, a final check) for future analysts, coaches and managers. One offline HTML file.

**Démonstration** : [skysaks.github.io/Ardoise](https://skysaks.github.io/Ardoise/) · fichier autonome : [`dist/ardoise.html`](dist/ardoise.html) (à télécharger et ouvrir, hors ligne, sans installation).

![Ardoise sur ordinateur : stade 3D vivant en page d'accueil](docs/captures/index-bureau.png)

> © 2026 Florian Iglesias — Tous droits réservés. Dépôt public à titre de portfolio uniquement : aucune licence n'est concédée. Voir [LICENSE](LICENSE).

## Le principe

Une ardoise de vestiaire : le même support sert à lire un match, à préparer le suivant, à le raconter et à apprendre le métier. Ardoise réunit cinq outils qui se répondent : une prévision devient un duel tactique, le duel devient une innovation mesurée puis une animation, l’animation devient un post, et chaque leçon de l’académie renvoie vers l’outil qui la met en pratique.

**Prévisions** → **Tactique** → **Mouvement** → **Studio**, plus l’**Académie**, avec une palette de commandes (<kbd>Ctrl</kbd> <kbd>K</kbd>, ou <kbd>/</kbd>) pour aller partout en trois frappes : un club, un système, « 352 v 4231 », un gabarit.

## Les cinq outils

**Prévisions** — cinq championnats (Premier League, LaLiga, Serie A, Bundesliga, Ligue 1).
- Notes d’attaque et de défense ajustées sur les buts (modèle de Poisson, pondération des matchs récents, rétrécissement vers la moyenne en début de saison).
- Chaque match restant du calendrier officiel simulé score par score, 10 000 saisons par championnat ; la différence de buts départage.
- **Skyline 3D** : clubs en lignes, places finales en colonnes, hauteur = probabilité. Orbite à la souris, infobulle au survol.
- **Le modèle se note lui-même** : avant chaque journée, il est réajusté sur les seuls résultats connus et ses prévisions sont comparées à la réalité (log loss, RPS, graphique de calibration) face à une référence naïve.
- **Ajout de résultats** : coller « Arsenal 2-0 Chelsea » met la prévision à jour dans le navigateur ; un match déjà présent dans les données n’est jamais compté deux fois.
- Laboratoire de match (probabilités, xG, grille des scores), table de puissance (forme, xG pour/contre, fourchette de points), carte à partager.

**Tactique** — 19 systèmes : 15 modernes (dont 4-3-2-1, 4-4-1-1, 4-2-2-2, 3-4-1-2, 3-1-4-2) et 4 historiques (pyramide 2-3-5, WM, MM, 4-2-4 de 1958).
- Modèle structurel par zones (15 zones, qui peut atteindre chaque zone en premier), avec et sans ballon ; un gardien qui sort de son but compte comme joueur de champ.
- **Labo d’innovation** : 18 innovations de rôle et d’équipe (latéral inversé, défenseur central qui monte au milieu, faux 9, attaquants intérieurs, mezzala, pivot qui décroche entre les centraux, gardien relanceur, attirer le pressing, défense de repli 2 + 3, surcharger pour isoler, cinq sur la dernière ligne, pressing individuel haut, bloc médian, bloc bas, piège sur la touche…). Jusqu’à trois combinées : joueurs déplacés, chiffres avant / après (surnombres par tiers, couloirs occupés, présence dans la surface, joueurs derrière le ballon, hauteur et largeur du bloc, avantage du duel), puis les conséquences : ce qu’on gagne, ce qu’on cède, le profil de joueur, la consigne, l’exercice, la réponse adverse, où on l’a vu. Applicable au tableau en un clic.
- **Terrain 3D** : chaque zone s’élève du côté qui y a le surnombre.
- Systèmes qui contrent, matrice des affrontements, plan de match, semaine d’entraînement, cas historiques, positions modifiables à la souris.

**Mouvement** — 24 rôles, huit situations animées (sortie de balle sous pression, contre-pressing, bloc médian…).
- **Stade 3D** de nuit, éclairé par quatre pylônes : caméras diffusion, tactique, zénithale et **vue du joueur** (la tête du joueur sélectionné, regard vers le ballon).
- Éditeur de situations, quiz « où doit-il aller ? », import / export.

**Studio** — 18 gabarits en quatre formats (4:5, 1:1, 9:16, 16:9), en image, carrousel ou vidéo.
- Trois gabarits 3D rendus dans le visuel : **replay en stade 3D**, **skyline de saison**, **carte des surnombres**.
- Couverture et dernière page, accroches, légendes Instagram / LinkedIn, post X, paragraphe de newsletter, script de voix off ; export PNG, ZIP et vidéo.

**Académie** — apprendre l’analyse et ce qu’elle change dans le métier.
- Trois parcours : **analyste**, **entraîneur**, **manager**, avec pour chacun le rôle, les livrables attendus, le chemin d’accès (filière FFF : BMF / UEFA B, BEF / UEFA A, BEFF, BEPF / UEFA Pro) et l’ordre des modules.
- 8 modules, 24 leçons courtes : lire le jeu, espaces et surnombres, systèmes, rôles et leurs innovations, défendre et presser, attaquer, données et modèles, de l’analyse au métier.
- Chaque leçon : figure calculée par le modèle structurel, points à retenir, conséquences pour chacun des trois métiers, lien « essayer » vers l’outil concerné (souvent le labo d’innovation déjà réglé), quiz corrigé.
- Frise d’un siècle d’innovations tactiques (de la loi du hors-jeu de 1925 au pressing individuel d’Atalanta), chacune ouvrable sur le tableau.
- Contrôle final de 15 questions tirées au sort ; à 80 %, un relevé de fin de parcours téléchargeable, présenté comme auto-évaluation, pas comme un diplôme.

| Tactique : labo d’innovation | Académie : une leçon |
|---|---|
| ![Labo d’innovation : défenseur central qui monte au milieu](docs/captures/tactique-innovations.png) | ![Leçon sur l’évolution du latéral](docs/captures/academie-lecon.png) |

| Prévisions : skyline 3D | Tactique : terrain des surnombres |
|---|---|
| ![Skyline 3D des places finales](docs/captures/previsions-skyline.png) | ![Terrain 3D des surnombres, 3-5-2 contre 4-2-3-1](docs/captures/tactique-terrain.png) |
| **Mouvement : stade 3D** | **Studio : replay 3D** |
| ![Laboratoire de mouvement dans le stade 3D](docs/captures/mouvement-stade.png) | ![Gabarit de replay en stade 3D](docs/captures/studio-3d.png) |

| Téléphone | Palette de commandes |
|---|---|
| <img src="docs/captures/index-mobile.png" alt="Accueil sur téléphone" width="300"> | ![Palette de commandes : 352 v 4231](docs/captures/palette.png) |

## Les données

| | Ce dépôt (public) | Build privé |
|---|---|---|
| Source | [openfootball/football.json](https://github.com/openfootball/football.json), domaine public (CC0 1.0) | instantané d’un flux sous licence, jamais versionné |
| Contenu | calendrier complet de la saison 2026-27, résultats saisis par la communauté | classements, derniers résultats, prochaines affiches et probabilités du marché |
| Fraîcheur | actualisée chaque lundi par la CI ; complétable dans l’outil (« Ajouter les derniers résultats ») | date de l’instantané |

Les résultats ouverts dépendent de bénévoles et peuvent prendre du retard : chaque écran affiche la date des derniers résultats pris en compte. Détail : [docs/DONNEES.md](docs/DONNEES.md).

## Construire et tester

Node 22 (voir `.nvmrc`). Aucune dépendance d'exécution ; Playwright sert uniquement aux tests.

```bash
npm ci
npm run dev        # http://localhost:5173, reconstruit à chaque modification de src/
npm run build      # src/ → dist/ardoise.html (fichier unique, polices et three.js embarqués)
npm run verify     # aucune ressource externe, budget de taille, aucune donnée personnelle
npm test           # tests d'intégrité et du cœur de calcul (node:test) + parcours bureau et mobile (Playwright)
npm run donnees    # télécharge les résultats ouverts et régénère src/js/coeur/01-donnees.js
npm run captures   # régénère docs/captures/
```

La CI rejoue tout à chaque push : `dist/` doit correspondre exactement aux sources, sinon elle échoue. Les parcours de bout en bout tournent avec WebGL logiciel, la 3D est donc testée aussi sur des machines sans carte graphique.

## Structure du dépôt

```
src/
  index.html          gabarit : barre, accueil, quatre outils, palette ; ordre des feuilles et des scripts
  styles/             polices, coquille, une feuille par outil, 3D, palette
  js/coque/           état partagé, palette de commandes, routeur (#outil-paramètre)
  js/coeur/           données, modèle de prévision, modèle structurel, coaching, moteur de mouvement,
                      innovations (07), contenu de l’académie (08)
  js/3d/stade.js      moteur 3D partagé : stade, joueurs, ballon, flèches, colonnes, skyline, caméras
  js/apps/            accueil, prévisions, tactique (avec le labo d’innovation), mouvement, studio, académie
  vendor/three.min.js sous-ensemble de three.js r187 (licence MIT)
  fonts/              Barlow Condensed, Source Sans 3, IBM Plex Mono (woff2, sous-ensemble latin)
donnees/              référentiel des clubs, saison openfootball brute
dist/ardoise.html     fichier construit, autonome (≈ 1,1 Mo)
scripts/              build, vérification, données, build privé, serveur, captures, site, three.js
tests/                build et cœur de calcul (node:test), parcours de bout en bout (Playwright)
docs/                 architecture, données, captures, licences
```

## Choix techniques

- **Un seul fichier HTML à la sortie**, three.js compris : il s’ouvre depuis une pièce jointe ou une clé USB, sans serveur ni requête réseau.
- **three.js réduit aux classes utilisées** (≈ 600 Ko), reconstruit par `scripts/vendor-three.mjs` à partir de la liste `scripts/three-entree.js`.
- **La 3D ne travaille que quand on la regarde** : rendu à la demande, arrêt hors écran et à l’arrêt de l’animation, repli 2D si WebGL manque, mouvements réduits respectés.
- **Des modèles lisibles plutôt qu’impressionnants** : chaque chiffre se remonte à une étape décrite à l’écran, et le modèle de prévision publie son propre bilan.
- **JavaScript sans framework**, build maison qui insère les fichiers de `src/` dans le gabarit : `dist/` reste lisible et vérifiable octet par octet.

## Limites connues

- Les résultats ouverts peuvent avoir plusieurs semaines de retard ; la prévision part alors de la dernière date connue (affichée) tant que les résultats ne sont pas ajoutés à la main.
- Le modèle ne voit ni blessures, ni transferts, ni changements d’entraîneur, ni expected goals réels ; les égalités se départagent à la différence de buts, sans confrontations directes.
- Le moteur de mouvement est un modèle d’enseignement fondé sur des règles, pas des données de suivi.
- Le labo d’innovation mesure des surnombres théoriques : il ignore l’intensité, la qualité des joueurs et la réaction de l’adversaire. Un score en baisse peut rester le bon choix ; les fiches de conséquences le disent.
- Le contenu de l’académie est en anglais, comme le reste de l’interface ; les règles de diplômes citées sont celles de la FFF et peuvent évoluer.
- Les vidéos du Studio dépendent de `MediaRecorder` (MP4 ou WebM selon le navigateur).

## Licence

© 2026 Florian Iglesias — Tous droits réservés. Voir [LICENSE](LICENSE). Les polices (SIL OFL 1.1) et three.js (MIT) gardent leur licence : [docs/licences/](docs/licences/). Les données openfootball sont dans le domaine public.
