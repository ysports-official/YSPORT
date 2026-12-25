/**
 * VELİ ONAYI — veli KENDİ e-postasıyla giriş yapar, anahtar yoktur.
 *
 * Eskiden onay anahtarı çocuğun ekranında duruyordu; çocuk ikinci bir telefondan
 * onayı kendi verebilirdi. Şimdi firestore.rules onayı yalnız DOĞRULANMIŞ veli
 * e-postasından kabul eder (veliOturumu). Çocuk belgeyi görse de işine yaramaz.
 *
 * SINIR: çocuk veli adresi olarak kendi açtığı başka bir kutuyu yazarsa bunu
 * e-posta ile anlamak mümkün değildir; onun çözümü kimlik doğrulamadır.
 *
 * AYRI OTURUM: veli ikinci bir Firebase uygulamasında, yalnız bellekte açılır.
 * Ana oturum değişmez, App.js yönlendirmesi tetiklenmez, telefonda iz kalmaz.
 */
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, getAuth, inMemoryPersistence, initializeAuth, reload, sendEmailVerification,
  sendPasswordResetEmail, signInWithCredential, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { CAYMA_SURESI_SAAT, caymaDurumu, jetonDurumu, onayKaniti, sonOnaylar } from './consentRules';
import { googleCikis, googleKimligi } from './GoogleAuth';
import { DESTEK_EPOSTA } from '../data/iletisim';

// Tembel: yalnız veli ekranı açılınca kurulur.
function veli() {
  const app = getApps().find((a) => a.name === 'veli') || initializeApp(getApp().options, 'veli');
  let auth;
  try { auth = initializeAuth(app, { persistence: inMemoryPersistence }); } catch (_) { auth = getAuth(app); }
  auth.languageCode = 'tr';
  return { auth, db: getFirestore(app) };
}
const durum = (u) => ({ email: u.email, dogrulandi: u.emailVerified });

/** Hesap yoksa açar, varsa giriş yapar. E-posta doğrulanmamışsa bağlantı gönderir. */
export async function veliGiris(email, sifre) {
  const { auth } = veli();
  const e = email.trim().toLowerCase();
  let user;
  try { ({ user } = await createUserWithEmailAndPassword(auth, e, sifre)); }
  catch (h) {
    if (h.code !== 'auth/email-already-in-use') throw h;
    ({ user } = await signInWithEmailAndPassword(auth, e, sifre));
  }
  if (!user.emailVerified) await sendEmailVerification(user);
  return durum(user);
}

export async function veliGoogle() {
  await googleCikis();   // telefonda açık hesap çocuğunki olabilir; her seferinde sorulsun
  return durum((await signInWithCredential(veli().auth, await googleKimligi())).user);
}

/** Bağlantıya dokunuldu mu? Doğrulandıysa jeton yenilenir; kural jetona bakar. */
export async function dogrulamayaBak() {
  const u = veli().auth.currentUser;
  await reload(u);
  if (u.emailVerified) await u.getIdToken(true);
  return durum(u);
}
export const dogrulamaGonder = () => sendEmailVerification(veli().auth.currentUser);
export const veliSifreSifirla = (email) => sendPasswordResetEmail(veli().auth, email.trim().toLowerCase());
export const veliCikis = () => signOut(veli().auth).catch(() => {});

/** Bu velinin adresine yazılmış çocuklar; her çocuğun yalnız en son kaydı. */
export async function cocuklarim() {
  const { auth, db } = veli();
  const s = await getDocs(query(collection(db, 'parentalConsents'), where('parentEmail', '==', auth.currentUser.email.toLowerCase())));
  return sonOnaylar(s.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export async function onayVer(kayit, { parentName, parentTc, permissions }) {
  const d = jetonDurumu(kayit);
  if (!d.gecerli) throw new Error('Bu isteğin süresi dolmuş. Çocuğunuz bekleme ekranından yeni istek göndersin.');
  // Rol tanınmıyorsa onayKaniti HATA verir; sporcu sözleşmesine geri düşmez.
  await updateDoc(doc(veli().db, 'parentalConsents', kayit.id), {
    status: 'approved', parentName, parentTc: parentTc || null, permissions,
    approvedAt: serverTimestamp(),
    consentProof: { ...onayKaniti({ token: kayit.id, rol: kayit.role }), onayZamani: serverTimestamp() },
  });
  // users kaydını veli yazmaz: çocuğun uygulaması onayı görüp kendi kaydını günceller.
}

export async function onayGeriAl(kayit) {
  if (!caymaDurumu(kayit).acik) {
    throw new Error(`${CAYMA_SURESI_SAAT} saatlik geri alma süresi doldu. Onayı kaldırmak için ${DESTEK_EPOSTA} adresine yazın.`);
  }
  await updateDoc(doc(veli().db, 'parentalConsents', kayit.id), { status: 'revoked', revokedAt: serverTimestamp() });
}
