// UÇTAN UCA SINAMA — 76 dal × (1 yetişkin + 1 çocuk) sahte sporcu, her dal ayrı ilde. YEREL emülatör; canlıya dokunmaz, gerçek para yok.
//   firebase emulators:exec --only auth,firestore --project demo-ysports "node --no-warnings --import ./ysports-mobile/scripts/sinamaYukle.mjs ysports-mobile/scripts/tamSinama.mjs"
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { addDoc, collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, limit, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where, writeBatch } from 'firebase/firestore';
import { SPORTS_CATALOG, testAlanlari } from '../src/data/sportsCatalog.js';
import { ILLER } from '../src/services/kartKurallari.js';
import { bransDegerlendir } from '../src/services/bransDegerlendirme.js';
import { NORMS, yuzdelik } from '../src/services/SgdService.js';
import { haftaBasi, ilerle, olc } from '../src/services/kocAjani.js';
import { temsilciDenetle } from '../src/services/temsilciDenetimi.js';
import { sponsorProfili } from '../src/services/sponsorGorunum.js';
import { yol } from '../src/services/sporcuYolu.js';
import { anlasmaDurumu, anlasmaOlustur, olayKimligi, olayOlustur } from '../src/services/odemeTakip.js';
import { ayOzeti, hizmetFaturasi, kaydet, odemePlani, tahsilat } from '../src/services/muhasebe.js';
import { denetle } from '../src/services/denetimAjani.js';
import { hukukKontrol } from '../src/services/hukukKapisi.js';
import { kocPuaniKaydet, sgdDogrula } from '../src/services/SgdSync.js';
import { kartiYansit, kaydiDuzelt } from '../src/services/SponsorKarti.js';
import { zincir } from './zincirBolumu.mjs';
import { tekliflerim, teklifYanitla, yatirimGeldi } from '../src/services/SponsorlukService.js';
import { gorevBirak, kulupTeklifleri, kurumOnayla, kurumOnayiKaldir, lisansSil, lisanslarim, satirTeklifi, soruGeriCek, teklifGeriCek } from '../src/services/GeriAlma.js';
import { onayBekliyorMu } from '../src/services/kurumKapsami.js';

const F = process.env.FIRESTORE_EMULATOR_HOST, A = process.env.FIREBASE_AUTH_EMULATOR_HOST;
if (!F || !A) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const [ev, kapi] = F.split(':'), ac = {};
const kim = (uid) => {
  if (!ac[uid]) {
    const db = getFirestore(initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, uid));
    connectFirestoreEmulator(db, ev, +kapi, { mockUserToken: uid === 'sahip' ? 'owner' : { sub: uid, user_id: uid, email: `${uid}@x.com`, email_verified: true } });
    ac[uid] = { db, auth: { currentUser: { uid } } };
  }
  return ac[uid];
};
const D = (uid, yol_) => doc(kim(uid).db, yol_), K = (uid, yol_) => collection(kim(uid).db, yol_);
const olarak = async (uid, is) => { globalThis.__gir(kim(uid)); return is(); };
const kur = (y, v) => setDoc(D('sahip', y), v);
let n = 0; const kaldi = [], bolum = {};
let B = '';
const ok = (ad, x) => { n++; bolum[B] ||= [0, 0]; bolum[B][x ? 0 : 1]++; if (!x) { kaldi.push(`${B}: ${ad}`); } return x; };
// Yük altında bağlantı gecikirse istemci "unavailable" der; yalnız o açık bağlantı hatasında yeniden denenir, yanlış sonuç yeniden denenmez.
let kopma = 0;
const agli = async (is) => { for (let i = 0; ; i++) try { return await is(); } catch (e) { if (e.code !== 'unavailable' || i === 9) throw e; kopma++; await new Promise((r) => setTimeout(r, 500)); } };
const izin = async (ad, is) => { try { const r = await agli(is); ok(ad, true); return r; } catch (e) { ok(`${ad} (${e.code || e.message})`, false); } };
const red = async (ad, is) => { try { await agli(is); ok(`${ad} ENGELLENMEDİ`, false); } catch (e) { ok(`${ad} (${e.message})`, e.code === 'permission-denied'); } };
const hepsi = async (l, f, grup = 12) => { for (let i = 0; i < l.length; i += grup) await Promise.all(l.slice(i, i + grup).map(f)); };
const bugun = new Date().toISOString().slice(0, 10), GUN = 864e5;

/* ─── Kişiler: her dal ayrı il; örnekler kullanıcıdan (Karate Samsun, Boks İstanbul) ─── */
const sabit = { Karate: 'Samsun', Boks: 'İstanbul' }, bos = ILLER.filter((x) => !Object.values(sabit).includes(x));
const DAL = SPORTS_CATALOG.map((s, i) => ({ s, i, il: sabit[s.name] || bos.shift(), a: `a${i}`, c: `c${i}`, t: `t${i}`, k: `k${i}`, f: `f${i}`, kulup: `${s.name} Kulübü ${i}` }));
B = 'Kurulum';
ok('76 dal, 76 ayrı il', DAL.length === 76 && new Set(DAL.map((d) => d.il)).size === 76);
await kur('admins/ad', { a: true });
await hepsi(DAL, async (d) => {
  await kur(`kulupler/${d.k}`, { kulupAdi: d.kulup, sehir: d.il, onayli: true });
  await kur(`ilTemsilcileri/${d.t}`, { il: d.il, onayli: true });
  await kur(`federasyonlar/${d.f}`, { sporDali: d.s.name, onayli: true });
});
for (const s of ['sp1', 'sp2']) await setDoc(D(s, `users/${s}`), { role: 'sponsor', isMinor: false, birthDate: '1980-01-01' });

