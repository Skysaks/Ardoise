// Build privé : embarque un instantané de données sous licence (donnees/prive/instantane.json)
// dans prive/ardoise.html. Les deux chemins sont ignorés par git : rien de cela n'est publié.
//   node scripts/prive.mjs                   écrit prive/ardoise.html
//   node scripts/prive.mjs --meta "<meta …>"  ajoute une balise dans <head> (hébergement privé)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildAll } from './lib.mjs';

const src = join(ROOT, 'donnees/prive/instantane.json');
if (!existsSync(src)) {
  console.error('✗ donnees/prive/instantane.json introuvable : le build privé a besoin d’un instantané.');
  process.exit(1);
}
const snap = JSON.parse(readFileSync(src, 'utf8'));
const page = buildAll().find((p) => p.out.endsWith('ardoise.html'));
if (!page || !page.html.includes('<!--instantane-->')) {
  console.error('✗ le point d’injection <!--instantane--> manque dans la page.');
  process.exit(1);
}
let html = page.html.replace('<!--instantane-->', `<script>var INSTANTANE=${JSON.stringify(snap).replace(/</g, '\\u003c')};</script>`);
const i = process.argv.indexOf('--meta');
if (i > 0 && process.argv[i + 1]) html = html.replace('</head>', `${process.argv[i + 1]}\n</head>`);
mkdirSync(join(ROOT, 'prive'), { recursive: true });
writeFileSync(join(ROOT, 'prive/ardoise.html'), html);
console.log(`✓ prive/ardoise.html (${Math.round(Buffer.byteLength(html) / 1024)} Ko, instantané du ${snap.date})`);
