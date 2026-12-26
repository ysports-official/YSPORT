// Y SPORTS — panel izin testi (CANLI Firebase, test hesaplarıyla)
//
// Her rol için test hesabı açar (yoksa), panellerin yaptığı sorguları O ROLÜN
// gözünden çalıştırır ve "izin verilmeli / reddedilmeli" beklentisiyle karşılaştırır.
// Kurum onayını (onayli=true) yönetici gibi verebilmek için firebase-tools'un
// yerel oturum anahtarını kullanır (yalnızca kurulum adımında).
//
// Çalıştır: node scripts/panelIzinTesti.mjs <şifre-dosyası>
//   şifre dosyası yoksa oluşturulur (repo DIŞINDA tutun).
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  getFirestore, doc, setDoc, getDoc, getDocs, addDoc, updateDoc, collection, query, where, limit, serverTimestamp,
} from 'firebase/firestore';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { randomBytes } from 'node:crypto';

const PROJE = 'ysports-31e37';
const app = initializeApp({
  apiKey: 'AIzaSyD-6fZ_7ZS3cnS--VGcib_f6n_S2wG5QVw',
  authDomain: 'ysports-31e37.firebaseapp.com',
  projectId: PROJE,
  storageBucket: 'ysports-31e37.firebasestorage.app',
});
const auth = getAuth(app);
const db = getFirestore(app);

const SIFRE_DOSYASI = process.argv[2];
if (!SIFRE_DOSYASI) { console.error('şifre dosyası yolu gerekli'); process.exit(2); }
const sifreler = existsSync(SIFRE_DOSYASI) ? JSON.parse(readFileSync(SIFRE_DOSYASI, 'utf8')) : {};

const HESAPLAR = [
  { k: 'sporcu',        role: 'sporcu',     ad: 'Test Sporcu',      dogum: '2000-05-10', il: 'Samsun' },
  { k: 'sporcu2',       role: 'sporcu',     ad: 'Test Sporcu İki',  dogum: '1999-03-03', il: 'İzmir' },
  { k: 'kulup',         role: 'kulup',      ad: 'YS Test Kulübü',   dogum: '1990-01-01', il: 'Samsun', onayli: true },
  { k: 'kulupOnaysiz',  role: 'kulup',      ad: 'Onaysız Kulüp',    dogum: '1990-01-01', il: 'Samsun', onayli: false },
  { k: 'federasyon',    role: 'federasyon', ad: 'Test Güreş Fed.',  dogum: '1985-01-01', il: 'Ankara', onayli: true },
  { k: 'temsilci',      role: 'temsilci',   ad: 'Samsun Test Tems.',dogum: '1980-01-01', il: 'Samsun', onayli: true },
  { k: 'izleyici',      role: 'izleyici',   ad: 'Test İzleyici',    dogum: '1995-01-01', il: 'İstanbul' },
];
const KOL = { sporcu: 'sporcular', kulup: 'kulupler', federasyon: 'federasyonlar', temsilci: 'ilTemsilcileri' };
const eposta = (k) => `ysports.${k.toLowerCase()}@ysports.test`;

