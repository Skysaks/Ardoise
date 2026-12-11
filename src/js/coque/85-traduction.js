/* Traduction de l'interface à l'affichage : les libellés anglais des gabarits sont remplacés par leur version
   française, y compris dans ce que les outils redessinent (observateur de mutations). Les contenus longs
   (leçons, innovations, carnet) ont déjà leur version française dans le code. */
(function () {
  var btn = document.getElementById('lang-btn');
  if (btn) {
    btn.textContent = ARDOISE.lang === 'fr' ? 'EN' : 'FR';
    btn.setAttribute('aria-label', ARDOISE.lang === 'fr' ? 'Switch to English' : 'Passer en français');
    btn.addEventListener('click', function () { ARDOISE.setLang(ARDOISE.lang === 'fr' ? 'en' : 'fr'); });
  }
  if (ARDOISE.lang !== 'fr') return;
  var D = {
    'Ardoise — read the game, plan it, show it': 'Ardoise — lire le jeu, le préparer, le montrer',
    'Forecasts': 'Prévisions', 'Tactics': 'Tactique', 'Movement': 'Mouvement', 'Studio': 'Studio', 'Notebook': 'Carnet', 'Academy': 'Académie', 'Search': 'Rechercher',
    'Football intelligence, in 3D': 'L’intelligence du football, en 3D',
    'Read the game, plan it, show it.': 'Lire le jeu, le préparer, le montrer.',
    'Six tools on one slate. Forecasts from 10,000 simulated seasons, a tactics room with an innovation lab, a 3D movement lab, a content studio, a match notebook for live analysis, and an academy to learn the trade.': 'Six outils sur une même ardoise. Des prévisions sur 10 000 saisons simulées, un vestiaire tactique avec un labo d’innovation, un labo de mouvement en 3D, un studio de contenu, un carnet de match pour l’analyse en direct, et une académie pour apprendre le métier.',
    'Open the 3D lab': 'Ouvrir le labo 3D', 'Search everything': 'Tout rechercher',
    'Live: build-up under pressure, 4-3-3 against 4-4-2': 'En direct : relance sous pression, 4-3-3 contre 4-4-2',
    'Loading the season…': 'Chargement de la saison…',
    'Attack and defence ratings from goals, every remaining fixture simulated 10,000 times, a 3D skyline of the table.': 'Notes d’attaque et de défense tirées des buts, chaque match restant simulé 10 000 fois, une vue 3D du classement.',
    'Open →': 'Ouvrir →', 'Learn →': 'Apprendre →',
    'Nineteen systems, an innovation lab for roles and pressing, overloads in a 3D terrain, game plans and the training week.': 'Dix-neuf systèmes, un labo d’innovation pour les rôles et le pressing, les surnombres en relief 3D, plans de match et semaine d’entraînement.',
    'Twenty-four roles across eight situations, in 2D or in a floodlit 3D stadium, down to a player\'s eye view.': 'Vingt-quatre rôles dans huit situations, en 2D ou dans un stade 3D éclairé, jusqu’à la vue du joueur.',
    'Eighteen templates, 3D scenes included: slides, carousels and videos with the words to post.': 'Dix-huit gabarits, scènes 3D comprises : visuels, carrousels et vidéos, avec le texte à publier.',
    'Tag a match live in one click per event, watch the momentum, get the report by moment, half-time points and a share card.': 'Tague un match en direct, un clic par événement : élan du match, rapport par temps de jeu, points de mi-temps et visuel à partager.',
    'Twelve modules, 36 lessons, pitch drills, match decisions and flash cards: football analysis and what it changes for analysts, coaches and managers.': 'Douze modules, 36 leçons, exercices sur le terrain, situations de match et cartes : l’analyse du football et ce qu’elle change pour les analystes, entraîneurs et managers.',
    'For coaches': 'Pour les entraîneurs', 'For analysts': 'Pour les analystes', 'For creators': 'Pour les créateurs',
    'The opponent’s structure, your plan, the runs you want, the training week and a one-page card for the staff, in one sitting.': 'L’organisation adverse, ton plan, les courses voulues, la semaine d’entraînement et une fiche d’une page pour le staff, en une séance.',
    'Three readable models: goal-based ratings checked against their own past predictions, a structural zone model and a rule-based movement engine.': 'Trois modèles lisibles : des notes tirées des buts et vérifiées sur leurs propres prévisions passées, un modèle structurel par zones et un moteur de mouvement à règles.',
    'Forecasts, explainers, quizzes, 3D replays and animated breakdowns in four formats, with captions, posts and voiceover scripts.': 'Prévisions, explications, quiz, replays 3D et décryptages animés en quatre formats, avec légendes, posts et scripts de voix off.',
    'Works offline as a single file.': 'Fonctionne hors ligne, en un seul fichier.',
    'Matchday Intelligence': 'Prévisions', 'Coach’s Room': 'Vestiaire tactique', 'Movement Lab': 'Labo de mouvement', 'Content Studio': 'Studio de contenu',
    'Simulating 50,000 seasons…': 'Simulation de 50 000 saisons…',
    'Fitting a rating for all 96 clubs in Europe\'s big five leagues, then playing out the rest of each season 10,000 times.': 'Calcul d’une note pour chaque club des cinq grands championnats, puis 10 000 simulations de la fin de chaque saison.',
    'Where every team finishes': 'Où chaque équipe termine',
    'Each row is a club, each column a final league position. The shade is the share of 10,000 simulated seasons in which the club finishes there; rows are sorted by projected points.': 'Chaque ligne est un club, chaque colonne une place finale. La teinte est la part des 10 000 saisons simulées où le club finit à cette place ; les lignes sont triées par points projetés.',
    'Table': 'Tableau', '3D skyline': 'Vue 3D',
    'Next round: what the model expects': 'Prochaine journée : ce qu’attend le modèle',
    'Win, draw and loss probabilities for each fixture. When a market feed is loaded, it shows as a thin bar underneath. Tap a fixture to open it in the match lab.': 'Probabilités de victoire, nul et défaite pour chaque match. Quand un flux de cotes est chargé, il apparaît en barre fine dessous. Touche un match pour l’ouvrir dans le labo de match.',
    'Home win': 'Victoire domicile', 'Draw': 'Nul', 'Away win': 'Victoire extérieur',
    'What if? Fix the results, replay the season': 'Et si ? Fixe les résultats, rejoue la saison',
    'Choose an outcome for any of the next fixtures and the model replays the rest of the season 10,000 times with those results locked in. Nothing is saved: it is a sandbox for “what does this match really change?”.': 'Choisis l’issue de l’un des prochains matchs et le modèle rejoue la fin de saison 10 000 fois avec ces résultats verrouillés. Rien n’est enregistré : c’est un bac à sable pour « que change vraiment ce match ? ».',
    'Replay the season': 'Rejouer la saison', 'Clear': 'Effacer', 'Pick at least one result.': 'Choisis au moins un résultat.',
    'Match lab': 'Labo de match',
    'Any two clubs in the league, any venue. Probabilities, expected goals and the full scoreline grid from the same model, plus an image card you can post.': 'Deux clubs du championnat, n’importe quel terrain. Probabilités, buts attendus et grille complète des scores du même modèle, plus un visuel à publier.',
    'Home': 'Domicile', 'Away': 'Extérieur', 'Make share card': 'Créer le visuel', 'Copy summary': 'Copier le résumé',
    'Outlined: the single most likely score. Scores above 5 goals are left off the grid but counted in every figure.': 'Encadré : le score le plus probable. Les scores au-delà de 5 buts sortent de la grille mais comptent dans chaque chiffre.',
    'Power table': 'Tableau de puissance',
    'Current standings with the model\'s read. Strength is the estimated goal difference per game against an average side on neutral ground. The bar runs from a poor run (10th percentile) to a hot one (90th); the tick is the average final total.': 'Le classement actuel lu par le modèle. La force est la différence de buts estimée par match face à une équipe moyenne sur terrain neutre. La barre va d’une mauvaise série (10e centile) à une très bonne (90e) ; le trait est le total final moyen.',
    'Club focus': 'Focus club', 'Club': 'Club',
    'Where a club can finish, what its run-in looks like, and which matches decide its season. Tap a club in the power table to open it here.': 'Où un club peut finir, à quoi ressemble sa fin de saison et quels matchs la décident. Touche un club dans le tableau de puissance pour l’ouvrir ici.',
    'Final position, 10,000 seasons': 'Place finale, 10 000 saisons', 'The run-in': 'La fin de saison',
    'Across Europe: how settled is each title race?': 'En Europe : chaque course au titre est-elle jouée ?',
    'Title chances for each league\'s top three. Tap a league to load it.': 'Chances de titre des trois premiers de chaque championnat. Touche un championnat pour le charger.',
    'Last matchday': 'Dernière journée', 'Latest results': 'Derniers résultats',
    'Each result with the chance the model gives that outcome, rated with today\'s numbers. Red marks anything under 25%: a one-in-four event, which a normal weekend produces several times.': 'Chaque résultat avec la chance que le modèle donnait à cette issue, avec les chiffres d’aujourd’hui. En rouge, tout ce qui est sous 25 % : un événement à une chance sur quatre, qu’un week-end normal produit plusieurs fois.',
    'Add the latest results': 'Ajouter les derniers résultats',
    'The open data behind this page is updated by volunteers and can lag. Paste results to bring the forecast up to date: one per line, as': 'Les données ouvertes de cette page sont mises à jour par des bénévoles et peuvent avoir du retard. Colle des résultats pour mettre la prévision à jour, un par ligne, sous la forme',
    'or': 'ou', '. They stay in this browser.': '. Ils restent dans ce navigateur.',
    'Results for the league on screen': 'Résultats pour le championnat affiché', 'Update the forecast': 'Mettre à jour la prévision', 'Remove my results': 'Retirer mes résultats',
    'How good is the model?': 'Que vaut le modèle ?',
    'Before each matchday, the model is refitted on the results known at that date and its predictions are scored against what happened, beside a naive guess that always uses the league\'s home, draw and away frequencies. Lower is better on both scores.': 'Avant chaque journée, le modèle est recalculé sur les seuls résultats connus à cette date et ses prévisions sont notées face à la réalité, à côté d’une référence naïve qui utilise toujours les fréquences domicile, nul, extérieur du championnat. Plus bas, c’est mieux pour les deux scores.',
    'How the model works, and what it cannot see': 'Comment marche le modèle, et ce qu’il ne voit pas',
    'Built to be understood. Every number above traces back to these six steps.': 'Conçu pour être compris. Chaque chiffre ci-dessus remonte à ces six étapes.',
    'Attack and defence from goals': 'Attaque et défense à partir des buts',
    'Each club gets an attack and a defence rating, fitted so that a Poisson goal model reproduces the goals it scored and conceded, home and away. Recent matches weigh more: a result from five months ago counts half.': 'Chaque club reçoit une note d’attaque et de défense, ajustée pour qu’un modèle de Poisson reproduise les buts marqués et encaissés, à domicile et à l’extérieur. Les matchs récents pèsent plus : un résultat d’il y a cinq mois compte pour moitié.',
    'Early-season noise is damped': 'Le bruit du début de saison est amorti',
    'Every club starts from six matches of league-average football before its own results are added, so one lucky week cannot make a contender.': 'Chaque club part de six matchs « moyens » avant que ses propres résultats ne s’ajoutent : une semaine heureuse ne suffit pas à faire un candidat au titre.',
    'The real calendar': 'Le vrai calendrier',
    'Every remaining fixture is played from the official schedule, home and away as listed, not against random opponents.': 'Chaque match restant est joué selon le calendrier officiel, domicile et extérieur compris, pas contre des adversaires tirés au hasard.',
    'Scores, not just results': 'Des scores, pas seulement des résultats',
    'Each simulated match draws a score, so goal difference builds up and breaks ties in the final table, as it does in reality (head-to-head rules are not modelled).': 'Chaque match simulé tire un score : la différence de buts se construit et départage au classement final, comme en réalité (les confrontations directes ne sont pas modélisées).',
    'Reading a probability': 'Lire une probabilité',
    'A 25% outcome is not "won\'t happen": it happens one weekend in four. The model\'s own track record sits above, so you can judge it over many matches, never one.': 'Une issue à 25 % ne veut pas dire « n’arrivera pas » : elle arrive un week-end sur quatre. Le bilan du modèle est affiché plus haut : juge-le sur beaucoup de matchs, jamais sur un seul.',
    'Blind spots': 'Angles morts',
    'Injuries, transfers, coaching changes, expected goals and fixture congestion are invisible to it. A market price, when loaded, sees some of these: a gap between the two is a question, not a bet.': 'Blessures, transferts, changements d’entraîneur, expected goals et calendrier chargé lui sont invisibles. Une cote, quand elle est chargée, en voit une partie : un écart entre les deux est une question, pas un pari.',
    'Data: openfootball/football.json, public domain (CC0 1.0): results and the full fixture list. Results you add stay in your browser.': 'Données : openfootball/football.json, domaine public (CC0 1.0) : résultats et calendrier complet. Les résultats que tu ajoutes restent dans ton navigateur.',
    'Analysis for discussion, not betting advice. Probabilities describe uncertainty; they do not predict a single result.': 'Analyse pour en discuter, pas un conseil de pari. Les probabilités décrivent l’incertitude ; elles ne prédisent pas un résultat.',
    'Download PNG': 'Télécharger le PNG', 'Close': 'Fermer',
    'If the download is blocked in this viewer, right-click or long-press the image to save it.': 'Si le téléchargement est bloqué ici, fais un clic droit ou un appui long sur l’image pour l’enregistrer.',
    'Board': 'Tableau', '3D terrain': 'Relief 3D', 'We have the ball': 'On a le ballon', 'They have the ball': 'Ils ont le ballon',
    'Tactics board': 'Tableau tactique',
    'Choose both systems, then switch phase: the players move into their in-possession or out-of-possession shapes, and every zone shows who has the numbers.': 'Choisis les deux systèmes, puis change de phase : les joueurs passent dans leur organisation avec ou sans ballon, et chaque zone montre qui a le nombre.',
    'Your team, attacking': 'Ton équipe, attaque vers la', 'right': 'droite', 'Opponent': 'Adversaire',
    'Tinted zones: white = you have more players nearby, blue = they do. Drag your players to reshape the system for this phase.': 'Zones teintées : blanc = tu as plus de joueurs à proximité, bleu = eux. Fais glisser tes joueurs pour remodeler le système dans cette phase.',
    'Your system': 'Ton système', 'Animate in Movement Lab': 'Animer dans le labo de mouvement', 'Reset shape': 'Rétablir l’organisation',
    'matchup edge': 'avantage du duel',
    'Matchup edge, −100 to +100, both phases combined. Each system’s overall average is removed, so it measures how the two shapes fit against each other, not which drawing is stronger in general.': 'Avantage du duel, de −100 à +100, les deux phases combinées. La moyenne générale de chaque système est retirée : on mesure comment les deux organisations s’emboîtent, pas quel dessin est le plus fort en général.',
    'Your squad: put names on the board': 'Ton effectif : mets des noms sur le tableau',
    'Innovation lab: change a role, measure what it costs': 'Labo d’innovation : change un rôle, mesure ce qu’il coûte',
    'Switch on up to three role or team innovations for your system. Players who move turn yellow, their old spots stay dashed, and every figure is recomputed by the same zone model as the board above. Then read the trade-off: what you gain, what you give away, who can play it and how opponents answer.': 'Active jusqu’à trois innovations de rôle ou d’équipe pour ton système. Les joueurs déplacés passent en jaune, leur ancienne place reste en pointillés, et chaque chiffre est recalculé par le même modèle de zones que le tableau. Lis ensuite l’arbitrage : ce que tu gagnes, ce que tu cèdes, qui peut le jouer et comment l’adversaire répond.',
    'Yellow: moved players, arrow from their usual spot. White and blue tints: who has the numbers in each zone after the change. Attacking to the right.': 'Jaune : joueurs déplacés, flèche depuis leur place habituelle. Teintes blanches et bleues : qui a le nombre dans chaque zone après le changement. Attaque vers la droite.',
    'Before → after': 'Avant → après', 'With the ball': 'Avec le ballon', 'Without it': 'Sans le ballon', 'Apply to the board': 'Appliquer au tableau',
    'You gain': 'Ce que tu gagnes', 'You give away': 'Ce que tu cèdes', 'Player profile': 'Profil de joueur', 'Coaching cue': 'Consigne', 'Train it': 'S’entraîner', 'How opponents answer': 'La réponse adverse', 'Seen at': 'Vu à',
    'Pick an innovation above to see its consequences.': 'Choisis une innovation ci-dessus pour voir ses conséquences.',
    'Counter-finder': 'Trouver la parade',
    'The three modern systems whose shape fits best against the one you pick, and the zones where that edge comes from.': 'Les trois systèmes modernes dont l’organisation s’emboîte le mieux face à celui que tu choisis, et les zones d’où vient cet avantage.',
    'Opponent system': 'Système adverse', 'How coaches usually beat it': 'Comment les entraîneurs le battent souvent',
    'Every system against every system': 'Chaque système contre chaque système',
    'Rows are your system, columns the opponent. Green: your structure has more players where it matters; blue: theirs does. Tap a cell to load it on the board. This measures where numbers line up, not who wins: players, intensity and coaching decide that.': 'Les lignes sont ton système, les colonnes l’adversaire. Vert : ta structure a plus de joueurs là où ça compte ; bleu : la leur. Touche une case pour la charger sur le tableau. On mesure où les nombres s’alignent, pas qui gagne : joueurs, intensité et coaching en décident.',
    'Game plan': 'Plan de match',
    'Uses the two systems on the board. Add how the opponent plays and what you want from the match, and get a one-page plan with in-game adjustments, ready to paste into the staff group.': 'Utilise les deux systèmes du tableau. Ajoute comment joue l’adversaire et ce que tu veux du match, et obtiens un plan d’une page avec les ajustements en cours de match, prêt à coller dans le groupe du staff.',
    'How do they play?': 'Comment jouent-ils ?', 'Patient build-up': 'Relance patiente', 'Direct, long balls': 'Direct, ballons longs', 'Low block, counter': 'Bloc bas, contre', 'High press': 'Pressing haut',
    'Your ambition': 'Ton ambition', 'Dominate': 'Dominer', 'Balanced': 'Équilibré', 'Underdog': 'Outsider', 'Copy plan': 'Copier le plan',
    'Training week for this plan': 'Semaine d’entraînement pour ce plan',
    'A common tactical-periodisation week for a Saturday match, with exercises chosen to rehearse the plan above. Sizes are starting points: adapt them to your squad and level.': 'Une semaine type de périodisation tactique pour un match le samedi, avec des exercices choisis pour répéter le plan ci-dessus. Les dimensions sont des points de départ : adapte-les à ton effectif et à ton niveau.',
    'Tactical history: matches that changed how coaches think': 'Histoire tactique : les matchs qui ont changé la façon de penser des entraîneurs',
    'Twelve well-documented cases. The board can load an approximation of each matchup; historical shapes were more fluid than any diagram.': 'Douze cas bien documentés. Le tableau peut charger une approximation de chaque duel ; les organisations historiques étaient plus fluides que n’importe quel schéma.',
    'The vocabulary behind the board': 'Le vocabulaire du tableau', 'Eight terms that every plan on this page uses.': 'Huit termes qu’utilise chaque plan de cette page.',
    'Half-spaces': 'Demi-espaces', 'The two vertical lanes between the centre and each wing. Hard to defend because they sit between full-back and centre-back.': 'Les deux couloirs verticaux entre l’axe et chaque aile. Durs à défendre car ils se situent entre latéral et central.',
    'Rest defence': 'Structure de sécurité', 'The players who stay behind the ball while you attack, often three plus two, to stop counters before they start.': 'Les joueurs qui restent derrière le ballon pendant que tu attaques, souvent trois plus deux, pour stopper les contres avant qu’ils ne partent.',
    'Pressing trigger': 'Déclencheur de pressing', 'An agreed cue for the whole team to press: a backward pass, a heavy touch, a pass towards the touchline.': 'Un signal convenu pour que toute l’équipe presse : une passe en retrait, un contrôle lourd, une passe vers la touche.',
    'Block height': 'Hauteur du bloc', 'Where your back line and midfield sit without the ball: high, mid or low. It sets how much space is behind you.': 'Où se placent ta défense et ton milieu sans ballon : haut, médian ou bas. Elle fixe l’espace que tu laisses dans ton dos.',
    'Counter-press': 'Contre-pressing', 'Pressing straight after losing the ball, usually for about five seconds, before dropping back into shape.': 'Presser juste après la perte du ballon, en général environ cinq secondes, avant de se replacer.',
    'Third-man run': 'Appel du troisième homme', 'A passes to B, who lays it first time to C running into space. It beats man-marking because C was never A’s target.': 'A passe à B, qui remet en une touche à C lancé dans l’espace. Ça bat le marquage individuel car C n’était pas la cible de A.',
    'Pinning': 'Fixer', 'Holding a position to keep a defender busy, so that space opens for someone else.': 'Tenir une position pour occuper un défenseur, afin d’ouvrir l’espace pour un autre.',
    'Overload to isolate': 'Surcharger pour isoler', 'Crowd one side to drag the opponent across, then switch to create a one-against-one on the other.': 'Charger un côté pour attirer l’adversaire, puis renverser pour créer un un contre un de l’autre.',
    'How the numbers work: each system has a hand-drawn in-possession and out-of-possession shape. The pitch is split into three thirds and five lanes; the board counts outfield players per zone and weights each player’s presence by distance (about 10 metres of reach). Each zone’s balance is capped, so a one-player edge matters and a fourth spare player adds little; the decisive thirds weigh more. Each system’s average across all opponents is then removed, leaving the matchup edge: how the two shapes fit together. A goalkeeper counts only when he steps out of his goal. Counters and the matrix use the fifteen modern systems; the four historical ones (2-3-5, WM, MM, 4-2-4) are on the board for the history cases.': 'Comment marchent les chiffres : chaque système a une organisation dessinée avec et sans ballon. Le terrain est découpé en trois tiers et cinq couloirs ; le tableau compte les joueurs de champ par zone et pondère la présence de chacun selon la distance (environ 10 mètres de portée). L’équilibre de chaque zone est plafonné : un joueur d’avance compte, un quatrième joueur en plus apporte peu ; les tiers décisifs pèsent plus. La moyenne de chaque système face à tous les adversaires est ensuite retirée, ce qui laisse l’avantage du duel : comment les deux organisations s’emboîtent. Un gardien ne compte que s’il sort de son but. Les parades et la matrice utilisent les quinze systèmes modernes ; les quatre historiques (2-3-5, WM, MM, 4-2-4) sont sur le tableau pour les cas d’histoire.',
    'What it is not: a record of real matches. No open dataset that may be republished links formations to results for every match ever played. Use the board to ask better questions; trust players, intensity and the opponent’s coach to answer them.': 'Ce que ce n’est pas : un relevé de vrais matchs. Aucune donnée ouverte republiable ne relie les systèmes aux résultats de tous les matchs joués. Utilise le tableau pour poser de meilleures questions ; les joueurs, l’intensité et l’entraîneur adverse y répondront.',
    'Movement lab': 'Labo de mouvement', '2D board': 'Tableau 2D', '3D stadium': 'Stade 3D', 'Broadcast': 'Télévision', 'Tactical': 'Tactique', 'Overhead': 'Vue de dessus', 'Player’s eye': 'Vue du joueur',
    'Play': 'Lire', 'Pause': 'Pause', 'Replay': 'Rejouer', 'Quiz: guess the run': 'Quiz : devine la course', 'Edit as my own': 'Modifier en version perso', 'New situation': 'Nouvelle situation', 'Editing': 'Modification',
    'Drag players and the ball for this step. Add steps to build the sequence; it is saved in this browser.': 'Fais glisser les joueurs et le ballon pour cette étape. Ajoute des étapes pour construire la séquence ; elle est enregistrée dans ce navigateur.',
    '+ Add step': '+ Ajouter une étape', 'Delete step': 'Supprimer l’étape', 'Copy as code': 'Copier en code', 'Import code': 'Importer un code', 'Delete situation': 'Supprimer la situation', 'Done': 'Terminé',
    'Your team': 'Ton équipe', 'Ball and pass': 'Ballon et passe', 'Arrows: each player’s run in the next step. Tap a player to follow him.': 'Flèches : la course de chaque joueur à l’étape suivante. Touche un joueur pour le suivre.',
    'Roles: change one, and the whole movement changes': 'Les rôles : changes-en un, et tout le mouvement change',
    'Every player, on both teams, has a role with its own runs in each situation. Swap an overlapping full-back for an inverted one, or set their striker as a false 9, and the animation, the ball’s path and the captions update.': 'Chaque joueur, dans les deux équipes, a un rôle avec ses propres courses dans chaque situation. Remplace un latéral débordant par un latéral intérieur, ou fais de leur attaquant un faux 9, et l’animation, le trajet du ballon et les légendes se mettent à jour.',
    'How the movement is generated': 'Comment le mouvement est généré',
    'Nothing is a pre-recorded clip: every frame is computed from four rules, so any system, role or opponent combination produces its own movement.': 'Rien n’est préenregistré : chaque image est calculée à partir de quatre règles, donc chaque combinaison de système, de rôle ou d’adversaire produit son propre mouvement.',
    'A shape per phase': 'Une organisation par phase', 'Each system has an out-of-possession position for every slot; each role adds its own in-possession position.': 'Chaque système a une position sans ballon pour chaque poste ; chaque rôle ajoute sa propre position avec ballon.',
    'Roles react to situations': 'Les rôles réagissent aux situations', 'For every situation (build-up, settled attack, final third, counter, block, high press, box defence) a role has a specific position and run.': 'Pour chaque situation (relance, attaque placée, dernier tiers, contre, bloc, pressing haut, défense de surface), un rôle a une position et une course propres.',
    'The ball pulls the team': 'Le ballon attire l’équipe', 'Without the ball, the block slides towards it, narrows and steps up or drops with its height; the nearest players press the ball and close the passing lanes.': 'Sans ballon, le bloc coulisse vers lui, se resserre et monte ou recule selon sa hauteur ; les joueurs les plus proches pressent le porteur et ferment les lignes de passe.',
    'The ball follows the roles': 'Le ballon suit les rôles', 'Each step names who receives; the pass goes to wherever his role has taken him. Change his role and the pass changes.': 'Chaque étape désigne le receveur ; la passe va là où son rôle l’a mené. Change son rôle et la passe change.',
    'A teaching model: real players read the game, vary their runs and react to individual opponents. Use the animations to explain principles to a squad, not as a prediction of what a specific team will do.': 'Un modèle pédagogique : de vrais joueurs lisent le jeu, varient leurs courses et réagissent à leurs adversaires directs. Utilise les animations pour expliquer des principes à un groupe, pas pour prédire ce que fera une équipe précise.',
    'Loading the models…': 'Chargement des modèles…', 'Content': 'Contenu', 'Carousel extras': 'Options du carrousel', 'Cover slide with a hook': 'Couverture avec une accroche', 'Closing slide with a call to action': 'Dernière page avec un appel à l’action',
    'Format': 'Format', 'Portrait 4:5': 'Portrait 4:5', 'Square': 'Carré', 'Story 9:16': 'Story 9:16', 'Landscape': 'Paysage', 'Brand': 'Marque', 'Name': 'Nom', 'Handle': 'Pseudo', 'Theme': 'Thème', 'Pitch': 'Pelouse', 'Night': 'Nuit', 'Chalk': 'Craie', 'Accent colour': 'Couleur d’accent',
    'Download this slide': 'Télécharger ce visuel', 'Download all slides (ZIP)': 'Télécharger tous les visuels (ZIP)', 'Play animation': 'Lire l’animation', 'Record video': 'Enregistrer la vidéo',
    'The words that go with it': 'Le texte qui va avec', 'Written from the same numbers as the graphic. Edit them in your own voice before posting.': 'Écrit à partir des mêmes chiffres que le visuel. Remets-le à ta voix avant de publier.',
    'Every figure comes from the three tools: the goal-based forecast and 10,000 simulated seasons (open data from openfootball, public domain), the structural formation model, and the rule-based movement engine. Graphics say what they are: forecasts and teaching models, not certainties.': 'Chaque chiffre vient des trois outils : la prévision fondée sur les buts et 10 000 saisons simulées (données ouvertes openfootball, domaine public), le modèle structurel des systèmes et le moteur de mouvement à règles. Les visuels disent ce qu’ils sont : des prévisions et des modèles pédagogiques, pas des certitudes.',
    'Settings and imported situations are kept in this browser only.': 'Les réglages et situations importées restent dans ce navigateur.',
    'Esc': 'Échap', 'move': 'naviguer', 'open': 'ouvrir', 'anywhere to search': 'partout pour rechercher',
    'How the tools connect': 'Comment les outils s’enchaînent', 'League': 'Championnat', 'View': 'Vue', 'Swap home and away': 'Inverser domicile et extérieur',
    'Calibration chart': 'Graphique de calibration', 'Phase': 'Phase', 'Animated tactics board': 'Tableau tactique animé', 'Camera': 'Caméra', 'Previous step': 'Étape précédente', 'Next step': 'Étape suivante', 'Timeline': 'Chronologie',
    'Situation name': 'Nom de la situation', 'Caption for this step': 'Légende de cette étape', 'Situation code': 'Code de la situation', 'Tools': 'Outils',
    'Your hook (blank: the first hook idea)': 'Ton accroche (vide : la première idée)', 'Your call to action (blank: follow prompt)': 'Ton appel à l’action (vide : invitation à suivre)', 'Post preview': 'Aperçu du post', 'Slides': 'Visuels',
    'A club, a system, “352 v 4231”, a template…': 'Un club, un système, « 352 v 4231 », un gabarit…', 'Search everything ': 'Tout rechercher',
    'You ↓ · Them →': 'Toi ↓ · Eux →', 'Transitions': 'Transitions', 'Copied': 'Copié', 'Copy plan': 'Copier le plan', 'Load on board': 'Charger sur le tableau',
    'Present to the squad': 'Présenter au groupe', 'Team talk: present to the squad': 'Causerie : présenter au groupe',
    // Palette
    'Go to': 'Aller à', 'Tool': 'Outil', 'System': 'Système', 'Situation': 'Situation', 'Template': 'Gabarit', 'Innovation': 'Innovation', 'Lesson': 'Leçon', 'Term': 'Terme', 'Match-up': 'Duel',
    'Match notebook': 'Carnet de match', 'Notebook demo match': 'Match de démonstration du carnet', 'Innovation lab': 'Labo d’innovation',
    'Movement in the 3D stadium': 'Mouvement dans le stade 3D', 'Player’s-eye camera': 'Caméra vue du joueur', 'Overload terrain': 'Relief des surnombres', 'Season skyline': 'Vue 3D de la saison',
    'What if? Replay the season': 'Et si ? Rejouer la saison', 'Final check': 'Contrôle final', 'Pitch drills': 'Exercices sur le terrain', 'Match situations': 'Situations de match', 'Key terms': 'Termes clés', 'Review my mistakes': 'Revoir mes erreurs',
    'Nothing found. Try a club, a system such as 3-5-2, or “433 v 442”.': 'Rien trouvé. Essaie un club, un système comme 3-5-2, ou « 433 v 442 ».',
    // Académie
    'Ardoise Academy': 'Académie Ardoise', 'Learn to read football, and what it changes on the job.': 'Apprendre à lire le football, et ce que ça change dans le métier.',
    'All lessons done': 'Toutes les leçons faites', 'Take the final check': 'Passer le contrôle final', 'Today’s session': 'Séance du jour',
    'What you deliver': 'Ce que tu livres', 'Getting there': 'Y arriver', 'Core': 'Essentiel',
    'Learn by doing': 'Apprendre en pratiquant',
    'Reading is the start. These three spaces make the knowledge stick: endless drills generated by the zone model, decisions to take as analyst, coach or manager, and cards that come back until you know them.': 'Lire n’est qu’un début. Ces trois espaces ancrent les connaissances : des exercices sans fin générés par le modèle de zones, des décisions à prendre en analyste, entraîneur ou manager, et des cartes qui reviennent jusqu’à ce que tu les saches.',
    'Practice': 'Pratiquer', 'Find the free zone, spot the danger, pick the counter-system, predict what an innovation changes. New questions every time.': 'Trouve la zone libre, repère le danger, choisis le système qui contre, prédis ce que change une innovation. De nouvelles questions à chaque fois.',
    'Decide': 'Décider', 'Half-time at 0–1, a low block to break, a signing to judge: choose, then see why each option works or not.': 'Mi-temps à 0–1, un bloc bas à casser, une recrue à juger : choisis, puis vois pourquoi chaque option marche ou non.',
    'Remember': 'Retenir', 'Flash cards with spaced repetition: the ones you miss come back first, the ones you know move on.': 'Des cartes à répétition espacée : celles que tu rates reviennent d’abord, celles que tu sais s’espacent.',
    'A century of tactical innovation': 'Un siècle d’innovations tactiques',
    'Each step changed what coaches ask of players, and what clubs recruit. Open any of them on the board or in the Innovation lab.': 'Chaque étape a changé ce que les entraîneurs demandent aux joueurs, et ce que les clubs recrutent. Ouvre-les sur le tableau ou dans le labo d’innovation.',
    'Consequence:': 'Conséquence :', 'See it': 'Voir', 'Final check': 'Contrôle final',
    'Fifteen questions drawn from every module. Score 80% or more to unlock a completion record you can download.': 'Quinze questions tirées de tous les modules. Obtiens 80 % ou plus pour débloquer un relevé de parcours à télécharger.',
    'On the job': 'Dans le métier', 'Check yourself': 'Vérifie tes acquis', 'Lesson complete.': 'Leçon terminée.', 'Final check →': 'Contrôle final →',
    '15 questions from all modules · 80% to pass · answers revealed at the end': '15 questions de tous les modules · 80 % pour réussir · réponses dévoilées à la fin',
    'See my score': 'Voir mon score', '0 of 15 answered': '0 sur 15 répondues', 'Name on the record': 'Nom sur le relevé', 'Download the record (PNG)': 'Télécharger le relevé (PNG)', 'Try again': 'Réessayer', 'Your name': 'Ton nom', 'Your track': 'Ton parcours',
    'Next situation →': 'Situation suivante →', 'Open on the board': 'Ouvrir sur le tableau', 'Review': 'Révision', 'Questions to review': 'Questions à revoir', '← Academy': '← Académie', 'Pitch drills →': 'Exercices sur le terrain →',
    'You are the analyst, the coach or the manager. Choose, then read why each option works or does not. There is often more than one defensible answer: the point is the reasoning.': 'Tu es l’analyste, l’entraîneur ou le manager. Choisis, puis lis pourquoi chaque option marche ou non. Il y a souvent plus d’une réponse défendable : ce qui compte, c’est le raisonnement.',
    'decided': 'tranchée', 'See it in the Innovation lab': 'Voir dans le labo d’innovation',
    'Say the definition to yourself, then reveal it.': 'Dis-toi la définition, puis révèle-la.', 'Again': 'À revoir', 'I knew it': 'Je savais', 'Show the definition': 'Voir la définition', 'Cards per box': 'Cartes par boîte', 'Pitch divided into 15 zones': 'Terrain découpé en 15 zones',
    'Analyst': 'Analyste', 'Coach': 'Entraîneur', 'Manager': 'Manager', 'Remember ': 'Retenir',
    // Carnet
    'Tag the match. Read the pattern. Brief the staff.': 'Tague le match. Lis la tendance. Briefe le staff.',
    'One click per event, live or on video. The notebook counts, draws the momentum, drafts the report by moment and suggests where to look in the Innovation lab and the Academy.': 'Un clic par événement, en direct ou en vidéo. Le carnet compte, dessine l’élan du match, rédige le rapport par temps de jeu et indique où regarder dans le labo d’innovation et l’académie.',
    'New match': 'Nouveau match', 'Their system': 'Leur système', 'Competition or note': 'Compétition ou note', 'Start tagging': 'Commencer à taguer', 'Open a demo match': 'Ouvrir un match de démonstration',
    'The demo is invented data, there to explore the report.': 'La démo utilise des données inventées, pour explorer le rapport.', 'Your matches': 'Tes matchs',
    'None yet. Your matches stay in this browser; export them as JSON to keep a copy.': 'Aucun pour l’instant. Tes matchs restent dans ce navigateur ; exporte-les en JSON pour en garder une copie.',
    'Import a match (JSON)': 'Importer un match (JSON)', 'How to use it': 'Mode d’emploi',
    'Start the clock at kick-off (space bar).': 'Lance le chrono au coup d’envoi (barre d’espace).', 'One click per event: the team, the action, the zone.': 'Un clic par événement : l’équipe, l’action, la zone.',
    'Add short notes: mark each as observation or interpretation.': 'Ajoute des notes courtes : marque chacune comme observation ou interprétation.', 'At half-time, open the report: three points for the dressing room.': 'À la mi-temps, ouvre le rapport : trois points pour le vestiaire.',
    'Lesson: watching like an analyst →': 'Leçon : regarder comme un analyste →', 'Finishing': 'Finition', 'Goal': 'But', 'Shot in box': 'Tir dans la surface', 'Shot from distance': 'Tir de loin', 'Chance from': 'Occasion sur', 'Regain in': 'Récupération', 'Set pieces': 'Coups de pied arrêtés', 'Corner': 'Corner', 'Free kick in range': 'Coup franc bien placé',
    'won the ball': 'a récupéré le ballon', 'was played through': 'a été contourné', '← Matches': '← Matchs', 'Half-time': 'Mi-temps', 'Tag': 'Taguer', 'Report': 'Rapport', 'Observation': 'Observation', 'Interpretation': 'Interprétation', 'Add': 'Ajouter',
    'Momentum': 'Élan du match', 'So far': 'Jusqu’ici', 'Last events': 'Derniers événements', 'Undo last': 'Annuler le dernier', 'Nothing tagged yet.': 'Rien de tagué pour l’instant.',
    'Notes': 'Notes', 'Observations': 'Observations', 'Interpretations': 'Interprétations', 'None.': 'Aucune.',
    'Check each interpretation against at least two clips before it goes in the report.': 'Vérifie chaque interprétation sur au moins deux séquences avant de la mettre dans le rapport.',
    'Where to look next': 'Pistes', 'Rules of thumb from counts you tagged: they point at questions to check on video, not at conclusions.': 'Des règles empiriques tirées de tes comptages : elles pointent des questions à vérifier en vidéo, pas des conclusions.',
    'Share card (PNG)': 'Visuel à partager (PNG)', 'Report (.md)': 'Rapport (.md)', 'Events (.csv)': 'Événements (.csv)', 'Backup (.json)': 'Sauvegarde (.json)',
    'Note (N): what you see, or what you think it means': 'Note (N) : ce que tu vois, ou ce que tu crois que ça signifie', 'Kind of note': 'Type de note', 'Delete this match': 'Supprimer ce match', 'Minus one minute': 'Moins une minute', 'Plus one minute': 'Plus une minute', 'Momentum by five-minute block': 'Élan par tranches de cinq minutes', 'League, matchday, video or live': 'Championnat, journée, vidéo ou direct', 'Us': 'Nous',
    // Prévisions (contenu dynamique fréquent)
    'Title': 'Titre', 'Drop': 'Relégation', 'Strength': 'Force', 'Final points range': 'Fourchette de points finale', 'Form': 'Forme', 'xG for / against': 'xG pour / contre', 'P': 'J', 'Pts': 'Pts', 'GD': 'Diff.', 'W-D-L': 'G-N-P',
    'One result rarely moves a season by much: that is the point of seeing it.': 'Un résultat bouge rarement beaucoup une saison : c’est tout l’intérêt de le voir.',
    'No club moves by half a point or more.': 'Aucun club ne bouge d’un demi-point ou plus.', 'Replaying 10,000 seasons…': 'Simulation de 10 000 saisons…',
    'points now': 'points aujourd’hui', 'No matches left.': 'Plus de match à jouer.', 'Scoring the model against past matchdays…': 'Notation du modèle sur les journées passées…',
    'Log loss, model': 'Log loss, modèle', 'Ranked probability score': 'Score de probabilité classée (RPS)', 'Paste at least one result.': 'Colle au moins un résultat.', 'Re-running 10,000 seasons…': 'Nouvelle simulation de 10 000 saisons…', 'Your results were removed.': 'Tes résultats ont été retirés.'
  };
  var RULES = [
    [/^Club focus: (.+)$/, 'Focus club : $1'],
    [/^(\d+) results? fixed\. Scorelines are set at 1–0, 1–1 or 0–1\.$/, '$1 résultat(s) fixé(s). Les scores sont fixés à 1–0, 1–1 ou 0–1.'],
    [/^(\d+) results? locked in\. Changes of at least half a point, biggest first\.$/, '$1 résultat(s) verrouillé(s). Variations d’au moins un demi-point, les plus fortes d’abord.'],
    [/^(\w+) win$/, 'Victoire $1'],
    [/^Hardest left: (.+)\.$/, 'Les plus difficiles : $1.'],
    [/^expected from (\d+) matches left$/, 'attendus sur les $1 matchs restants'],
    [/^final points, 8 seasons in 10$/, 'points finaux, 8 saisons sur 10'],
    [/^And (\d+) more\.$/, 'Et $1 de plus.'],
    [/^Top (\d+)$/, 'Top $1'],
    [/^(\d+) of 15 answered$/, '$1 sur 15 répondues'],
    [/^Matchup edge against their (.+): $/, 'Avantage du duel face à leur $1 : '],
    [/^Not available for a (.+): (.+)\.$/, 'Indisponible pour un $1 : $2.'],
    [/^Applied to your (.+?): (.+)\. Drag players to fine-tune; “Reset shape” restores the original\.$/, 'Appliqué à ton $1 : $2. Fais glisser les joueurs pour affiner ; « Rétablir l’organisation » revient à l’original.'],
    [/^Moves the same player as (.+): the later choice wins\.$/, 'Déplace le même joueur que $1 : le dernier choix l’emporte.'],
    [/^The model counts who can reach each zone, not pressing intensity or quality: a lower score can still be the right choice when the opponent cannot exploit it\.$/, 'Le modèle compte qui peut atteindre chaque zone, pas l’intensité du pressing ni la qualité : un score plus bas peut rester le bon choix si l’adversaire ne sait pas l’exploiter.'],
    [/^(\d+) results? added(.*)$/, '$1 résultat(s) ajouté(s)$2']
  ];
  var ATTR = ['placeholder', 'aria-label', 'title'];
  function tx(s) {
    var k = s.replace(/\s+/g, ' ').trim(); if (!k || !/[A-Za-z]/.test(k)) return null;
    if (D[k] != null) return s.replace(k, D[k]);
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(k)) return s.replace(k, k.replace(RULES[i][0], RULES[i][1]));
    return null;
  }
  function walk(root) {
    if (root.nodeType === 3) { var v = tx(root.nodeValue); if (v != null && v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|CANVAS)$/.test(root.nodeName) || root.closest('svg text')) return;
    ATTR.forEach(function (a) { var v = root.getAttribute && root.getAttribute(a); if (v) { var t = tx(v); if (t != null && t !== v) root.setAttribute(a, t); } });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { var p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue; var t2 = tx(n.nodeValue); if (t2 != null && t2 !== n.nodeValue) n.nodeValue = t2; }
      else ATTR.forEach(function (a) { var v2 = n.getAttribute(a); if (v2) { var t3 = tx(v2); if (t3 != null && t3 !== v2) n.setAttribute(a, t3); } });
    }
  }
  document.title = D[document.title] || document.title;
  var md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', 'Ardoise : prévisions football sur 10 000 saisons simulées, vestiaire tactique et labo d’innovation, labo de mouvement 3D, studio de contenu, carnet de match et académie. Un seul fichier, hors ligne.');
  var sh = document.querySelector('#app-studio header h1');
  if (sh) { var note = document.createElement('p'); note.className = 'mut fr-note'; note.textContent = 'Les textes générés par le studio (visuels, légendes, posts, scripts de voix off) restent en anglais dans cette version ; l’interface est en français.'; sh.insertAdjacentElement('afterend', note); }
  walk(document.body);
  var pend = [], sched = false;
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'characterData') pend.push(m.target); else m.addedNodes.forEach(function (n) { pend.push(n); }); });
    if (!sched) { sched = true; requestAnimationFrame(function () { sched = false; var l = pend; pend = []; l.forEach(function (n) { if (n.isConnected) walk(n); }); }); }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  ARDOISE.tx = tx;
})();