/* ─── 1. Kayıt ve ölçüm ─── */
B = 'Kayıt';
await hepsi(DAL, async (d) => {
  const kart = { sehir: d.il, sporDali: d.s.name, kulup: d.kulup, cinsiyet: d.i % 2 ? 'Kadın' : 'Erkek', createdAt: serverTimestamp() };
  await izin(`${d.s.name} yetişkin kayıt`, () => setDoc(D(d.a, `users/${d.a}`), { role: 'sporcu', isMinor: false, birthDate: '2001-05-05', visibility: 'public', consentStatus: 'not_required' }));
  await izin(`${d.s.name} yetişkin kart`, () => setDoc(D(d.a, `sporcular/${d.a}`), { ...kart, ad: 'Deneme', soyad: d.s.name, fullName: `Deneme ${d.s.name}`, dogumYili: '2001', isMinor: false, visibility: 'public' }));
  const j = `AB${String(d.i).padStart(6, '0')}`, v = `v${d.i}`;
  await izin(`${d.s.name} çocuk kayıt`, () => setDoc(D(d.c, `users/${d.c}`), { role: 'sporcu', isMinor: true, birthDate: '2010-05-05', visibility: 'restricted', consentStatus: 'pending', consentToken: j }));
  await izin(`${d.s.name} çocuk kart`, () => setDoc(D(d.c, `sporcular/${d.c}`), { ...kart, ad: 'Çocuk', soyad: d.s.name, fullName: `Çocuk ${d.s.name}`, dogumYili: '2010', isMinor: true, visibility: 'restricted' }));
  await red(`${d.s.name} çocuk kendini herkese açamaz`, () => updateDoc(D(d.c, `sporcular/${d.c}`), { visibility: 'public' }));
  await izin(`${d.s.name} veli isteği`, () => setDoc(D(d.c, `parentalConsents/${j}`), { uid: d.c, role: 'sporcu', athleteName: 'Ç', athleteEmail: `${d.c}@x.com`, birthDate: '2010-05-05', parentEmail: `${v}@x.com`, status: 'pending', createdAt: serverTimestamp(), expiresAt: new Date(Date.now() + 5 * GUN) }));
  await red(`${d.s.name} çocuk kendi onayını veremez`, () => updateDoc(D(d.c, `parentalConsents/${j}`), { status: 'approved' }));
  await izin(`${d.s.name} veli onayı`, () => updateDoc(D(v, `parentalConsents/${j}`), { status: 'approved', parentName: 'V', parentTc: null, permissions: { aiAnaliz: true, videoYukleme: true }, approvedAt: serverTimestamp(), consentProof: { jetonKimligi: j, metinSurumleri: {}, onayZamani: serverTimestamp() } }));
  await izin(`${d.s.name} onay işlendi`, async () => { await updateDoc(D(d.c, `users/${d.c}`), { consentStatus: 'approved' }); await updateDoc(D(d.c, `sporcular/${d.c}`), { consentStatus: 'approved' }); });
});

B = 'Ölçüm';
const puansiz = [], dalPuani = {};
/** Dalın kendi alanları + izinli genel testler; ikinci ölçüm her alanda %5 daha iyi. */
const olcum = (s, r) => {
  const o = {};
  for (const a of s.alanlar) o[a.key] = a.birim === 'metin' ? 'deneme' : +((a.yon === 'dusuk' ? 60 : 40) * (a.yon === 'dusuk' ? 1 - r * 0.05 : 1 + r * 0.05)).toFixed(2);
  for (const a of testAlanlari(s.id)) { const m = NORMS[a.key]?.e.post[0] ?? 5; o[a.key] = +(m * (a.yon === 'dusuk' ? 1 - r * 0.05 : 1 + r * 0.05)).toFixed(2); }
  return o;
};
await hepsi(DAL, async (d) => {
  const once = olcum(d.s, 0), simdi = olcum(d.s, 1), kayit = (o, t) => ({ sporId: d.s.id, sporAdi: d.s.name, aile: d.s.aile, guven: d.s.guven, olcumler: o, dogrulama: 'beyan', createdAt: t });
  for (const u of [d.a, d.c]) {
    await izin(`${d.s.name} ölçüm yazıldı`, async () => { await addDoc(K(u, `sporcular/${u}/performans`), kayit(once, new Date(Date.now() - 30 * GUN))); await addDoc(K(u, `sporcular/${u}/performans`), kayit(simdi, serverTimestamp())); });
    await red(`${d.s.name} kendi puanını yazamaz`, () => updateDoc(D(u, `sporcular/${u}`), { sgdScore: 99 }));
  }
  const std = Object.fromEntries(testAlanlari(d.s.id).map((a) => [a.key, yuzdelik(a.key, simdi[a.key], 'e', 'post')]).filter(([, p]) => p !== null));
  const r = bransDegerlendir(d.s.id, { brans: Object.fromEntries(d.s.alanlar.map((a) => [a.key, { simdi: simdi[a.key], once: once[a.key] }])), standart: std });
  dalPuani[d.s.name] = r.puan;
  if (r.puan === null) puansiz.push(d.s.name);
  ok(`${d.s.name}: gelişen sporcunun dal puanı 50-100 arası (${r.puan}; ${r.notlar.join(' ')})`, r.puan !== null && r.puan >= 50 && r.puan <= 100);
});

