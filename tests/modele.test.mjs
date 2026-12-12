// Tests du cœur de calcul : modèle de prévision, modèle structurel, moteur de mouvement.
// Les scripts de src/js/coeur sont exécutés tels quels dans un contexte isolé (comme dans la page).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const files = ['01-donnees', '03-prevision', '04-structure', '05-coaching', '06-mouvement', '07-innovations', '08-academie', '09-academie-plus', '16-modeles', '17-academie-modeles', '18-academie-saison'];
function load(extra = {}) {
  const store = {};
  const ctx = vm.createContext({
    console, Math, Date, JSON, Float64Array, Int32Array, Uint16Array, Uint32Array, Float32Array, Array, Object, Set, Map,
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    ...extra,
  });
  for (const f of files) vm.runInContext(readFileSync(new URL(`../src/js/coeur/${f}.js`, import.meta.url), 'utf8') + `\n;globalThis.__x=1;`, ctx, { filename: f });
  vm.runInContext('globalThis.M=MODEL;globalThis.D=DATA;globalThis.Lg=LIGUES;globalThis.S=E;globalThis.En=ENG;globalThis.Fo=FORM;globalThis.Si=SITS;globalThis.Fs=F;globalThis.IV=INNOV;globalThis.AC=ACAD;globalThis.CO=COUNTER;globalThis.OLD=OLD_SYS;', ctx);
  return ctx;
}
const ctx = load();
ctx.M.run();
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('les cinq championnats sont chargés avec leur calendrier complet', () => {
  assert.equal(ctx.D.length, 5);
  for (const L of ctx.D) {
    assert.ok(L.N >= 18 && L.N <= 20, `${L.key} : ${L.N} clubs`);
    const joues = L.played.length, restants = L.cal.length;
    assert.equal(joues + restants, L.N * (L.N - 1), `${L.key} : matchs joués + restants = saison complète`);
  }
});

test('chaque match a des probabilités 1-N-2 et une grille de scores cohérentes', () => {
  for (const L of ctx.D) {
    for (let i = 0; i < L.N; i++) for (let j = 0; j < L.N; j++) {
      if (i === j) continue;
      const m = L.P[i][j];
      assert.ok(close(m.h + m.d + m.a, 1, 1e-3), `${L.key} ${i}-${j}`);
      const grid = m.m.flat().reduce((a, b) => a + b, 0);
      assert.ok(grid > 0.98 && grid <= 1 + 1e-9);
    }
  }
});

test('les positions finales simulées somment à 1 par club et par place', () => {
  for (const L of ctx.D) {
    for (const t of L.T) assert.ok(close(t.pos.reduce((a, b) => a + b, 0), 1, 1e-9));
    for (let p = 0; p < L.N; p++) assert.ok(close(L.T.reduce((a, t) => a + t.pos[p], 0), 1, 1e-9));
    for (const t of L.T) assert.ok(t.p10 <= t.mean && t.mean <= t.p90 && t.pts <= t.p10);
  }
});

test('le modèle se note hors échantillon et bat la fréquence naïve en moyenne', () => {
  let gain = 0, n = 0;
  for (const L of ctx.D) { const e = ctx.M.evaluate(L.key); assert.ok(e.n > 0, L.key); gain += (e.llBase - e.ll) * e.n; n += e.n; }
  assert.ok(n > 100);
  assert.ok(gain / n > 0, `log loss moyen : ${gain / n}`);
});

test('import de résultats : formats acceptés, lignes inconnues signalées, recalcul', () => {
  const c2 = load(); c2.M.run();
  const L = c2.D.find((x) => x.key === 'epl'), avant = L.cal.length, nom = (i) => L.teams[i].name;
  const [c1, c2b] = L.cal, m0 = L.LG.matchs[0];
  const r = c2.M.importResults('epl', `${nom(c1.h)} 2-0 ${nom(c1.a)}\n2026-12-13,${nom(c2b.h)},${nom(c2b.a)},1,1\nn’importe quoi\n${m0[1]} 1-1 ${m0[2]}`);
  assert.equal(r.added, 2);
  assert.equal(r.unknown.length, 1);
  assert.equal(r.already.length, 1, 'un match déjà joué n’est pas compté deux fois');
  const L2 = c2.D.find((x) => x.key === 'epl');
  assert.equal(L2.imported, 2);
  assert.equal(L2.cal.length, avant - 2);
  c2.M.clearImports('epl');
  assert.equal(c2.D.find((x) => x.key === 'epl').imported, 0);
});

