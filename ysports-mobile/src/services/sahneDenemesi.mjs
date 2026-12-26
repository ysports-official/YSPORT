/**
 * SAHNE DENEMESİ — katalogdaki HER spor dalı için TAM sporcu profili üretir ve
 * sistemi uçtan uca denetler.
 *
 *   node src/services/sahneDenemesi.mjs           → rapor
 *   node src/services/sahneDenemesi.mjs --json    → makine okunur çıktı
 *   node src/services/sahneDenemesi.mjs --tam     → profillerin tamamını yaz
 *
 * NEDEN VAR
 * Elde tek bir gerçek sporcu verisi yok. Sistemin çalıştığını "ekran açılıyor"
 * diye değil, ÖLÇEREK bilmek gerekiyor.
 *
 * ÜRETİLEN VERİ SAHTEDİR VE ÜRETİME YAZILMAZ.
 * Firestore'a hiçbir şey yazmaz. İsimler "Deneme/Örnek/Sınama/Test" soyadlı.
 * Sözleşme m.5.1 yanıltıcı performans beyanını yasaklıyor.
 *
 * ÖLÇÜMLER UYDURULMUYOR: SgdService'in kendi EUROFIT norm tablosundan (μ, σ)
 * çekilip normal dağılımdan örnekleniyor.
 */

import { SPORTS_CATALOG, STANDART_TEST } from '../data/sportsCatalog.js';
import { NORMS, sgdHesapla, sgdBandi, MIN_TEST } from './SgdService.js';
import { aiProfili, YASAK_ALANLAR } from '../data/aiProfilleri.js';

/* ── Yinelenebilir rastgelelik ────────────────────────────────────
   Sabit tohum: aynı komut her çalıştığında AYNI sporcuları üretir.   */