/* ─── 2. İl temsilcisi ─── */
B = 'İl temsilcisi';
const genelPuansiz = [];
const ilSporculari = async (uid, il) => (await getDocs(query(K(uid, 'sporcular'), where('sehir', '==', il), limit(100)))).docs.map((x) => ({ id: x.id, ...x.data() }));
await hepsi(DAL, async (d) => {
  const l = await izin(`${d.il} listesi`, () => ilSporculari(d.t, d.il)) || [];
  ok(`${d.il}: yalnız kendi iki sporcusu`, l.length === 2 && l.every((x) => x.sehir === d.il));
  const o = DAL[(d.i + 1) % 76];
  await red(`${d.il} temsilcisi ${o.il} listesini okuyamaz`, () => ilSporculari(d.t, o.il));
  await red(`${d.il} temsilcisi ${o.il} sporcusuna puan veremez`, () => updateDoc(D(d.t, `sporcular/${o.a}`), { kocPuani: 5 }));
});
for (const d of DAL) await olarak(d.t, async () => {         // gerçek servis: SgdSync
  const r = await izin(`${d.s.name} ölçüm doğrulama`, () => sgdDogrula(d.a, d.t));
  await izin(`${d.s.name} çocuk ölçüm doğrulama`, () => sgdDogrula(d.c, d.t));
  await izin(`${d.s.name} yıldız`, () => kocPuaniKaydet(d.a, 4, d.t));
  const yeter = testAlanlari(d.s.id).filter((a) => NORMS[a.key]).length >= 4;
  if (!yeter) genelPuansiz.push(d.s.name);
  ok(`${d.s.name}: genel puan ${r?.sgd} (beklenen ${yeter ? 'sayı' : 'yok'})`, yeter ? r?.sgd > 50 && r.sgd <= 100 : r?.sgd === null);
});
await hepsi(DAL, async (d) => {
  const l = await ilSporculari(d.t, d.il), ham = { sporcular: l, adaylar: [], duyurular: [], kulup: 1 };
  // Üç hafta sonra bile: işini yapmış temsilciye "puan gecikti" denmez, doğrulama hedefi kapanmıştır (12 dalda genel puan çıkmaz).
  const sonra = temsilciDenetle({ sporcular: l.map((s) => ({ ...s, createdAt: Date.now() - 20 * GUN })), uid: d.t }).map((x) => x.kod);
  ok(`${d.s.name}: iş bitmişken haksız uyarı yok (${sonra})`, !sonra.length);
  ok(`${d.s.name}: doğrulama hedefi kapanır`, olc(ham, d.t, haftaBasi(bugun)).sayi.dogrula === 0);
  const p = ilerle(null, ham, d.t, d.il, bugun);
  ok(`${d.il}: haftalık görev planı var`, p.hedefler.length > 0);
  ok(`${d.il}: işini yapan temsilcide hata bulunmaz`, !temsilciDenetle({ sporcular: l, uid: d.t }).some((x) => x.seviye === 'hata'));
  // Verimsiz temsilci: aday bekletiyor, sporcu puansız, ölçümsüz onay vermiş
  const eski = Date.now() - 20 * GUN, kotu = temsilciDenetle({ uid: d.t, adaylar: [{ durum: 'bekliyor', createdAt: eski }], sporcular: l.map((s, i) => ({ ...s, createdAt: eski, ...(i ? { sgdScore: 80, sgdTestSayisi: 1 } : { sgdScore: null, sgdDogrulayan: null }) })) }).map((x) => x.kod);
  ok(`${d.il}: iş yapmayan temsilci yakalanır (${kotu})`, ['ADAY_GECIKTI', 'PUAN_GECIKTI', 'OLCUMSUZ_ONAY'].every((k) => kotu.includes(k)));
});

/* ─── 3. Federasyon ─── */
B = 'Federasyon';
await hepsi(DAL, async (d) => {
  const o = DAL[(d.i + 1) % 76], liste = (dal) => getDocs(query(K(d.f, 'sporcular'), where('sporDali', '==', dal), limit(500)));
  const l = await izin(`${d.s.name} listesi`, () => liste(d.s.name));
  ok(`${d.s.name}: yalnız kendi dalı`, l?.size === 2);
  await red(`${d.s.name} federasyonu ${o.s.name} listesini okuyamaz`, () => liste(o.s.name));
  await izin(`${d.s.name} lisans yazar`, () => updateDoc(D(d.f, `sporcular/${d.a}`), { lisansNo: `L-${d.i}` }));
  await izin(`${d.s.name} duyuru yapar`, () => addDoc(K(d.f, 'duyurular'), { text: 'Seçme günü. Katılmak isteyen Y SPORTS hesabını kendi açar.', fedUid: d.f, createdAt: serverTimestamp() }));
  await red(`${d.s.name} federasyonu sporcu adına hesap açamaz`, () => setDoc(D(d.f, `sporcular/yeni${d.i}`), { sporDali: d.s.name }));
});

