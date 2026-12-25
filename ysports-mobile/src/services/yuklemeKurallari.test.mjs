import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { yuklemeAdresi, yuklemeHatasi } from './yuklemeKurallari.js';

// Yoldaki '/' kodlanmazsa storage.rules'taki videos/{uid}/{file} kalıbı eşleşmez.
assert.equal(yuklemeAdresi('k.app', 'videos/u1/5.mp4'),
  'https://firebasestorage.googleapis.com/v0/b/k.app/o?uploadType=media&name=videos%2Fu1%2F5.mp4');
assert.equal(yuklemeHatasi(200), null);
for (const d of [undefined, 0, 401, 402, 403, 429, 500]) assert.ok(yuklemeHatasi(d), String(d));
assert.ok(!/kota|sonra/i.test(yuklemeHatasi(402)), '402 beklemekle düzelmez');

// Expo 56'da fetch().blob() her yüklemeyi düşürür; servislere geri dönmesin.
const kok = new URL('./', import.meta.url);
for (const f of readdirSync(kok).filter((x) => x.endsWith('.js'))) {
  const kod = readFileSync(new URL(f, kok), 'utf8').replace(/^\s*(\/\/|\*).*$/gm, '');
  assert.ok(!/\.blob\(\)|uploadBytes/.test(kod), `${f}: blob ile yüklüyor`);
}
console.log('yuklemeKurallari: tamam');