let _tohum = 20260903;
function rnd() {
  _tohum = (_tohum * 1103515245 + 12345) & 0x7fffffff;
  return _tohum / 0x7fffffff;
}
/** Box-Muller: normal dağılımdan örnek. */
function normal(mu, sigma) {
  const u = Math.max(rnd(), 1e-9), v = Math.max(rnd(), 1e-9);
  return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const sec = (d) => d[Math.floor(rnd() * d.length)];

const ADLAR_E = ['Aras', 'Bora', 'Cenk', 'Demir', 'Efe', 'Kaan', 'Mert', 'Ozan', 'Tuna', 'Yiğit'];
const ADLAR_K = ['Ada', 'Bade', 'Ceren', 'Defne', 'Ela', 'İpek', 'Melis', 'Nehir', 'Selin', 'Zeynep'];
const SOYADLAR = ['Deneme', 'Örnek', 'Sınama', 'Test'];
const ILLER = ['Samsun', 'Ankara', 'İzmir', 'Trabzon', 'Gaziantep', 'Konya', 'Bursa', 'Van'];

/* ── TAM profil üret ──────────────────────────────────────────────
   Yalnızca ölçüm değil, sporcunun üründeki tüm hâli: yaş kapısı, veli
   onayı, görünürlük, fotoğraf, halka, federasyon.                   */
function profilUret(spor) {
  const cinsiyet = rnd() < 0.5 ? 'e' : 'k';
  const yas = 12 + Math.floor(rnd() * 8);          // 12-19: yaş kapısının iki yakası
  const eriskinBoy = cinsiyet === 'e' ? normal(178, 7) : normal(165, 6);
  const oran = Math.min(0.995, 0.80 + (yas - 12) * 0.042 + (rnd() - 0.5) * 0.03);
  const boy = eriskinBoy * oran;
  const bant = oran < 0.90 ? 'pre' : oran <= 0.96 ? 'mid' : 'post';

  const olcumProfili = {
    boyCm: +boy.toFixed(1), tahminiEriskinBoyCm: +eriskinBoy.toFixed(1), yas, cinsiyet,
  };

  // Ölçümler: FORMDA GÖSTERİLEN testlerin hepsi girilir — sporcu formu
  // doldurunca ne oluyorsa o. Normu olmayan test de bilerek dâhil.
  const olcumler = {};
  for (const alan of STANDART_TEST.alanlar) {
    const tablo = NORMS[alan.key];
    if (!tablo) { olcumler[alan.key] = +(rnd() * 5).toFixed(1); continue; } // normsuz test
    const [mu, sigma] = tablo[cinsiyet][bant];
    const ters = alan.key === 'gidis_gelis_kosu_10x5';
    olcumler[alan.key] = +normal(mu + (ters ? -0.35 : 0.35) * sigma, sigma).toFixed(1);
  }

  const resit = yas >= 18;
  const ai = aiProfili(spor);

  return {
    ad: `${sec(cinsiyet === 'e' ? ADLAR_E : ADLAR_K)} ${sec(SOYADLAR)}`,
    cinsiyet, yas, il: sec(ILLER),
    sporId: spor.id, sporAdi: spor.name, aile: spor.aile,

    // Yaş kapısı: 18 altı kısıtlı görünürlük + veli onayı (Sporcu Söz. m.2, m.8.1)
    resit,
    visibility: resit ? 'public' : 'restricted',
    veliOnayiGerekli: !resit,
    veliOnayiVar: !resit ? rnd() < 0.7 : null,     // %30'u onaysız — kapı sınanır

    // Fotoğraf: bugün eklenen alan. Sporcuların bir kısmı yüklemez.
    fotoUrl: rnd() < 0.6 ? `profil/deneme-${spor.id}/foto.jpg` : null,

    // AI halkası
    halka: ai.halka, halkaVaadi: ai.vaat, kameraVar: ai.kameraVar,
    kameraOlcer: ai.kameraOlcer,
    federasyon: spor.federasyon?.ad ?? null,
    federasyonDogrulandi: spor.federasyon?.webDogrulandi === true,
    federasyonNotu: spor.federasyon?.not ?? null,
    olcumGuveni: spor.guven,

    olcumProfili, olcumler,
    test: true, kaynak: 'sahneDenemesi.mjs',
  };
}

const profiller = SPORTS_CATALOG.map(profilUret);
const sonuclar = profiller.map((p) => ({ p, r: sgdHesapla(p.olcumler, p.olcumProfili) }));

/* ── HATA AYIKLAYICI ──────────────────────────────────────────────── */
const bulgular = [];
const not = (seviye, m) => bulgular.push({ seviye, m });

/* 1 — Her profilde SGD üretiliyor mu */
{
  const puansiz = sonuclar.filter((x) => x.r.sgd === null);
  if (puansiz.length) not('HATA', `${puansiz.length}/${sonuclar.length} profilde SGD üretilemedi: ${puansiz.slice(0, 5).map((x) => x.p.sporAdi).join(', ')}`);
}

/* 2 — Olgunluk bandı ve cinsiyet normalizasyonu ölü mü */
{
  const bantlar = {};
  for (const { r } of sonuclar) bantlar[r.bant] = (bantlar[r.bant] || 0) + 1;
  if (Object.keys(bantlar).length < 3) not('UYARI', `Olgunluk bantlarından yalnızca ${Object.keys(bantlar).length} tanesi göründü: ${JSON.stringify(bantlar)}`);

  const ornek = { dikey_sicrama: 40, durarak_uzun_atlama: 190, karin_mekik_30sn: 22, otur_uzan: 22 };
  const pp = { boyCm: 170, tahminiEriskinBoyCm: 175, yas: 15 };
  if (sgdHesapla(ornek, { ...pp, cinsiyet: 'e' }).sgd === sgdHesapla(ornek, { ...pp, cinsiyet: 'k' }).sgd) {
    not('HATA', 'Aynı ölçüm iki cinsiyette aynı SGD veriyor — norm tablosu cinsiyete göre okunmuyor');
  }
}

/* 3 — Puana girmeyen ölçüm var mı (formdaki testin normu yoksa) */
{
  const dusen = new Map();
  for (const { r } of sonuclar) {
    for (const d of r.puanaGirmeyen) dusen.set(d.test, (dusen.get(d.test) || 0) + 1);
  }
  for (const [test, adet] of dusen) {
    // Formda `puanaGirer: false` ile ISARETLENMIS test beklenen durumdur:
    // kullaniciya soyleniyor, sporcu ne oldugunu biliyor. HATA olan, formda
    // normal bir test gibi duran ama sessizce dusen olcumdur.
    const alan = STANDART_TEST.alanlar.find((a) => a.key === test);
    if (alan?.puanaGirer === false) {
      not('BILGI', `'${test}' puana girmiyor ama formda AÇIKÇA işaretli — sporcu bilgilendiriliyor.`);
      continue;
    }
    not('HATA', `'${test}' ${profiller.length} profilin ${adet} tanesinde girildi ama PUANA GİRMEDİ `
      + '(norm tablosu yok) ve formda işaretli DEĞİL. Sporcu bu ölçümü boşuna yapıyor.');
  }
}

/* 4 — Yaş kapısı: 18 altı profil 'public' olmamalı */
{
  const sizan = profiller.filter((p) => !p.resit && p.visibility !== 'restricted');
  if (sizan.length) not('HATA', `${sizan.length} adet 18 yaş altı profil 'public' görünürlükte`);
  const onaysiz = profiller.filter((p) => p.veliOnayiGerekli && p.veliOnayiVar === false);
  not('BILGI', `${onaysiz.length}/${profiller.length} profilde veli onayı YOK — bunlar aktifleşmemeli (Sporcu Söz. m.2.2)`);
}

/* 5 — Kamerasız dal kamera metriği ilan ediyor mu */
{
  const celiski = profiller.filter((p) => !p.kameraVar && p.kameraOlcer.length > 0);
  if (celiski.length) not('HATA', `${celiski.length} kamerasız dal kamera metriği ilan ediyor`);
  const halka = {};
  for (const p of profiller) halka[p.halka] = (halka[p.halka] || 0) + 1;
  not('BILGI', `Halka dağılımı: 1=${halka[1] || 0} derin · 2=${halka[2] || 0} resmî veri · 3=${halka[3] || 0} kayıt defteri`);
}

/* 6 — Yasak alan sızmış mı */
{
  const sizinti = new Set();
  for (const p of profiller) {
    for (const anahtar of Object.keys(p.olcumler)) if (YASAK_ALANLAR.includes(anahtar)) sizinti.add(anahtar);
  }
  if (sizinti.size) not('HATA', `Yasak alan üretildi: ${[...sizinti].join(', ')}`);
}

/* 7 — Federasyon kapsamı */
{
  const fedsiz = profiller.filter((p) => !p.federasyon);
  const dogrulanmamis = profiller.filter((p) => p.federasyon && !p.federasyonDogrulandi);
  // Sebebi YAZILI bosluk hata degil, karardir: 3 Eyl 2026'da SHGM'nin 63
  // federasyonluk resmi listesiyle karsilastirildi, bu dallarin federasyonu
  // gercekten yok. Uydurma federasyon yazmak sporcuyu yanlis yere gonderir.
  const sebepsiz = fedsiz.filter((p) => !p.federasyonNotu);
  if (sebepsiz.length) {
    not('HATA', `${sebepsiz.length} dalın federasyonu yok VE sebebi yazılı değil: ${sebepsiz.map((p) => p.sporAdi).join(', ')}`);
  }
  if (fedsiz.length - sebepsiz.length) {
    not('BILGI', `${fedsiz.length - sebepsiz.length} dalın resmî federasyonu yok, sebebi katalogda yazılı: ${fedsiz.filter((p) => p.federasyonNotu).map((p) => p.sporAdi).join(', ')}`);
  }
  if (dogrulanmamis.length) not('UYARI', `${dogrulanmamis.length} dalın federasyon web adresi doğrulanmamış`);
}

/* 8 — Fotoğraf kapsamı */
{
  const fotosuz = profiller.filter((p) => !p.fotoUrl).length;
  not('BILGI', `${fotosuz}/${profiller.length} profilde fotoğraf yok — fotoğraf İSTEĞE BAĞLI, zorunlu değil.`);
}

/* ── Rapor ──────────────────────────────────────────────────────── */
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ profiller: sonuclar.map(({ p, r }) => ({ ...p, sgd: r.sgd, bant: r.bant })), bulgular }, null, 2));
} else {
  console.log(`\n${profiller.length} DAL — TAM SPORCU PROFİLİ VE SİSTEM DENETİMİ\n${'='.repeat(64)}`);
  const puanli = sonuclar.filter((x) => x.r.sgd !== null).length;
  console.log(`Üretilen profil: ${profiller.length} · SGD çıkan: ${puanli} · en az ölçüm: ${MIN_TEST}`);
  console.log(`Norm kaynağı: ${sonuclar[0].r.kaynak}\n`);

  const goster = process.argv.includes('--tam') ? sonuclar : sonuclar.slice(0, 10);
  console.log(`PROFİLLER${process.argv.includes('--tam') ? '' : ' (ilk 10 — tamamı için --tam)'}:`);
  for (const { p, r } of goster) {
    const yasEtiket = p.resit ? '18+' : `${p.yas}y${p.veliOnayiVar ? '✓veli' : '✗VELİ'}`;
    console.log(
      `  H${p.halka} ${p.sporAdi.padEnd(18)} ${p.ad.padEnd(15)} ${yasEtiket.padEnd(9)} `
      + `${p.cinsiyet} · SGD ${String(r.sgd).padStart(5)} (${sgdBandi(r.sgd).etiket}) `
      + `· ${p.visibility.padEnd(10)} · foto ${p.fotoUrl ? 'var' : 'yok'}`,
    );
  }

  console.log('\nAİLEYE GÖRE ORTALAMA SGD:');
  const aile = {};
  for (const { p, r } of sonuclar) (aile[p.aile] ??= []).push(r.sgd);
  for (const [a, l] of Object.entries(aile)) {
    console.log(`  ${a.padEnd(10)} ${String(l.length).padStart(2)} dal · ort ${(l.reduce((x, y) => x + y, 0) / l.length).toFixed(1)}`);
  }

  console.log('\nDENETİM BULGULARI:');
  for (const b of bulgular.sort((x, y) => (x.seviye === 'HATA' ? -1 : 1))) {
    console.log(`  [${b.seviye}] ${b.m}`);
  }
  const hata = bulgular.filter((b) => b.seviye === 'HATA').length;
  console.log(`\n${hata ? `${hata} HATA VAR.` : 'Hata yok.'}\n`);
  process.exit(hata ? 1 : 0);
}