/* ─── 4. Sponsor ne görür? ─── */
B = 'Sponsor erişimi';
{
  const d = DAL[0], r = doc(kim('sahip').db, `sporcular/${d.a}`), once = (await getDoc(r)).data();
  await setDoc(r, { sehir: ` ${once.sehir.toLocaleLowerCase('tr-TR')} `, sporDali: '' }, { merge: true });
  await setDoc(doc(kim('sahip').db, `users/${d.a}`), { sporDali: once.sporDali }, { merge: true });
  await olarak(d.a, () => izin('eski kaydın il ve branş yazımı düzelir', () => kaydiDuzelt(d.a)));
  const son = (await getDoc(r)).data();
  ok('düzelen kayıt eski hâliyle aynı', son.sehir === once.sehir && son.sporDali === once.sporDali);
  await setDoc(r, { sporDali: null, sehir: null }, { merge: true });
  await olarak(d.a, () => izin('branşı ve ili null olan kayıtta da sponsor kartı yazılır', () => kartiYansit(d.a)));
  await setDoc(r, { sporDali: once.sporDali, sehir: once.sehir }, { merge: true });
}
for (const d of DAL) await olarak(d.a, () => izin(`${d.s.name} sponsor kartı oluşur`, () => kartiYansit(d.a)));
for (const d of DAL) await olarak(d.c, async () => { await kartiYansit(d.c).catch(() => {}); });
const YASAK = ['sgdScore', 'sgdTestSayisi', 'kocPuani', 'kocNotu', 'kulup', 'dogumYili', 'birthDate', 'cinsiyet', 'lisansNo', 'telefon', 'email', 'kilo', 'boyCm'];
await hepsi(DAL, async (d) => {
  await red(`${d.s.name}: sponsor ham sporcu kaydını okuyamaz`, () => getDoc(D('sp1', `sporcular/${d.a}`)));
  await red(`${d.s.name}: sponsor ölçümleri okuyamaz`, () => getDocs(K('sp1', `sporcular/${d.a}/performans`)));
  await red(`${d.s.name}: sponsor çocuğun kaydını okuyamaz`, () => getDoc(D('sp1', `sporcular/${d.c}`)));
  await red(`${d.s.name}: sponsor hesap kaydını okuyamaz`, () => getDoc(D('sp1', `users/${d.a}`)));
  const k = await izin(`${d.s.name}: sponsor kartı görür`, () => getDoc(D('sp1', `sponsorKartlari/${d.a}`)));
  ok(`${d.s.name}: kartta yasak alan yok`, k?.exists() && !YASAK.some((y) => y in k.data()) && sponsorProfili(d.a, { ...k.data(), visibility: 'public', isMinor: false }).ad === `Deneme ${d.s.name}`);
  ok(`${d.s.name}: çocuğun sponsor kartı yok`, !(await getDoc(D('sahip', `sponsorKartlari/${d.c}`))).exists());
});
await red('sponsor bütün sporcuları listeleyemez', () => getDocs(query(K('sp1', 'sporcular'), where('visibility', '==', 'public'), limit(100))));
ok('sponsor 76 kartı listeler', (await izin('sponsor kart listesi', () => getDocs(query(K('sp1', 'sponsorKartlari'), limit(100)))))?.size === 76);
await red('sporcu karta puan ekleyemez', () => setDoc(D('a0', 'sponsorKartlari/a0'), { fullName: 'Deneme Futbol', sgdScore: 99 }));
await red('sporcu karta başka ad yazamaz', () => updateDoc(D('a0', 'sponsorKartlari/a0'), { fullName: 'Ünlü Sporcu' }));
await red('başkasının kartı yazılamaz', () => setDoc(D('a1', 'sponsorKartlari/a0'), { fullName: 'x' }));

/* ─── 5. Teklif → kabul → anlaşma → sahte Paycell → dağıtım ─── */
B = 'Teklif ve hukuk';
const teklifler = [];
await hepsi(DAL, async (d) => {
  const t = { sponsorAdi: d.i % 2 ? 'Akın Spor' : 'Rize Çay', miktar: '10000', sporDali: d.s.name, kulup: d.kulup, kulupUid: d.k, createdAt: serverTimestamp() };
  const r = await izin(`${d.s.name} teklif yazılır`, () => addDoc(K(d.k, 'sponsorTeklifleri'), { ...t, athleteId: d.a }));
  await red(`${d.s.name}: 18 yaş altına teklif kapalı`, () => addDoc(K(d.k, 'sponsorTeklifleri'), { ...t, athleteId: d.c }));
  await red(`${d.s.name}: kulüp sporcu yerine kabul edemez`, () => updateDoc(D(d.k, `sponsorTeklifleri/${r.id}`), { durum: 'kabul' }));
  await red(`${d.s.name}: başka kulüp teklifi göremez`, () => getDoc(D(DAL[(d.i + 1) % 76].k, `sponsorTeklifleri/${r.id}`)));
  teklifler[d.i] = { id: r.id, ...t, athleteId: d.a };
});
for (const d of DAL.slice(0, 8)) await olarak(d.a, async () => {  // gerçek kapı: avukat onayı yokken kabul durmalı
  let ad = ''; try { await teklifYanitla(teklifler[d.i], 'kabul'); } catch (e) { ad = e.name; }
  ok(`${d.s.name}: avukat onayı yokken kabul durur`, ad === 'HukukEngeli');
});
const TAM = { kucuk: false, sponsor: 'Akın Spor', metinUygun: true, lisansli: true, sponsorTemiz: true, sozlesmeTam: true };
ok('şartlar tamamsa anlaşma uygun', hukukKontrol('anlasma', TAM).sonuc === 'uygun');
for (const [k, v] of [['lisansli', false], ['sponsorTemiz', false], ['sozlesmeTam', false], ['kucuk', true], ['sponsor', 'Süper Bahis']]) ok(`anlaşma ${k} eksikken durur`, hukukKontrol('anlasma', { ...TAM, [k]: v }).sonuc !== 'uygun');
await hepsi(DAL, async (d) => {   // avukat onayı VARMIŞ gibi: yalnız deneme
  await izin(`${d.s.name} sporcu kabul eder`, () => updateDoc(D(d.a, `sponsorTeklifleri/${teklifler[d.i].id}`), { durum: 'kabul', duyuruIzni: true, yanitTarihi: serverTimestamp() }));
  await red(`${d.s.name}: sporcu parayı gelmiş gösteremez`, () => updateDoc(D(d.a, `sponsorTeklifleri/${teklifler[d.i].id}`), { yatirimGeldi: true }));
});
for (const d of DAL) await olarak('ad', () => izin(`${d.s.name} yatırım onayı ve duyuru`, () => yatirimGeldi({ ...teklifler[d.i], duyuruIzni: true, sporcuAdi: `Deneme ${d.s.name}` })));

