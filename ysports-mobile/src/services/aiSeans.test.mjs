// node src/services/aiSeans.test.mjs
//
// WebView'dan gelen veri GÜVENİLMEZ girdidir: app_bundle.html Metro tarafından
// derlenmiyor, içeriği çalışma anında değişebilir. Native taraf yalnızca
// beklediği alanları almalı — gelen nesneyi olduğu gibi Firestore'a yazmak,
// WebView'a veritabanı şemasını dikte etme yetkisi vermek olur.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));

// seansiDogrula saf bir fonksiyon ama dosya firebase import ediyor; testte
// yalnızca o fonksiyonu izole edip çalıştırıyoruz.
const kaynak = fs.readFileSync(path.join(BURASI, 'AiSeansService.js'), 'utf8');
const govde = kaynak.slice(
  kaynak.indexOf('export function seansiDogrula'),
  kaynak.indexOf('/**\n * Seansı'),
).replace('export function', 'function');
// eslint-disable-next-line no-new-func
const seansiDogrula = new Function(`${govde}; return seansiDogrula;`)();

// ── Geçerli ölçüm ──────────────────────────────────────────────────────
const iyi = seansiDogrula({
  sport: 'boks', dur: 45, punchCount: 12,
  maxSpeedIndex: 3.4, avgSpeedIndex: 1.2,
  birim: 'govde_boyu_sn', yontem: 'mediapipe_pose_bilek_yer_degistirme',
  efektifFps: 30, weakSide: 'Sol el',
});
assert.ok(iyi, 'geçerli ölçüm kabul edilmeli');
assert.equal(iyi.punchCount, 12);
assert.equal(iyi.efektifFps, 30);

// ── Beklenmeyen alanlar SIZMAMALI ──────────────────────────────────────
const sizinti = seansiDogrula({
  punchCount: 5, dur: 10,
  sgsPuani: 100,          // kaldırılan sahte puan geri gelmesin
  maxForce: 47,           // ölçülemeyen kuvvet
  uid: 'baskasi',         // kimlik WebView'dan GELMEZ
  role: 'admin',          // yetki yükseltme denemesi
});
assert.equal('sgsPuani' in sizinti, false, 'sgsPuani sızmamalı');
assert.equal('maxForce' in sizinti, false, 'kuvvet alanı sızmamalı');
assert.equal('uid' in sizinti, false, 'uid WebView\'dan alınmamalı');
assert.equal('role' in sizinti, false, 'rol WebView\'dan alınmamalı');

// ── Bozuk girdi ────────────────────────────────────────────────────────
assert.equal(seansiDogrula(null), null);
assert.equal(seansiDogrula(undefined), null);
assert.equal(seansiDogrula('metin'), null);
assert.equal(seansiDogrula({}), null, 'ölçüm yoksa kayıt açılmamalı');
assert.equal(seansiDogrula({ sport: 'boks' }), null, 'yalnızca dal yetmez');

// Sayı olmayan sayısal alanlar null'a düşmeli, çöp yazılmamalı
const cop = seansiDogrula({ punchCount: 3, dur: 'çok', maxSpeedIndex: NaN, efektifFps: Infinity });
assert.equal(cop.dur, null, 'metin süre null olmalı');
assert.equal(cop.maxSpeedIndex, null, 'NaN null olmalı');
assert.equal(cop.efektifFps, null, 'Infinity null olmalı');

// Aşırı uzun metin kesilmeli/reddedilmeli — Firestore'a sınırsız metin yazılmasın
const uzun = seansiDogrula({ punchCount: 1, sport: 'x'.repeat(500) });
assert.notEqual(uzun.sport.length, 500, 'aşırı uzun dal adı kabul edilmemeli');

// ── Birim adı bağıl olduğunu söylemeli ─────────────────────────────────
assert.match(iyi.birim, /govde_boyu|bagil/,
  'birim mutlak (m/s) olduğunu ima etmemeli — tek kameradan ölçülemez');

console.log('OK — ai seans dogrulama: 18 kontrol gecti');
