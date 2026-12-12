// Saison précédente comme point de départ, enjeux de la journée, lignes de points, chance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const ctx = vm.createContext({ console, Math, Date, JSON, Float64Array, Float32Array, Int32Array, Uint8Array, Array, Object, Set, Map, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
for (const f of ['01-donnees', '03-prevision', '16-modeles']) vm.runInContext(readFileSync(new URL(`../src/js/coeur/${f}.js`, import.meta.url), 'utf8'), ctx, { filename: f });
vm.runInContext('MODEL.run()', ctx);
const g = (s) => vm.runInContext(s, ctx);

test('point de départ : notes centrées, promus au niveau des relégués, rien sans saison précédente', () => {
  const r = g(`DATA.map(L => { const P = MODEL.priorOf(L.LG), ix = L.LG.equipes.map(e => e[0]);
    const s = a => Array.from(a).reduce((x, y) => x + y, 0), pr = P.promoted.map(a => ix.indexOf(a));
    return { sa: s(P.att), sd: s(P.def), n: P.promoted.length, same: pr.every(i => Math.abs(P.att[i] - P.att[pr[0]]) < 1e-12 && Math.abs(P.def[i] - P.def[pr[0]]) < 1e-12), elo: P.elo.length === ix.length }; })`);
  r.forEach(o => { assert.ok(Math.abs(o.sa) < 1e-9 && Math.abs(o.sd) < 1e-9); assert.ok(o.n >= 2 && o.same && o.elo); });
  assert.equal(g('MODEL.priorOf(Object.assign({}, DATA[0].LG, { cle: "x", precedente: null }))'), null);
});

test('enjeux : chaque issue pondérée par sa fréquence redonne la probabilité globale', () => {
  const bad = g(`(() => { const out = []; DATA.forEach(L => L.stakes.forEach(f => {
    const s = f.n[0] + f.n[1] + f.n[2]; if (Math.abs(s - 1) > 1e-9) out.push('n');
    f.items.forEach(it => { const t = L.T[L.idx[it.team]], all = it.zone === 'title' ? t.title : it.zone === 'top' ? t.top4 : t.drop;
      const m = f.n[0] * it.p[0] + f.n[1] * it.p[1] + f.n[2] * it.p[2]; if (Math.abs(m - all) > 1e-9) out.push(L.key + ' ' + it.team + ' ' + it.zone); }); })); return out; })()`);
  assert.equal(bad.length, 0, Array.from(bad).join(', '));
  assert.ok(g('DATA.every(L => L.stakes.length > 0 && L.stakes.every((f, i, a) => !i || a[i - 1].sum >= f.sum))'));
});

test('lignes de points : champion au-dessus du dernier qualifié, au-dessus du premier maintenu', () => {
  g('DATA').forEach(L => {
    const l = g(`DATA.find(x => x.key === '${L.key}').lines`);
    assert.ok(l.win[1] >= l.top[1] && l.top[1] > l.safe[1], L.key);
    assert.ok(l.win[0] <= l.win[1] && l.win[1] <= l.win[2]);
    if (l.safe90 != null && l.top90 != null) assert.ok(l.safe90 < l.top90);
    assert.ok(l.cSafe[0][1] < 0.5 && l.cSafe[l.cSafe.length - 1][1] > 0.5);
  });
});

test('chance : points pris et points attendus additionnent bien les matchs notés', () => {
  const r = g(`(() => { const rows = MODELS.backtest(['epl']).rows, L = MODELS.luck('epl');
    const pts = rows.reduce((s, r) => s + (r.o === 1 ? 2 : 3), 0), xp = rows.reduce((s, r) => s + 3 * (r.poisson.q[0] + r.poisson.q[2]) + 2 * r.poisson.q[1], 0);
    return { n: L.reduce((s, o) => s + o.n, 0), rows: rows.length, pts, xp, P: L.reduce((s, o) => s + o.pts, 0), X: L.reduce((s, o) => s + o.xp, 0), v: L.every(o => o.v > 0) }; })()`);
  assert.equal(r.n, 2 * r.rows); assert.equal(r.P, r.pts); assert.ok(Math.abs(r.X - r.xp) < 1e-6); assert.ok(r.v);
});

test('le point de départ améliore la prévision hors échantillon', () => {
  const b = g("MODELS.backtest(DATA.map(x => x.key))");
  assert.ok(b.poisson.ll < b.base.ll - 0.05, `poisson ${b.poisson.ll} contre naïf ${b.base.ll}`);
});

test('calendrier de pression : chaque match restant, cohérent avec les probabilités globales', () => {
  const r = g(`(() => { const bad = []; let n = 0; DATA.forEach(L => { n += L.pressure.length === L.cal.length ? 0 : 1;
    L.pressure.forEach(f => [[f.h, f.hs], [f.a, f.as]].forEach(([a, sd]) => { if (!sd.z) return; const t = L.T[L.idx[a]], all = sd.z === 'title' ? t.title : sd.z === 'top' ? t.top4 : t.drop;
      const m = f.n[0] * sd.p[0] + f.n[1] * sd.p[1] + f.n[2] * sd.p[2]; if (Math.abs(m - all) > 1e-9 || Math.abs(sd.m - all) > 1e-9 || sd.lev < 0 || sd.lev > sd.sw + 1e-12) bad.push(L.key + ' ' + a); })); });
    return { n, bad: bad.length }; })()`);
  assert.equal(r.n, 0); assert.equal(r.bad, 0);
});

test('chance : la trajectoire finit sur l’écart final', () => {
  const ok = g(`MODELS.luck('laliga').every(o => o.s.length === o.n && Math.abs(o.s[o.s.length - 1] - o.diff) < 1e-9)`);
  assert.ok(ok);
});
