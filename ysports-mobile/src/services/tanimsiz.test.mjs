// node src/services/tanimsiz.test.mjs — kodda tanımlanmamış ad kalmasın.
// Paketleyici bunu yakalamaz, ekran açılınca çöker (29 Ara 2026: Yönetici paneli).
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { parse } = require('@babel/parser'), traverse = require('@babel/traverse').default;
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BILINEN = new Set([...Object.getOwnPropertyNames(globalThis), 'require', 'module', '__DEV__', 'arguments', 'undefined',
  'window', 'document', 'FileReader', 'XMLHttpRequest', 'requestAnimationFrame', 'cancelAnimationFrame']);
const eksik = (kod, ad) => {
  const l = [];
  traverse(parse(kod, { sourceType: 'module', plugins: ['jsx'] }), { Program(p) { for (const [k, v] of Object.entries(p.scope.globals)) if (!BILINEN.has(k)) l.push(`${ad}:${v.loc.start.line} ${k}`); } });
  return l;
};
assert.deepEqual(eksik('const a = 1; b(a);', 'x'), ['x:1 b'], 'tarayıcı çalışmıyor');
const dosyalar = ['App.js', 'index.js', ...fs.readdirSync(path.join(KOK, 'src'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join('src', f))];
assert.deepEqual(dosyalar.flatMap((f) => eksik(fs.readFileSync(path.join(KOK, f), 'utf8'), f)), [], 'tanımsız ad');
console.log(`tanımsız ad testi geçti (${dosyalar.length} dosya)`);
