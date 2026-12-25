// node src/services/ConsentService.test.mjs
import assert from 'node:assert';
import {
  eksikHesapla, zamanaCevir, jetonBitisZamani, jetonDurumu, caymaDurumu,
  kalanSureMetni, onayKaniti,
  JETON_GECERLILIK_MS, JETON_GECERLILIK_SAAT, CAYMA_SURESI_MS, CAYMA_SURESI_SAAT,
  ONAY_KANALI, veliEpostasiAyriMi, sonOnaylar, epostaSadelestir,
} from './consentRules.js';
import { gerekenBelgeler, BELGELER, SOZLESMELER, RIZALAR, ACIK_RIZA_SURUMU } from '../data/legalTexts.js';

// Roller elle yazilmaz — legalTexts'ten gelir, boylece anahtar degisirse
// test kendiliginde yeni role bakar (iltemsilcisi/temsilci karisikligi boyle cikti).
const ROLLER = Object.keys(SOZLESMELER);
assert.ok(ROLLER.includes('temsilci'), 'il temsilcisi rol anahtari RoleSelectScreen ile ayni olmali');
assert.ok(ROLLER.includes('admin'), 'admin rolu tanimli olmali');

// Sozlesmesi olan roller 2 ZORUNLU belge, ic personel (admin) 1 belge onaylar.
// ACIK RIZA ARTIK ZORUNLU BELGE DEGIL — ayri ve istege bagli (RIZALAR).
const SOZLESMELI = ROLLER.filter(r => SOZLESMELER[r] !== null);
const SOZLESMESIZ = ROLLER.filter(r => SOZLESMELER[r] === null);
assert.ok(SOZLESMELI.length >= 3, 'en az 3 sozlesmeli rol olmali (sporcu, kulup, temsilci)');

// ── AYNI SOZLESME İKİ ROLE VERİLEMEZ ───────────────────────────────────
// Bu, asagidaki "sozlesmesiz rol listesi"nden ONCE denetlenir: liste bir
// DEFTER KAYDI, bu ise GENEL DEGISMEZ. Genel olan once patlarsa hata mesaji
// da dogru yeri gosterir.
// GERCEKTEN YASANDI: `build_legal.py` federasyon rolunu kulup sozlesmesine
// esliyordu. Federasyon kullanicisi ekranda "Kurum Isbirligi Sozlesmesi"
// basligini goruyor, actiginda govdesi "KULUP ISBIRLIGI SOZLESMESI" olan,
// icinde %5 KULUP payi ve EK-A kayitli sporcu listesi bulunan bir metin
// okuyordu. Baslik ile govde uyusmadigi icin onay, hata/yanilma iddiasiyla
// tumden iptal edilebilirdi. Hicbir test bunu yakalamiyordu.
const metinSahipleri = new Map();
for (const rol of SOZLESMELI) {
  const m = SOZLESMELER[rol].metin;
  if (!metinSahipleri.has(m)) metinSahipleri.set(m, []);
  metinSahipleri.get(m).push(rol);
}
for (const [, roller] of metinSahipleri) {
  assert.strictEqual(roller.length, 1,
    `AYNI sozlesme metni birden fazla role veriliyor: ${roller.join(', ')}.\n`
    + 'Her rol KENDI metnini onaylamali; baska bir rolun sozlesmesi gosterilemez.');
}