B = 'Ödeme ve dağıtım';
/** SAHTE Paycell: gerçek bağlantı YOK. Her alıcı için ayrı işlem no döner; bildirimi iki kez yollar (gerçekte de olur). */
let isNo = 0;
const sahtePaycell = (alici, kurus, sonuc = 'BASARILI') => { const b = { islem: `PCDENEME${String(++isNo).padStart(6, '0')}`, alici, kurus, sonuc }; return [b, { ...b }]; };
const damga = { giren: 'ad', at: serverTimestamp() };
// VARSAYIM: gerçek oranları mali müşavir onaylar. Yalnız hesabın doğruluğunu denemek için.
const ayar = { onaylayan: 'DENEME', baslangic: '2026-01-01', turler: { hizmet: { belge: 'fatura', kdv: 2000, stopaj: 0 }, sponsorluk: { belge: 'sözleşme', kdv: 0, stopaj: 0 } } };
let defter = [], toplam = 0, platformKdv = 0; const anlasmalar = [], olaylar = [], cift = [];
const fis = async (f) => { defter = kaydet(defter, f); await izin(`defter ${f.anahtar}`, () => setDoc(D('ad', `defter/${encodeURIComponent(f.anahtar)}`), { ...f, ...damga })); };
for (const d of DAL) {
  const brut = 1000000 + d.i * 12345 + (d.i % 7), kulup = d.i % 5 ? d.kulup : '', temsilci = d.i % 9 ? `Temsilci ${d.il}` : '';
  const a = anlasmaOlustur({ sporcu: `Deneme ${d.s.name}`, sponsor: teklifler[d.i].sponsorAdi, federasyon: d.s.federasyon?.ad || `${d.s.name} federasyonu`, kulup, temsilci, brutKurus: brut, imza: bugun, kucuk: false }, bugun);
  a.id = `an${d.i}`; const { id, ...yaz } = a;
  await izin(`${d.s.name} anlaşma`, () => setDoc(D('ad', `anlasmalar/${id}`), { ...yaz, ...damga }));
  anlasmalar.push(a); toplam += brut;
  const plan = odemePlani({ brutKurus: brut, tarih: bugun, ayar, alicilar: { sporcu: { tur: 'sponsorluk' }, platform: { tur: 'hizmet' }, federasyon: { tur: 'hizmet' }, ...(kulup && { kulup: { tur: 'hizmet' } }), ...(temsilci && { temsilci: { tur: 'hizmet' } }) } });
  ok(`${d.s.name}: paylar bedele kuruşu kuruşuna eşit`, plan.kalemler.reduce((t, k) => t + k.brut, 0) === brut);
  const olay = async (v) => {
    const o = olayOlustur(a, olaylar, { tarih: bugun, ...v }, bugun), kimlik = olayKimligi(o, olaylar);
    await izin(`${d.s.name} ${v.tur} ${v.alici || ''}`, () => setDoc(D('ad', `anlasmaOlaylari/${kimlik}`), { ...o, ...damga }));
    olaylar.push({ ...o, id: kimlik }); return [kimlik, o];
  };
  const p = plan.kalemler.find((k) => k.alici === 'platform'); platformKdv += p.kdv;
  await olay({ tur: 'fatura', belgeNo: `YSP${String(d.i + 1).padStart(4, '0')}`, kdvKurus: p.kdv });
  await fis(hizmetFaturasi({ belgeNo: `YSP${String(d.i + 1).padStart(4, '0')}`, tarih: bugun, matrah: p.brut, kdvKurus: p.kdv, alici: a.sponsor }));
  for (const k of plan.kalemler) {
    const bildirim = sahtePaycell(k.alici, k.net);
    const [kimlik, o] = await olay({ tur: 'odeme', alici: k.alici, belgeNo: bildirim[0].islem, kurus: bildirim[0].kurus, kesintiKurus: k.stopaj, kdvKurus: k.kdv });
    let ikinci = ''; try { olayOlustur(a, olaylar, { tur: 'odeme', alici: k.alici, tarih: bugun, belgeNo: bildirim[1].islem, kurus: k.net, kesintiKurus: k.stopaj, kdvKurus: k.kdv }, bugun); } catch (e) { ikinci = e.message; }
    ok(`${d.s.name}: tekrar gelen bildirim sayılmaz`, /zaten kayıtlı/.test(ikinci));
    if (d.i < 10) cift.push([kimlik, o]);
    if (k.alici === 'platform') await fis(tahsilat({ bankaNo: bildirim[0].islem, tarih: bugun, kurus: k.net }));
  }
  ok(`${d.s.name}: herkes payını aldı`, anlasmaDurumu(a, olaylar, bugun).kalemler.every((k) => k.kalan === 0));
}
// İki yönetici (ya da iki bildirim) aynı anda yazarsa: veritabanı ikinciyi reddetmeli
for (const [kimlik, o] of cift) await red('aynı dekont veritabanına ikinci kez yazılamaz', () => setDoc(D('ad', `anlasmaOlaylari/${kimlik}`), { ...o, ...damga }));
await red('anlaşma sonradan değiştirilemez', () => updateDoc(D('ad', 'anlasmalar/an0'), { brutKurus: 1 }));
await red('ödeme kaydı silinemez/değişmez', () => updateDoc(D('ad', `anlasmaOlaylari/${cift[0][0]}`), { kurus: 1 }));
for (const u of ['sp1', 'a0', 't0', 'f0', 'k0']) { await red(`${u} muhasebeyi göremez`, () => getDocs(query(K(u, 'defter'), limit(1)))); await red(`${u} anlaşmaları göremez`, () => getDocs(query(K(u, 'anlasmalar'), limit(1)))); }
const od = olaylar.filter((o) => o.tur === 'odeme');
ok('dağıtılan toplam = sponsorluk bedelleri', od.reduce((t, o) => t + o.kurus + o.kesintiKurus - o.kdvKurus, 0) === toplam);
const oz = ayOzeti(defter, bugun.slice(0, 7));
ok('defterde borç = alacak', defter.every((f) => f.satirlar.reduce((t, s) => t + s.borc - s.alacak, 0) === 0));
ok(`defterdeki KDV = faturalardaki KDV (${JSON.stringify(oz).slice(0, 200)})`, defter.flatMap((f) => f.satirlar).filter((s) => s.hesap === '391').reduce((t, s) => t + s.alacak, 0) === platformKdv);
let hataliOdeme = 0; for (const v of [{ kurus: 99999999 }, { kurus: 0 }, { belgeNo: '' }]) try { olayOlustur({ ...anlasmalar[0], id: 'yeni' }, [], { tur: 'odeme', alici: 'sporcu', tarih: bugun, belgeNo: 'X', kurus: 1, kesintiKurus: 0, kdvKurus: 0, ...v }, bugun); } catch { hataliOdeme++; }
ok('fazla, sıfır ve dekontsuz ödeme reddedilir', hataliOdeme === 3);

