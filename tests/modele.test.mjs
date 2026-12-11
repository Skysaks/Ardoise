// Tests du cœur de calcul : modèle de prévision, modèle structurel, moteur de mouvement.
// Les scripts de src/js/coeur sont exécutés tels quels dans un contexte isolé (comme dans la page).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const files = ['01-donnees', '03-prevision', '04-structure', '05-coaching', '06-mouvement'];
function load(extra = {}) {
  const store = {};
  const ctx = vm.createContext({
    console, Math, Date, JSON, Float64Array, Int32Array, Uint16Array, Uint32Array, Float32Array, Array, Object, Set, Map,
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    ...extra,
  });
  for (const f of files) vm.runInContext(readFileSync(new URL(`../src/js/coeur/${f}.js`, import.meta.url), 'utf8') + `\n;globalThis.__x=1;`, ctx, { filename: f });
  vm.runInContext('globalThis.M=MODEL;globalThis.D=DATA;globalThis.Lg=LIGUES;globalThis.S=E;globalThis.En=ENG;globalThis.Fo=FORM;globalThis.Si=SITS;globalThis.Fs=F;', ctx);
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