// Gosterilen BASLIK ile metnin kendi H1 basligi ayni belgeyi anlatmali.
// Etiket "Kurum Isbirligi", govde "Kulup Isbirligi" oldugunda kullanici
// onayladigi belgenin ne oldugunu bilemez.
for (const rol of SOZLESMELI) {
  const { baslik, metin } = SOZLESMELER[rol];
  const h1 = (metin.split('\n')[0] || '').replace(/^#\s*/, '');
  const anahtarKelime = baslik.split(' ')[0].toLocaleUpperCase('tr-TR');
  assert.ok(h1.toLocaleUpperCase('tr-TR').includes(anahtarKelime),
    `${rol}: gosterilen baslik "${baslik}" ile metnin basligi "${h1}" ayni belgeyi anlatmiyor`);
}

// Sozlesmesiz roller BILINCLI bir liste olmali — sessizce buyumemeli.
//   admin → ic personel, kullanici sozlesmesi imzalamaz
//
// federasyon 3 Eyl 2026'da bu listeden CIKTI: metni yazildi
// (03_Federasyon_Isbirligi_Protokolu.md) ve ROLE_DOC'a baglandi.
// Artik sozlesmesiz kalan tek rol admin olmali.
//   izleyici → yalniz izler, odeme/eslesme yok; KVKK aydinlatmayi onaylar.
//   21 Ara 2026: ROLE_DOC'ta hic yoktu, build_legal.py bu yuzden duruyordu;
//   uygulamadaki davranis (yalniz aydinlatma) degismeden tabloya yazildi.
assert.deepStrictEqual(SOZLESMESIZ.sort(), ['admin', 'izleyici'],
  'Sozlesmesiz rol listesi degismis. Yeni bir rol sozlesmesiz kaldiysa SEBEBI '
  + 'build_legal.py ROLE_DOC icinde yazili olmali; federasyon metni yazildiysa '
  + 'bu liste guncellenmeli.');

// Admin: yalnizca aydinlatma. SPORCU SOZLESMESI GOSTERILMEMELI
const adminBelge = gerekenBelgeler('admin');
assert.strictEqual(adminBelge.length, 1, 'admin yalnizca aydinlatma onaylamali');
assert.ok(!adminBelge.some(b => b.anahtar === 'sozlesme'), 'admine sozlesme gosterilmemeli');
assert.ok(!adminBelge.some(b => b.metin === SOZLESMELER.sporcu.metin),
  'admine SPORCU sozlesmesi sizmamali');

// Bilinmeyen rol de sporcu sozlesmesine DUSMEMELI
const bilinmeyen = gerekenBelgeler('uydurma_rol');
assert.ok(!bilinmeyen.some(b => b.anahtar === 'sozlesme'),
  'taninmayan rol sporcu sozlesmesine dusmemeli');

// 1) Sözleşmeli rollerin hepsi 2 ZORUNLU belge istemeli
//    (aydınlatma + rol sözleşmesi). Açık rıza buraya DAHİL DEĞİL.
for (const rol of SOZLESMELI) {
  const g = gerekenBelgeler(rol);
  assert.strictEqual(g.length, 2, `${rol}: 2 zorunlu belge bekleniyor, ${g.length} geldi`);
  assert.deepStrictEqual(g.map(b => b.anahtar), ['aydinlatma', 'sozlesme'], rol);
  for (const b of g) {
    assert.ok(b.metin && b.metin.length > 500, `${rol}/${b.anahtar}: metin bos veya kisa`);
    assert.match(b.surum, /^[0-9a-f]{8}$/, `${rol}/${b.anahtar}: surum bicimi bozuk`);
  }
}

// 2) Hiç onay yoksa ikisi de eksik
for (const rol of SOZLESMELI) {
  assert.strictEqual(eksikHesapla(null, rol).length, 2, rol);
  assert.strictEqual(eksikHesapla({}, rol).length, 2, rol);
}

// 2b) AÇIK RIZA ZORUNLU BELGE OLMAMALI — KVKK'da rıza hizmetin şartına
// bağlanamaz; Açık Rıza Beyanı metni de "hiçbirini vermeseniz de platforma
// üye olabilirsiniz" diyor. Kapıda zorunlu tutulursa rıza geçersiz olur.
for (const rol of ROLLER) {
  assert.ok(!gerekenBelgeler(rol).some(b => b.anahtar === 'acik_riza'),
    `${rol}: acik_riza ZORUNLU belge listesinde olmamali`);
}
assert.ok(Array.isArray(RIZALAR) && RIZALAR.length === 6,
  'Acik Riza Beyani 6 ayri riza tanimliyor; RIZALAR listesi onunla ayni olmali');
for (const r of RIZALAR) {
  assert.ok(r.anahtar && r.baslik && r.aciklama, `riza eksik alan: ${r.anahtar}`);
  // Kullanici neyi kaybettigini bilmeden ozgurce karar veremez.
  assert.ok(r.sonucu && r.sonucu.length > 10,
    `${r.anahtar}: rizanin verilmemesinin sonucu yazilmali`);
}
assert.match(ACIK_RIZA_SURUMU, /^[0-9a-f]{8}$/, 'acik riza surumu bicimi bozuk');
// Anahtarlar benzersiz olmali — ayni anahtar iki rizada olursa biri digerini ezer
assert.strictEqual(new Set(RIZALAR.map(r => r.anahtar)).size, RIZALAR.length,
  'riza anahtarlari benzersiz olmali');
assert.strictEqual(eksikHesapla({}, 'admin').length, 1, 'admin 1 eksik belge (yalnizca aydinlatma)');

// 3) Doğru sürümler kayıtlıysa eksik YOK
const tamKayit = rol => Object.fromEntries(
  gerekenBelgeler(rol).map(b => [b.anahtar, { surum: b.surum }]));
for (const rol of ROLLER) {
  assert.strictEqual(eksikHesapla(tamKayit(rol), rol).length, 0, `${rol}: kapi acilmali`);
}

// 4) EN KRİTİK: metin değişince (sürüm eskiyince) kapı YENİDEN açılmalı
const eski = tamKayit('sporcu');
eski.sozlesme.surum = 'deadbeef';
const eksik = eksikHesapla(eski, 'sporcu');
assert.strictEqual(eksik.length, 1, 'eskimis sozlesme yeniden onay istemeli');
assert.strictEqual(eksik[0].anahtar, 'sozlesme');

// 5) Rolün sözleşmesi gerçekten farklı — sporcuya kulüp metni gösterilmemeli
assert.notStrictEqual(SOZLESMELER.sporcu.surum, SOZLESMELER.kulup.surum);
assert.notStrictEqual(SOZLESMELER.sporcu.surum, SOZLESMELER.temsilci.surum);

// 6) Bir rolün onayı diğer role geçmemeli (sözleşme sürümleri farklı)
const sporcuKaydi = tamKayit('sporcu');
assert.ok(eksikHesapla(sporcuKaydi, 'kulup').length >= 1,
  'sporcu onayi kulup girisini acmamali');

// 7) Aydınlatma ve açık rıza ayrı belgeler olmalı
assert.notStrictEqual(BELGELER.aydinlatma.surum, BELGELER.acik_riza.surum);

// 8) v2 kararı metinde: sporcu payı %80
assert.ok(SOZLESMELER.sporcu.metin.includes('%80'), 'sporcu sozlesmesi v2 olmali (%80)');
assert.ok(!SOZLESMELER.sporcu.metin.includes('%72'), 'v1 orani (%72) kalmamali');

/* ═══════════════════════════════════════════════════════════════════
   VELİ ONAYI — SÜRE + KANIT KURALLARI
   ═══════════════════════════════════════════════════════════════════ */

const T0  = Date.UTC(2026, 7, 4, 12, 0, 0);   // sabit "şimdi"
const SAAT = 3600e3;

// 9) Sabitler beklenen degerde ve firestore.rules ile ayni olmali
assert.strictEqual(JETON_GECERLILIK_SAAT, 72, 'jeton suresi 72 saat olmali');
assert.strictEqual(CAYMA_SURESI_SAAT, 24, 'cayma penceresi 24 saat olmali');
assert.strictEqual(JETON_GECERLILIK_MS, 72 * SAAT);
assert.strictEqual(CAYMA_SURESI_MS, 24 * SAAT);

// 10) zamanaCevir — Firestore Timestamp / Date / ISO / ms / cop
assert.strictEqual(zamanaCevir(T0), T0, 'ms aynen gecmeli');
assert.strictEqual(zamanaCevir(new Date(T0)), T0, 'Date cevrilmeli');
assert.strictEqual(zamanaCevir(new Date(T0).toISOString()), T0, 'ISO cevrilmeli');
assert.strictEqual(zamanaCevir({ toMillis: () => T0 }), T0, 'Firestore Timestamp cevrilmeli');
assert.strictEqual(zamanaCevir({ seconds: T0 / 1000 }), T0, 'duz Timestamp nesnesi cevrilmeli');
assert.strictEqual(zamanaCevir(null), null);
assert.strictEqual(zamanaCevir(undefined), null);
assert.strictEqual(zamanaCevir('sacma'), null, 'cozulemeyen tarih null olmali (uydurma URETME)');
assert.strictEqual(zamanaCevir(new Date('sacma')), null);

// 11) jetonBitisZamani — expiresAt oncelikli, yoksa createdAt+72s, ikisi de yoksa null
assert.strictEqual(jetonBitisZamani({ expiresAt: T0 + 5 * SAAT }), T0 + 5 * SAAT);
assert.strictEqual(jetonBitisZamani({ createdAt: T0 }), T0 + JETON_GECERLILIK_MS);
assert.strictEqual(
  jetonBitisZamani({ createdAt: T0, expiresAt: T0 + SAAT }), T0 + SAAT,
  'expiresAt yaziliysa createdAt hesabini EZMELI');
assert.strictEqual(jetonBitisZamani({}), null, 'tarihsiz kayit acik uclu KALMAMALI');
assert.strictEqual(jetonBitisZamani(null), null);

// 12) EN KRİTİK: SURESİ GECMİS JETON REDDEDİLMELİ
const bekleyen = { status: 'pending', createdAt: T0, expiresAt: T0 + JETON_GECERLILIK_MS };
assert.strictEqual(jetonDurumu(bekleyen, T0).gecerli, true, 'taze jeton kabul edilmeli');
assert.strictEqual(jetonDurumu(bekleyen, T0 + 71 * SAAT).gecerli, true, '71. saatte hala gecerli');
assert.strictEqual(jetonDurumu(bekleyen, T0 + 72 * SAAT).gecerli, false, '72. saatte TAM SINIRDA gecersiz');
assert.strictEqual(jetonDurumu(bekleyen, T0 + 72 * SAAT).sebep, 'suresi_doldu');
assert.strictEqual(jetonDurumu(bekleyen, T0 + 500 * SAAT).sebep, 'suresi_doldu');
assert.strictEqual(jetonDurumu(bekleyen, T0).kalanMs, JETON_GECERLILIK_MS);

// expiresAt yoksa createdAt uzerinden yine 72 saat sinirlanmali (eski kayitlar)
const eskiKayit = { status: 'pending', createdAt: T0 };
assert.strictEqual(jetonDurumu(eskiKayit, T0 + 71 * SAAT).gecerli, true);
assert.strictEqual(jetonDurumu(eskiKayit, T0 + 73 * SAAT).gecerli, false,
  'expiresAt olmayan eski kayit da SURESIZ olmamali');

// Tarihi hic olmayan kayit gecerli SAYILMAMALI (guvenli taraf)
assert.strictEqual(jetonDurumu({ status: 'pending' }, T0).sebep, 'tarih_yok');
assert.strictEqual(jetonDurumu(null, T0).sebep, 'kayit_yok');

// Durum kontrolleri sure kontrolunden once gelmeli
assert.strictEqual(jetonDurumu({ ...bekleyen, status: 'approved' }, T0).sebep, 'zaten_onayli');
assert.strictEqual(jetonDurumu({ ...bekleyen, status: 'revoked' }, T0).sebep, 'geri_alindi');

// 13) 24 SAATLİK CAYMA PENCERESİ
const onayli = { status: 'approved', approvedAt: T0 };
assert.strictEqual(caymaDurumu(onayli, T0).acik, true, 'onay aninda pencere acik');
assert.strictEqual(caymaDurumu(onayli, T0 + 23 * SAAT).acik, true, '23. saatte hala acik');
assert.strictEqual(caymaDurumu(onayli, T0 + 24 * SAAT).acik, false, '24. saatte TAM SINIRDA kapali');
assert.strictEqual(caymaDurumu(onayli, T0 + 25 * SAAT).acik, false);
assert.strictEqual(caymaDurumu(onayli, T0).kalanMs, CAYMA_SURESI_MS);
assert.strictEqual(caymaDurumu(onayli, T0).bitisMs, T0 + CAYMA_SURESI_MS);
// Onaylanmamis kayitta pencere ACILMAZ
assert.strictEqual(caymaDurumu(bekleyen, T0).acik, false, 'pending kayitta cayma penceresi yok');
assert.strictEqual(caymaDurumu({ status: 'revoked', approvedAt: T0 }, T0).acik, false);
assert.strictEqual(caymaDurumu({ status: 'approved' }, T0).acik, false,
  'approvedAt yoksa pencere acilmamali');
assert.strictEqual(caymaDurumu(null, T0).acik, false);
// Firestore Timestamp bicimiyle de calismali (gercek okumada bu gelir)
assert.strictEqual(
  caymaDurumu({ status: 'approved', approvedAt: { toMillis: () => T0 } }, T0 + SAAT).acik, true,
  'Firestore Timestamp ile de cayma hesaplanmali');

// 14) kalanSureMetni
assert.strictEqual(kalanSureMetni(45 * 60e3), '45 dakika');
assert.strictEqual(kalanSureMetni(5 * SAAT), '5 saat');
assert.strictEqual(kalanSureMetni(50 * SAAT), '2 gün 2 saat');
assert.strictEqual(kalanSureMetni(48 * SAAT), '2 gün');
assert.strictEqual(kalanSureMetni(0), 'süresi doldu');
assert.strictEqual(kalanSureMetni(-5), 'süresi doldu');

// 15) KANIT KAYDI
const kanit = onayKaniti({ token: 'ABCD2345', rol: 'sporcu' });
assert.strictEqual(kanit.jetonKimligi, 'ABCD2345', 'jeton kimligi kanitta olmali');
assert.strictEqual(kanit.rol, 'sporcu');
assert.strictEqual(kanit.kanal, ONAY_KANALI, 'kanal kaydedilmeli');
// Veli onayı kanıtı ZORUNLU belgelerin sürümlerini tutar. Açık rıza artık
// zorunlu belge değil; rıza kalemleri users/{uid}.rizalar altında kendi
// sürümleriyle AYRI kaydediliyor (ConsentService.onaylariKaydet).
assert.deepStrictEqual(
  Object.keys(kanit.metinSurumleri).sort(),
  ['aydinlatma', 'sozlesme'],
  'zorunlu iki metnin surumu kanitta olmali');
assert.strictEqual(kanit.metinSurumleri.sozlesme, SOZLESMELER.sporcu.surum,
  'kanittaki sozlesme surumu GERCEK sporcu sozlesmesi olmali');
assert.match(kanit.kuralSurumu, /jeton72s-cayma24s/, 'hangi sure kurallariyla onaylandigi yazmali');

// Kanit KİŞİSEL VERİ TOPLAMAMALI — IP / cihaz parmak izi / konum YOK
const kanitAnahtarlari = Object.keys(kanit).join(' ').toLowerCase();
for (const yasak of ['ip', 'device', 'cihaz', 'useragent', 'fingerprint', 'konum', 'location']) {
  assert.ok(!kanitAnahtarlari.includes(yasak), `kanitta '${yasak}' alani OLMAMALI (veri minimizasyonu)`);
}

// 16) Rolu taninmayan / sozlesmesiz kayit icin kanit YAZILMAZ — sporcuya DUSMEZ
assert.throws(() => onayKaniti({ token: 'ABCD2345', rol: 'admin' }), /sözleşme metni tanımlı değil/,
  'sozlesmesiz rol icin kanit yazilmamali');
assert.throws(() => onayKaniti({ token: 'ABCD2345', rol: 'uydurma_rol' }), /sözleşme metni tanımlı değil/,
  'taninmayan rol SPORCU sozlesmesine DUSMEMELI');
assert.throws(() => onayKaniti({ token: 'ABCD2345', rol: undefined }), /sözleşme metni tanımlı değil/);
assert.throws(() => onayKaniti({ token: '', rol: 'sporcu' }), /onay anahtarı gerekli/);

// 17) Kulup/temsilci rolu icin kanit kendi sozlesmesini yazar
for (const rol of SOZLESMELI) {
  const k = onayKaniti({ token: 'ZZZZ9999', rol });
  assert.strictEqual(k.metinSurumleri.sozlesme, SOZLESMELER[rol].surum,
    `${rol}: kanit kendi sozlesme surumunu tasimali`);
}

console.log('OK — 15 + 9 (veli onayi sure/kanit) kontrol gecti');

// ── 16) VELİ E-POSTASI SPORCUNUNKİYLE AYNI OLAMAZ ──────────────────────
// Onayı bu adresin sahibi verir; çocuk veli alanına kendi ikinci
// adresini yazarsa onayı KENDİ KENDİNE verir ve koruma tamamen delinir.
assert.equal(veliEpostasiAyriMi('veli@x.com', 'cocuk@x.com').ok, true);
assert.equal(veliEpostasiAyriMi('cocuk@x.com', 'cocuk@x.com').ok, false, 'aynı adres reddedilmeli');
assert.equal(veliEpostasiAyriMi('  COCUK@X.com ', 'cocuk@x.com').ok, false,
  'büyük/küçük harf ve boşluk aynı sayılmalı');

// Gmail hileleri: +etiket ve nokta AYNI kutuya düşer
assert.equal(veliEpostasiAyriMi('cocuk+veli@gmail.com', 'cocuk@gmail.com').ok, false,
  '+etiket hilesi engellenmelı');
assert.equal(veliEpostasiAyriMi('c.o.c.u.k@gmail.com', 'cocuk@gmail.com').ok, false,
  'gmail noktaları yok sayar');
assert.equal(veliEpostasiAyriMi('cocuk+veli@googlemail.com', 'cocuk@googlemail.com').ok, false);

// Gmail DIŞINDA nokta anlamlıdır — yanlışlıkla engellemeyelim
assert.equal(veliEpostasiAyriMi('c.o.cuk@sirket.com', 'cocuk@sirket.com').ok, true,
  'gmail olmayan alanda nokta anlamlı');

// Geçersiz girdi
assert.equal(veliEpostasiAyriMi('', 'cocuk@x.com').ok, false);
assert.equal(veliEpostasiAyriMi('duzyazi', 'cocuk@x.com').ok, false);
assert.equal(veliEpostasiAyriMi(null, 'cocuk@x.com').ok, false);

// Sporcunun adresi bilinmiyorsa akış ENGELLENMEZ (karşılaştırma yapılamaz)
assert.equal(veliEpostasiAyriMi('veli@x.com', null).ok, true);
assert.equal(veliEpostasiAyriMi('veli@x.com', '').ok, true);

console.log('OK — veli e-postasi ayriligi: 13 kontrol gecti');

// Çocuk başına yalnız en son istek
assert.deepEqual(sonOnaylar([{ id: 'a', uid: 'x', createdAt: 1 }, { id: 'c', uid: 'x', createdAt: 9 }, { id: 'b', uid: 'y', createdAt: 5 }]).map((k) => k.id), ['c', 'b']);
assert.deepEqual(sonOnaylar([]), []);
