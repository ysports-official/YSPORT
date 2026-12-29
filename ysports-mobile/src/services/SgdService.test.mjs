// node src/services/SgdService.test.mjs
import assert from 'node:assert';
import {
  phi, yuzdelik, sgdHesapla, olgunlukBandi, sgdBandi, gelisimPuani, cinsiyetKodu, MIN_TEST, NORMS,
} from './SgdService.js';

// ── phi: bilinen değerler ────────────────────────────────────────────
assert.ok(Math.abs(phi(0) - 0.5) < 1e-6, 'phi(0)=0.5');
assert.ok(Math.abs(phi(1.645) - 0.95) < 0.001, 'phi(1.645)≈0.95');
assert.ok(Math.abs(phi(-1.645) - 0.05) < 0.001, 'phi(-1.645)≈0.05');

// ── Ortalamayı tam tutturan sporcu %50 olmalı ────────────────────────
const [mu] = NORMS.dikey_sicrama.e.mid;
assert.ok(Math.abs(yuzdelik('dikey_sicrama', mu, 'e', 'mid') - 50) < 0.5);

// +1 sigma ≈ %84
const [m2, s2] = NORMS.dikey_sicrama.e.mid;
assert.ok(Math.abs(yuzdelik('dikey_sicrama', m2 + s2, 'e', 'mid') - 84.1) < 1);

// ── TERS YÖN: hızlı koşan (düşük saniye) YÜKSEK yüzdelik almalı ──────
const [mk, sk] = NORMS.gidis_gelis_kosu_10x5.e.mid;
const hizli = yuzdelik('gidis_gelis_kosu_10x5', mk - sk, 'e', 'mid');   // 1 sigma hızlı
const yavas = yuzdelik('gidis_gelis_kosu_10x5', mk + sk, 'e', 'mid');
assert.ok(hizli > 80, `hizli kosucu yuksek yuzdelik almali, alindi ${hizli}`);
assert.ok(yavas < 20, `yavas kosucu dusuk almali, alindi ${yavas}`);

// ── MIN_TEST kuralı: 3 ölçümle puan YOK, 4'le var ────────────────────
const profil = { yas: 15, cinsiyet: 'e', boyCm: 170, tahminiEriskinBoyCm: 178 };
const uc = sgdHesapla({ dikey_sicrama: 40, sinav_60sn: 25, karin_mekik_30sn: 22 }, profil);
assert.strictEqual(uc.sgd, null, 'MIN_TEST altinda puan uretilmemeli');
assert.ok(uc.uyari.includes(String(MIN_TEST)));

const dort = sgdHesapla(
  { dikey_sicrama: 40, sinav_60sn: 25, karin_mekik_30sn: 22, otur_uzan: 20 }, profil);
assert.ok(dort.yeterliVeri && dort.sgd !== null, 'MIN_TEST ile puan cikmali');
assert.ok(dort.sgd >= 0 && dort.sgd <= 100);

// Bilinmeyen test sessizce sayılmamalı
const bilinmeyen = sgdHesapla(
  { dikey_sicrama: 40, sinav_60sn: 25, karin_mekik_30sn: 22, uydurma_test: 99 }, profil);
assert.strictEqual(bilinmeyen.testSayisi, 3, 'norm tablosunda olmayan test sayilmamali');
assert.strictEqual(bilinmeyen.sgd, null);

// ── Olgunluk bandı: Khamis-Roche eşikleri ────────────────────────────
assert.strictEqual(olgunlukBandi({ boyCm: 150, tahminiEriskinBoyCm: 180 }).bant, 'pre');   // %83
assert.strictEqual(olgunlukBandi({ boyCm: 168, tahminiEriskinBoyCm: 180 }).bant, 'mid');   // %93
assert.strictEqual(olgunlukBandi({ boyCm: 176, tahminiEriskinBoyCm: 180 }).bant, 'post');  // %98
// Boy yoksa yaştan tahmin, ama bunu GİZLEMEMELİ
assert.strictEqual(olgunlukBandi({ yas: 16, cinsiyet: 'e' }).tahmini, true);

