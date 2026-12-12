/* Académie, module 14 : lire une saison. Enjeux d'un match, part de chance, calibrage de son propre jugement.
   Chaque leçon renvoie vers l'outil qui calcule la même chose sur le championnat en cours. */
ACAD.modules.push({ k: 'm14', n: 'Reading a season', d: 'Which match really matters, how much of a table is luck, and how to train your own judgement against a model.', lessons: [
  { id: 'leverage', t: 'What a match is worth', min: 6,
    body: ['Three points are not worth the same everywhere. Simulate the rest of the season many times, then split the simulations by the result of one match: home win, draw, away win. For each club, compare its chance of the title, qualification or relegation in the best and the worst case. That gap is what the match is worth.',
      'The match that matters most is often not the one between the top two. A game between two sides in the bottom five can move relegation odds by fifteen points while a title clash in October moves the title by five.',
      'The same split shows the knock-on effects: clubs that are not even playing see their odds change, because a rival dropped points. Watching those “third-party” swings is how analysts spot which result to hope for elsewhere.'],
    key: ['Split simulated seasons by one result, compare best and worst case', 'Big matches are where the odds move most, not where the big clubs play', 'Results elsewhere move your odds too'],
    job: { analyst: 'Rank the weekend by stakes, not by table position: it is a better story and a better briefing.', coach: 'Name the stakes to the players with one number: “a win takes our survival chance from 55% to 70%”.', manager: 'Plan rotation around the fixtures with the largest swing, not the most famous opponents.' },
    try: { l: 'See this round’s stakes', h: '#matchday', scroll: 'stakes' },
    quiz: [
      { q: 'How do you measure what a single match is worth for a club?', o: ['Its opponent’s league position', 'The gap between the club’s chances when the match is won and when it is lost, across simulated seasons', 'The number of points available', 'The TV audience'], a: 1, e: 'Split the simulations by result and compare.' },
      { q: 'Why can a club that is not playing see its relegation chance move this weekend?', o: ['It cannot', 'Because a rival’s result changes the points it has to beat', 'Because of the weather', 'Because of goal difference only'], a: 1, e: 'League positions are relative: a rival’s points are your problem.' }] },
  { id: 'luck', t: 'How much of the table is luck?', min: 6,
    body: ['Before every match, a model gives each side a chance to win, draw and lose. Three times the win chance plus the draw chance is the points that the game was worth on average: expected points. Add them up over a season and compare with the points actually taken.',
      'A gap is normal. Each match can only give 0, 1 or 3 points, so a club’s total swings a lot around its expectation: after ten games, being three or four points above or below is ordinary. Only a gap beyond about 1.65 standard deviations, computed from the spread of each game, is unusual enough to look for a cause.',
      'Luck does not persist. Clubs far above their expected points tend to come back towards them, and clubs far below tend to recover. That is why a model built on goals and ratings, not on points, usually reads the second half of a season better than the table does.'],
    key: ['Expected points = 3 × win chance + draw chance, before each match', 'Small gaps are noise; test them against the game-by-game spread', 'Luck fades: expect regression towards expected points'],
    job: { analyst: 'Show points minus expected points, with the noise band, before anyone calls a run a crisis or a revolution.', coach: 'A lucky run is not a validation of the plan, an unlucky one is not its refutation: review the chances, not the scoreline.', manager: 'Do not sack or extend on a points gap that sits inside the noise band.' },
    try: { l: 'Open the luck table', h: '#matchday', scroll: 'luck' },
    quiz: [
      { q: 'A side had a 50% win chance and a 25% draw chance. Its expected points from the match are…', o: ['1.5', '1.75', '2', '3'], a: 1, e: '3 × 0.50 + 0.25 = 1.75.' },
      { q: 'A club is four points above its expected points after eight games. What is the safest reading?', o: ['It has found a winning formula', 'Probably ordinary luck: check the noise band before drawing conclusions', 'The model is broken', 'It will be relegated'], a: 1, e: 'A few points either way is normal over a handful of games.' }] },
  { id: 'calibration', t: 'Training your own judgement', min: 7,
    body: ['Being right about a single match says little: a 70% favourite loses three times in ten. Judgement is measured over many forecasts with a proper score. The Brier score adds the squared gap between each probability and what happened: 0 is perfect, a coin-flip guess on three outcomes scores about 0.67.',
      'Calibration is the second test. Gather every time you said “around 60%”: did it happen about six times in ten? Most people are overconfident on strong opinions and too timid on weak ones. The fix is mechanical: pull extreme numbers towards the middle until your 80% really happens eight times in ten.',
      'Playing against a model is the fastest way to learn. Make your call before seeing the model’s, then score both. Where you beat it, you probably saw something it cannot (an injury, a tactical change); where it beats you, your intuition was louder than the evidence.'],
    key: ['Brier score: squared error of the probabilities, lower is better', 'Calibrated: your 60% happens six times in ten', 'Commit before you see the model, then compare'],
    job: { analyst: 'Keep a forecast log for the staff; after twenty matches, show each person their calibration.', coach: 'Ask for a number before the match (“how sure are you we keep a clean sheet?”) and score it after.', manager: 'Weight advisers by their record, not by their confidence.' },
    try: { l: 'Play against the model', h: '#matchday', scroll: 'duel' },
    quiz: [
      { q: 'You said 80% home win, 15% draw, 5% away, and the home side won. Your Brier score is…', o: ['0.065', '0.2', '0.8', '1'], a: 0, e: '(0.8−1)² + 0.15² + 0.05² = 0.04 + 0.0225 + 0.0025 = 0.065.' },
      { q: 'When you say 80%, it happens 60% of the time. What should you change?', o: ['Nothing', 'Pull your strong opinions towards the middle', 'Say 90% instead', 'Stop forecasting'], a: 1, e: 'You are overconfident: your high numbers are too high.' }] }
,
  { id: 'pressure', t: 'Planning a season by pressure', min: 7,
    body: ['Difficulty and importance are two different things. A trip to the champions is hard but often changes little: a defeat is expected, a win is a bonus. A home game against a direct rival is easier on paper and can decide the season, because the same three points are taken from a competitor.',
      'To measure importance, simulate the season, split the simulations by the result of one match and see how far the club’s objective moves (title, qualification or survival). Weight each result by its probability, otherwise an unlikely win at the leader looks decisive. The average shift is the pressure of that match.',
      'Pressure gives a rotation plan: find the heaviest three-match stretch and have the strongest eleven fresh for it; rest players where pressure is lowest, not where the opponent is weakest. Re-read the calendar every week: one result changes the pressure of all the others.'],
    key: ['Importance is not difficulty', 'Pressure = expected shift of the objective, each result weighted by its probability', 'Rotate where pressure is lowest, peak for the heaviest stretch'],
    job: { analyst: 'Send the staff a pressure calendar for the next twelve matches every Monday, with the heaviest stretch marked.', coach: 'Plan training load backwards from the heaviest stretch, not from the hardest opponent.', manager: 'Use the pressure calendar to decide when a new signing must be ready, and when a loan exit costs least.' },
    try: { l: 'Open the pressure calendar', h: '#matchday', scroll: 'pressure' },
    quiz: [
      { q: 'Why can an away match at the leader carry less pressure than a home match against a direct rival?', o: ['Because away matches never matter', 'Because a defeat at the leader is expected and changes little, while the rival match takes points from a competitor', 'Because the leader always wins', 'Because of the crowd'], a: 1, e: 'Pressure measures what the result changes, not how hard the match is.' },
      { q: 'Where does rotation cost least?', o: ['Against the weakest opponent', 'In the matches with the lowest pressure', 'Always at home', 'In the last match of the season'], a: 1, e: 'Rest players where the result moves the objective least.' }] }
] });
ACAD.tracks.forEach(function (t) {
  var at = t.modules.indexOf('m13');
  if (t.modules.indexOf('m14') < 0) t.modules.splice(at >= 0 ? at + 1 : t.modules.length, 0, 'm14');
});

