/**
 * SAHNE DENEMESİ — 64 spor dalının hepsi için sentetik sporcu üretir ve
 * sistemin uçtan uca çalışıp çalışmadığını ölçer.
 *
 *   node src/services/sahneDenemesi.mjs            → rapor
 *   node src/services/sahneDenemesi.mjs --json     → makine okunur çıktı
 *
 * NEDEN VAR
 * Elde tek bir gerçek sporcu verisi yok. Sistemin çalıştığını "ekran açılıyor"
 * diye değil, ÖLÇEREK bilmek gerekiyor: SGD puanı üretiliyor mu, hangi dalda
 * hangi alan boşta kalıyor, olgunluk bandı doğru seçiliyor mu.
 *
 * ÜRETİLEN VERİ SAHTEDİR VE ÜRETİME YAZILMAZ.
 * Bu betik Firestore'a hiçbir şey yazmaz; yalnızca hesaplar ve rapor eder.
 * İsimler bilerek "Deneme" öneki taşır, hiçbiri gerçek kişiye ait değildir.
 * Sözleşme m.5.1 yanıltıcı performans beyanını yasaklıyor — sahte sporcuyu
 * gerçek gibi kaydetmek o yasağın ihlali olur.
 *
 * ÖLÇÜMLER UYDURULMUYOR: SgdService'in kendi EUROFIT norm tablosundan
 * (μ, σ) çekilip normal dağılımdan örnekleniyor. Yani üretilen sporcu
 * "istatistiksel olarak gerçekçi" bir gençtir; sistem gerçek veriyle
 * karşılaşınca nasıl davranacaksa burada da öyle davranır.
 */

import { SPORTS_CATALOG, STANDART_TEST } from '../data/sportsCatalog.js';
import { NORMS, sgdHesapla, sgdBandi, MIN_TEST } from './SgdService.js';

/* ── Yinelenebilir rastgelelik ────────────────────────────────────
   Sabit tohum: aynı komut her çalıştığında AYNI sporcuları üretir.
   Yoksa "dün geçiyordu bugün geçmiyor" tartışması çıkar.            */
