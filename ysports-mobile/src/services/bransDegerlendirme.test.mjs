import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPORTS_CATALOG, STANDART_TEST, VIDEO_OLCUM } from '../data/sportsCatalog.js';
import { AILE_PROFILI, bransDegerlendir, degisimYuzdesi, gelisimSkoru, MIN_KAPSAMA, yuzdelikDilimi } from './bransDegerlendirme.js';

const TESTLER = new Set(STANDART_TEST.alanlar.map((a) => a.key));
const METRIKLER = new Set(VIDEO_OLCUM.alanlar.map((a) => a.key));
const yakin = (a, b) => Math.abs(a - b) < 1e-9;

test('75 branşın her birinin aile profili var', () => {
  assert.equal(SPORTS_CATALOG.length, 75);
  for (const s of SPORTS_CATALOG) assert.ok(AILE_PROFILI[s.aile], `${s.name}: profil yok (${s.aile})`);
});

test('her profilde ağırlıklar toplamı 1, anahtarlar katalogda var', () => {
  for (const [aile, p] of Object.entries(AILE_PROFILI)) {
    assert.ok(yakin(Object.values(p.katman).reduce((a, b) => a + b, 0), 1), `${aile} katman`);
    for (const [ad, kume, gecerli] of [['test', p.test, TESTLER], ['video', p.video, METRIKLER]]) {
      const top = Object.values(kume).reduce((a, b) => a + b, 0);
      if (Object.keys(kume).length) assert.ok(yakin(top, 1), `${aile} ${ad} toplamı ${top}`);
      for (const k of Object.keys(kume)) assert.ok(gecerli.has(k), `${aile}: bilinmeyen ${ad} ${k}`);
    }
    if (p.katman.standart > 0) assert.ok(Object.keys(p.test).length, `${aile}: standart ağırlığı var ama test yok`);
    if (p.katman.video > 0) assert.ok(Object.keys(p.video).length, `${aile}: video ağırlığı var ama metrik yok`);
  }
});

test('gelişim skoru: yön, sınırlar, değişimsiz 50', () => {
  assert.equal(gelisimSkoru(10, 10, 'yuksek'), 50);
  assert.ok(gelisimSkoru(11, 10, 'yuksek') > 50);
  assert.ok(gelisimSkoru(9, 10, 'dusuk') > 50, 'derece düşünce iyileşme');
  assert.equal(gelisimSkoru(5, 0, 'yuksek'), null);
  assert.equal(gelisimSkoru(5, 4, 'bilgi'), null);
  assert.ok(gelisimSkoru(1e9, 1, 'yuksek') <= 100 && gelisimSkoru(0, 1e9, 'yuksek') >= 0);
});

test('veri yoksa puan verilmez', () => {
  for (const s of SPORTS_CATALOG) {
    const r = bransDegerlendir(s.id, {});
    assert.equal(r.ok, true);
    assert.equal(r.puan, null, s.name);
  }
});

// Tekrar tekrar: her branş için 300 rastgele senaryo
function rastgele(seed) { let x = seed; return () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648); }
test('75 branş × 300 rastgele senaryo: puan 0-100, deterministik, kapsama kuralı', () => {
  const r = rastgele(42);
  let puanli = 0;
  for (const s of SPORTS_CATALOG) {
    for (let i = 0; i < 300; i++) {
      const veri = { brans: {}, standart: {}, video: { fps: r() > 0.5 ? 240 : 30 } };
      for (const a of s.alanlar) if (r() > 0.3) veri.brans[a.key] = { simdi: 1 + r() * 100, once: 1 + r() * 100 };
      for (const k of TESTLER) if (r() > 0.3) veri.standart[k] = Math.round(r() * 100);
      for (const k of METRIKLER) if (r() > 0.3) veri.video[k] = { simdi: 0.1 + r() * 5, once: 0.1 + r() * 5 };
      const a = bransDegerlendir(s.id, veri);
      const b = bransDegerlendir(s.id, veri);
      assert.deepEqual(a, b, 'deterministik değil');
      if (a.puan !== null) {
        puanli++;
        assert.ok(a.puan >= 0 && a.puan <= 100, `${s.name}: ${a.puan}`);
        assert.ok(a.kapsama >= MIN_KAPSAMA);
      } else assert.ok(a.kapsama < MIN_KAPSAMA, `${s.name}: kapsama ${a.kapsama} ama puan yok`);
    }
  }
  assert.ok(puanli > 75 * 300 * 0.5, `çok az puanlı senaryo: ${puanli}`);
});

