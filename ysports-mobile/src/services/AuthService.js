/**
 * AuthService — Y SPORTS gerçek kimlik doğrulama
 *
 * ÖNCEKİ DURUM (2 Ağu 2026 denetimi): LoginScreen ve RegisterScreen'in ikisi de
 * `signInAnonymously()` çağırıyordu. Telefon doğrulaması sahteydi — yalnızca sabit
 * TEST_PHONE/TEST_CODE kabul ediliyordu. "Google ile Giriş" düğmesi de Google'a hiç
 * gitmiyor, anonim giriş yapıyordu. Yani hiçbir kullanıcının gerçek hesabı yoktu:
 * uygulama silinince veya cihaz değişince profil, ölçüm ve sözleşme kayboluyordu.
 *
 * NEDEN E-POSTA/ŞİFRE:
 * Firebase JS SDK v10 ile telefon doğrulaması reCAPTCHA doğrulayıcı gerektirir; React
 * Native'de bunun tek yolu olan expo-firebase-recaptcha terk edilmiş durumda. Sağlam
 * çözüm @react-native-firebase/auth (native modül) ve yeni derleme ister. E-posta/şifre
 * mevcut paketlerle tam çalışıyor ve OTA ile dağıtılabiliyor.
 * → Telefon + Google girişi: native derleme gerektiren ikinci aşama.
 *
 * YAŞ KAPISI:
 * TMK m.16 uyarınca 18 yaşından küçük sınırlı ehliyetsizdir; yasal temsilci onayı olmadan
 * kurulan sözleşme askıda hükümsüzdür. Bu yüzden doğum tarihi kayıt sırasında zorunlu ve
 * 18 yaş altı hesaplar `consentStatus: 'pending'` ile açılır — onay gelene kadar içerik
 * yayınlanamaz, eşleşme yapılamaz, ödeme alınamaz.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signInAnonymously,
} from 'firebase/auth';
import {
  doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs,
  serverTimestamp, limit,
} from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';

/* ── Yaş hesabı ──────────────────────────────────────────────── */

