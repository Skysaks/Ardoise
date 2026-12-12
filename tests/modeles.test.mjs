// Labo des modèles : cohérence des quatre lectures et de leur notation hors échantillon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const ctx = vm.createContext({ console, Math, Date, JSON, Float64Array, Float32Array, Int32Array, Array, Object, Set, Map, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
for (const f of ['01-donnees', '03-prevision', '16-modeles']) vm.runInContext(readFileSync(new URL(`../src/js/coeur/${f}.js`, import.meta.url), 'utf8'), ctx, { filename: f });
vm.runInContext('MODEL.run()', ctx);
const g = (s) => vm.runInContext(s, ctx);
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('Dixon-Coles avec rho = 0 redonne exactement Poisson', () => {
  const a = g('MODEL.match(1.6, 1.1)'), b = g('MODELS.dcMatch(1.6, 1.1, 0)');
  assert.ok(near(a.h, b.h) && near(a.d, b.d) && near(a.a, b.a));
  const c = g('MODELS.dcMatch(1.6, 1.1, -0.1)');
  assert.ok(c.m[0][0] > a.m[0][0], 'rho négatif : plus de 0-0');
  assert.ok(near(c.h + c.d + c.a, 1));
});

test('Davidson : symétrique sans avantage du terrain, nul croissant avec nu', () => {
  const p = g('MODELS.davidson(1500 - MODELS.ELO_H, 1500, 0.7)');
  assert.ok(near(p[0], p[2]) && near(p[0] + p[1] + p[2], 1));
  assert.ok(g('MODELS.davidson(1500, 1500, 1.2)[1]') > g('MODELS.davidson(1500, 1500, 0.5)[1]'));
});

test('Elo : chaque match échange des points, la somme reste constante', () => {
  const r = g(`(() => { const L = DATA[0], idx = {}; L.LG.equipes.forEach((e, i) => idx[e[0]] = i);
    const ms = L.LG.matchs.map(m => ({ d: m[0], h: idx[m[1]], a: idx[m[2]], hs: m[3], as: m[4] }));
    return Array.from(MODELS.eloRatings(L.LG.equipes.length, ms)); })()`);
  assert.ok(near(r.reduce((s, x) => s + x, 0), 1500 * r.length, 1e-6));
});

test('les quatre lectures donnent des probabilités valides pour chaque prochain match', () => {
  const bad = g(`DATA.flatMap(L => L.f.slice(0, 5).map(f => { const r = MODELS.fixture(L, f[0], f[1]);
    return MODELS.KINDS.filter(k => Math.abs(r[k][0] + r[k][1] + r[k][2] - 1) > 1e-6 || r[k].some(x => !(x > 0 && x < 1))).map(k => L.key + ' ' + k); })).flat()`);
  assert.equal(bad.length, 0, bad.join(', '));
  const rho = g('DATA.map(L => MODELS.fixture(L, L.f[0][0], L.f[0][1]).rho)');
  rho.forEach((x) => assert.ok(x >= -0.2 && x <= 0.1, 'rho dans ses bornes'));
});

test('notation : même nombre de matchs pour tous, et la moyenne ne fait pas pire que le pire des trois', () => {
  const B = g('(() => { const b = MODELS.backtest(DATA.map(x => x.key)); return { n: b.n, ll: MODELS.KINDS.concat(["base"]).map(k => b[k].ll), vs: b.vs }; })()');
  assert.ok(B.n > 50, `${B.n} matchs`);
  B.ll.forEach((x) => assert.ok(x > 0.5 && x < 2, String(x)));
  assert.ok(B.ll[3] <= Math.max(B.ll[0], B.ll[1], B.ll[2]) + 1e-9, 'la moyenne des probabilités (log loss convexe)');
  assert.ok(B.ll[0] < B.ll[4], 'Poisson bat la référence naïve sur la saison');
  for (const k of ['dc', 'elo', 'ens']) assert.ok(Number.isFinite(B.vs[k].se) && B.vs[k].n === B.n);
});

test('comparaison appariée : signe et erreur type cohérents', () => {
  const rows = [{ a: { ll: 1 }, b: { ll: 2 } }, { a: { ll: 1.1 }, b: { ll: 2.1 } }, { a: { ll: 0.9 }, b: { ll: 1.9 } }];
  const p = g(`MODELS.paired(${JSON.stringify(rows)}, 'a', 'b')`);
  assert.ok(near(p.mean, -1) && p.se < 1e-9 + 1e-3);
});