B = 'Muhasebe denetçisi';
const D0 = { defter: defter.map((f) => ({ ...f, giris: bugun })), anlasmalar, olaylar, bugun };
const hatalar = (v) => [...new Set(denetle(v).filter((b) => b.seviye === 'hata' && b.kod !== 'METIN_ESKI').map((b) => b.kod))];
ok(`temiz kayıtta yanlış alarm yok (${hatalar(D0)})`, hatalar(D0).filter((k) => !/^BANKA/.test(k)).length === 0);
ok('eksik fatura yakalanır', hatalar({ ...D0, defter: D0.defter.filter((f) => f.belgeNo !== 'YSP0003') }).includes('FATURA_DEFTERDE_YOK'));
ok('iki kez girilen kayıt yakalanır', hatalar({ ...D0, defter: [...D0.defter, D0.defter[0]] }).includes('MUKERRER'));
ok('bozuk kayıt yakalanır', hatalar({ ...D0, defter: D0.defter.map((f, i) => (i ? f : { ...f, satirlar: [{ hesap: '102', borc: 5, alacak: 0 }] })) }).includes('DENGE'));
ok('fazla ödeme yakalanır', hatalar({ ...D0, olaylar: [...olaylar, { ...od[0], id: 'z', belgeNo: 'ZZ' }] }).includes('FAZLA_ODEME'));
ok('geciken bildirim yakalanır', hatalar({ ...D0, bugun: new Date(Date.now() + 12 * GUN).toISOString().slice(0, 10) }).includes('GECIKEN_IS'));

B = 'Sporcunun yolu';
for (const d of DAL) {
  const s = (await getDoc(D(d.a, `sporcular/${d.a}`))).data(), c = (await getDoc(D(d.c, `sporcular/${d.c}`))).data();
  const y = yol({ sporcu: s, olcum: 9, imzali: true, teklif: 'odendi' });
  ok(`${d.s.name}: ödemesi gelen sporcuda bekleyen sponsorluk adımı yok (${y.siradaki.kod})`, !['sponsor', 'teklif', 'odeme'].includes(y.siradaki.kod));
  ok(`${d.s.name}: doğrulanan sporcu sözleşme adımına geçer`, yol({ sporcu: s, olcum: 9, imzali: false, teklif: 'yok' }).siradaki.kod === 'sozlesme');
  ok(`${d.s.name}: çocukta sponsorluk kapalı`, yol({ sporcu: c }).adimlar.filter((a) => a.durum === 'kapali').length > 0);
}