let _tohum = 20260903;
function rnd() {
  _tohum = (_tohum * 1103515245 + 12345) & 0x7fffffff;
  return _tohum / 0x7fffffff;
}
/** Box-Muller: normal dağılımdan örnek. Ölçümler böyle dağılır. */
function normal(mu, sigma) {
  const u = Math.max(rnd(), 1e-9), v = Math.max(rnd(), 1e-9);
  return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const sec = (dizi) => dizi[Math.floor(rnd() * dizi.length)];

/* ── Sentetik kimlik ──────────────────────────────────────────────
   Gerçek kişiyle karışmasın diye ad "Deneme" ile başlıyor.          */
const ADLAR_E = ['Aras', 'Bora', 'Cenk', 'Demir', 'Efe', 'Kaan', 'Mert', 'Ozan', 'Tuna', 'Yiğit'];
const ADLAR_K = ['Ada', 'Bade', 'Ceren', 'Defne', 'Ela', 'İpek', 'Melis', 'Nehir', 'Selin', 'Zeynep'];
const SOYADLAR = ['Deneme', 'Örnek', 'Sınama', 'Test'];
const ILLER = ['Samsun', 'Ankara', 'İzmir', 'Trabzon', 'Gaziantep', 'Konya', 'Bursa', 'Van'];

/* ── Bir sporcu üret ──────────────────────────────────────────────
   Yaş 12-17 (platformun asıl kitlesi ve veli onayının gerektiği aralık).
   Boy/erişkin boy tahmini olgunluk bandını sürüyor.                 */
function sporcuUret(spor) {
  const cinsiyet = rnd() < 0.5 ? 'e' : 'k';
  const yas = 12 + Math.floor(rnd() * 6);
  const eriskinBoy = cinsiyet === 'e' ? normal(178, 7) : normal(165, 6);
  // Yaşla birlikte erişkin boyun yüzdesi artar — olgunluk bandını bu belirler.
  const oran = Math.min(0.995, 0.80 + (yas - 12) * 0.042 + (rnd() - 0.5) * 0.03);
  const boy = eriskinBoy * oran;

  const profil = {
    boyCm: +boy.toFixed(1),
    tahminiEriskinBoyCm: +eriskinBoy.toFixed(1),
    yas,
    cinsiyet,
  };

  // Ölçümler: normdan örnekle. Sporcular ortalamanın biraz üstünde olma
  // eğilimindedir (seçilim etkisi) — +0.35σ kaydırma bilinçli.
  const olcumler = {};
  for (const [test, tablo] of Object.entries(NORMS)) {
    const bant = oran < 0.90 ? 'pre' : oran <= 0.96 ? 'mid' : 'post';
    const [mu, sigma] = tablo[cinsiyet][bant];
    // Süre testlerinde düşük iyi olduğu için kaydırmanın işareti ters.
    const ters = test === 'mekik_kosu_10x5';
    olcumler[test] = +normal(mu + (ters ? -0.35 : 0.35) * sigma, sigma).toFixed(1);
  }

  return {
    ad: `${sec(cinsiyet === 'e' ? ADLAR_E : ADLAR_K)} ${sec(SOYADLAR)}`,
    cinsiyet, yas, il: sec(ILLER),
    sporId: spor.id, sporAdi: spor.name, aile: spor.aile,
    profil, olcumler,
    test: true,                       // ÜRETİM VERİSİ DEĞİLDİR
    kaynak: 'sahneDenemesi.mjs',
  };
}

/* ── Ana akış ─────────────────────────────────────────────────────── */
const sporcular = SPORTS_CATALOG.map(sporcuUret);
const sonuclar = sporcular.map((s) => ({ s, r: sgdHesapla(s.olcumler, s.profil) }));

const bulgular = [];
const not = (seviye, m) => bulgular.push({ seviye, m });

/* 1 — SGD üretiliyor mu */
const puanli = sonuclar.filter((x) => x.r.sgd !== null);
if (puanli.length !== sonuclar.length) {
  not('HATA', `${sonuclar.length - puanli.length}/${sonuclar.length} sporcuda SGD puanı üretilemedi`);
}

/* 2 — Olgunluk bandı dağılımı: hepsi tek banda düşüyorsa normalizasyon ölü */
const bantlar = {};
for (const { r } of sonuclar) bantlar[r.bant] = (bantlar[r.bant] || 0) + 1;
if (Object.keys(bantlar).length < 2) {
  not('HATA', `Tüm sporcular tek olgunluk bandında (${Object.keys(bantlar)}) — normalizasyon çalışmıyor`);
}

/* 3 — Cinsiyet ayrımı gerçekten uygulanıyor mu.
   Aynı ham ölçüm iki cinsiyette AYNI yüzdelik veriyorsa norm tablosu okunmuyor. */
const ornek = { dikey_sicrama: 40, durarak_uzun_atlama: 190, mekik_30sn: 22, otur_uzan: 22 };
const p = { boyCm: 170, tahminiEriskinBoyCm: 175, yas: 15 };
const erkek = sgdHesapla(ornek, { ...p, cinsiyet: 'e' }).sgd;
const kadin = sgdHesapla(ornek, { ...p, cinsiyet: 'k' }).sgd;
if (erkek === kadin) not('HATA', 'Aynı ölçüm iki cinsiyette aynı SGD veriyor — norm tablosu cinsiyete göre okunmuyor');

/* 4 — Dala özgü alanların kaç tanesi ölçülebiliyor.
   STANDART_TEST her dalda ortak; dalın kendi alanları elle girilir. */
const dalAlanEksigi = [];
for (const spor of SPORTS_CATALOG) {
  const kendi = (spor.alanlar || []).map((a) => a.key);
  const olculebilir = kendi.filter((k) => k in NORMS);
  if (kendi.length && olculebilir.length === 0) dalAlanEksigi.push(spor.name);
}
if (dalAlanEksigi.length) {
  not('BILGI', `${dalAlanEksigi.length}/64 dalda dala özgü alanların HİÇBİRİ otomatik ölçülemiyor `
    + `(elle girilir): ${dalAlanEksigi.slice(0, 6).join(', ')}...`);
}

/* 5 — Fotoğraf: sistemde alan var mı */
not('HATA', 'Sporcu profil FOTOĞRAFI yok: storage.rules yalnızca videos/{uid} yolunu '
  + 'tanımlıyor, kodda yükleme yok, veri modelinde photoURL alanı yok. '
  + 'Ekranlarda avatar = adın ilk harfi.');

/* ── Rapor ──────────────────────────────────────────────────────── */
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ sporcular: sonuclar.map(({ s, r }) => ({ ...s, sgd: r.sgd, bant: r.bant })), bulgular }, null, 2));
} else {
  console.log(`\n64 DALIN HEPSİ İÇİN SENTETİK SPORCU — SİSTEM SINAMASI\n${'='.repeat(62)}`);
  console.log(`Üretilen sporcu: ${sporcular.length} · SGD puanı çıkan: ${puanli.length}`);
  console.log(`Olgunluk bandı dağılımı: ${JSON.stringify(bantlar)}`);
  console.log(`Norm kaynağı: ${sonuclar[0].r.kaynak}`);
  console.log(`Puan için gereken en az ölçüm: ${MIN_TEST}\n`);

  console.log('AİLEYE GÖRE ORTALAMA SGD (sistem her ailede çalışıyor mu):');
  const aile = {};
  for (const { s, r } of sonuclar) (aile[s.aile] ??= []).push(r.sgd);
  for (const [a, l] of Object.entries(aile)) {
    const ort = (l.reduce((x, y) => x + y, 0) / l.length).toFixed(1);
    console.log(`  ${a.padEnd(10)} ${String(l.length).padStart(2)} dal · ort SGD ${ort}`);
  }

  console.log('\nÖRNEK KAYITLAR (ilk 8):');
  for (const { s, r } of sonuclar.slice(0, 8)) {
    console.log(`  ${s.sporAdi.padEnd(16)} ${s.ad.padEnd(16)} ${s.yas} yaş ${s.cinsiyet} `
      // sgdBandi bir NESNE döner ({etiket, renk}); doğrudan yazınca
      // "[object Object]" çıkıyordu.
      + `· SGD ${String(r.sgd).padStart(5)} (${sgdBandi(r.sgd).etiket}) · bant ${r.bant} · ${r.testSayisi} ölçüm`);
  }

  console.log('\nBULGULAR:');
  for (const b of bulgular) console.log(`  [${b.seviye}] ${b.m}`);
  console.log();
}
