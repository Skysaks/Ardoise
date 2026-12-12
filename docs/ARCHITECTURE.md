# Architecture

Ardoise est une application monopage en JavaScript sans framework, livrée en un seul fichier HTML qui embarque ses polices et un sous-ensemble de three.js. Ce document décrit la chaîne de build, l’organisation du code, les trois modèles de calcul et le moteur 3D.

## De `src/` à `dist/`

```
src/index.html ─────┐
src/styles/*.css    ├─ scripts/build.mjs ──► dist/ardoise.html (≈ 1,1 Mo, autonome)
src/fonts/*.woff2   │     • <link rel="stylesheet"> → <style> (url() des polices → data:font/woff2)
src/vendor/three.js │     • <script src> d'un même data-bundle → un seul <script>
src/js/**/*.js ─────┘     • commentaire <!--instantane--> laissé en place (point d'injection du build privé)
```

- `npm run build -- --check` reconstruit en mémoire et compare octet par octet avec `dist/` ; la CI échoue au moindre écart.
- `scripts/lib.mjs` porte aussi les contrôles : ressources externes (`src`/`href`, `url()`, `@import`, `import()`), budget de taille, données personnelles et jetons.
- `scripts/prive.mjs` produit `prive/ardoise.html` (ignoré par git) en injectant `var INSTANTANE = …` avant le cœur de calcul.
- `scripts/vendor-three.mjs` reconstruit `src/vendor/three.min.js` avec esbuild à partir de `scripts/three-entree.js` (liste des classes exportées). La version de three.js est épinglée.

## Ordre de chargement

| Bloc | Fichiers | Rôle |
|---|---|---|
| Coquille | `js/coque/00-prealable.js` | `window.ARDOISE` : liste des outils, lecture de la route `#outil-paramètre` |
| | `js/coque/05-langue.js` | `ARDOISE.lang` (`fr` ou `en`), `ARDOISE.tr(en, fr)`, `ARDOISE.setLang()` |
| 3D | `vendor/three.min.js` | global `THREE` |
| (privé) | `<!--instantane-->` | `INSTANTANE` dans le build privé uniquement |
| Cœur | `js/coeur/01-donnees.js` | `LIGUES` : saison openfootball générée par `npm run donnees` |
| | `03-prevision.js` | `MODEL`, `DATA` : notes, simulations, auto-évaluation, import |
| | `04-structure.js` | `F` (19 systèmes), `OLD_SYS` (systèmes historiques), `E` : modèle structurel par zones |
| | `05-coaching.js` | contres, styles, ambitions, exercices, semaine type |
| | `06-mouvement.js` | `AR` (26 profils de rôle, gardiens compris), `FORM`, `SITS` (8 situations), `ENG` : moteur de mouvement |
| | `07-innovations.js` | `INNOV` : 18 innovations (déplacements de joueurs), mesures avant / après, mini-terrain SVG |
| | `08-academie.js` | `ACAD` : parcours, modules, leçons, quiz, frise des innovations |
| | `09-academie-plus.js` | quatre modules de plus, glossaire, cas de décision |
| | `10` à `14-fr-*.js` | versions françaises des contenus, appliquées seulement si `ARDOISE.lang === 'fr'` |
| | `15-diffusion.js` | `DIFF` : formats et limites de chaque plateforme, zones masquées, rédaction par plateforme, PDF |
| | `16-modeles.js` | `MODELS` : Poisson, Dixon-Coles, Elo, moyenne ; notation hors échantillon et comparaison appariée |
| | `17-academie-modeles.js` | module 13 de l’académie, anglais et français dans le même fichier |
| | `18-academie-saison.js` | module 14 de l’académie (enjeux, chance, calibrage), anglais et français |
| Moteur 3D | `js/3d/stade.js` | `A3D.Stadium`, `A3D.Skyline` |
| Outils | `js/apps/accueil.js` … `studio.js`, `academie.js`, `carnet.js` | un bloc `{ … }` par outil, limité à sa section (`#app-…`) |
| Coquille | `js/coque/80-palette.js`, `82-presentation.js`, `85-traduction.js`, `90-routeur.js` | palette de commandes, causerie, traduction de l’interface, routeur à transitions de vue |