await zincir({ DAL, D, K, izin, red, ok, hepsi, olarak, kur, bugun, agli, bolum: (x) => { B = x; } }).catch((e) => ok(`zincir yarıda kaldı: ${e.stack}`, false));
/* ─── Geri alma: kişi ve yönetici kendi işini geri alır, başkasınınkini alamaz ─── */
B = 'Geri alma';
await kur('kulupler/gk', { kulupAdi: 'Geri Kulübü', sehir: 'Rize', onayli: true }); await kur('kulupler/gk2', { kulupAdi: 'Öteki', sehir: 'Rize', onayli: true });
await kur('ilTemsilcileri/gt', { il: 'Rize', onayli: true, onaylayan: 'ad' }); await kur('federasyonlar/gf', { sporDali: 'Judo', onayli: true, lisansSayisi: 2 }); await kur('federasyonlar/gf2', { sporDali: 'Judo', onayli: true });
await kur('users/gs', { role: 'sporcu', isMinor: false, birthDate: '2000-01-01' }); await kur('sporcular/gs', { fullName: 'Geri Sporcu', isMinor: false, visibility: 'public', kulup: 'Geri Kulübü', sehir: 'Rize', il: 'Rize', sporDali: 'Judo' });
const gTeklif = async (ad, ayniKimlik) => {   // panelin yazdığı gibi iki kayıt tek pakette; eski sürümde kimlikler farklıydı
  const t = doc(K('gk', 'sponsorTeklifleri')), b = writeBatch(kim('gk').db), v = { sponsorAdi: ad, miktar: '100', sporDali: 'Judo', createdAt: serverTimestamp() };
  b.set(t, { ...v, kulup: 'Geri Kulübü', kulupUid: 'gk', athleteId: 'gs' }); b.set(ayniKimlik ? D('gk', `kulupler/gk/sponsorlar/${t.id}`) : doc(K('gk', 'kulupler/gk/sponsorlar')), v);
  await b.commit(); return t.id;
};
const satirlar = async () => { const s = await getDocs(K('gk', 'kulupler/gk/sponsorlar')), t = await olarak('gk', () => kulupTeklifleri('gk')); return s.docs.map((d) => ({ ...d.data(), id: d.id })).map((x) => ({ ...x, teklif: satirTeklifi(x, t) })); };
const yeniT = await gTeklif('Yeni Firma', true), eskiT = await gTeklif('Eski Firma', false), kabulT = await gTeklif('Kabul Firma', true);
let gl = await satirlar(); const satir = (ad) => gl.find((x) => x.sponsorAdi === ad);
ok('satır kendi teklifini bulur (yeni ve eski kayıt)', satir('Yeni Firma').teklif?.id === yeniT && satir('Eski Firma').teklif?.id === eskiT);
await izin('sporcu birini kabul eder', () => updateDoc(D('gs', `sponsorTeklifleri/${kabulT}`), { durum: 'kabul', duyuruIzni: false, yanitTarihi: serverTimestamp() }));
await olarak('gk2', () => red('başka kulüp teklifi geri çekemez', () => teklifGeriCek('gk2', { id: 'x' }, { id: yeniT })));
for (const ad of ['Yeni Firma', 'Eski Firma']) await olarak('gk', () => izin(`${ad}: kulüp yanıtsız teklifi geri çeker`, () => teklifGeriCek('gk', satir(ad), satir(ad).teklif)));
await olarak('gk', () => red('kabul edilen teklif geri çekilemez', () => teklifGeriCek('gk', satir('Kabul Firma'), satir('Kabul Firma').teklif)));
gl = await satirlar(); ok('geri çekilen iki yerden de kalkar, reddedilen işlem yarım kalmaz', gl.length === 1 && gl[0].teklif?.id === kabulT);
ok('geri çekilen teklif sporcuda da görünmez', (await olarak('gs', () => tekliflerim('gs'))).map((t) => t.id).join() === kabulT);

const gSoru = await addDoc(K('sp1', 'destekSorulari'), { uid: 'sp1', soru: 'Sponsorluk talebi', rol: 'sponsor', createdAt: serverTimestamp() });
await olarak('sp2', () => red('başkasının talebi geri çekilemez', () => soruGeriCek(gSoru.id)));
await olarak('sp1', () => izin('sponsor kendi talebini geri çeker', () => soruGeriCek(gSoru.id)));
ok('geri çekilen talep yöneticide görünmez', !(await getDocs(K('ad', 'destekSorulari'))).docs.some((d) => d.id === gSoru.id));

const lis = (no) => addDoc(K('gf', 'lisanslar'), { fedUid: 'gf', sporcuAdi: 'A', lisansNo: no, createdAt: serverTimestamp() }); const l1 = await lis('1'); await lis('2');
await olarak('gf2', () => red('başka federasyon lisansı silemez', () => lisansSil('gf2', l1.id)));
await olarak('gf', () => izin('federasyon yanlış lisansı siler', () => lisansSil('gf', l1.id)));
ok('lisans listesi ve sayısı güncel', (await olarak('gf', () => lisanslarim('gf'))).map((l) => l.lisansNo).join() === '2' && (await getDoc(D('gf', 'federasyonlar/gf'))).data().lisansSayisi === 1);

