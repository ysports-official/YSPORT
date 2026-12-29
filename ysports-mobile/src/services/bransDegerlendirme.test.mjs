import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPORTS_CATALOG, STANDART_TEST, VIDEO_OLCUM } from '../data/sportsCatalog.js';
import { AILE_PROFILI, bransDegerlendir, gelisimSkoru, MIN_KAPSAMA } from './bransDegerlendirme.js';

const TESTLER = new Set(STANDART_TEST.alanlar.map((a) => a.key));
const METRIKLER = new Set(VIDEO_OLCUM.alanlar.map((a) => a.key));
const yakin = (a, b) => Math.abs(a - b) < 1e-9;

test('76 branşın her birinin aile profili var', () => {
  assert.equal(SPORTS_CATALOG.length, 76);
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
test('76 branş × 300 rastgele senaryo: puan 0-100, deterministik, kapsama kuralı', () => {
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
  assert.ok(puanli > SPORTS_CATALOG.length * 300 * 0.5, `çok az puanlı senaryo: ${puanli}`);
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
    if (p.katman.standart > 0 && s.standartTest !== 'yok') assert.ok(iyi.puan > taban.puan, `${s.name}: standart test artışı puanı artırmadı`);
  }
});

test('katılım ailesi sıralama yapmaz, branş sonucu puana girmez', () => {
  const k = SPORTS_CATALOG.find((s) => s.aile === 'katilim');
  const r = bransDegerlendir(k.id, { standart: { gidis_gelis_kosu_20m: 90, el_kavrama: 90, otur_uzan: 90, karin_mekik_30sn: 90 } });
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

test('anlamsız genel test: e-spor/satranç/briç/karting/curling testsiz, formda test grubu yok', async () => {
  const { formAlanlari } = await import('../data/sportsCatalog.js');
  for (const ad of ['E-Spor', 'Satranç', 'Briç', 'Otomobil Sporları', 'Curling', 'Bilardo', 'Dart']) {
    const s = SPORTS_CATALOG.find((x) => x.name.startsWith(ad));
    assert.ok(s, ad);
    assert.equal(s.standartTest, 'yok', ad);
    assert.ok(!formAlanlari(s.id).some((g) => g.baslik === 'Standart Test'), `${ad}: test formu kalmış`);
    const r = bransDegerlendir(s.id, { standart: { dikey_sicrama: 99, karin_mekik_30sn: 99 } });
    const st = r.katmanlar.find((k) => k.anahtar === 'standart');
    assert.equal(st.agirlik, 0, `${ad}: test ağırlığı sıfır olmalı`);
  }
});

test('seçili test: okçuluk yalnız el kavrama/otur-uzan/denge; sıçrama puana girmez', () => {
  const s = SPORTS_CATALOG.find((x) => x.name === 'Okçuluk');
  assert.equal(s.standartTest, 'secili');
  const sadeceSicrama = bransDegerlendir(s.id, { standart: { dikey_sicrama: 95 } });
  assert.equal(sadeceSicrama.katmanlar.find((k) => k.anahtar === 'standart').puan, null);
  const kavrama = bransDegerlendir(s.id, { standart: { el_kavrama: 80 } });
  assert.equal(kavrama.katmanlar.find((k) => k.anahtar === 'standart').puan, 80);
});

test('eskrimde sıklet alanı yok; geleneksel güreşte kategori; buz hokeyi takım ailesi', () => {
  const by = (ad) => SPORTS_CATALOG.find((x) => x.name === ad);
  assert.ok(!by('Eskrim').alanlar.some((a) => a.key === 'siklet_kg'));
  assert.ok(by('Geleneksel Güreşler').alanlar.some((a) => a.key === 'kategori'));
  assert.equal(by('Buz Hokeyi').aile, 'takim');
});

test('mekik adları ayrık: karın mekiği ≠ gidiş-geliş koşusu', () => {
  const lbl = Object.fromEntries(STANDART_TEST.alanlar.map((a) => [a.key, a.label]));
  assert.match(lbl.karin_mekik_30sn, /Karın mekiği/);
  assert.match(lbl.gidis_gelis_kosu_10x5, /gidiş-geliş/);
  assert.match(lbl.gidis_gelis_kosu_20m, /gidiş-geliş/);
  assert.ok(!Object.values(lbl).some((l) => /mekik koşusu/i.test(l)));
});

test('§4 branş alanları: halter/powerlifting ayrık kaldırışlar, katsayı alanı yok, kilo sorulmaz', () => {
  const by = (ad) => SPORTS_CATALOG.find((x) => x.name === ad);
  const k = (ad) => by(ad).alanlar.map((a) => a.key);
  for (const x of ['koparma_kg', 'silkme_kg', 'toplam_kg']) assert.ok(k('Halter').includes(x), x);
  for (const x of ['squat_kg', 'bench_kg', 'deadlift_kg']) assert.ok(k('Powerlifting').includes(x), x);
  const hepsi = SPORTS_CATALOG.flatMap((s) => s.alanlar.map((a) => a.key));
  assert.ok(!hepsi.some((x) => /sinclair|wilks|gl_puan|ipf/i.test(x)), 'katsayı alanı kodlanmamalı');
  for (const s of SPORTS_CATALOG) for (const a of s.alanlar) {
    assert.ok(!/s[ıi]klet|vucut|vücut ağırlığı|kilo(?!met)/i.test(`${a.key} ${a.label}`), `${s.name}: kilo sorulmamalı (${a.key})`);
    if (a.kaynak === 'oneri') assert.equal(a.yon, 'bilgi', `${s.name} ${a.key}: öneri puana girmemeli`);
  }
});

test('§5 genel izleme: puana girmez, kilo/kalori yok, seans yükü', async () => {
  const { GENEL_IZLEME, seansYuku } = await import('../data/sportsCatalog.js');
  assert.equal(GENEL_IZLEME.puanaGirer, false);
  const keys = GENEL_IZLEME.alanlar.map((a) => a.key);
  for (const k of ['uyku_suresi', 'antrenman_suresi', 'seans_rpe', 'agri_siddet']) assert.ok(keys.includes(k), k);
  assert.ok(!keys.some((k) => /kilo|agirlik|kalori|yag|diyet/.test(k)));
  assert.ok(GENEL_IZLEME.uyarilar.some((u) => /18 yaş/.test(u)));
  assert.equal(seansYuku(60, 7), 420);
  assert.equal(seansYuku(60, 11), null);
  assert.equal(seansYuku('x', 5), null);
  // Genel izleme anahtarları branş puanını etkilemez
  const a = bransDegerlendir(7, { brans: { derece_sn: { simdi: 60, once: 62 } } });
  const b = bransDegerlendir(7, { brans: { derece_sn: { simdi: 60, once: 62 }, uyku_suresi: { simdi: 9, once: 5 } } });
  assert.equal(a.puan, b.puan);
});

test('Buz Pateni ikiye ayrık: sürat zaman, artistik hakem (TES/PCS)', () => {
  const surat = SPORTS_CATALOG.find((x) => x.id === 25);
  const art = SPORTS_CATALOG.find((x) => x.id === 76);
  assert.equal(surat.aile, 'zaman');
  assert.equal(art.aile, 'hakem');
  const k = art.alanlar.map((a) => a.key);
  for (const x of ['tes', 'pcs', 'toplam']) assert.ok(k.includes(x), x);
  assert.ok(!k.includes('d_puani'));
});

test('artistik pateninde dala özel açıklama; Sinclair/GL notu hesaplanmadığını söyler', () => {
  const by = (id) => SPORTS_CATALOG.find((x) => x.id === id);
  assert.match(by(76).aileAciklama, /TES/);
  assert.match(by(9).puanNotu, /HESAPLAMAZ/);
  assert.match(by(62).puanNotu, /HESAPLAMAZ/);
});