Chaque outil interroge son propre sous-arbre (`ROOT.querySelector`), si bien que les identifiants peuvent se répéter d’un outil à l’autre sans conflit. Les outils communiquent par la route (`#coach-352-4231`, `#lab-433-442`, `#matchday-laliga`) et l’événement `ardoise:route`.

## Modèle de prévision (`03-prevision.js`)

1. **Notes** : pour chaque club, une attaque `a` et une défense `d` ; buts attendus à domicile `μ_dom · exp(a_i − d_j)`, à l’extérieur `μ_ext · exp(a_j − d_i)`, où `μ_dom` et `μ_ext` sont estimés sur le championnat. Ajustement par maximum de vraisemblance de Poisson, matchs pondérés par une demi-vie de 150 jours.
   **Point de départ** (`MODEL.priorOf`) : la saison précédente (`LG.precedente`, résultats 2025-26 réduits à `[jour depuis le 1er juillet, i, j, buts, buts]`) est ajustée avec le même modèle ; ses notes, multipliées par 0,9 puis recentrées, initialisent les pseudo-comptes de chaque club (dix matchs fictifs joués « à son niveau de l’an passé », plutôt que des matchs moyens). Un promu reçoit la moyenne des clubs descendus. Les moyennes de buts à domicile et à l’extérieur partent aussi de la saison précédente. Sans saison précédente, on retombe sur six matchs moyens par club. Les deux réglages (dix matchs, 0,9) ont été choisis sur les 233 matchs notés de 2026-27 : c’est un choix fait sur l’échantillon, à revalider en fin de saison.
2. **Instantané** (build privé) : sans les buts, la force globale est recalée pour reproduire les points par match du classement.
3. **Simulation** : 10 000 saisons, chaque match restant du calendrier officiel tiré score par score dans une grille 9 × 9 cumulée ; classement aux points, puis différence de buts, puis buts marqués.
4. **Sorties** par club : distribution des places, titre, Europe, relégation, barrage, fourchette de points (10e–90e centile), différence de buts finale attendue, forme sur cinq matchs.
5. **Scénarios** : `MODEL.whatIf(ligue, résultats)` ajoute des résultats hypothétiques à une copie de la ligue, la recalcule et la renvoie ; `DATA` et `localStorage` ne sont pas touchés.
6. **Enjeux** : pendant la simulation, l’issue (1, N, 2) des matchs de la prochaine journée est gardée pour chaque saison, ainsi que la place finale de chaque club. Pour chaque match, chaque club et chaque zone (titre, top, relégation), on compte les saisons par issue : `P(zone | issue)`. La somme pondérée par la fréquence des issues redonne exactement la probabilité globale (testé). L’enjeu d’un match est la somme, sur tous les clubs et toutes les zones, de l’écart entre meilleur et pire cas.
7. **Lignes de points** : points du champion, du dernier qualifié et du premier maintenu, saison par saison (médiane et 10e–90e centile) ; histogramme `(points finaux, place)` sur toutes les saisons et tous les clubs, d’où les courbes `P(maintien | points)` (et top, titre), lues seulement où au moins 30 saisons tombent sur ce total.
8. **Calendrier de pression** : la même idée appliquée à tous les matchs restants, mais seulement pour les deux clubs concernés (le calcul pour tous les clubs coûterait vingt fois plus). Pour chaque match, chaque issue et chacun des deux clubs, on compte les saisons où il finit premier, dans le top ou relégable. La pression d’un club sur un match est l’écart absolu moyen `Σ n_o · |P(zone | o) − P(zone)|`, chaque issue pondérée par sa fréquence ; la zone retenue est celle où cet écart est le plus grand. L’écart maximal entre issues est gardé aussi, mais il n’est pas utilisé pour classer : une victoire très improbable chez le leader le gonfle sans que le match compte davantage. Avec 10 000 saisons, une probabilité conditionnelle repose sur 2 000 à 5 000 saisons ; les écarts de pression de moins d’un point environ sont du bruit.
9. **Auto-évaluation** : journée par journée, le modèle est réajusté sur les seuls résultats antérieurs et ses probabilités 1-N-2 sont notées (log loss, RPS) face à la fréquence des issues du championnat ; calibration sur cinq tranches de probabilité.