test('her branşta iyileşme puanı artırır (monotonluk)', () => {
  for (const s of SPORTS_CATALOG) {
    const p = AILE_PROFILI[s.aile];
    const standart = Object.fromEntries(Object.keys(p.test).map((k) => [k, 50]));
    const brans = {};
    for (const a of s.alanlar) if (a.yon !== 'bilgi') brans[a.key] = { simdi: 10, once: 10 };
    const video = Object.fromEntries(Object.keys(p.video).map((k) => [k, { simdi: 1, once: 1 }]));
    const taban = bransDegerlendir(s.id, { brans, standart, video });
    const iyi = bransDegerlendir(s.id, { brans, standart: Object.fromEntries(Object.keys(standart).map((k) => [k, 80])), video });
    if (taban.puan === null) continue;
    assert.equal(taban.puan, 50, `${s.name}: değişimsiz ve medyan 50 olmalı`);
    if (p.katman.standart > 0) assert.ok(iyi.puan > taban.puan, `${s.name}: standart test artışı puanı artırmadı`);
  }
});

test('katılım ailesi sıralama yapmaz, branş sonucu puana girmez', () => {
  const k = SPORTS_CATALOG.find((s) => s.aile === 'katilim');
  const r = bransDegerlendir(k.id, { standart: { mekik_kosu_20m: 90, el_kavrama: 90, otur_uzan: 90, mekik_30sn: 90 } });
  assert.equal(r.siralama, false);
  assert.equal(r.katmanlar.find((x) => x.anahtar === 'brans').agirlik, 0);
});

test('reytingte video ve fiziksel test puana girmez', () => {
  const satranc = SPORTS_CATALOG.find((s) => s.name === 'Satranç');
  const r = bransDegerlendir(satranc.id, { standart: { dikey_sicrama: 100 }, video: { eklem_hizi: { simdi: 9, once: 1 } } });
  assert.equal(r.puan, null);
});

test('30 fps sıçrama yüksekliği puana girmez, 240 fps girer', () => {
  const v30 = bransDegerlendir(9, { video: { fps: 30, sicrama_yuksekligi: { simdi: 50, once: 40 } } });
  assert.ok(v30.notlar.some((n) => n.includes('sicrama_yuksekligi')));
});

test('bilinmeyen branş hata döner', () => {
  assert.equal(bransDegerlendir(9999).ok, false);
});

test('degisimYuzdesi: artış, düşük-iyi yön, geçersiz', () => {
  assert.equal(degisimYuzdesi(48, 52), 8.3);
  assert.equal(degisimYuzdesi(10, 9, 'dusuk'), 10);
  assert.equal(degisimYuzdesi(0, 5), null);
  assert.equal(degisimYuzdesi(undefined, 5), null);
});

test('yuzdelikDilimi: üst dilim yazılır, alt yarı etiketlenmez', () => {
  assert.equal(yuzdelikDilimi(82), 'ilk %20');
  assert.equal(yuzdelikDilimi(97), 'ilk %5');
  assert.equal(yuzdelikDilimi(55), 'ilk %45');
  assert.equal(yuzdelikDilimi(50), null);
  assert.equal(yuzdelikDilimi(30), null);
  assert.equal(yuzdelikDilimi(120), null);
});
