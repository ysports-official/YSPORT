// node src/theme/tema.test.mjs
//
// TASARIM TOKEN KORUMASI — "cırcır" (ratchet) testi
//
// Renk paleti 8 ayrı ekranda tekrar tanımlanmıştı; toplam 796 çıplak hex vardı.
// Hepsini tek seferde taşımak riskli (796 değişiklik = 796 hata ihtimali), o
// yüzden kademeli geçiş yapılıyor.
//
// Bu test mevcut sayıyı TAVAN olarak tutuyor: sayı azalabilir, ARTAMAZ.
// Yani yeni yazılan kod çıplak hex EKLEYEMEZ; eski kod taşındıkça tavan düşer.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renk, yazi, bosluk, yaricap, golge, DOKUNMA_MIN } from './index.js';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(BURASI, '..');

/** Bu sayı YALNIZCA AZALABİLİR. Ekran taşındıkça güncelle. */
const TAVAN = 9;

const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

let toplam = 0;
for (const f of jsDosyalari(SRC)) {
  if (f.includes(`${path.sep}theme${path.sep}`)) continue;   // token dosyasının kendisi
  toplam += (fs.readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;
}

assert.ok(toplam <= TAVAN,
  `Çıplak hex sayısı ARTMIŞ: ${toplam} > ${TAVAN}.\n`
  + 'Ekran dosyalarında çıplak renk yazma — src/theme/index.js kullan.\n'
  + 'Yeni bir renk gerçekten gerekiyorsa önce tema dosyasına ekle.');

// ── Okunurluk: 11'den küçük yazı yok (bildirim sayacı hariç) ───────────
for (const f of jsDosyalari(SRC)) {
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = l.match(/fontSize: ?(\d+)/);
    if (m && +m[1] < 11 && !/zilRozetYazi|liveBadgeText/.test(l)) assert.fail(`${path.basename(f)}: ${m[1]} punto çok küçük → ${l.trim()}`);
  }
}

// ── Token bütünlüğü ────────────────────────────────────────────────────
for (const [ad, deger] of Object.entries(renk)) {
  assert.match(deger, /^#[0-9a-f]{6}([0-9a-f]{2})?$/i, `renk.${ad} geçerli hex değil`);
}
assert.ok(Object.keys(renk).length >= 10, 'renk paleti eksik görünüyor');

// Boşluk ve yarıçap ölçeği artan sırada olmalı — bozulursa düzen kayar
const artanMi = (nesne, atla = []) => {
  const d = Object.entries(nesne).filter(([k]) => !atla.includes(k)).map(([, v]) => v);
  return d.every((v, i) => i === 0 || v > d[i - 1]);
};
assert.ok(artanMi(bosluk), 'bosluk ölçeği artan sırada olmalı');
assert.ok(artanMi(yaricap, ['tam']), 'yaricap ölçeği artan sırada olmalı');

// Tipografi: 5-6 boyut yeter; daha fazlası tutarlılığı bozar
const boyutlar = Object.values(yazi).filter(v => v.fontSize).map(v => v.fontSize);
assert.ok(boyutlar.length <= 6, `çok fazla yazı boyutu (${boyutlar.length}) — tutarlılık bozulur`);
assert.ok(new Set(boyutlar).size === boyutlar.length, 'aynı yazı boyutu iki kez tanımlanmış');

// Rakamlar sabit genişlikte olmalı — sayaç animasyonunda zıplamayı önler
assert.deepEqual(yazi.sayi.fontVariant, ['tabular-nums'], 'sayılar tabular olmalı');

// Erişilebilirlik asgarisi
assert.ok(DOKUNMA_MIN >= 44, 'dokunma hedefi 44dp altına inemez');

// Gölge hem Android (elevation) hem iOS (shadow*) için tanımlı olmalı
for (const [ad, g] of Object.entries(golge)) {
  if (ad === 'yok') continue;
  assert.ok(typeof g.elevation === 'number', `golge.${ad}: Android elevation eksik`);
  assert.ok(g.shadowColor, `golge.${ad}: iOS shadowColor eksik`);
}

console.log(`OK — tema: ${toplam}/${TAVAN} ciplak hex (tavan asilmadi), tokenlar tutarli`);