if (typeof window !== 'undefined' && window.ARDOISE && window.ARDOISE.lang === 'fr') (function () {
  var M = ACAD.modules.find(function (m) { return m.k === 'm14'; });
  M.n = 'Lire une saison';
  M.d = 'Quel match compte vraiment, quelle part du classement tient à la chance, et comment entraîner son propre jugement contre un modèle.';
  var F = {
    leverage: { t: 'Ce que vaut un match',
      body: ['Trois points ne valent pas la même chose partout. Simulez la fin de saison de nombreuses fois, puis triez les simulations selon le résultat d’un match : victoire à domicile, nul, victoire à l’extérieur. Pour chaque club, comparez sa chance de titre, de qualification ou de relégation dans le meilleur et le pire cas. Cet écart, c’est ce que vaut le match.',
        'Le match qui compte le plus n’est souvent pas celui entre les deux premiers. Un match entre deux équipes du bas de tableau peut déplacer les chances de relégation de quinze points quand un choc pour le titre en octobre ne déplace le titre que de cinq.',
        'Le même tri montre les effets en chaîne : des clubs qui ne jouent même pas voient leurs chances bouger, parce qu’un concurrent a perdu des points. Suivre ces écarts « par ricochet », c’est savoir quel résultat espérer ailleurs.'],
      key: ['Trier les saisons simulées selon un résultat, comparer le meilleur et le pire cas', 'Les gros matchs sont ceux où les chances bougent, pas ceux des gros clubs', 'Les résultats des autres bougent aussi vos chances'],
      job: { analyst: 'Classez le week-end par enjeu, pas par classement : c’est une meilleure histoire et un meilleur briefing.', coach: 'Donnez l’enjeu aux joueurs en un chiffre : « une victoire fait passer notre maintien de 55 % à 70 % ».', manager: 'Organisez la rotation autour des matchs au plus gros écart, pas des adversaires les plus connus.' },
      try: { l: 'Voir les enjeux de la journée' },
      quiz: [
        { q: 'Comment mesurer ce que vaut un seul match pour un club ?', o: ['Le classement de l’adversaire', 'L’écart entre ses chances quand le match est gagné et quand il est perdu, sur les saisons simulées', 'Le nombre de points en jeu', 'L’audience télé'], e: 'On trie les simulations selon le résultat et on compare.' },
        { q: 'Pourquoi un club qui ne joue pas peut-il voir sa chance de relégation bouger ce week-end ?', o: ['C’est impossible', 'Parce que le résultat d’un concurrent change le total qu’il doit battre', 'À cause de la météo', 'Seulement à cause de la différence de buts'], e: 'Le classement est relatif : les points d’un concurrent sont votre problème.' }] },
    luck: { t: 'Quelle part du classement tient à la chance ?',
      body: ['Avant chaque match, un modèle donne à chaque équipe une chance de gagner, de faire nul et de perdre. Trois fois la chance de victoire plus la chance de nul, ce sont les points que le match valait en moyenne : les points attendus. Additionnez-les sur la saison et comparez aux points réellement pris.',
        'Un écart est normal. Chaque match ne donne que 0, 1 ou 3 points, donc le total d’un club oscille beaucoup autour de son attendu : après dix matchs, trois ou quatre points au-dessus ou en dessous n’ont rien d’exceptionnel. Seul un écart au-delà d’environ 1,65 écart type, calculé sur la dispersion de chaque match, mérite qu’on cherche une cause.',
        'La chance ne dure pas. Les clubs loin au-dessus de leurs points attendus ont tendance à y revenir, ceux loin en dessous à remonter. C’est pourquoi un modèle fondé sur les buts et les notes, pas sur les points, lit souvent mieux la seconde moitié de saison que le classement.'],
      key: ['Points attendus = 3 × chance de victoire + chance de nul, avant chaque match', 'Les petits écarts sont du bruit : comparez-les à la dispersion match par match', 'La chance s’efface : attendez-vous à un retour vers les points attendus'],
      job: { analyst: 'Montrez points moins points attendus, avec la bande de bruit, avant que quiconque parle de crise ou de révolution.', coach: 'Une série heureuse ne valide pas le plan, une série malheureuse ne le réfute pas : revoyez les occasions, pas le score.', manager: 'Ne limogez ni ne prolongez sur un écart de points qui reste dans la bande de bruit.' },
      try: { l: 'Ouvrir le tableau de la chance' },
      quiz: [
        { q: 'Une équipe avait 50 % de chances de victoire et 25 % de nul. Ses points attendus sur ce match sont…', o: ['1,5', '1,75', '2', '3'], e: '3 × 0,50 + 0,25 = 1,75.' },
        { q: 'Un club a quatre points de plus que ses points attendus après huit matchs. Quelle lecture est la plus sûre ?', o: ['Il a trouvé la formule gagnante', 'Probablement de la chance ordinaire : vérifier la bande de bruit avant de conclure', 'Le modèle est faux', 'Il va descendre'], e: 'Quelques points d’écart sont normaux sur une poignée de matchs.' }] },
    calibration: { t: 'Entraîner son propre jugement',
      body: ['Avoir raison sur un match dit peu de chose : un favori à 70 % perd trois fois sur dix. Le jugement se mesure sur de nombreux pronostics avec un score propre. Le score de Brier additionne le carré de l’écart entre chaque probabilité et ce qui s’est passé : 0 est parfait, un pronostic au hasard sur trois issues vaut environ 0,67.',
        'Le calibrage est le second test. Rassemblez toutes les fois où vous avez dit « environ 60 % » : c’est arrivé à peu près six fois sur dix ? La plupart des gens sont trop sûrs d’eux sur leurs convictions fortes et trop prudents sur les faibles. La correction est mécanique : ramenez les chiffres extrêmes vers le centre jusqu’à ce que vos 80 % arrivent vraiment huit fois sur dix.',
        'Jouer contre un modèle est la façon la plus rapide d’apprendre. Engagez-vous avant de voir le chiffre du modèle, puis notez les deux. Là où vous le battez, vous avez sans doute vu ce qu’il ne voit pas (une blessure, un changement tactique) ; là où il vous bat, votre intuition a parlé plus fort que les faits.'],
      key: ['Score de Brier : erreur au carré des probabilités, plus bas est meilleur', 'Calibré : vos 60 % arrivent six fois sur dix', 'S’engager avant de voir le modèle, puis comparer'],
      job: { analyst: 'Tenez un journal de pronostics pour le staff ; après vingt matchs, montrez à chacun son calibrage.', coach: 'Demandez un chiffre avant le match (« à quel point es-tu sûr qu’on ne prend pas de but ? ») et notez-le après.', manager: 'Pondérez les conseillers par leur bilan, pas par leur assurance.' },
      try: { l: 'Jouer contre le modèle' },
      quiz: [
        { q: 'Vous avez dit 80 % victoire à domicile, 15 % nul, 5 % extérieur, et l’équipe à domicile a gagné. Votre score de Brier est…', o: ['0,065', '0,2', '0,8', '1'], e: '(0,8−1)² + 0,15² + 0,05² = 0,04 + 0,0225 + 0,0025 = 0,065.' },
        { q: 'Quand vous dites 80 %, c’est arrivé 60 % du temps. Que changer ?', o: ['Rien', 'Ramener vos convictions fortes vers le centre', 'Dire 90 % à la place', 'Arrêter les pronostics'], e: 'Vous êtes trop sûr de vous : vos chiffres hauts sont trop hauts.' }] }
,
    pressure: { t: 'Planifier une saison par la pression',
      body: ['Difficulté et importance sont deux choses différentes. Un déplacement chez le leader est difficile mais change souvent peu : une défaite est attendue, une victoire est un bonus. Un match à domicile contre un concurrent direct est plus facile sur le papier et peut décider de la saison, parce que les mêmes trois points sont pris à un rival.',
        'Pour mesurer l’importance, on simule la saison, on trie les simulations selon le résultat d’un match et on regarde de combien l’objectif du club bouge (titre, qualification ou maintien). Chaque résultat est pondéré par sa probabilité, sinon une victoire improbable chez le leader paraît décisive. Le déplacement moyen, c’est la pression de ce match.',
        'La pression donne un plan de rotation : repérer la période de trois matchs la plus lourde et y avoir le onze le plus fort frais ; faire souffler là où la pression est la plus faible, pas là où l’adversaire est le plus faible. Relire le calendrier chaque semaine : un résultat change la pression de tous les autres.'],
      key: ['L’importance n’est pas la difficulté', 'Pression = déplacement moyen de l’objectif, chaque résultat pondéré par sa probabilité', 'Faire tourner là où la pression est faible, être au sommet pour la période la plus lourde'],
      job: { analyst: 'Envoyez au staff chaque lundi le calendrier de pression des douze prochains matchs, période la plus lourde signalée.', coach: 'Planifiez la charge d’entraînement à rebours de la période la plus lourde, pas de l’adversaire le plus fort.', manager: 'Servez-vous du calendrier de pression pour décider quand une recrue doit être prête et quand un départ en prêt coûte le moins.' },
      try: { l: 'Ouvrir le calendrier de pression' },
      quiz: [
        { q: 'Pourquoi un déplacement chez le leader peut-il peser moins qu’un match à domicile contre un concurrent direct ?', o: ['Parce que les matchs à l’extérieur ne comptent jamais', 'Parce qu’une défaite chez le leader est attendue et change peu, alors que le match contre le concurrent prend des points à un rival', 'Parce que le leader gagne toujours', 'À cause du public'], e: 'La pression mesure ce que le résultat change, pas la difficulté du match.' },
        { q: 'Où la rotation coûte-t-elle le moins ?', o: ['Contre l’adversaire le plus faible', 'Dans les matchs à la pression la plus faible', 'Toujours à domicile', 'Au dernier match de la saison'], e: 'On fait souffler là où le résultat bouge le moins l’objectif.' }] }
  };
  M.lessons.forEach(function (l) {
    var f = F[l.id]; if (!f) return;
    l.t = f.t; l.body = f.body; l.key = f.key; l.job = f.job; l.try = Object.assign({}, l.try, f.try);
    l.quiz.forEach(function (q, i) { var g = f.quiz[i]; q.q = g.q; q.o = g.o; q.e = g.e; });
  });
})();