// ── Aynı ham değer, farklı olgunluk → farklı yüzdelik ────────────────
const olcum = { dikey_sicrama: 38, sinav_60sn: 22, karin_mekik_30sn: 20, otur_uzan: 20 };
const erken = sgdHesapla(olcum, { yas: 14, cinsiyet: 'e', boyCm: 176, tahminiEriskinBoyCm: 180 });
const gec   = sgdHesapla(olcum, { yas: 14, cinsiyet: 'e', boyCm: 150, tahminiEriskinBoyCm: 180 });
assert.ok(gec.sgd > erken.sgd,
  `gec gelisen ayni ham degerle DAHA YUKSEK yuzdelik almali (gec ${gec.sgd} > erken ${erken.sgd})`);

// ── Bant gösterimi: ham sayı yerine bant ─────────────────────────────
assert.strictEqual(sgdBandi(null).etiket, 'Ölçüm yetersiz');
assert.strictEqual(sgdBandi(10).etiket, 'Gelişim aşamasında');
assert.strictEqual(sgdBandi(50).etiket, 'Yaşıtlarıyla aynı seviyede');
assert.strictEqual(sgdBandi(90).etiket, 'Yaşıtlarının üstünde');

// ── Δ gelişim ────────────────────────────────────────────────────────
assert.strictEqual(gelisimPuani(60, 50).yon, 'artis');
assert.strictEqual(gelisimPuani(50, 50).yon, 'sabit');
assert.strictEqual(gelisimPuani(40, 50).yon, 'dusus');
assert.strictEqual(gelisimPuani(60, null), null, 'gecmis yoksa gelisim uretilmemeli');

// ── Cinsiyet normu gerçekten ayrı mı ─────────────────────────────────
assert.notStrictEqual(
  yuzdelik('el_kavrama', 30, 'e', 'post'),
  yuzdelik('el_kavrama', 30, 'k', 'post'),
  'cinsiyet normu ayrisMALI');


// ── Cinsiyet biçimi toleransı — kayıt ekranı 'Kadın' yazıyor, SGD 'k' bekliyordu
for (const v of ['k', 'K', 'Kadın', 'kadin', 'KADIN', 'female', 'f']) {
  assert.strictEqual(cinsiyetKodu(v), 'k', `"${v}" kadin olmali`);
}
for (const v of ['e', 'Erkek', 'erkek', 'male', '', null, undefined, 'baska']) {
  assert.strictEqual(cinsiyetKodu(v), 'e', `"${v}" varsayilan erkek olmali`);
}
// Ham 'Kadın' ile kadin normu gercekten kullaniliyor mu
const olcumC = { dikey_sicrama: 38, sinav_60sn: 22, karin_mekik_30sn: 20, otur_uzan: 20 };
const p2 = { yas: 15, boyCm: 165, tahminiEriskinBoyCm: 170 };
const kadin = sgdHesapla(olcumC, { ...p2, cinsiyet: 'Kadın' });
const erkek = sgdHesapla(olcumC, { ...p2, cinsiyet: 'Erkek' });
assert.notStrictEqual(kadin.sgd, erkek.sgd, "'Kadın' yazisi kadin normuna gitmeli");
console.log('OK — cinsiyet toleransi gecti');