## Modèle structurel (`04-structure.js`)

Chaque système a deux formes (avec et sans ballon). Le terrain est découpé en 3 tiers × 5 couloirs ; chaque zone reçoit, pour chaque équipe, une présence pondérée par la distance des joueurs. La différence de présence donne les surnombres, les lignes (sortie de balle, milieu, dernier tiers) et l’avantage d’un système sur l’autre, centré pour que le score mesure l’ajustement entre deux formes et non la force d’un dessin.

## Innovations (`07-innovations.js`)

Une innovation est une fonction qui déplace des joueurs d’un système (positions avec ou sans ballon) et renvoie une raison quand elle ne s’applique pas (« needs a back four »). `INNOV.build(système, [clés])` les enchaîne sur une copie, signale les joueurs déplacés deux fois, et ne modifie jamais `F`. `INNOV.metrics` relit le résultat avec le modèle structurel : surnombres par tiers, couloirs tenus dans le dernier tiers, joueurs dans la surface et derrière le ballon, hauteur et largeur du bloc, zones atteintes en premier (le joueur de champ le plus proche du centre de la zone est à au moins 2 m de moins que l’adversaire le plus proche : une mesure de proximité qui complète les comptages), score d’équilibre des zones. Le tableau calcule en plus l’avantage du duel, comme pour une forme modifiée à la main, et peut écrire le résultat dans les positions personnalisées (`cr.cust`).

**Recherche automatique** (`apps/tactique.js`, `optimise`) : toutes les innovations applicables seules et par paires (153 pour un 4-3-3), sans conflit de joueur ; gain = variation du score d’équilibre des zones avec et sans ballon face au système adverse. Une paire n’est retenue que si elle dépasse sa meilleure moitié de 0,05 ; aucune innovation n’apparaît plus de deux fois. La robustesse est le gain moyen de `E.T` face à tous les systèmes modernes. L’avantage du duel, normalisé et borné à ±100, n’est pas utilisé pour classer : il sature dès qu’une innovation ajoute du monde dans une zone.

Un gardien dans son but (x < 10) n’entre pas dans les comptes de zones ; s’il avance, il compte comme joueur de champ. C’est ce qui rend mesurable le « gardien relanceur ».

## Académie (`08-academie.js`, `apps/academie.js`)

Le contenu est une donnée : parcours (rôle, livrables, chemin d’accès, ordre des modules), modules, leçons (texte, points clés, conséquences par métier, figure `{a, b, ph, mech}`, lien `{h, iv, scroll}`, quiz), frise. L’application affiche l’accueil (`#academy`), une leçon (`#academy-<id>`), le contrôle final (`#academy-exam`), les exercices (`#academy-practice`), la révision des questions manquées (`#academy-review`), les situations de match (`#academy-cases`) et les cartes de vocabulaire (`#academy-words`). Les exercices sont générés à partir du modèle structurel (zones, avantage de duel, innovations), donc sans fin et toujours cohérents avec les outils ; les cartes suivent des boîtes de Leitner (une carte sue monte d’une boîte, une carte manquée revient en boîte 1). Les options des quiz sont mélangées de façon déterministe par question ; le contrôle final tire 15 questions au hasard. La progression est gardée dans `localStorage` (`ardoise.academie`). Les tests vérifient que chaque figure, chaque innovation citée et chaque lien de leçon existent.

## Langues

Trois couches, chacune là où elle coûte le moins :

1. **Contenus** (`coeur/10` à `14`) : la version française remplace les textes des objets du cœur (`ACAD`, `INNOV`, `COUNTER`, `CS`, `STY`, `AMB`, `DR`, `DAYS`, `AR`, `SITS`) avant le démarrage des outils. Identifiants, positions, bonnes réponses et notes ne bougent pas ; un test le vérifie pour chaque leçon, situation, innovation et rôle.
2. **Phrases générées** : les outils écrivent `tr(anglais, français)` là où une phrase dépend des chiffres (titres des prévisions, plan de match, rapport du carnet, quiz du labo de mouvement, exports PNG et Markdown). Les étiquettes internes (`lab` des zones, par exemple) restent en anglais : seule leur présentation change.
3. **Interface fixe** (`coque/85-traduction.js`) : dictionnaire de libellés exacts et quelques règles par expression régulière, appliqués au chargement puis à chaque ajout dans le DOM (observateur de mutations regroupé par image). Texte, `placeholder`, `aria-label` et `title`.