test('un instantané privé remplace le classement sans casser le calcul', () => {
  const L0 = ctx.D[0], table = {};
  L0.teams.forEach((t, i) => { table[t.abbr] = [i % 5, 2, 3, (i % 5) * 3 + 2]; });
  const c3 = load({ INSTANTANE: { date: '2026-12-11', ligues: { [L0.key]: { table, resultats: [], prochains: [] } } } });
  c3.M.run();
  const L = c3.D.find((x) => x.key === L0.key);
  assert.equal(L.source, 'snapshot');
  assert.ok(L.cal.every((c) => c.d.slice(0, 10) >= '2026-12-11'));
});

test('modèle structurel : 11 joueurs par équipe, 15 zones, comptes cohérents', () => {
  for (const A of ctx.Fs) for (const ph of ['att', 'def']) {
    const a = ctx.S.analyse(A, ctx.Fs[0], ph);
    assert.equal(a.us.length, 11); assert.equal(a.th.length, 11); assert.equal(a.z.length, 15);
  }
});

test('moteur de mouvement : chaque situation produit des images complètes', () => {
  const team = (k, us) => ({ us, s: ctx.Fo[k].s, r: ctx.Fo[k].s.map((x) => x.role) });
  for (const k of Object.keys(ctx.Fo)) for (const S of ctx.Si) {
    const fr = ctx.En.frames(S, team(k, true), team('442', false));
    assert.ok(fr.length >= 2);
    for (const f of fr) {
      assert.equal(f.us.length, 11); assert.equal(f.th.length, 11);
      for (const p of f.us.concat(f.th)) assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100, `${k} ${S.k}`);
    }
  }
});

test('chaque système a ses conseils pour le contrer', () => {
  for (const A of ctx.Fs) {
    assert.equal(A.p.length, 11, A.k);
    assert.ok(Array.isArray(ctx.CO[A.k]) && ctx.CO[A.k].length >= 3, `conseils manquants pour ${A.k}`);
  }
  assert.ok(ctx.Fs.filter((A) => !ctx.OLD.includes(A.k)).length >= 15);
});

test('innovations : applicables à au moins un système moderne, joueurs déplacés, positions sur le terrain', () => {
  const B = ctx.Fs.find((f) => f.k === '442');
  for (const m of ctx.IV.list) {
    for (const k of ['gain', 'cost', 'profile', 'cue', 'train', 'answer', 'seen', 'tag']) assert.ok(m[k] && m[k].length > 10, `${m.k}.${k}`);
    const ok = ctx.Fs.filter((A) => !ctx.OLD.includes(A.k) && !ctx.IV.applicable(A, m.k));
    assert.ok(ok.length >= 1, `${m.k} ne s’applique à aucun système`);
    for (const A of ok) {
      const r = ctx.IV.build(A, [m.k]);
      assert.ok(r.notes[0].ok);
      assert.notDeepEqual(r.A.p, A.p, `${m.k} ne déplace personne dans ${A.k}`);
      for (const row of r.A.p) for (const v of row.slice(1)) assert.ok(v >= 0 && v <= 100, `${m.k} ${A.k}`);
      assert.ok(ctx.IV.metrics(r.A, B, m.ph).length >= 5);
      assert.ok(A.p.every((row, i) => row.join() === ctx.Fs.find((f) => f.k === A.k).p[i].join()), 'le système d’origine reste intact');
    }
  }
  const A = ctx.Fs.find((f) => f.k === '352');
  const r = ctx.IV.build(A, ['ifb']);
  assert.equal(r.notes[0].ok, false, 'une innovation impossible est signalée, pas appliquée');
  assert.deepEqual(r.A.p, A.p);
});

