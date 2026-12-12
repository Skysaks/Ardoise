/* Prévisions : notes d'attaque et de défense ajustées sur les buts (pondérés par l'ancienneté),
   10 000 saisons simulées score par score sur le vrai calendrier restant, départage à la différence de buts.
   Expose DATA (une entrée par championnat) et MODEL (run, rerun, evaluate, importResults). */
var DATA = [];
var MODEL = (function () {
  var SIMS = 10000, MAXG = 8, G = MAXG + 1, PRIOR = 6, HALF = 150;
  var SNAP = typeof INSTANTANE !== 'undefined' ? INSTANTANE : null;
  var KEY = 'ardoise.resultats', HYP = {};

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pois(l) { var p = [Math.exp(-l)]; for (var k = 1; k <= MAXG; k++) p.push(p[k - 1] * l / k); return p; }
  function match(lh, la) {
    var A = pois(lh), B = pois(la), s = 0, i, j;
    for (i = 0; i < G; i++) for (j = 0; j < G; j++) s += A[i] * B[j];
    var m = [], cum = new Float64Array(G * G), h = 0, d = 0, w = 0, c = 0;
    for (i = 0; i < G; i++) { var row = []; for (j = 0; j < G; j++) { var v = A[i] * B[j] / s; row.push(v); c += v; cum[i * G + j] = c; if (i > j) h += v; else if (i === j) d += v; else w += v; } m.push(row); }
    cum[G * G - 1] = 1;
    return { h: h, d: d, a: w, m: m, lh: lh, la: la, cum: cum };
  }
  var days = function (a, b) { return (Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5; };
  function stored() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function keep(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* stockage indisponible */ } }

  /* ---------- ajustement des notes ---------- */
  /* Point de départ de chaque club : ses notes de la saison précédente, rapprochées de la moyenne (l'effectif change
     l'été). Un promu part du niveau moyen des clubs qui sont descendus. Réglages : PRIOR_W matchs fictifs, SHRINK. */
  var PRIOR_W = 10, SHRINK = 0.9, PRIORS = {};
  function priorOf(LG) {
    if (!LG || !LG.precedente || !LG.precedente.matchs.length) return null;
    if (PRIORS[LG.cle]) return PRIORS[LG.cle];
    var P = LG.precedente, Np = P.equipes.length, base = Date.parse(P.debut), iso = function (d) { return new Date(base + d * 864e5).toISOString().slice(0, 10); };
    var ms = P.matchs.map(function (m) { return { d: iso(m[0]), h: m[1], a: m[2], hs: m[3], as: m[4] }; }), end = ms[ms.length - 1].d;
    var R = fit(Np, ms, end), cur = LG.equipes.map(function (e) { return e[0]; }), gone = [], at = {}, i;
    P.equipes.forEach(function (n, k) { if (cur.indexOf(n) >= 0) at[n] = k; else gone.push(k); });
    var mA = 0, mD = 0; gone.forEach(function (k) { mA += R.att[k]; mD += R.def[k]; }); if (gone.length) { mA /= gone.length; mD /= gone.length; }
    var att = new Float64Array(cur.length), def = new Float64Array(cur.length), promoted = [];
    cur.forEach(function (a, k) { if (a in at) { att[k] = SHRINK * R.att[at[a]]; def[k] = SHRINK * R.def[at[a]]; } else { att[k] = SHRINK * mA; def[k] = SHRINK * mD; promoted.push(a); } });
    center(att); center(def);
    var elo = MODELS_ELO ? MODELS_ELO(Np, ms) : null, er = null;
    if (elo) { var mean = 0; for (i = 0; i < Np; i++) mean += elo[i]; mean /= Np; var gm = 0; gone.forEach(function (k) { gm += elo[k]; }); gm = gone.length ? gm / gone.length : mean;
      er = cur.map(function (a) { var v = a in at ? elo[at[a]] : gm; return 1500 + (v - mean) * 2 / 3; }); }
    return (PRIORS[LG.cle] = { att: att, def: def, w: PRIOR_W, muH: R.muH, muA: R.muA, promoted: promoted, elo: er, saison: P.saison });
  }
  var MODELS_ELO = null;
  function fit(N, played, asOf, prior) {
    var w = played.map(function (m) { return Math.pow(0.5, Math.max(0, days(m.d, asOf)) / HALF); });
    var sw = 0, sh = 0, sa = 0;
    played.forEach(function (m, k) { sw += w[k]; sh += w[k] * m.hs; sa += w[k] * m.as; });
    var muH = (sh + 20 * (prior ? prior.muH : 1.55)) / (sw + 20), muA = (sa + 20 * (prior ? prior.muA : 1.22)) / (sw + 20), P = prior ? prior.w : PRIOR * 1.35;
    var A0 = function (i) { return prior ? Math.exp(prior.att[i]) : 1; }, D0 = function (i) { return prior ? Math.exp(prior.def[i]) : 1; };
    var att = new Float64Array(N), def = new Float64Array(N), i, it;
    for (it = 0; it < 60; it++) {
      var n1 = new Float64Array(N), d1 = new Float64Array(N).fill(P);
      for (i = 0; i < N; i++) n1[i] = P * A0(i);
      played.forEach(function (m, k) { n1[m.h] += w[k] * m.hs; d1[m.h] += w[k] * muH * Math.exp(-def[m.a]); n1[m.a] += w[k] * m.as; d1[m.a] += w[k] * muA * Math.exp(-def[m.h]); });
      for (i = 0; i < N; i++) att[i] = Math.log(n1[i] / d1[i]);
      var n2 = new Float64Array(N), d2 = new Float64Array(N).fill(P);
      for (i = 0; i < N; i++) n2[i] = P * D0(i);
      played.forEach(function (m, k) { n2[m.h] += w[k] * muA * Math.exp(att[m.a]); d2[m.h] += w[k] * m.as; n2[m.a] += w[k] * muH * Math.exp(att[m.h]); d2[m.a] += w[k] * m.hs; });
      for (i = 0; i < N; i++) def[i] = Math.log(n2[i] / d2[i]);
      center(att); center(def);
    }
    return { att: att, def: def, muH: muH, muA: muA };
  }
  function center(v) { var s = 0, i; for (i = 0; i < v.length; i++) s += v[i]; s /= v.length; for (i = 0; i < v.length; i++) v[i] -= s; }
  function pair(R, i, j) { return match(R.muH * Math.exp(R.att[i] - R.def[j]), R.muA * Math.exp(R.att[j] - R.def[i])); }
  /* Instantané d'un classement plus récent que les résultats ouverts : on recale la force globale de chaque équipe sur ses points par match. */
  function calibrate(R, tab, N) {
    var tp = 0, tg = 0, i, j;
    tab.forEach(function (t) { tp += t.pts; tg += t.n; });
    var avg = tp / Math.max(1, tg), tgt = tab.map(function (t) { return (t.pts + PRIOR * avg) / (t.n + PRIOR); });
    for (var it = 0; it < 30; it++) {
      for (i = 0; i < N; i++) {
        var s = 0;
        for (j = 0; j < N; j++) if (j !== i) { var a = pair(R, i, j), b = pair(R, j, i); s += (3 * a.h + a.d + 3 * b.a + b.d) / 2; }
        var dlt = 0.55 * (tgt[i] - s / (N - 1));
        R.att[i] += dlt / 2; R.def[i] += dlt / 2;
      }
      center(R.att); center(R.def);
    }
  }

  /* ---------- construction d'un championnat ---------- */
  function shell(LG) {
    var T = LG.equipes.map(function (e) { return { abbr: e[0], name: e[1], full: e[2] }; }), idx = {};
    T.forEach(function (t, i) { idx[t.abbr] = i; });
    return { key: LG.cle, name: LG.nom, season: LG.saison, top: LG.top, drop: LG.relegation, po: LG.barrage, N: T.length, total: 2 * (T.length - 1), idx: idx, teams: T, LG: LG,
      seed: LG.cle.split('').reduce(function (s, c) { return s * 31 + c.charCodeAt(0) | 0; }, 7) };
  }
  function assemble(L) {
    var LG = L.LG, idx = L.idx, N = L.N, snap = SNAP && SNAP.ligues[L.key] ? SNAP.ligues[L.key] : null, imp = (stored()[L.key] || []).concat(HYP[L.key] || []);
    var played = LG.matchs.map(function (m) { return { d: m[0], h: idx[m[1]], a: idx[m[2]], hs: m[3], as: m[4] }; });
    var asOf = snap ? SNAP.date : (LIGUES.resultatsJusquAu || (played.length ? played[played.length - 1].d : LG.calendrier[0][0].slice(0, 10)));
    if (snap) snap.resultats.forEach(function (r) { played.push({ d: asOf, h: idx[r[0]], a: idx[r[1]], hs: r[2], as: r[3], snap: 1 }); });
    var extra = imp.map(function (r) { return { d: r[0], h: idx[r[1]], a: idx[r[2]], hs: r[3], as: r[4], imp: 1, hyp: r[5] === 'hyp' ? 1 : 0 }; }).filter(function (m) { return m.h != null && m.a != null; });
    played = played.concat(extra);
    var done = {};
    extra.forEach(function (m) { done[m.h + '-' + m.a] = 1; });
    var tab = L.teams.map(function () { return { W: 0, D: 0, L: 0, pts: 0, GF: 0, GA: 0, n: 0 }; });
    var add = function (m) {
      var H = tab[m.h], A = tab[m.a]; H.n++; A.n++; H.GF += m.hs; H.GA += m.as; A.GF += m.as; A.GA += m.hs;
      if (m.hs > m.as) { H.W++; H.pts += 3; A.L++; } else if (m.hs === m.as) { H.D++; A.D++; H.pts++; A.pts++; } else { A.W++; A.pts += 3; H.L++; }
    };
    if (snap) {
      L.teams.forEach(function (t, i) { var s = snap.table[t.abbr]; tab[i] = { W: s[0], D: s[1], L: s[2], pts: s[3], GF: 0, GA: 0, n: s[0] + s[1] + s[2] }; });
      extra.forEach(add);
    } else played.forEach(add);
    var cal = LG.calendrier.map(function (c) { return { d: c[0], h: idx[c[1]], a: idx[c[2]] }; }).filter(function (c) { return !done[c.h + '-' + c.a] && (!snap || c.d.slice(0, 10) >= asOf); });
    L.played = played; L.asOf = asOf; L.source = snap ? 'snapshot' : 'open'; L.tab = tab; L.cal = cal; L.imported = extra.filter(function (m) { return !m.hyp; }).length; L.hyp = extra.length - L.imported;
    L.gdKnown = !snap;
    // Compatibilité avec les vues : t (classement), f (prochaine journée), r (dernière journée).
    var order = L.teams.map(function (t, i) { return i; }).sort(function (a, b) { var A = tab[a], B = tab[b]; return B.pts - A.pts || (B.GF - B.GA) - (A.GF - A.GA) || B.GF - A.GF; });
    L.t = order.map(function (i) { var s = tab[i]; return [L.teams[i].abbr, L.teams[i].name, s.W, s.D, s.L, s.pts]; });
    var half = Math.floor(N / 2);
    if (snap) L.f = snap.prochains.map(function (x) { return x.slice(); });
    else L.f = cal.slice(0, half).map(function (c) { return [L.teams[c.h].abbr, L.teams[c.a].abbr, c.d.length > 10 ? c.d + ':00' : c.d + 'T15:00:00', null, null, null]; });
    if (snap && !extra.length) L.r = snap.resultats.map(function (r) { return r.slice(); });
    else { var last = played.slice().sort(function (a, b) { return a.d.localeCompare(b.d); }).slice(-half); L.r = last.map(function (m) { return [L.teams[m.h].abbr, L.teams[m.a].abbr, m.hs, m.as]; }); }
  }

  function compute(L) {
    var N = L.N, R = fit(N, L.played.filter(function (m) { return !m.snap || true; }), L.asOf, priorOf(L.LG)), i, j;
    L.prior = priorOf(L.LG);
    if (L.source === 'snapshot') calibrate(R, L.tab, N);
    L.R = R;
    var P = [];
    for (i = 0; i < N; i++) { P.push([]); for (j = 0; j < N; j++) P[i].push(i === j ? null : pair(R, i, j)); }
    L.P = P;
    var mu = (R.muH + R.muA) / 2;
    // Simulation
    var base = L.tab.map(function (t) { return t.pts; }), bgd = L.tab.map(function (t) { return L.gdKnown ? t.GF - t.GA : 0; }), bgf = L.tab.map(function (t) { return L.gdKnown ? t.GF : 0; });
    var fx = L.cal.map(function (c) { return [c.h, c.a, P[c.h][c.a].cum]; });
    var pos = [], all = [], gdAcc = new Float64Array(N);
    /* Enjeux : on garde l'issue des matchs de la prochaine journée dans chaque saison simulée, et où chaque club finit.
       Lignes : les points du champion, du dernier qualifié et du premier sauvé, saison par saison. */
    var K = Math.min(Math.floor(N / 2), fx.length), Z = 3, cnt = new Float64Array(K * 3 * N * Z), nO = new Float64Array(K * 3), out = new Uint8Array(K);
    var safeAt = N - L.drop - 1, lines = [new Float32Array(SIMS), new Float32Array(SIMS), new Float32Array(SIMS)], HX = 3 * L.total + 1;
    /* Calendrier de pression : pour chaque match restant, l'issue dans chaque saison simulée et la place finale des deux
       clubs concernés. On en tire ce que chaque match pèse pour chacun des deux, jusqu'à la dernière journée. */
    var M = fx.length, outAll = new Uint8Array(M), pcn = new Float64Array(M * 3 * 2 * Z), nAll = new Float64Array(M * 3), posOf = new Int32Array(N);
    var hN = new Float64Array(HX), hSafe = new Float64Array(HX), hTop = new Float64Array(HX), hWin = new Float64Array(HX);
    for (i = 0; i < N; i++) { pos.push(new Float64Array(N)); all.push(new Float32Array(SIMS)); }
    var rand = rng(L.seed), pts = new Float64Array(N), gd = new Float64Array(N), gf = new Float64Array(N), key = new Float64Array(N), ord = [];
    for (i = 0; i < N; i++) ord.push(i);
    var cmp = function (a, b) { return key[b] - key[a]; };
    for (var s = 0; s < SIMS; s++) {
      for (i = 0; i < N; i++) { pts[i] = base[i]; gd[i] = bgd[i]; gf[i] = bgf[i]; }
      for (var g = 0; g < fx.length; g++) {
        var f = fx[g], cum = f[2], u = rand(), lo = 0, hi = G * G - 1;
        while (lo < hi) { var mid = (lo + hi) >> 1; if (u <= cum[mid]) hi = mid; else lo = mid + 1; }
        var hs = (lo / G) | 0, as = lo % G, h = f[0], a = f[1];
        gd[h] += hs - as; gd[a] += as - hs; gf[h] += hs; gf[a] += as;
        if (hs > as) pts[h] += 3; else if (hs === as) { pts[h]++; pts[a]++; } else pts[a] += 3;
        outAll[g] = hs > as ? 0 : hs === as ? 1 : 2; if (g < K) out[g] = outAll[g];
      }
      for (i = 0; i < N; i++) { key[i] = pts[i] * 1e6 + (gd[i] + 1000) * 1e3 + gf[i] + rand(); all[i][s] = pts[i]; gdAcc[i] += gd[i]; }
      ord.sort(cmp);
      for (var p = 0; p < N; p++) {
        var tm = ord[p], x = Math.min(HX - 1, pts[tm]); pos[tm][p]++; posOf[tm] = p;
        hN[x]++; if (p <= safeAt) hSafe[x]++; if (p < L.top) hTop[x]++; if (p === 0) hWin[x]++;
        for (var k2 = 0; k2 < K; k2++) { var b0 = ((k2 * 3 + out[k2]) * N + tm) * Z; if (p === 0) cnt[b0]++; if (p < L.top) cnt[b0 + 1]++; if (p >= N - L.drop) cnt[b0 + 2]++; }
      }
      for (k2 = 0; k2 < K; k2++) nO[k2 * 3 + out[k2]]++;
      for (g = 0; g < M; g++) {
        var og = outAll[g], bq = (g * 3 + og) * 2 * Z, q1 = posOf[fx[g][0]], q2 = posOf[fx[g][1]]; nAll[g * 3 + og]++;
        if (q1 === 0) pcn[bq]++; if (q1 < L.top) pcn[bq + 1]++; if (q1 >= N - L.drop) pcn[bq + 2]++;
        if (q2 === 0) pcn[bq + 3]++; if (q2 < L.top) pcn[bq + 4]++; if (q2 >= N - L.drop) pcn[bq + 5]++;
      }
      lines[0][s] = pts[ord[0]]; lines[1][s] = pts[ord[L.top - 1]]; lines[2][s] = pts[ord[safeAt]];
    }
    var T = L.t.map(function (row) {
      var k = L.idx[row[0]], t = L.teams[k], tb = L.tab[k], a = Array.prototype.slice.call(all[k]).sort(function (x, y) { return x - y; }), sum = 0;
      for (var q = 0; q < SIMS; q++) sum += a[q];
      var o = { abbr: t.abbr, name: t.name, full: t.full, W: tb.W, D: tb.D, L: tb.L, pts: tb.pts, n: tb.n, GF: tb.GF, GA: tb.GA,
        att: R.att[k], def: R.def[k], r: R.att[k] + R.def[k], xgf: mu * Math.exp(R.att[k]), xga: mu * Math.exp(-R.def[k]),
        pos: Array.prototype.map.call(pos[k], function (v) { return v / SIMS; }), mean: sum / SIMS, p10: a[Math.floor(0.1 * SIMS)], p90: a[Math.floor(0.9 * SIMS)], gdEnd: gdAcc[k] / SIMS };
      o.str = o.xgf - o.xga;
      o.title = o.pos[0]; o.top4 = 0; for (q = 0; q < L.top; q++) o.top4 += o.pos[q];
      o.drop = 0; for (q = N - L.drop; q < N; q++) o.drop += o.pos[q]; o.po = L.po ? o.pos[N - L.drop - 1] : 0;
      var mine = L.played.filter(function (m) { return (m.h === k || m.a === k) && (L.source !== 'snapshot' || m.snap || m.imp); }).sort(function (x, y) { return x.d.localeCompare(y.d); }).slice(-5);
      o.form = mine.map(function (m) { var gs = m.h === k ? m.hs : m.as, ga = m.h === k ? m.as : m.hs; return gs > ga ? 'W' : gs === ga ? 'D' : 'L'; }).join('');
      return o;
    });
    // Les vues indexent L.T et L.P avec le même ordre que L.idx : on réordonne L.T selon le classement et on remappe l'index.
    var remap = T.map(function (o) { return L.idx[o.abbr]; });
    L.T = T;
    L.P = remap.map(function (i2) { return remap.map(function (j2) { return i2 === j2 ? null : P[i2][j2]; }); });
    L.idx = {}; T.forEach(function (o, n) { L.idx[o.abbr] = n; });
    L.mu = mu;
    // Notes dans l'ordre des vues, pour les expliquer à l'écran.
    L.stakes = stakes(L, fx, K, cnt, nO, N, Z);
    L.lines = linesOf(lines, hN, hSafe, hTop, hWin);
    L.pressure = pressure(L, fx, M, pcn, nAll, Z);
    L.Rv = { att: remap.map(function (i2) { return R.att[i2]; }), def: remap.map(function (i2) { return R.def[i2]; }), muH: R.muH, muA: R.muA };
  }

  /* Pour chaque match de la prochaine journée et chaque club : probabilité de titre, de qualification, de relégation
     selon que le match finit en 1, N ou 2. L'écart entre le meilleur et le pire cas mesure l'enjeu. */
  function stakes(L, fx, K, cnt, nO, N, Z) {
    var list = [], ZN = ['title', 'top', 'drop'];
    for (var k = 0; k < K; k++) {
      var h = fx[k][0], a = fx[k][1], f = { h: L.teams[h].abbr, a: L.teams[a].abbr, n: [nO[k * 3] / SIMS, nO[k * 3 + 1] / SIMS, nO[k * 3 + 2] / SIMS], items: [], sum: 0 };
      for (var t = 0; t < N; t++) for (var z = 0; z < Z; z++) {
        var pr = [0, 1, 2].map(function (o) { var n = nO[k * 3 + o]; return n ? cnt[((k * 3 + o) * N + t) * Z + z] / n : NaN; });
        if (pr.some(isNaN)) continue;
        var sw = Math.max(pr[0], pr[1], pr[2]) - Math.min(pr[0], pr[1], pr[2]);
        if (sw >= 0.01) f.items.push({ team: L.teams[t].abbr, zone: ZN[z], p: pr, swing: sw, own: t === h || t === a });
        f.sum += sw;
      }
      f.items.sort(function (x, y) { return y.swing - x.swing; });
      f.max = f.items.length ? f.items[0].swing : 0;
      list.push(f);
    }
    return list.sort(function (x, y) { return y.sum - x.sum; });
  }
  function pressure(L, fx, M, pcn, nAll, Z) {
    var ZN = ['title', 'top', 'drop'], out = [];
    for (var g = 0; g < M; g++) {
      var n = [nAll[g * 3], nAll[g * 3 + 1], nAll[g * 3 + 2]], side = function (sd) {
        var best = { z: null, sw: 0, lev: 0, p: null, m: 0 };
        for (var z = 0; z < Z; z++) {
          var p = [0, 1, 2].map(function (o) { return n[o] ? pcn[(g * 3 + o) * 2 * Z + sd * Z + z] / n[o] : NaN; });
          if (p.some(isNaN)) continue;
          // Écart moyen attendu : chaque issue pondérée par sa probabilité (une victoire improbable ne gonfle pas l'enjeu).
          var w = n[0] + n[1] + n[2], m = (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) / w, lev = (n[0] * Math.abs(p[0] - m) + n[1] * Math.abs(p[1] - m) + n[2] * Math.abs(p[2] - m)) / w;
          var sw = Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]);
          if (lev > best.lev) best = { z: ZN[z], sw: sw, lev: lev, p: p, m: m };
        }
        return best;
      };
      out.push({ d: L.cal[g].d, h: L.teams[fx[g][0]].abbr, a: L.teams[fx[g][1]].abbr, n: n.map(function (v) { return v / SIMS; }), hs: side(0), as: side(1) });
    }
    return out;
  }
  function q(a, p) { var b = Array.prototype.slice.call(a).sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; }
  function linesOf(lines, hN, hSafe, hTop, hWin) {
    var curve = function (h) { var o = []; for (var x = 0; x < hN.length; x++) if (hN[x] >= 30) o.push([x, h[x] / hN[x]]); return o; };
    var at = function (h, p) { var c = curve(h); for (var i = 0; i < c.length; i++) if (c[i][1] >= p) return c[i][0]; return null; };
    return { win: [q(lines[0], 0.1), q(lines[0], 0.5), q(lines[0], 0.9)], top: [q(lines[1], 0.1), q(lines[1], 0.5), q(lines[1], 0.9)], safe: [q(lines[2], 0.1), q(lines[2], 0.5), q(lines[2], 0.9)],
      cSafe: curve(hSafe), cTop: curve(hTop), cWin: curve(hWin), safe90: at(hSafe, 0.9), top90: at(hTop, 0.9), win90: at(hWin, 0.9) };
  }
  function prepare() {
    if (DATA.length) return;
    LIGUES.ligues.forEach(function (LG) { var L = shell(LG); assemble(L); DATA.push(L); });
  }
  function reset(L) { var s = shell(L.LG); for (var k in s) L[k] = s[k]; assemble(L); }
  /* Scénarios : on fixe des résultats hypothétiques, on resimule une copie de la ligue, sans rien enregistrer. */
  function whatIf(key, list) {
    var L0 = DATA.find(function (x) { return x.key === key; }); if (!L0) return null;
    HYP[key] = (list || []).map(function (r) { return [L0.asOf, r[0], r[1], r[2], r[3], 'hyp']; });
    try { var L = shell(L0.LG); assemble(L); compute(L); return L; } finally { delete HYP[key]; }
  }
  function run() { if (run.done) return; prepare(); DATA.forEach(compute); run.done = 1; }
  function rerun(key) { DATA.forEach(function (L) { if (!key || L.key === key) { reset(L); compute(L); } }); }

  /* ---------- l'outil se note lui-même : prévisions hors échantillon, journée par journée ---------- */
  function evaluate(key) {
    var L = DATA.find(function (x) { return x.key === key; });
    var base = shell(L.LG), idx = base.idx;
    var ms = L.LG.matchs.map(function (m) { return { d: m[0], h: idx[m[1]], a: idx[m[2]], hs: m[3], as: m[4] }; });
    var dates = Array.from(new Set(ms.map(function (m) { return m.d; }))).sort(), out = { n: 0, ll: 0, llBase: 0, rps: 0, rpsBase: 0, bins: [0, 1, 2, 3, 4].map(function () { return { p: 0, o: 0, n: 0 }; }) };
    dates.forEach(function (d) {
      var before = ms.filter(function (m) { return m.d < d; }), today = ms.filter(function (m) { return m.d === d; });
      if (!priorOf(L.LG) && before.length < base.N) return;
      var R = fit(base.N, before, d, priorOf(L.LG)), fh = 1, fd = 1, fa = 1;
      before.forEach(function (m) { if (m.hs > m.as) fh++; else if (m.hs === m.as) fd++; else fa++; });
      var s0 = fh + fd + fa, b = [fh / s0, fd / s0, fa / s0];
      today.forEach(function (m) {
        var p = pair(R, m.h, m.a), q = [p.h, p.d, p.a], o = m.hs > m.as ? 0 : m.hs === m.as ? 1 : 2, oh = [0, 0, 0];
        oh[o] = 1;
        out.n++; out.ll -= Math.log(Math.max(1e-9, q[o])); out.llBase -= Math.log(b[o]);
        out.rps += ((q[0] - oh[0]) ** 2 + (q[0] + q[1] - oh[0] - oh[1]) ** 2) / 2;
        out.rpsBase += ((b[0] - oh[0]) ** 2 + (b[0] + b[1] - oh[0] - oh[1]) ** 2) / 2;
        var bin = out.bins[Math.min(4, Math.floor(q[0] * 5))]; bin.p += q[0]; bin.o += oh[0]; bin.n++;
      });
    });
    if (out.n) { out.ll /= out.n; out.llBase /= out.n; out.rps /= out.n; out.rpsBase /= out.n; }
    return out;
  }

  /* ---------- import de résultats par l'utilisateur ---------- */
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  function findTeam(L, s) {
    var q = norm(s); if (!q) return null;
    var best = null, score = 0;
    L.teams.forEach(function (t, i) {
      var c = [t.abbr, t.name, t.full].map(norm), sc = 0;
      if (c.indexOf(q) >= 0) sc = 100;
      else c.forEach(function (x) { if (x.indexOf(q) >= 0 || q.indexOf(x) >= 0) sc = Math.max(sc, 50 + Math.min(q.length, x.length)); });
      if (sc > score) { score = sc; best = i; }
    });
    return score ? best : null;
  }
  function importResults(key, text) {
    var L = DATA.find(function (x) { return x.key === key; }), all = stored(), list = all[key] || [], added = 0, unknown = [], already = [];
    var joues = {}; L.LG.matchs.forEach(function (m) { joues[m[1] + '-' + m[2]] = 1; });
    var today = new Date(), iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    String(text).split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).forEach(function (line) {
      var d = iso, h, a, hs, as, m;
      if ((m = line.match(/^(\d{4}-\d{2}-\d{2})\s*[,;]\s*([^,;]+)[,;]\s*([^,;]+)[,;]\s*(\d+)\s*[,;]\s*(\d+)/))) { d = m[1]; h = m[2]; a = m[3]; hs = +m[4]; as = +m[5]; }
      else if ((m = line.match(/^(.+?)\s+(\d+)\s*[-–:]\s*(\d+)\s+(.+)$/))) { h = m[1]; hs = +m[2]; as = +m[3]; a = m[4]; }
      else { unknown.push(line); return; }
      var i = findTeam(L, h), j = findTeam(L, a);
      if (i == null || j == null || i === j || hs > 20 || as > 20) { unknown.push(line); return; }
      var hk = L.teams[i].abbr, ak = L.teams[j].abbr;
      if (joues[hk + '-' + ak]) { already.push(line); return; }
      list = list.filter(function (r) { return !(r[1] === hk && r[2] === ak); });
      list.push([d, hk, ak, hs, as]); added++;
    });
    all[key] = list; keep(all);
    if (added) rerun(key);
    return { added: added, unknown: unknown, already: already, total: list.length };
  }
  function clearImports(key) { var all = stored(); delete all[key]; keep(all); rerun(key); }

  prepare();
  return { run: run, rerun: rerun, whatIf: whatIf, evaluate: evaluate, importResults: importResults, clearImports: clearImports, fit: fit, match: match, pois: pois, priorOf: priorOf, setElo: function (f) { MODELS_ELO = f; PRIORS = {}; }, SIMS: SIMS, MAXG: MAXG, PRIOR: PRIOR, HALF: HALF, snapshot: !!SNAP };
})();