Le choix vient de `localStorage` (`ardoise.langue`), sinon de la langue du navigateur ; changer de langue recharge la page. Les tests de bout en bout fixent l’anglais par défaut (le navigateur de test est en `fr-FR`) et ont leurs propres parcours en français.

## Labo des modèles (`16-modeles.js`)

Les trois modèles partent des mêmes matchs joués. Poisson et Dixon-Coles partagent les notes d’attaque et de défense de `MODEL.fit` ; Dixon-Coles multiplie les quatre cases 0-0, 1-0, 0-1 et 1-1 par τ(ρ) puis renormalise la grille, ρ étant choisi par vraisemblance sur tous les matchs avec un a priori gaussien centré sur −0,05 (écart type 0,05), borné entre −0,2 et 0,1. Elo met à jour une note par club dans l’ordre chronologique (K = 20, 65 points d’avantage du terrain, poids croissant avec l’écart de buts) ; le nul vient du modèle de Davidson, dont le paramètre ν est calé sur la part de nuls observée. La moyenne mélange les trois probabilités.

La notation reprend la règle de `MODEL.evaluate` : avant chaque date, tout est réajusté sur les seuls matchs antérieurs. Pour chaque match on garde le log loss, le RPS, le Brier et le bon pronostic de chaque modèle, ce qui permet une comparaison appariée (même match, deux modèles) : moyenne des différences de log loss et erreur type ; l’écart n’est déclaré qu’au-delà de ±1,96 erreur type. Les résultats sont mis en cache par jeu de championnats.

**Chance** (`MODELS.luck`), matchs pris dans l’ordre des dates, avec la trajectoire `pts − attendus` après chaque match : pour chaque match noté hors échantillon, points attendus `3·p(victoire) + p(nul)` et variance `9·p(victoire) + p(nul) − attendu²` ; l’écart points − attendus est rapporté à la racine de la somme des variances. **Duel** : l’écran tire un match de ces mêmes lignes, cache le score, et note la répartition de l’utilisateur et celle de Poisson au score de Brier ; le bilan (`ardoise.duel`) garde les sommes et cinq tranches de calibrage.

L’écran « Pourquoi ce pronostic ? » lit `L.Rv` (les notes remises dans l’ordre des vues) et `MODEL.pois` : il refait à l’écran le calcul exact du modèle, sans approximation.

## Diffusion (`15-diffusion.js`, `apps/studio.js`)

Le Studio garde quatre formats de dessin (4:5, 1:1, 9:16, 16:9) ; chaque format de plateforme en choisit un, plus éventuellement une taille d’export (miniature YouTube 1280 × 720, image X 1600 × 900) et une zone masquée. En 9:16, `region()`, `chrome()` et `BOT()` lisent cette zone (`SZ()`) : titres, pied de page et marges droites s’écartent des boutons de l’appli sans que les gabarits changent. Le calque d’aperçu (`#ov`) dessine l’interface par-dessus, sur un canevas à part qui n’est jamais exporté.

Les textes partent d’un seul « brief » par gabarit (`text()` : légende longue, post court, paragraphe de newsletter, script, sondage, source) et de ses accroches (`hooks()`). `DIFF.parse()` y retrouve accroche, corps, question, appel à l’action et hashtags ; `DIFF.compose()` réassemble selon la plateforme et les réglages de voix, puis ne raccourcit que le corps si la limite est dépassée. Les règles sont déterministes et testées dans Node (limites respectées sur toutes les plateformes, fils numérotés de 280 caractères, chapitres YouTube valides, PDF dont la table de références pointe juste).

Le PDF est écrit à la main : une image JPEG par page (`/DCTDecode`), sans bibliothèque. La vidéo diaporama et la semaine de contenu réutilisent le rendu des visuels ; la semaine change l’état du Studio le temps de l’export, puis le rétablit.

## Causerie (`coque/82-presentation.js`)

