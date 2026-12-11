// Reconstruit src/vendor/three.min.js : sous-ensemble de three.js utilisé par Ardoise, en un seul script global (THREE).
// Outils temporaires, hors du dépôt :
//   npm i --no-save three@0.187.0 esbuild@0.28.2 && node scripts/vendor-three.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const out = join(ROOT, 'src', 'vendor', 'three.min.js');
await build({ entryPoints: [join(ROOT, 'scripts', 'three-entree.js')], bundle: true, format: 'iife', globalName: 'THREE', minify: true, legalComments: 'none', outfile: out });
const head = '/* three.js r187 (MIT, (c) 2010-2026 three.js authors) : sous-ensemble regroupé par scripts/vendor-three.mjs. Licence : docs/licences/three-MIT.txt */\n';
writeFileSync(out, head + readFileSync(out, 'utf8'));
console.log('✓ src/vendor/three.min.js');
