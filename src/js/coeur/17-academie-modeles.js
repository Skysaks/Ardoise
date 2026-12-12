/* Académie, module 13 : lire et juger un modèle. Version anglaise, puis française appliquée si l'interface l'est.
   Chaque leçon renvoie vers l'outil qui montre la même idée avec de vrais chiffres. */
ACAD.modules.push({ k: 'm13', n: 'Reading and judging a model', d: 'From goals to probabilities, how to compare two models honestly, and how to explain a forecast to people who will act on it.', lessons: [
  { id: 'poissonwhy', t: 'From goals to probabilities', min: 6,
    body: ['A forecast starts with two numbers per club: how many goals it scores and concedes compared with an average side. Recent matches count more, and every club starts from last season’s ratings, pulled towards the average because squads change in summer; promoted clubs start at the level of the sides that went down. One lucky week cannot make a contender.',
      'Multiply the league’s average by one side’s attack and the other side’s defence and you get the goals expected from each team in this match. Home advantage sits in that average: home sides score more, everywhere.',
      'Goals are rare and fairly independent, so their count follows a Poisson law. Cross the two laws and every scoreline gets a probability; adding up the cells gives win, draw and loss. The most likely single score is rarely above 12%: football is a low-scoring, high-variance game.'],
    key: ['Two ratings per club, measured against an average side', 'Expected goals = league average × attack × opposing defence', 'No exact score is likely: think in ranges, not predictions'],
    job: { analyst: 'Show the chain: ratings, expected goals, outcome. A number that can be traced is a number people trust.', coach: 'A 55% favourite still fails to win almost half the time: prepare the squad for both scripts.', manager: 'Judge decisions on the information available before the match, not on the result.' },
    try: { l: 'Take a forecast apart', h: '#matchday', scroll: 'why' },
    quiz: [
      { q: 'Where does home advantage live in the goal model?', o: ['In the attack rating', 'In the league’s average goals for home and away sides', 'In the referee', 'It is not modelled'], a: 1, e: 'The base rate for a home side is higher than for an away side.' },
      { q: 'The most likely score has a 11% chance. What does it tell you?', o: ['It will probably happen', 'Exact scores are poor predictions: about 9 times in 10 another score happens', 'The model is broken', 'Bet on it'], a: 1, e: 'Low-scoring sports spread probability over many scores.' }] },
  { id: 'compare', t: 'Comparing two models honestly', min: 7,
    body: ['To compare models, score them on the same matches, each predicted with only what was known the day before. Otherwise a model “predicts” results it has already seen.',
      'Use proper scores: log loss punishes confident mistakes hard, the ranked probability score respects the order home, draw, away, and the Brier score is the squared error. Counting “right picks” is misleading: it ignores how confident each forecast was.',
      'Then ask whether the gap beats luck. Compare the two models match by match on the same games, compute the average difference and its standard error. If the 95% interval of the difference straddles zero, you have not shown that one model is better, whatever the table says.'],
    key: ['Out-of-sample: only data known before kick-off', 'Proper scores (log loss, RPS, Brier), not hit rates', 'A gap inside its error band is not a result'],
    job: { analyst: 'Report the interval, not just the winner: “no proven difference” is a finding.', coach: 'Ask analysts how a model was tested before using it to pick a team.', manager: 'Buy models with a published out-of-sample track record, never with a back-fitted one.' },
    try: { l: 'Open the models lab', h: '#matchday', scroll: 'models' },
    quiz: [
      { q: 'Why is “percentage of right picks” a poor way to judge a probability model?', o: ['It is hard to compute', 'It ignores how confident each forecast was', 'It favours home sides', 'It needs too many matches'], a: 1, e: 'A 51% and a 90% favourite count the same when they win.' },
      { q: 'Model B has a lower log loss than A, but the 95% interval of the paired difference includes zero. What can you say?', o: ['B is better', 'A is better', 'The data do not show a difference yet', 'Both are useless'], a: 2, e: 'The gap is within the noise of the sample.' }] },
  { id: 'explain', t: 'Explaining a probability', min: 5,
    body: ['People read “60%” as “will happen”. Say it in matches instead: “out of 10 matches like this one, they win 6 and fail to win 4”. Natural frequencies are understood faster and are harder to mistake for certainty.',
      'Give the range and the reason: what the model sees (goals, home advantage), what it cannot see (injuries, transfers, fatigue), and whether other models agree. Agreement between different methods is evidence; disagreement is a warning.',
      'Finally, separate the decision from the outcome. A good plan can lose and a bad one can win; the staff should judge the plan with what was known before kick-off.'],
    key: ['Say “6 out of 10”, not “60%”', 'State what the model cannot see', 'Judge decisions before the result, not after'],
    job: { analyst: 'Open every forecast with one plain sentence, then the number, then the blind spots.', coach: 'Use frequencies with players: “this happens one week in four” lands better than a percentage.', manager: 'Write down the reasoning before the match; review it afterwards without the score in front of you.' },
    try: { l: 'Make a key-number post in the Studio', h: '#studio' },
    quiz: [
      { q: 'Which phrasing is easiest for a squad to understand?', o: ['p = 0.6', '60% probability', 'Out of 10 matches like this, we win 6', 'Odds of 1.67'], a: 2, e: 'Natural frequencies are the most intuitive format.' },
      { q: 'Three different models give 55%, 57% and 49% for a home win. What does that suggest?', o: ['The forecast is certain', 'The method matters here: hold the number loosely', 'Pick the highest', 'Average is always right'], a: 1, e: 'Disagreement between methods signals uncertainty about the model itself.' }] }
] });
ACAD.tracks.forEach(function (t) {
  var at = { analyst: 1, coach: 6, manager: 3 }[t.k];
  if (at != null && t.modules.indexOf('m13') < 0) t.modules.splice(Math.min(at, t.modules.length), 0, 'm13');
});

