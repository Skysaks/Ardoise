/* Labo des modèles : trois façons de passer des résultats aux probabilités, et leur moyenne, notées sur les mêmes
   matchs, toujours avant le coup d'envoi. Le but n'est pas d'élire un vainqueur, mais de voir ce que chaque idée
   ajoute, et si l'écart entre deux modèles dépasse le hasard de l'échantillon. */
var MODELS = (function () {
  var KINDS = ['poisson', 'dc', 'elo', 'ens'];
  var ELO_H = 65, ELO_K = 20;

  function outcome(m) { return m.hs > m.as ? 0 : m.hs === m.as ? 1 : 2; }
  function lambdas(R, i, j) { return [R.muH * Math.exp(R.att[i] - R.def[j]), R.muA * Math.exp(R.att[j] - R.def[i])]; }

  /* Dixon et Coles (1997) : les scores serrés (0-0, 1-0, 0-1, 1-1) ne suivent pas tout à fait deux Poisson
     indépendantes ; un seul paramètre rho corrige ces quatre cases. */
  function tau(i, j, lh, la, rho) {
    if (i === 0 && j === 0) return 1 - lh * la * rho;
    if (i === 0 && j === 1) return 1 + lh * rho;
    if (i === 1 && j === 0) return 1 + la * rho;
    if (i === 1 && j === 1) return 1 - rho;
    return 1;
  }
  function dcMatch(lh, la, rho) {
    var b = MODEL.match(lh, la), G = b.m.length, m = [], s = 0, i, j, h = 0, d = 0, a = 0;
    for (i = 0; i < G; i++) { m.push([]); for (j = 0; j < G; j++) { var v = b.m[i][j] * Math.max(0, tau(i, j, lh, la, rho)); m[i].push(v); s += v; } }
    for (i = 0; i < G; i++) for (j = 0; j < G; j++) { m[i][j] /= s; if (i > j) h += m[i][j]; else if (i === j) d += m[i][j]; else a += m[i][j]; }
    return { h: h, d: d, a: a, m: m, lh: lh, la: la };
  }
  // Vraisemblance de toutes les rencontres, avec un a priori léger centré sur -0,05 (valeur typique en championnat) :
  // en début de saison, quelques dizaines de matchs ne suffisent pas à fixer rho seuls.
  function fitRho(R, played) {
    var best = 0, bl = -Infinity, G = MODEL.MAXG, L = played.map(function (m) { return lambdas(R, m.h, m.a); });
    for (var r = -0.2; r <= 0.1001; r += 0.01) {
      var ll = -Math.pow((r + 0.05) / 0.05, 2) / 2;
      played.forEach(function (m, k) { var g = dcMatch(L[k][0], L[k][1], r); ll += Math.log(Math.max(1e-12, g.m[Math.min(G, m.hs)][Math.min(G, m.as)])); });
      if (ll > bl) { bl = ll; best = Math.round(r * 100) / 100; }
    }
    return best;
  }

  /* Elo : une note par club, mise à jour après chaque match selon l'écart entre résultat et attente ; les victoires
     larges comptent un peu plus. Le nul vient du modèle de Davidson, calé sur la part de nuls observée. */
  function eloRatings(N, played, init) {
    var r = new Float64Array(N).fill(1500);
    if (init) for (var q = 0; q < N; q++) r[q] = init[q];
    var ms = played.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    ms.forEach(function (m) {
      var e = 1 / (1 + Math.pow(10, -(r[m.h] + ELO_H - r[m.a]) / 400)), s = m.hs > m.as ? 1 : m.hs === m.as ? 0.5 : 0, gd = Math.abs(m.hs - m.as);
      var g = gd <= 1 ? 1 : gd === 2 ? 1.5 : (11 + gd) / 8, dl = ELO_K * g * (s - e);
      r[m.h] += dl; r[m.a] -= dl;
    });
    return r;
  }
  function davidson(rh, ra, nu) {
    var ph = Math.pow(10, (rh + ELO_H) / 400), pa = Math.pow(10, ra / 400), g = Math.sqrt(ph * pa), den = ph + pa + nu * g;
    return [ph / den, nu * g / den, pa / den];
  }
  function fitNu(r, played) {
    var n = played.length, dr = played.filter(function (m) { return m.hs === m.as; }).length, target = (dr + 0.26 * 12) / (n + 12);
    var lo = 0.01, hi = 3;
    for (var it = 0; it < 40; it++) {
      var mid = (lo + hi) / 2, s = 0;
      played.forEach(function (m) { s += davidson(r[m.h], r[m.a], mid)[1]; });
      if (n && s / n < target) lo = mid; else hi = mid;
      if (!n) { lo = hi = 0.75; break; }
    }
    return (lo + hi) / 2;
  }

  /* Construit les quatre modèles sur un ensemble de matchs joués ; renvoie une fonction (i, j) -> [1, N, 2]. */
  function build(N, played, asOf, prior) {
    var R = MODEL.fit(N, played, asOf, prior), rho = fitRho(R, played), er = eloRatings(N, played, prior && prior.elo), nu = fitNu(er, played);
    var f = {
      poisson: function (i, j) { var L = lambdas(R, i, j), m = MODEL.match(L[0], L[1]); return [m.h, m.d, m.a]; },
      dc: function (i, j) { var L = lambdas(R, i, j), m = dcMatch(L[0], L[1], rho); return [m.h, m.d, m.a]; },
      elo: function (i, j) { return davidson(er[i], er[j], nu); }
    };
    f.ens = function (i, j) { var a = f.poisson(i, j), b = f.dc(i, j), c = f.elo(i, j); return [0, 1, 2].map(function (k) { return (a[k] + b[k] + c[k]) / 3; }); };
    f.R = R; f.rho = rho; f.elo_r = er; f.nu = nu;
    return f;
  }

  /* ---------- notation hors échantillon, journée par journée ---------- */
  function score(q, o) {
    var oh = [0, 0, 0]; oh[o] = 1;
    return {
      ll: -Math.log(Math.max(1e-9, q[o])),
      rps: ((q[0] - oh[0]) * (q[0] - oh[0]) + (q[0] + q[1] - oh[0] - oh[1]) * (q[0] + q[1] - oh[0] - oh[1])) / 2,
      br: (q[0] - oh[0]) * (q[0] - oh[0]) + (q[1] - oh[1]) * (q[1] - oh[1]) + (q[2] - oh[2]) * (q[2] - oh[2]),
      hit: q.indexOf(Math.max(q[0], q[1], q[2])) === o ? 1 : 0
    };
  }
  function backtestLG(LG) {
    var idx = {}; LG.equipes.forEach(function (e, i) { idx[e[0]] = i; });
    var N = LG.equipes.length, ms = LG.matchs.map(function (m) { return { d: m[0], h: idx[m[1]], a: idx[m[2]], hs: m[3], as: m[4] }; }).filter(function (m) { return m.h != null && m.a != null; });
    var dates = Array.from(new Set(ms.map(function (m) { return m.d; }))).sort(), rows = [];
    dates.forEach(function (d) {
      var before = ms.filter(function (m) { return m.d < d; }), today = ms.filter(function (m) { return m.d === d; });
      var prior = MODEL.priorOf(LG);
      if (!prior && before.length < N) return;
      var f = build(N, before, d, prior), c = [1, 1, 1];
      before.forEach(function (m) { c[outcome(m)]++; });
      var s0 = c[0] + c[1] + c[2], base = [c[0] / s0, c[1] / s0, c[2] / s0];
      today.forEach(function (m) {
        var o = outcome(m), row = { o: o, d: d, lg: LG.cle, h: LG.equipes[m.h][0], a: LG.equipes[m.a][0], hs: m.hs, as: m.as, base: score(base, o) };
        KINDS.forEach(function (k) { var q = f[k](m.h, m.a); row[k] = score(q, o); row[k].q = q; });
        rows.push(row);
      });
    });
    return rows;
  }
  function summarise(rows) {
    var out = { n: rows.length };
    KINDS.concat(['base']).forEach(function (k) {
      var o = { ll: 0, rps: 0, br: 0, hit: 0 };
      rows.forEach(function (r) { o.ll += r[k].ll; o.rps += r[k].rps; o.br += r[k].br; o.hit += r[k].hit; });
      if (rows.length) { o.ll /= rows.length; o.rps /= rows.length; o.br /= rows.length; o.hit /= rows.length; }
      // calibration : prévision de victoire à domicile par tranches de 20 points
      if (k !== 'base') { o.bins = [0, 1, 2, 3, 4].map(function () { return { p: 0, o: 0, n: 0 }; }); rows.forEach(function (r) { var b = o.bins[Math.min(4, Math.floor(r[k].q[0] * 5))]; b.p += r[k].q[0]; b.o += r.o === 0 ? 1 : 0; b.n++; }); }
      out[k] = o;
    });
    return out;
  }
  /* Différence de log loss appariée (même match, deux modèles) : moyenne et erreur type. Négatif : a fait mieux que b. */
  function paired(rows, a, b) {
    var n = rows.length; if (n < 2) return { n: n, mean: 0, se: Infinity, z: 0 };
    var d = rows.map(function (r) { return r[a].ll - r[b].ll; }), m = d.reduce(function (s, x) { return s + x; }, 0) / n;
    var v = d.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (n - 1), se = Math.sqrt(v / n);
    return { n: n, mean: m, se: se, z: se > 0 ? m / se : 0 };
  }
  /* Qui a eu de la chance ? Points attendus avant chaque match (prévision hors échantillon du modèle principal)
     contre points réellement pris. Un écart positif = plus de points que ce que le jeu annonçait avant coup. */
  function luck(key) {
    var b = backtest([key]), acc = {};
    b.rows.slice().sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }).forEach(function (r) {
      var q = r.poisson.q, xh = 3 * q[0] + q[1], xa = 3 * q[2] + q[1], ph = r.o === 0 ? 3 : r.o === 1 ? 1 : 0, pa = r.o === 2 ? 3 : r.o === 1 ? 1 : 0;
      [[r.h, xh, ph, 9 * q[0] + q[1]], [r.a, xa, pa, 9 * q[2] + q[1]]].forEach(function (t) { var o = acc[t[0]] || (acc[t[0]] = { abbr: t[0], n: 0, xp: 0, pts: 0, v: 0, s: [] }); o.n++; o.xp += t[1]; o.pts += t[2]; o.v += t[3] - t[1] * t[1]; o.s.push(o.pts - o.xp); });
    });
    return Object.keys(acc).map(function (k) { var o = acc[k]; o.diff = o.pts - o.xp; o.z = o.v > 0 ? o.diff / Math.sqrt(o.v) : 0; return o; }).sort(function (x, y) { return y.diff - x.diff; });
  }
  var CACHE = {};
  function backtest(keys) {
    var id = keys.join(',') + '|' + keys.map(function (k) { var L = DATA.find(function (x) { return x.key === k; }); return L ? L.LG.matchs.length : 0; }).join(',');
    if (CACHE[id]) return CACHE[id];
    var rows = [];
    keys.forEach(function (k) { var L = DATA.find(function (x) { return x.key === k; }); if (L) rows = rows.concat(backtestLG(L.LG)); });
    var out = summarise(rows); out.rows = rows;
    out.vs = {}; KINDS.forEach(function (k) { if (k !== 'poisson') out.vs[k] = paired(rows, k, 'poisson'); });
    return (CACHE[id] = out);
  }

  /* ---------- un match : les quatre lectures, sur les données du championnat affiché ---------- */
  var FC = {};
  function fixture(L, hAbbr, aAbbr) {
    var id = L.key + '|' + L.asOf + '|' + L.played.length;
    if (!FC[id]) FC[id] = build(L.N, L.played, L.asOf, MODEL.priorOf(L.LG));
    var f = FC[id], i = L.teams.findIndex(function (t) { return t.abbr === hAbbr; }), j = L.teams.findIndex(function (t) { return t.abbr === aAbbr; }), out = { rho: f.rho, nu: f.nu, eloR: [f.elo_r[i], f.elo_r[j]] };
    KINDS.forEach(function (k) { out[k] = f[k](i, j); });
    var hs = KINDS.slice(0, 3).map(function (k) { return out[k][0]; });
    out.spread = Math.max.apply(null, hs) - Math.min.apply(null, hs);
    return out;
  }

  MODEL.setElo(function (N, played) { return eloRatings(N, played); });
  return { luck: luck, KINDS: KINDS, build: build, dcMatch: dcMatch, davidson: davidson, eloRatings: eloRatings, backtest: backtest, backtestLG: backtestLG, summarise: summarise, paired: paired, fixture: fixture, score: score, ELO_H: ELO_H, ELO_K: ELO_K };
})();
