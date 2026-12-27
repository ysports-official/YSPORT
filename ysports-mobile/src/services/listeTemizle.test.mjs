import assert from 'node:assert';
import fs from 'node:fs';
// Ekran RN import ettiği için fonksiyonu kaynaktan çekip deniyoruz.
const kaynak = fs.readFileSync(new URL('../screens/main/SponsorTercihScreen.js', import.meta.url), 'utf8');
const govde = kaynak.slice(kaynak.indexOf('const kucuk'), kaynak.indexOf('const BRANSLAR')).replace('export function', 'function');
const listeTemizle = new Function(govde + '; return listeTemizle;')();
const r = listeTemizle(' futbol, İSTANBUL ,Futbol, xyz,', ['Futbol', 'İstanbul']);
assert.deepStrictEqual(r.tamam, ['Futbol', 'İstanbul']);
assert.deepStrictEqual(r.bilinmeyen, ['xyz']);
assert.deepStrictEqual(listeTemizle('', ['A']).tamam, []);
assert.deepStrictEqual(listeTemizle('izmir', ['İzmir']).tamam, ['İzmir']);
console.log('OK listeTemizle');