if (typeof window !== 'undefined' && window.ARDOISE && window.ARDOISE.lang === 'fr') (function () {
  var M = ACAD.modules.find(function (m) { return m.k === 'm13'; });
  M.n = 'Lire et juger un modèle';
  M.d = 'Des buts aux probabilités, comparer deux modèles honnêtement, et expliquer un pronostic à ceux qui vont agir.';
  var F = {
    poissonwhy: { t: 'Des buts aux probabilités',
      body: ['Un pronostic commence par deux nombres par club : combien il marque et encaisse par rapport à une équipe moyenne. Les matchs récents pèsent plus, et chaque club part de ses notes de la saison passée, rapprochées de la moyenne car l’effectif change l’été ; les promus partent du niveau des clubs descendus. Une semaine heureuse ne fait pas un candidat au titre.',
        'On multiplie la moyenne du championnat par l’attaque de l’un et la défense de l’autre : on obtient les buts attendus de chaque équipe dans ce match. L’avantage du terrain se loge dans cette moyenne : partout, on marque plus à domicile.',
        'Les buts sont rares et assez indépendants : leur nombre suit une loi de Poisson. En croisant les deux lois, chaque score reçoit une probabilité ; en additionnant les cases, on obtient victoire, nul et défaite. Le score exact le plus probable dépasse rarement 12 % : le foot marque peu et varie beaucoup.'],
      key: ['Deux notes par club, mesurées face à une équipe moyenne', 'Buts attendus = moyenne du championnat × attaque × défense adverse', 'Aucun score exact n’est probable : pensez en fourchettes'],
      job: { analyst: 'Montrez la chaîne : notes, buts attendus, issue. Un chiffre qu’on peut retracer est un chiffre auquel on se fie.', coach: 'Un favori à 55 % ne gagne pas presque une fois sur deux : préparez le groupe aux deux scénarios.', manager: 'Jugez les décisions avec l’information disponible avant le match, pas avec le résultat.' },
      try: { l: 'Démonter un pronostic', h: '#matchday', scroll: 'why' },
      quiz: [
        { q: 'Où se loge l’avantage du terrain dans le modèle de buts ?', o: ['Dans la note d’attaque', 'Dans la moyenne de buts du championnat pour une équipe à domicile et à l’extérieur', 'Chez l’arbitre', 'Il n’est pas modélisé'], e: 'Le taux de base d’une équipe à domicile est plus élevé que celui d’une équipe à l’extérieur.' },
        { q: 'Le score le plus probable a 11 % de chances. Qu’en déduire ?', o: ['Il va probablement arriver', 'Les scores exacts sont de mauvais pronostics : environ 9 fois sur 10, un autre score sort', 'Le modèle est cassé', 'Parier dessus'], e: 'Les sports à faible score répartissent la probabilité sur beaucoup de scores.' }] },
    compare: { t: 'Comparer deux modèles honnêtement',
      body: ['Pour comparer des modèles, notez-les sur les mêmes matchs, chacun prédit avec ce qu’on savait la veille. Sinon un modèle « prédit » des résultats qu’il a déjà vus.',
        'Utilisez des scores propres : le log loss punit fort les erreurs sûres d’elles, le score de probabilité classée respecte l’ordre victoire, nul, défaite, et le score de Brier est l’erreur au carré. Compter les « bons pronostics » trompe : cela ignore la confiance de chaque prévision.',
        'Demandez-vous ensuite si l’écart dépasse la chance. Comparez les deux modèles match par match sur les mêmes rencontres, calculez la différence moyenne et son erreur type. Si l’intervalle à 95 % de la différence contient zéro, vous n’avez pas montré qu’un modèle est meilleur, quoi que dise le tableau.'],
      key: ['Hors échantillon : seulement ce qu’on savait avant le coup d’envoi', 'Des scores propres (log loss, RPS, Brier), pas des taux de réussite', 'Un écart dans sa marge d’erreur n’est pas un résultat'],
      job: { analyst: 'Donnez l’intervalle, pas seulement le vainqueur : « pas d’écart démontré » est un résultat.', coach: 'Demandez comment un modèle a été testé avant de vous en servir pour composer une équipe.', manager: 'N’achetez que des modèles avec un bilan hors échantillon publié, jamais un bilan recalé après coup.' },
      try: { l: 'Ouvrir le labo des modèles', h: '#matchday', scroll: 'models' },
      quiz: [
        { q: 'Pourquoi le « pourcentage de bons pronostics » juge-t-il mal un modèle de probabilités ?', o: ['Il est difficile à calculer', 'Il ignore la confiance de chaque prévision', 'Il favorise les équipes à domicile', 'Il demande trop de matchs'], e: 'Un favori à 51 % et un à 90 % comptent pareil quand ils gagnent.' },
        { q: 'Le modèle B a un log loss plus bas que A, mais l’intervalle à 95 % de la différence appariée contient zéro. Que peut-on dire ?', o: ['B est meilleur', 'A est meilleur', 'Les données ne montrent pas encore d’écart', 'Les deux sont inutiles'], e: 'L’écart reste dans le bruit de l’échantillon.' }] },
    explain: { t: 'Expliquer une probabilité',
      body: ['On lit « 60 % » comme « ça va arriver ». Dites-le plutôt en matchs : « sur 10 matchs comme celui-ci, ils en gagnent 6 et n’en gagnent pas 4 ». Les fréquences naturelles se comprennent plus vite et se confondent moins avec une certitude.',
        'Donnez la fourchette et la raison : ce que le modèle voit (buts, avantage du terrain), ce qu’il ne voit pas (blessures, transferts, fatigue), et si d’autres modèles sont d’accord. L’accord entre méthodes différentes est un indice ; le désaccord, un avertissement.',
        'Enfin, séparez la décision du résultat. Un bon plan peut perdre et un mauvais gagner ; le staff doit juger le plan avec ce qu’on savait avant le coup d’envoi.'],
      key: ['Dites « 6 sur 10 », pas « 60 % »', 'Dites ce que le modèle ne voit pas', 'Jugez les décisions avant le résultat, pas après'],
      job: { analyst: 'Ouvrez chaque pronostic par une phrase simple, puis le chiffre, puis les angles morts.', coach: 'Parlez en fréquences avec les joueurs : « ça arrive une semaine sur quatre » porte mieux qu’un pourcentage.', manager: 'Écrivez le raisonnement avant le match ; relisez-le après sans le score sous les yeux.' },
      try: { l: 'Faire un post « chiffre clé » dans le Studio', h: '#studio' },
      quiz: [
        { q: 'Quelle formulation un groupe comprend-il le plus facilement ?', o: ['p = 0,6', '60 % de probabilité', 'Sur 10 matchs comme celui-ci, on en gagne 6', 'Une cote de 1,67'], e: 'Les fréquences naturelles sont le format le plus intuitif.' },
        { q: 'Trois modèles différents donnent 55 %, 57 % et 49 % de victoire à domicile. Qu’est-ce que cela suggère ?', o: ['Le pronostic est certain', 'La méthode compte ici : tenez ce chiffre avec souplesse', 'Prendre le plus haut', 'La moyenne a toujours raison'], e: 'Le désaccord entre méthodes signale une incertitude sur le modèle lui-même.' }] }
  };
  M.lessons.forEach(function (l) {
    var f = F[l.id]; if (!f) return;
    l.t = f.t; l.body = f.body; l.key = f.key; l.job = f.job; l.try = Object.assign({}, l.try, f.try);
    l.quiz.forEach(function (q, i) { var g = f.quiz[i]; q.q = g.q; q.o = g.o; q.e = g.e; });
  });
})();