// ── Puana giremeyen ölçüm SESSİZCE düşürülmemeli ─────────────────────
const FLAMINGO = (await import('../data/sportsCatalog.js')).STANDART_TEST.alanlar.find((a) => a.key === 'flamingo_denge').label;
// 4 Eyl 2026: form 9 test gösteriyor (flamingo_denge dâhil), norm tablosunda
// 8 test var. Sporcu 4 test giriyordu, ekranda "şu an 3" yazıyordu ve sebebi
// hiçbir yerde söylenmiyordu.
{
  const p = { yas: 15, boyCm: 170, tahminiEriskinBoyCm: 175, cinsiyet: 'e' };
  const r = sgdHesapla({ dikey_sicrama: 40, durarak_uzun_atlama: 190, karin_mekik_30sn: 22, flamingo_denge: 3 }, p);

  assert.strictEqual(r.girilenSayisi, 4, 'girilen olcum sayisi oldugu gibi bildirilmeli');
  assert.strictEqual(r.testSayisi, 3, 'normu olmayan olcum puana girmemeli');
  assert.strictEqual(r.puanaGirmeyen.length, 1, 'dusurulen olcum raporlanmali');
  assert.strictEqual(r.puanaGirmeyen[0].test, 'flamingo_denge');
  assert.strictEqual(r.puanaGirmeyen[0].sebep, 'norm_tablosu_yok');
  assert.ok(r.uyari.includes(FLAMINGO), 'kullaniciya HANGI olcumun dusurulduğu soylenmeli');

  // Puan ciksa BILE uyari devam etmeli; yoksa sporcu o testi bosuna yapar.
  const r2 = sgdHesapla(
    { dikey_sicrama: 40, durarak_uzun_atlama: 190, karin_mekik_30sn: 22, otur_uzan: 20, flamingo_denge: 3 }, p,
  );
  assert.ok(r2.sgd !== null, 'dort gecerli olcumle puan cikmali');
  assert.ok(r2.uyari && r2.uyari.includes(FLAMINGO), 'puan ciksa bile normsuz olcum bildirilmeli');

  // Gecersiz deger ayri sebeple isaretlenmeli
  const r3 = sgdHesapla({ dikey_sicrama: 'abc' }, p);
  assert.strictEqual(r3.puanaGirmeyen[0].sebep, 'gecersiz_deger');
}
console.log('OK — puana girmeyen olcum raporlaniyor');

// ── Form ile norm tablosu AYRIŞMAMALI ────────────────────────────────
// Bu, yukarıdaki hatanın KÖKÜ. Forma yeni bir test eklenip normu
// yazılmazsa sporcu boşuna ölçüm yapar; burada yakalanır.
{
  const { STANDART_TEST } = await import('../data/sportsCatalog.js');
  const formda = STANDART_TEST.alanlar.map((a) => a.key);
  const normsuz = formda.filter((k) => !(k in NORMS));

  // flamingo_denge BİLİNEN eksiklik: EUROFIT'te var ama elimizde kaynaklı
  // norm tablosu yok ve UYDURULMAYACAK. Kod artık bunu kullanıcıya söylüyor.
  // Liste bundan BÜYÜRSE test kırılır.
  assert.deepStrictEqual(
    normsuz.sort(), ['flamingo_denge'],
    'Formdaki bir teste norm eklenmemis. Sporcu o olcumu bosuna yapar.\n'
    + 'Ya NORMS tablosuna KAYNAKLI deger ekleyin ya da testi formdan cikarin.',
  );
}
console.log('OK — form/norm ayrismasi denetlendi');

// Eski "mekik_30sn" anahtarı yeni karın mekiğine eşlenir, puandan düşmez.
{
  const eski = sgdHesapla({ dikey_sicrama: 40, sinav_60sn: 25, mekik_30sn: 22, otur_uzan: 20 }, profil);
  const yeni = sgdHesapla({ dikey_sicrama: 40, sinav_60sn: 25, karin_mekik_30sn: 22, otur_uzan: 20 }, profil);
  assert.deepEqual(eski.detay.map((d) => d.yuzdelik), yeni.detay.map((d) => d.yuzdelik));
}

// ── Yaşı bilinmeyen sporcu: eskiden çocuk normuyla ölçülüp puanı şişiyordu ──
{
  const o = Object.fromEntries(Object.keys(NORMS).slice(0, MIN_TEST).map((t) => [t, NORMS[t].e.post[0]]));
  assert.strictEqual(sgdHesapla(o, { yas: 0, cinsiyet: 'e' }).sgd, null);
  assert.ok(Math.abs(sgdHesapla(o, { yas: 25, cinsiyet: 'e' }).sgd - 50) < 1, 'yetişkin ortalaması %50');
}

// Kullanıcıya kod adı (mac_sayisi) değil, ekrandaki ad gösterilir
{
  const { uyari } = sgdHesapla({ mac_sayisi: 5, top_calma: 3 }, { yas: 20, cinsiyet: 'e' });
  assert.ok(uyari.includes('Oynanan maç') && !/[a-z]_[a-z]/.test(uyari), uyari);
}
