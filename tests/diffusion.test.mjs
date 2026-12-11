// Diffusion : règles des plateformes, découpage des textes, fils, PDF.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const ctx = vm.createContext({ TextEncoder });
vm.runInContext(readFileSync(new URL('../src/js/coeur/15-diffusion.js', import.meta.url), 'utf8'), ctx);
const D = vm.runInContext('DIFF', ctx);
const brief = {
  ig: 'Arsenal v Chelsea, Premier League.\n\nOur model: Arsenal 52%, draw 25%, Chelsea 23%. Most likely score 1–0, expected goals 1.6 to 1.0.\n\nWho are you backing?\n\n#PremierLeague #Arsenal #Chelsea #FootballAnalytics #Football',
  x: 'Arsenal v Chelsea: Arsenal 52% to win in our model, draw 25%.', nl: 'Arsenal against Chelsea looks leaning one way.',
  hooks: ['Who wins Arsenal v Chelsea? We ran the numbers.'], kind: 'data', src: 'Goal-based Poisson model.', poll: { q: 'Who wins?', o: ['Arsenal', 'Draw', 'Chelsea'] }
};
const long = Object.assign({}, brief, { ig: brief.ig.replace('Who are you backing?', Array(40).fill('The model only knows results and nothing about injuries.').join(' ') + '\n\nWho are you backing?') });

test('découpage : accroche, corps, question et hashtags', () => {
  const p = D.parse(brief.ig);
  assert.equal(p.head, 'Arsenal v Chelsea, Premier League.');
  assert.equal(p.q, 'Who are you backing?');
  assert.equal(p.tags.length, 5);
  assert.equal(p.body.length, 1);
});

test('chaque plateforme produit des textes dans ses limites', () => {
  for (const p of D.P) for (const lang of ['en', 'fr']) for (const tags of [0, 1, 2]) {
    const F = D.compose(long, p.k, { lang, tags, emoji: 2, tone: 'expert', handle: '@a', cta: 'follow' });
    assert.ok(F.length >= 1, p.k);
    F.forEach((f) => { if (f.limit) assert.ok(D.len(f.text) <= f.limit, `${p.k} ${f.k} : ${D.len(f.text)} > ${f.limit}`); });
  }
});

test('hashtags : vos hashtags d’abord, sans doublon, au nombre prévu par plateforme', () => {
  const t = D.hashtags({ tags: ['#Arsenal', '#arsenal', '#Chelsea'], kind: 'data' }, 'ig', { tags: 1, customTags: 'HorsCadre, #Arsenal', lang: 'fr' });
  assert.equal(t[0], '#HorsCadre');
  assert.equal(new Set(t.map((x) => x.toLowerCase())).size, t.length);
  assert.equal(t.length, D.BY.ig.tags[1]);
  assert.equal(D.hashtags({ tags: ['#A'] }, 'ig', { tags: 0 }).length, 0);
});

test('fil X : chaque post tient en 280 caractères et porte son numéro', () => {
  const th = D.thread([long.ig], 280);
  assert.ok(th.length > 1);
  th.forEach((t, i) => { assert.ok(D.len(t) <= 280); assert.ok(t.endsWith(`${i + 1}/${th.length}`)); });
});

test('chapitres YouTube : au moins trois, 0:00 en premier, 10 secondes minimum', () => {
  assert.equal(D.chapters(['a', 'b'], 12), '');
  assert.equal(D.chapters(['a', 'b', 'c'], 5), '');
  const c = D.chapters(['Intro', 'Deux', 'Trois'], 12, { lang: 'fr' }).split('\n');
  assert.equal(c[1], '0:00 Intro');
  assert.equal(c[3], '0:24 Trois');
});

test('zones masquées : le cadre utile reste au centre de l’écran vertical', () => {
  for (const k of ['tiktok', 'reel', 'story', 'short']) {
    const z = D.SAFE[k];
    assert.ok(1080 - z.l - z.r >= 800 && 1920 - z.t - z.b >= 1100, k);
  }
  D.P.forEach((p) => p.fmts.forEach((f) => { assert.ok(['P', 'S', 'V', 'L'].includes(f.f)); if (f.safe) assert.equal(f.f, 'V'); }));
});

test('PDF : en-tête, une page par image, table de références cohérente', () => {
  const jpeg = new Uint8Array([255, 216, 255, 217]);
  const b = D.pdf([{ w: 810, h: 1012, pw: 1080, ph: 1350, jpeg }, { w: 810, h: 1012, pw: 1080, ph: 1350, jpeg }]);
  const s = Buffer.from(b).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4'));
  assert.match(s, /\/Count 2/);
  const xref = +s.match(/startxref\n(\d+)/)[1];
  assert.equal(s.slice(xref, xref + 4), 'xref');
  const offs = [...s.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => +m[1]);
  offs.forEach((o, i) => assert.equal(s.slice(o, o + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`));
});

test('ton, appel à l’action et tutoiement', () => {
  const tu = D.compose(brief, 'ig', { lang: 'fr', cta: 'follow', handle: '@h', tu: true })[0].text;
  const vous = D.compose(brief, 'ig', { lang: 'fr', cta: 'follow', handle: '@h', tu: false })[0].text;
  assert.match(tu, /Abonne-toi à @h/);
  assert.match(vous, /Abonnez-vous à @h/);
  const punchy = D.compose(long, 'ig', { lang: 'en', tone: 'punchy' })[0].text;
  assert.ok(D.len(punchy) < D.len(D.compose(long, 'ig', { lang: 'en' })[0].text));
  assert.equal(D.compose(brief, 'x', { lang: 'en', cta: 'none' }).find((f) => f.k === 'poll').text.split('\n').length, 4);
});