Mode présentation dans un `<dialog>` plein écran. Il ne recalcule rien : il lit l’état exposé par la tactique (`ARDOISE.coach()` : systèmes, objectif, comptages par zone, plan de match déjà rendu) et par le carnet (`ARDOISE.notebook()` : dernier match tagué, pistes non vides), puis les découpe en diapositives. Navigation au clavier (flèches, espace, Début, Fin), au doigt (glisser) et au clic ; plein écran via l’API Fullscreen.

## Carnet de match (`apps/carnet.js`)

Un match est une liste d’événements `{h, min, s, k, d, z, o}` : mi-temps, minute, équipe (`us` ou `th`), type, détail (origine d’une occasion, zone du tir, texte d’une note), tiers pour une récupération (vu de l’équipe qui récupère), nature d’une note (observation ou interprétation). Tout le reste se calcule : comptages, élan par tranches de cinq minutes, phrases du rapport, pistes. Les pistes sont des règles explicites et lisibles dans `advice()` (seuils de comptage) qui renvoient vers une innovation et une leçon. Les matchs vivent dans `localStorage` (`ardoise.carnet`) ; l’import JSON reconstruit chaque événement champ par champ, avec des types et des longueurs bornés, avant de l’enregistrer.

## Moteur de mouvement (`06-mouvement.js`)

Une situation est une suite d’étapes décrites par des règles (qui a le ballon, quel mécanisme collectif). Le moteur place les 22 joueurs à chaque étape selon leur rôle et le système, puis l’interface interpole entre deux étapes. C’est un modèle d’enseignement, pas une donnée de suivi.

## Moteur 3D (`js/3d/stade.js`)

- **`A3D.Stadium(hôte, options)`** : stade de nuit (pelouse tondue dessinée sur un canvas, lignes réglementaires, buts et filets, quatre tribunes texturées de public, toits, pylônes et halos), lumière hémisphérique + soleil à ombres portées, rendu ACES.
  - Joueurs : capsule + tête, étiquette de poste en sprite (texture mise en cache), anneau jaune pour le joueur suivi.
  - Ballon avec ombre, trajectoires de passe en tube courbe, flèches de course (pleines pour nous, pointillées pour eux), colonnes de zones.
  - Caméras : diffusion, tactique, zénithale, rasante, vue du joueur ; orbite à la souris ou au doigt, zoom à la molette, double-clic pour revenir.
  - `setFrame`, `setZones`, `setCam`, `setView`, `render(l, h)` pour un rendu synchrone à une taille donnée (Studio).
- **`A3D.Skyline(hôte, options)`** : grille de barres (lignes × colonnes) dont la hauteur et la couleur suivent une valeur ; survol par lancer de rayon, montée animée, cadrage automatique selon le format.
- **Sobriété** : une boucle `requestAnimationFrame` ne tourne que pendant un mouvement (caméra ou joueurs) et seulement si l’hôte est visible (`IntersectionObserver`) ; elle s’arrête après une demi-seconde d’immobilité. `prefers-reduced-motion` coupe l’orbite automatique et les animations. Sans WebGL, l’hôte affiche un message et la vue 2D reste disponible.
- **Studio** : un stade et une skyline hors écran (`preserveDrawingBuffer`) sont rendus à la taille de la zone visuelle puis copiés dans le canvas de la diapositive ; l’enregistrement vidéo capture ce canvas image par image.

## Tests

- `tests/build.test.mjs` : `dist/` identique aux sources, aucune ressource externe, document complet, mention de droits, fichiers référencés présents, aucun fichier orphelin, aucune donnée personnelle.
- `tests/modele.test.mjs` : exécute le cœur de calcul tel quel dans un contexte isolé ; calendrier complet, probabilités cohérentes, distributions qui somment à 1, auto-évaluation meilleure que la référence, import (formats, rejets, doublons), instantané, modèle structurel, moteur de mouvement.
- `tests/e2e/app.spec.mjs` : parcours bureau et mobile décrits dans `build.config.json` (outils, palette, stade 3D et vue du joueur, gabarit 3D du Studio, import de résultats), réseau coupé, aucune erreur de console, aucun débordement horizontal. Chromium tourne avec WebGL logiciel (SwiftShader).