test('un gardien qui sort de son but compte dans les zones, pas celui qui reste sur sa ligne', () => {
  const A = ctx.Fs.find((f) => f.k === '433'), B = ctx.Fs.find((f) => f.k === '442');
  const n = (X) => ctx.S.analyse(X, B, 'att').z.reduce((s, z) => s + z.u, 0);
  assert.equal(n(A), 10);
  assert.equal(n(ctx.IV.build(A, ['gk']).A), 11);
});

test('académie : leçons complètes, quiz valides, liens et figures qui existent', () => {
  const ids = new Set(), FK = Object.fromEntries(ctx.Fs.map((f) => [f.k, f]));
  const routes = ['matchday', 'coach', 'lab', 'studio', 'notes', 'academy'];
  const okHref = (h) => { const m = h.match(/^#([a-z]+)(?:-(.+))?$/); if (!m || !routes.includes(m[1])) return false; if (m[1] === 'coach' && m[2]) { const [a, b] = m[2].split('-'); return !!(FK[a] && FK[b]); } return true; };
  let q = 0;
  for (const m of ctx.AC.modules) for (const l of m.lessons) {
    assert.ok(!ids.has(l.id), `identifiant en double : ${l.id}`); ids.add(l.id);
    assert.ok(l.body.length >= 2 && l.key.length >= 3, l.id);
    for (const k of ['analyst', 'coach', 'manager']) assert.ok(l.job[k], `${l.id} : métier ${k}`);
    for (const x of l.quiz) { q++; assert.ok(x.o.length >= 3 && x.a >= 0 && x.a < x.o.length && x.e, `${l.id} : ${x.q}`); }
    if (l.fig) { assert.ok(FK[l.fig.a] && FK[l.fig.b], l.id); for (const k of l.fig.mech || []) assert.ok(ctx.IV.by[k] && !ctx.IV.applicable(FK[l.fig.a], k), `${l.id} : ${k}`); }
    if (l.try) { assert.ok(okHref(l.try.h), `${l.id} : lien ${l.try.h}`); if (l.try.iv) assert.ok(ctx.IV.by[l.try.iv]); }
  }
  assert.ok(q >= 45, 'assez de questions pour le contrôle final');
  for (const t of ctx.AC.tracks) for (const k of t.modules) assert.ok(ctx.AC.modules.some((m) => m.k === k), `${t.k} : module ${k}`);
  for (const e of ctx.AC.timeline) assert.ok(e.iv ? ctx.IV.by[e.iv] : okHref(e.h), `frise : ${e.t}`);
});

test('académie, suite : 14 modules, glossaire, cas de décision cohérents', () => {
  assert.equal(ctx.AC.modules.length, 14);
  const lessons = new Set(ctx.AC.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  assert.equal(lessons.size, 42);
  const terms = ctx.AC.glossary.map((g) => g.t);
  assert.equal(new Set(terms).size, terms.length, 'terme en double');
  for (const g of ctx.AC.glossary) assert.ok(g.d.length > 20, g.t);
  const FK = Object.fromEntries(ctx.Fs.map((f) => [f.k, f]));
  for (const c of ctx.AC.cases) {
    assert.ok(ctx.AC.tracks.some((t) => t.k === c.role), c.id);
    assert.equal(c.o.filter((o) => o.v === 2).length, 1, `${c.id} : une seule meilleure option`);
    for (const o of c.o) assert.ok([0, 1, 2].includes(o.v) && o.e.length > 20, c.id);
    if (c.fig) assert.ok(FK[c.fig.a] && FK[c.fig.b], c.id);
    if (c.iv) assert.ok(ctx.IV.by[c.iv], c.id);
    if (c.learn) assert.ok(lessons.has(c.learn), `${c.id} : leçon ${c.learn}`);
  }
  for (const t of ctx.AC.tracks) assert.ok(t.modules.length >= 8, t.k);
});

test('scénarios : résultats verrouillés, rien d’enregistré, la ligue d’origine intacte', () => {
  const L = ctx.D[0], f = L.f.slice(0, 2), avant = L.cal.length, titre = L.T.map((t) => t.title);
  const L2 = ctx.M.whatIf(L.key, f.map((x) => [x[0], x[1], 1, 0]));
  assert.equal(L2.cal.length, avant - 2);
  assert.equal(L2.hyp, 2);
  assert.equal(L2.imported, 0, 'un scénario n’est pas un résultat importé');
  for (const t of L2.T) assert.ok(Math.abs(t.pos.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  const L3 = ctx.D.find((x) => x.key === L.key);
  assert.equal(L3.cal.length, avant);
  assert.deepEqual(L3.T.map((t) => t.title), titre);
  assert.equal(ctx.localStorage.getItem('ardoise.resultats'), null);
});

test('labo : la mesure de proximité compte des zones entre 0 et 15', () => {
  const A = ctx.Fs.find((f) => f.k === '433'), B = ctx.Fs.find((f) => f.k === '442');
  for (const ph of ['att', 'def']) { const m = ctx.IV.metrics(A, B, ph).find((x) => x.k === 'first'); assert.ok(m && m.v[0] >= 0 && m.v[0] <= 15); }
});

test('version française : chaque contenu a sa traduction, sans changer les bonnes réponses ni la structure', () => {
  const en = load();
  const frx = vm.createContext({ console, Math, Date, JSON, Float64Array, Int32Array, Uint16Array, Uint32Array, Float32Array, Array, Object, Set, Map, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  vm.runInContext('var window={ARDOISE:{lang:"fr"}};', frx);
  for (const f of [...files, '10-fr-academie', '11-fr-academie', '12-fr-outils', '13-fr-coaching', '14-fr-mouvement']) vm.runInContext(readFileSync(new URL(`../src/js/coeur/${f}.js`, import.meta.url), 'utf8'), frx, { filename: f });
  const g = (c, s) => vm.runInContext(s, c);
  const L1 = g(en, 'ACAD.modules.flatMap(m=>m.lessons)'), L2 = g(frx, 'ACAD.modules.flatMap(m=>m.lessons)');
  assert.equal(L1.length, L2.length);
  L1.forEach((l, i) => {
    const f = L2[i];
    assert.equal(f.id, l.id);
    assert.notEqual(f.t, l.t, `leçon ${l.id} non traduite`);
    assert.equal(f.quiz.length, l.quiz.length, `quiz de ${l.id}`);
    f.quiz.forEach((q, j) => { assert.equal(q.a, l.quiz[j].a, `${l.id} q${j} : bonne réponse`); assert.equal(q.o.length, l.quiz[j].o.length); });
  });
  for (const [k, n] of [['ACAD.glossary', 'd'], ['ACAD.cases', 't'], ['INNOV.list', 'tag'], ['SITS', 'n'], ['CS', 't'], ['DR', 'n']]) {
    const a = g(en, k), b = g(frx, k);
    assert.equal(a.length, b.length, k);
    a.forEach((x, i) => assert.notEqual(b[i][n], x[n], `${k}[${i}] non traduit`));
  }
  g(en, 'ACAD.cases').forEach((c, i) => assert.equal(JSON.stringify(g(frx, 'ACAD.cases')[i].o.map((o) => o.v)), JSON.stringify(c.o.map((o) => o.v)), `situation ${i} : notes des options`));
  for (const k of Object.keys(g(en, 'AR'))) assert.notEqual(g(frx, `AR[${JSON.stringify(k)}].sum`), g(en, `AR[${JSON.stringify(k)}].sum`), `rôle ${k} non traduit`);
  for (const k of Object.keys(g(en, 'COUNTER'))) assert.notEqual(g(frx, `COUNTER[${JSON.stringify(k)}][0]`), g(en, `COUNTER[${JSON.stringify(k)}][0]`), `parade ${k} non traduite`);
});