/** 'YYYY-MM-DD' → tam yaş. Geçersiz girdide null. */
export function ageFromBirthDate(birthDate) {
  if (!birthDate) return null;
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

export function isMinor(birthDate) {
  const a = ageFromBirthDate(birthDate);
  return a === null ? true : a < 18; // bilinmiyorsa güvenli tarafta kal
}

/** Platformun alt yaş sınırı. Altındakiler hiç kayıt olamaz. */
export const MIN_AGE = 13;

/* ── Veli onay kodu ──────────────────────────────────────────── */

/**
 * Veli onay anahtarı — 8 karakterlik rastgele dizge, `parentalConsents`
 * koleksiyonunda DOKÜMAN KİMLİĞİ olarak kullanılır.
 *
 * NEDEN 6 HANELİ KOD DEĞİL (3 Ağu 2026 tasarım düzeltmesi):
 * İlk tasarımda veli, çocuğu e-postasıyla `users` koleksiyonunda ARIYORDU.
 * Sıkı Firestore kurallarında bir kullanıcı başkasının kaydını okuyamaz;
 * yani o tasarım güvenli kurallarla ÇALIŞAMAZDI. Ayrıca 6 haneli kod
 * (10^6 olasılık) kaba kuvvetle denenebilir ve Firestore kuralları hız
 * sınırı koyamaz.
 *
 * Yeni tasarımda anahtar doğrudan doküman yoludur: veli yalnızca anahtarı
 * bilerek `parentalConsents/{anahtar}` dokümanına ERİŞİR — arama yapmaz.
 * Karışması kolay karakterler (0/O, 1/I/L) çıkarıldı; ekrandan okunup
 * yazılması kolay kalsın diye 8 karakter.
 */
const TOKEN_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 karakter
function generateConsentToken() {
  let t = '';
  for (let i = 0; i < 8; i++) {
    t += TOKEN_ALPHABET[Math.floor(Math.random() * TOKEN_ALPHABET.length)];
  }
  return t; // 31^8 ≈ 8.5 x 10^11 olasılık
}

/* ── Hata mesajları (Türkçe) ─────────────────────────────────── */

const ERRORS = {
  'auth/email-already-in-use': 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.',
  'auth/invalid-email':        'Geçerli bir e-posta adresi girin.',
  'auth/weak-password':        'Şifre en az 6 karakter olmalı.',
  'auth/user-not-found':       'Bu e-posta ile kayıtlı hesap bulunamadı.',
  'auth/wrong-password':       'Şifre hatalı.',
  'auth/invalid-credential':   'E-posta veya şifre hatalı.',
  'auth/too-many-requests':    'Çok fazla deneme yapıldı. Bir süre sonra tekrar deneyin.',
  'auth/network-request-failed': 'İnternet bağlantısı yok.',
  'auth/operation-not-allowed': 'E-posta ile giriş Firebase konsolunda etkin değil.',
};

export function authErrorMessage(e) {
  return ERRORS[e?.code] || e?.message || 'Beklenmeyen bir hata oluştu.';
}

/* ── Kayıt ───────────────────────────────────────────────────── */

/**
 * Yeni hesap oluşturur.
 * @param {object} p
 * @param {string} p.email
 * @param {string} p.password
 * @param {string} p.fullName
 * @param {string} p.birthDate  'YYYY-MM-DD'
 * @param {string} p.role       sporcu | kulup | federasyon | temsilci
 * @param {string} [p.parentEmail] 18 yaş altında zorunlu
 * @returns {Promise<{uid, minor, consentToken?}>}
 */
export async function signUp({ email, password, fullName, birthDate, role, parentEmail }) {
  const age = ageFromBirthDate(birthDate);
  if (age === null) throw new Error('Doğum tarihi geçersiz.');
  if (age < MIN_AGE) {
    throw new Error(`Y SPORTS ${MIN_AGE} yaşından küçükler için uygun değildir.`);
  }

  const minor = age < 18;
  if (minor && !parentEmail) {
    throw new Error('18 yaşından küçükler için veli e-postası zorunludur.');
  }

  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const user = cred.user;

  try { await updateProfile(user, { displayName: fullName }); } catch (_) {}
  try { await sendEmailVerification(user); } catch (_) {}

  const consentToken = minor ? generateConsentToken() : null;

  // users/{uid} — tek kaynak
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: user.email,
    fullName,
    role,
    birthDate,
    isMinor: minor,
    // 18 yaş altında onay gelene kadar hesap kısıtlı
    consentStatus: minor ? 'pending' : 'not_required',
    parentEmail: minor ? parentEmail.trim().toLowerCase() : null,
    // Onay anahtarı users kaydında da tutulur ki bekleme ekranı gösterebilsin
    consentToken: consentToken,
    // Sözleşme gereği: küçüklerde profil varsayılan olarak kısıtlı görünür
    visibility: minor ? 'restricted' : 'public',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });

  // Rol koleksiyonu
  // KOLEKSİYON ADLARI — panellerin GERÇEKTEN okuduğu adlar.
  // 3 Ağu 2026 düzeltmesi: eski LoginScreen 'kuluplar' ve 'temsilciler' yazıyordu,
  // ama KulupPanelScreen 'kulupler', IlTemsilcisiPanelScreen 'ilTemsilcileri'
  // okuyor. Yani kulüp veya temsilci kaydolduğunda paneli HEP BOŞ geliyordu.
  const cols = {
    sporcu:     'sporcular',
    federasyon: 'federasyonlar',
    kulup:      'kulupler',        // 'kuluplar' DEĞİL
    temsilci:   'ilTemsilcileri',  // 'temsilciler' DEĞİL
  };
  if (cols[role]) {
    await setDoc(doc(db, cols[role], user.uid), {
      uid: user.uid, fullName, isMinor: minor,
      visibility: minor ? 'restricted' : 'public',
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  // Veli onay kaydı — DOKÜMAN KİMLİĞİ = onay anahtarı.
  // Veli, anahtarı bilerek doğrudan bu yola erişir; ARAMA yapmaz.
  // Böylece Firestore kuralları "başkasının kaydını okuma" iznine gerek
  // kalmadan sıkı tutulabilir.
  if (minor) {
    await setDoc(doc(db, 'parentalConsents', consentToken), {
      uid: user.uid,
      athleteName: fullName,
      athleteEmail: user.email,
      birthDate,
      parentEmail: parentEmail.trim().toLowerCase(),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  }

  return { uid: user.uid, minor, consentToken };
}

/* ── Giriş ───────────────────────────────────────────────────── */

export async function signIn({ email, password }) {
  const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const profile = await getUserProfile(cred.user.uid);
  return { uid: cred.user.uid, profile };
}

export async function signOut() {
  await fbSignOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

/* ── Profil ──────────────────────────────────────────────────── */

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

/**
 * Hesap tam yetkili mi? 18 yaş altında veli onayı yoksa DEĞİL.
 * İçerik yayınlama, eşleşme ve ödeme bu kontrole bağlanır.
 */
export function isAccountActive(profile) {
  if (!profile) return false;
  if (!profile.isMinor) return true;
  return profile.consentStatus === 'approved';
}

/* ── Veli onayı (veli kendi cihazından çağırır) ──────────────── */

/**
 * Veli, 8 karakterlik onay anahtarı + çocuğun e-postası ile onay verir.
 * Anahtar doküman kimliğidir: bilinmeyen anahtara ERİŞİLEMEZ, dolayısıyla
 * arama/sayaç gerekmez. E-posta ikinci doğrulama katmanıdır.
 */
export async function submitParentalConsent({ consentToken, athleteEmail, parentName, parentTc, permissions }) {
  // Veli hesabı olmadan onay verir; Firestore kuralları kimliksiz yazmaya izin
  // vermediği için önce anonim oturum açılır.
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const token = String(consentToken || '').trim().toUpperCase();
  if (token.length !== 8) throw new Error('Onay anahtarı 8 karakter olmalı.');

  // DOĞRUDAN ERİŞİM — sorgu yok. Anahtarı bilmeyen bu dokümana ulaşamaz.
  const cRef  = doc(db, 'parentalConsents', token);
  const cSnap = await getDoc(cRef);
  if (!cSnap.exists()) throw new Error('Onay anahtarı bulunamadı. Kodu kontrol edin.');

  const c = cSnap.data();
  if (c.status === 'approved') return { uid: c.uid, already: true };
  if (c.status === 'revoked') throw new Error('Bu onay daha önce geri alınmış.');

  // İkinci doğrulama: veli çocuğun e-postasını da bilmeli.
  // Anahtar tek başına yeterli değil — omuz üstünden okunma riskine karşı.
  const mail = String(athleteEmail || '').trim().toLowerCase();
  if (mail !== String(c.athleteEmail || '').toLowerCase()) {
    throw new Error('E-posta, bu onay anahtarına ait sporcuyla eşleşmiyor.');
  }

  await updateDoc(cRef, {
    status: 'approved',
    parentName,
    parentTc: parentTc || null,
    permissions: permissions || {},
    approvedAt: serverTimestamp(),
  });

  // NOT: users/{uid} kaydını VELİ GÜNCELLEMEZ.
  // Sıkı kurallarda bir kullanıcı başkasının kaydını yazamaz. Bunun yerine
  // ÇOCUĞUN uygulaması bu dokümanı dinler ve onay görünce KENDİ kaydını
  // günceller (bkz. ConsentPendingScreen). Böylece kurallar dar kalır.
  return { uid: c.uid, already: false };
}

/** Veli onayını geri alır — sözleşme gereği her zaman mümkün. */
export async function revokeParentalConsent(uid) {
  await updateDoc(doc(db, 'parentalConsents', uid), {
    status: 'revoked', revokedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', uid), {
    consentStatus: 'revoked', visibility: 'restricted', updatedAt: serverTimestamp(),
  });
}