const ilSorgu = () => getDocs(query(K('gt', 'sporcular'), where('il', '==', 'Rize'), limit(200)));
await izin('temsilci ilindeki sporcuyu görür', ilSorgu);
await olarak('gt', () => izin('temsilci görevi bırakır', () => gorevBirak('gt')));
await red('görevi bırakan artık sporcuları göremez', ilSorgu);
await red('bırakan kendini yeniden onaylayamaz', () => updateDoc(D('gt', 'ilTemsilcileri/gt'), { il: 'Rize', onayli: true }));
const gt = async () => (await getDoc(D('ad', 'ilTemsilcileri/gt'))).data();
ok('bırakan hesap bekleyen iş sayılmaz', !onayBekliyorMu(await gt()));
await izin('fikrini değiştirip ilini yazar', () => updateDoc(D('gt', 'ilTemsilcileri/gt'), { il: 'Rize', onayli: false })); ok('yeniden başvuran bekleyenlere düşer', onayBekliyorMu(await gt()));
await olarak('ad', () => izin('yönetici yeniden onaylar', () => kurumOnayla(D('ad', 'ilTemsilcileri/gt'), 'ad'))); await izin('onaylanan yeniden görür', ilSorgu);
await olarak('gk', () => red('kulüp başkasının onayını kaldıramaz', () => kurumOnayiKaldir(D('gk', 'ilTemsilcileri/gt'), 'gk')));
await olarak('ad', () => izin('yönetici onayı geri alır', () => kurumOnayiKaldir(D('ad', 'ilTemsilcileri/gt'), 'ad'))); await red('onayı kaldırılan göremez', ilSorgu);
ok('onayı kaldırılan her gün uyarı vermez', !onayBekliyorMu(await gt()));

/* ─── 6. 100 kişi aynı anda ─── */
B = '100 kişi aynı anda';
const N = +(process.env.KISI || 100), oturum = Array.from({ length: N }, (_, i) => {
  const app = initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, `y${i}`), auth = getAuth(app), db = getFirestore(app);
  connectAuthEmulator(auth, `http://${A}`, { disableWarnings: true }); connectFirestoreEmulator(db, ev, +kapi);
  return { auth, db, posta: `yuk${i}@x.com`, d: DAL[i % 76] };
});
const sureler = {};
const yuk = async (ad, is) => {
  const l = [], t0 = performance.now();
  const r = await Promise.allSettled(oturum.map(async (o) => { const t = performance.now(); await Promise.race([is(o), new Promise((_, x) => setTimeout(() => x(new Error('30 saniyede bitmedi')), 30000))]); l.push(performance.now() - t); }));
  const h = r.filter((x) => x.status === 'rejected'); l.sort((a, b) => a - b);
  sureler[ad] = { hata: h.length, ortanca: Math.round(l[l.length >> 1]), yuzde95: Math.round(l[Math.floor(l.length * 0.95)]), toplam: Math.round(performance.now() - t0) };
  ok(`${ad}: ${N} kişinin hepsi başardı (${h.length} hata: ${h[0]?.reason?.message || ''})`, !h.length);
};
await yuk('hesap açma', async (o) => { o.uid = (await createUserWithEmailAndPassword(o.auth, o.posta, 'deneme1234')).user.uid; await setDoc(doc(o.db, `users/${o.uid}`), { role: 'sporcu', isMinor: false, birthDate: '2000-01-01', visibility: 'public', consentStatus: 'not_required' }); });
await yuk('kart oluşturma', (o) => setDoc(doc(o.db, `sporcular/${o.uid}`), { fullName: 'Yük', sporDali: o.d.s.name, sehir: o.d.il, isMinor: false, visibility: 'public', createdAt: serverTimestamp() }));
await yuk('giriş yapma', (o) => signInWithEmailAndPassword(o.auth, o.posta, 'deneme1234'));
await yuk('ana sayfa ve listeler', (o) => Promise.all([getDoc(doc(o.db, `users/${o.uid}`)), getDoc(doc(o.db, `sporcular/${o.uid}`)),
  getDocs(query(collection(o.db, 'sporcular'), where('sporDali', '==', o.d.s.name), where('visibility', '==', 'public'), limit(50))), getDocs(query(collection(o.db, 'duyurular'), limit(50)))]));
await yuk('ölçüm kaydetme', (o) => addDoc(collection(o.db, `sporcular/${o.uid}/performans`), { sporAdi: o.d.s.name, olcumler: { dikey_sicrama: 40 }, createdAt: serverTimestamp() }));
let yazilan = 0; await hepsi(oturum, async (o) => { const s = await getDocs(collection(o.db, `sporcular/${o.uid}/performans`)); yazilan += s.size; });
ok(`hiçbir kayıt kaybolmadı ya da iki kez yazılmadı (${yazilan}/${N})`, yazilan === N);

for (const [b, [g, k]] of Object.entries(bolum)) console.log(`BOLUM ${b}: ${g} geçti, ${k} kaldı`);
for (const [a, s] of Object.entries(sureler)) console.log(`SURE ${a}: ortanca ${s.ortanca} ms, %95 ${s.yuzde95} ms, hepsi ${s.toplam} ms, hata ${s.hata}`);
console.log('DAL PUANI YOK:', puansiz.join(', ') || '-'); console.log('GENEL PUAN YOK (4 genel test tanımlı değil):', genelPuansiz.join(', ') || '-');
console.log('BEDEL', toplam, 'KDV', platformKdv, 'ÖDEME', od.length);
for (const k of kaldi.slice(0, +(process.env.GOSTER || 40))) console.log('KALDI', k);
if (kopma) console.log('BAĞLANTI yeniden denendi:', kopma);
console.log(`${n - kaldi.length}/${n} geçti`);
process.exit(kaldi.length ? 1 : 0);
