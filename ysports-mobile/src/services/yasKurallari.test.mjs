// node src/services/yasKurallari.test.mjs
import assert from 'node:assert';
import {
  MUTLAK_ALT_YAS, VARSAYILAN_RIZA_YASI, RIZA_YASI,
  ulkeKoduNormalize, rizaYasi, veliOnayiGerekli, yasCokKucuk, tabloyuDenetle,
} from './yasKurallari.js';

// ── Ülke kodu normalize ────────────────────────────────────────────────
assert.equal(ulkeKoduNormalize('tr'), 'TR');
assert.equal(ulkeKoduNormalize(' TR '), 'TR');
assert.equal(ulkeKoduNormalize('tr-TR'), 'TR');
assert.equal(ulkeKoduNormalize('en_US'), 'EN');
assert.equal(ulkeKoduNormalize('TUR'), null, '3 harfli kod kabul edilmemeli');
assert.equal(ulkeKoduNormalize(''), null);
assert.equal(ulkeKoduNormalize(null), null);
assert.equal(ulkeKoduNormalize(undefined), null);
assert.equal(ulkeKoduNormalize(123), null);

// ── EN ÖNEMLİ KURAL: bilinmeyende EN KATI davran ───────────────────────
// Tablo boşken bile hiçbir çocuk korumasız kalmamalı.
assert.equal(rizaYasi(null), VARSAYILAN_RIZA_YASI, 'ülke bilinmiyorsa en katı eşik');
assert.equal(rizaYasi('ZZ'), VARSAYILAN_RIZA_YASI, 'tabloda olmayan ülke en katı eşik');
assert.equal(VARSAYILAN_RIZA_YASI, 18, 'varsayılan en katı değer olmalı');

// ── Veli onayı kararı ──────────────────────────────────────────────────
assert.equal(veliOnayiGerekli(14, null), true, '14 yaş, ülke yok → veli gerekli');
assert.equal(veliOnayiGerekli(17, null), true, '17 yaş → veli gerekli');
assert.equal(veliOnayiGerekli(18, null), false, '18 yaş → gerekmez');
assert.equal(veliOnayiGerekli(30, null), false);

// Yaşı BİLİNMEYEN yetişkin sayılmaz — Google girişinde yapılan hata buydu.
assert.equal(veliOnayiGerekli(null, 'TR'), true, 'yaş bilinmiyorsa veli GEREKLİ');
assert.equal(veliOnayiGerekli(undefined, 'TR'), true);
assert.equal(veliOnayiGerekli(NaN, 'TR'), true);
assert.equal(veliOnayiGerekli('17', 'TR'), true, 'sayı olmayan yaş güvenli tarafa düşmeli');

// ── Mutlak alt sınır ───────────────────────────────────────────────────
assert.equal(MUTLAK_ALT_YAS, 13);
assert.equal(yasCokKucuk(12), true);
assert.equal(yasCokKucuk(13), false, '13 tam sınır kabul edilmeli');
assert.equal(yasCokKucuk(null), false, 'yaş yoksa "çok küçük" denemez, ayrı kural');

// ── Tablo tutarlılığı ──────────────────────────────────────────────────
// Tablo şu an BOŞ ve bu KASITLI: eşikler kaynaksız girilemez.
// Satır eklendiğinde kaynak zorunlu; kaynaksız satır burada çöker.
assert.deepEqual(tabloyuDenetle(), [], 'RIZA_YASI tablosunda tutarsız satır var');

// Tablo dolduruldukça eşikler yalnızca GEVŞEyebilir, sıkılaşamaz —
// çünkü varsayılan zaten en katı değer.
for (const [kod, kayit] of Object.entries(RIZA_YASI)) {
  assert.ok(kayit.yas <= VARSAYILAN_RIZA_YASI,
    `${kod}: eşik varsayılandan yüksek olamaz (varsayılan zaten en katı)`);
  assert.ok(kayit.kaynak && kayit.kaynak.length > 5,
    `${kod}: kaynak yazılmalı — bu projede uydurma bilgi daha önce yakalandı`);
}

console.log(`OK — yas kurallari: ${Object.keys(RIZA_YASI).length} ulke tabloda, `
  + `bilinmeyende varsayilan ${VARSAYILAN_RIZA_YASI}`);

{
  const { sporcuYasi } = await import('./yasKurallari.js');
  const { default: a } = await import('node:assert');
  const g = new Date(2026, 11, 25);
  a.strictEqual(sporcuYasi({ birthDate: '2010-12-25' }, g), 16);
  a.strictEqual(sporcuYasi({ birthDate: '2010-12-26' }, g), 15);
  a.strictEqual(sporcuYasi({ dogumYili: '2000' }, g), 26);
  for (const p of [null, {}, { yas: 0 }, { dogumYili: 'x' }]) a.strictEqual(sporcuYasi(p, g), null);
}
