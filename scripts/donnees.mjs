// Met à jour les données ouvertes (openfootball/football.json, domaine public CC0 1.0)
// et régénère src/js/coeur/01-donnees.js.
//   node scripts/donnees.mjs           télécharge la saison puis régénère
//   node scripts/donnees.mjs --local   régénère depuis donnees/openfootball/ sans réseau
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const SAISON = '2026-27';
const SOURCE = 'https://raw.githubusercontent.com/openfootball/football.json/master';
const local = process.argv.includes('--local');
const ref = JSON.parse(readFileSync(join(ROOT, 'donnees', 'equipes.json'), 'utf8'));
const dir = join(ROOT, 'donnees', 'openfootball');
mkdirSync(dir, { recursive: true });

const ligues = [];
let derniere = '';
for (const L of ref.ligues) {
  const file = join(dir, `${SAISON}-${L.fichier}.json`);
  if (!local) {
    const res = await fetch(`${SOURCE}/${SAISON}/${L.fichier}.json`);
    if (!res.ok) throw new Error(`${L.fichier} : HTTP ${res.status}`);
    writeFileSync(file, JSON.stringify(await res.json(), null, 1) + '\n');
  }
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  const code = Object.fromEntries(L.equipes.map((e) => [e.openfootball, e.abbr]));
  const matchs = [];
  const calendrier = [];
  for (const m of raw.matches ?? []) {
    const h = code[m.team1];
    const a = code[m.team2];
    if (!h || !a) throw new Error(`${L.cle} : équipe inconnue ${!h ? m.team1 : m.team2} (compléter donnees/equipes.json)`);
    const ft = m.score?.ft;
    if (Array.isArray(ft) && ft.length === 2) {
      matchs.push([m.date, h, a, ft[0], ft[1]]);
      if (m.date > derniere) derniere = m.date;
    } else {
      calendrier.push([`${m.date}${m.time ? 'T' + m.time : ''}`, h, a]);
    }
  }
  matchs.sort((x, y) => x[0].localeCompare(y[0]));
  calendrier.sort((x, y) => x[0].localeCompare(y[0]));
  ligues.push({
    cle: L.cle, nom: L.nom, saison: SAISON, top: L.top, relegation: L.relegation, barrage: L.barrage,
    equipes: L.equipes.map((e) => [e.abbr, e.court, e.openfootball]), matchs, calendrier,
  });
  console.log(`✓ ${L.nom} : ${matchs.length} résultats, ${calendrier.length} matchs à venir`);
}

const js = `/* Généré par scripts/donnees.mjs : ne pas modifier à la main.
   Source : openfootball/football.json (${SOURCE.replace('https://raw.githubusercontent.com/', 'github.com/').replace('/master', '')}), domaine public (CC0 1.0). */
var LIGUES=${JSON.stringify({ source: 'openfootball/football.json', licence: 'CC0 1.0', saison: SAISON, resultatsJusquAu: derniere, ligues })};
`;
writeFileSync(join(ROOT, 'src', 'js', 'coeur', '01-donnees.js'), js);
console.log(`✓ src/js/coeur/01-donnees.js (résultats jusqu'au ${derniere})`);