// ── yönetici anahtarı (firebase-tools oturumu) ──
function sahipAnahtari() {
  const j = JSON.parse(readFileSync(`${homedir()}/.config/configstore/firebase-tools.json`, 'utf8'));
  if (Date.now() > j.tokens.expires_at - 60_000) throw new Error('firebase-tools anahtarı süresi dolmuş: `npx firebase-tools projects:list` ile yenileyin');
  return j.tokens.access_token;
}
async function sahipYaz(yol, alanlar) {
  const fields = Object.fromEntries(Object.entries(alanlar).map(([k, v]) => [k, typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) }]));
  const mask = Object.keys(alanlar).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJE}/databases/(default)/documents/${yol}?${mask}`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${sahipAnahtari()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error(`sahipYaz ${yol}: ${r.status} ${await r.text()}`);
}

// ── 1) hesapları aç / giriş yap ──
const uid = {};
for (const h of HESAPLAR) {
  const e = eposta(h.k);
  sifreler[h.k] ??= randomBytes(9).toString('base64url');
  let cred;
  try { cred = await signInWithEmailAndPassword(auth, e, sifreler[h.k]); }
  catch { cred = await createUserWithEmailAndPassword(auth, e, sifreler[h.k]); }
  uid[h.k] = cred.user.uid;
  // Uygulamanın kayıtta yazdığının aynısı (AuthService.hesapProfiliniAc), istemci kurallarıyla
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid, email: e, fullName: h.ad, role: h.role, birthDate: h.dogum, ulke: 'TR',
    isMinor: false, consentStatus: 'not_required', visibility: 'public', sehir: h.il, test: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  if (KOL[h.role]) {
    await setDoc(doc(db, KOL[h.role], cred.user.uid), {
      uid: cred.user.uid, fullName: h.ad, isMinor: false, visibility: 'public', il: h.il, test: true,
      ...(h.role === 'sporcu' ? { ad: h.ad.split(' ')[0], soyad: 'Test', sehir: h.il, sporDali: 'Güreş', kulup: 'YS Test Kulübü' } : {}),
      ...(h.role === 'kulup' ? { kulupAdi: h.ad } : {}),
      ...(h.role === 'federasyon' ? { sporDali: 'Güreş', onayli: false } : {}),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }
  await signOut(auth);
}
writeFileSync(SIFRE_DOSYASI, JSON.stringify(sifreler, null, 2));
for (const h of HESAPLAR) if (KOL[h.role] && h.role !== 'sporcu') await sahipYaz(`${KOL[h.role]}/${uid[h.k]}`, { onayli: !!h.onayli });

// ── 2) izin matrisi ──
const sonuc = [];
async function dene(kim, ad, beklenen, fn) {
  await signInWithEmailAndPassword(auth, eposta(kim), sifreler[kim]);
  let gercek, not = '';
  try { const r = await fn(); gercek = 'izin'; if (typeof r === 'number') not = `${r} kayıt`; }
  catch (e) { gercek = e.code === 'permission-denied' ? 'red' : 'hata'; not = e.code || e.message; }
  await signOut(auth);
  sonuc.push({ kim, ad, beklenen, gercek, ok: beklenen === gercek, not });
}
const say = async (q) => (await getDocs(q)).size;
const S = uid.sporcu, S2 = uid.sporcu2;

// Sporcu
await dene('sporcu', 'kendi kartını okur', 'izin', () => getDoc(doc(db, 'sporcular', S)).then(() => 1));
await dene('sporcu', 'kendi sosyal hesabını yazar', 'izin', () => setDoc(doc(db, 'sporcular', S), { sosyal: { instagram: 'test.sporcu' } }, { merge: true }));
await dene('sporcu', 'kendi hesabını "doğrulandı" yapamaz', 'red', () => setDoc(doc(db, 'sporcular', S), { sosyalDogrulama: { instagram: true } }, { merge: true }));
await dene('sporcu', 'SGD puanını kendi yazamaz', 'red', () => setDoc(doc(db, 'sporcular', S), { sgdScore: 99 }, { merge: true }));
await dene('sporcu', 'başka sporcunun kartını değiştiremez', 'red', () => setDoc(doc(db, 'sporcular', S2), { sehir: 'X' }, { merge: true }));
await dene('sporcu', 'tüm sözleşmeleri listeleyemez', 'red', () => say(collection(db, 'sozlesmeler')));
await dene('sporcu', 'kendi sözleşmelerini listeler', 'izin', () => say(query(collection(db, 'sozlesmeler'), where('athleteId', '==', S))));
await dene('sporcu', 'tüm sponsor tekliflerini listeleyemez', 'red', () => say(collection(db, 'sponsorTeklifleri')));
await dene('sporcu', 'kendi tekliflerini listeler', 'izin', () => say(query(collection(db, 'sponsorTeklifleri'), where('athleteId', '==', S))));
await dene('sporcu', 'tüm eşleşmeleri listeleyemez', 'red', () => say(collection(db, 'matches')));
await dene('sporcu', 'kendi rolünü yönetici yapamaz', 'red', () => setDoc(doc(db, 'users', S), { role: 'admin' }, { merge: true }));
await dene('sporcu', 'kendini yönetici yapamaz', 'red', () => setDoc(doc(db, 'admins', S), { x: 1 }));

// Kulüp (onaylı)
await dene('kulup', 'kendi kulüp kaydını okur', 'izin', () => getDoc(doc(db, 'kulupler', uid.kulup)).then(() => 1));
await dene('kulup', 'kulübünün sporcularını listeler', 'izin', () => say(query(collection(db, 'sporcular'), where('kulup', '==', 'YS Test Kulübü'))));
await dene('kulup', 'sponsorlar alt listesini okur', 'izin', () => say(collection(db, 'kulupler', uid.kulup, 'sponsorlar')));
await dene('kulup', 'takvim alt listesini okur', 'izin', () => say(collection(db, 'kulupler', uid.kulup, 'takvim')));
await dene('kulup', 'haberleri okur', 'izin', () => say(query(collection(db, 'haberler'), where('kulup', '==', 'YS Test Kulübü'))));
await dene('kulup', 'sponsor teklifi oluşturur', 'izin', () => addDoc(collection(db, 'sponsorTeklifleri'), { athleteId: S, kulupUid: uid.kulup, sponsorAdi: 'TEST', miktar: 1, test: true }));
await dene('kulup', 'panelden sporcu adayı ekler (pendingAthletes)', 'izin', () => addDoc(collection(db, 'pendingAthletes'), { ad: 'Elle', soyad: 'Eklenen', sporDali: 'Güreş', test: true }));
await dene('kulup', 'sporcuyu herkese açık yapamaz', 'red', () => setDoc(doc(db, 'sporcular', S), { visibility: 'restricted' }, { merge: true }));
await dene('kulup', 'onaylayan alanını değiştiremez', 'red', () => setDoc(doc(db, 'kulupler', uid.kulup), { onaylayan: 'ben' + Date.now() }, { merge: true }));
await dene('kulupOnaysiz', 'kendini onaylayamaz', 'red', () => setDoc(doc(db, 'kulupler', uid.kulupOnaysiz), { onayli: true }, { merge: true }));
await dene('kulup', 'kendi onayını geri alamaz/oynayamaz', 'red', () => setDoc(doc(db, 'kulupler', uid.kulup), { onayli: false }, { merge: true }));
await dene('kulup', 'sosyal hesabı doğrulayabilir', 'izin', () => setDoc(doc(db, 'sporcular', S), { sosyalDogrulama: { instagram: true } }, { merge: true }));

// Onaysız kulüp
await dene('kulupOnaysiz', 'sporcuları toplu listeleyemez (yalnız public)', 'red', () => say(query(collection(db, 'sporcular'), where('kulup', '==', 'YS Test Kulübü'))));
await dene('kulupOnaysiz', 'sosyal hesap doğrulayamaz', 'red', () => setDoc(doc(db, 'sporcular', S), { sosyalDogrulama: { tiktok: true } }, { merge: true }));

// Federasyon
await dene('federasyon', 'kendi kaydını okur', 'izin', () => getDoc(doc(db, 'federasyonlar', uid.federasyon)).then(() => 1));
await dene('federasyon', 'süzgeçsiz sporcu listesi alamaz', 'red', () => say(collection(db, 'sporcular')));
await dene('federasyon', 'duyurularını listeler', 'izin', () => say(query(collection(db, 'duyurular'), where('fedUid', '==', uid.federasyon))));
await dene('federasyon', 'onay bekleyenleri listeler', 'izin', () => say(query(collection(db, 'sporcular'), where('sporDali', '==', 'Güreş'), where('onayDurumu', '==', 'bekliyor'))));
await dene('federasyon', 'lisans kaydı ekler', 'izin', () => addDoc(collection(db, 'lisanslar'), { fedUid: uid.federasyon, sporcuId: S, test: true }));
await dene('federasyon', 'duyuru yayınlar', 'izin', () => addDoc(collection(db, 'duyurular'), { fedUid: uid.federasyon, baslik: 'TEST', test: true }));

// İl temsilcisi
await dene('temsilci', 'kendi kaydını okur', 'izin', () => getDoc(doc(db, 'ilTemsilcileri', uid.temsilci)).then(() => 1));
await dene('temsilci', 'ilindeki sporcuları (il) listeler', 'izin', () => say(query(collection(db, 'sporcular'), where('il', '==', 'Samsun'), limit(500))));
await dene('temsilci', 'ilindeki sporcuları (sehir) listeler', 'izin', () => say(query(collection(db, 'sporcular'), where('sehir', '==', 'Samsun'), limit(100))));
await dene('temsilci', 'ilindeki kulüpleri listeler', 'izin', () => say(query(collection(db, 'kulupler'), where('il', '==', 'Samsun'), limit(500))));
await dene('temsilci', 'bekleyen sporcuları listeler', 'izin', () => say(query(collection(db, 'pendingAthletes'), where('il', '==', 'Samsun'))));
await dene('temsilci', 'SGD doğrular', 'izin', () => setDoc(doc(db, 'sporcular', S), { sgdDogrulayan: uid.temsilci }, { merge: true }));
await dene('temsilci', 'sosyal hesabı doğrular', 'izin', () => setDoc(doc(db, 'sporcular', S), { sosyalDogrulama: { instagram: true } }, { merge: true }));

// İzleyici
await dene('izleyici', 'herkese açık sporcuları listeler', 'izin', () => say(query(collection(db, 'sporcular'), where('visibility', '==', 'public'), limit(50))));
await dene('izleyici', 'süzgeçsiz sporcu listesi alamaz', 'red', () => say(query(collection(db, 'sporcular'), limit(50))));
await dene('izleyici', 'sporcu kartına yazamaz', 'red', () => setDoc(doc(db, 'sporcular', S), { sehir: 'X' }, { merge: true }));
await dene('izleyici', 'video yükleme kaydı açamaz', 'red', () => addDoc(collection(db, 'sporcular', S, 'videolar'), { url: 'x' }));

// Temizlik: deneme amaçlı sosyal/doğrulama alanlarını sıfırla
await signInWithEmailAndPassword(auth, eposta('temsilci'), sifreler.temsilci);
await setDoc(doc(db, 'sporcular', S), { sosyalDogrulama: {} }, { merge: true }).catch(() => {});
await signOut(auth);

const bas = sonuc.filter((r) => r.ok).length;
for (const r of sonuc) console.log(`${r.ok ? 'PASS' : 'FAIL'} [${r.kim}] ${r.ad} — beklenen ${r.beklenen}, gelen ${r.gercek}${r.not ? ' (' + r.not + ')' : ''}`);
console.log(`\n${bas}/${sonuc.length} geçti`);
writeFileSync(new URL('./panelIzinSonucu.json', import.meta.url), JSON.stringify(sonuc, null, 2));
process.exit(bas === sonuc.length ? 0 : 1);
