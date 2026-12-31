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

import { kayitSirasinda } from './girisRolu';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import {
  doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs,
  serverTimestamp, limit,
} from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';
import { hukukBak } from './HukukServisi';
import {
  veliOnayiGerekli, yasCokKucuk, rizaYasi, ulkeKoduNormalize, MUTLAK_ALT_YAS,
} from './yasKurallari';
import { JETON_GECERLILIK_MS, veliEpostasiAyriMi } from './consentRules';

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
/**
 * @deprecated Yerine `yasKurallari.MUTLAK_ALT_YAS` kullan.
 * Geriye dönük uyumluluk için duruyor (RegisterScreen hâlâ okuyor);
 * TEK KAYNAK yasKurallari.js olsun diye oradan türetiliyor — iki yerde
 * farklı sayı bulunması bu projede daha önce hata çıkardı.
 */
export const MIN_AGE = MUTLAK_ALT_YAS;

/* ── Veli onay isteği ────────────────────────────────────────── */

/**
 * `parentalConsents` belgesinin kimliği. GİZLİ DEĞİL, yetki vermez: onayı yalnız
 * doğrulanmış veli e-postası verebilir (firestore.rules → veliOturumu).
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
export async function signUp({ email, password, fullName, birthDate, role, parentEmail, ulke, belgeOnayi }) {
  // ÖN DENETİM — hesapProfiliniAc aynı kuralları tekrar uygular, ama burada da
  // bakmak ZORUNLU: aksi halde geçersiz yaşta bir Auth kullanıcısı yaratılır,
  // sonra hata fırlatılır ve ortada SAHİPSİZ bir hesap kalır.
  //
  // Kurallar KOPYALANMIYOR, aynı saf fonksiyonlardan geliyor (yasKurallari.js).
  // Eskiden burada `age < 18` sabiti vardı; mantığın iki yere kopyalanması
  // Google giriş yolunun kapıyı tamamen atlamasına yol açmıştı.
  const age = ageFromBirthDate(birthDate);
  if (age === null) throw new Error('Doğum tarihi geçersiz.');
  if (yasCokKucuk(age)) {
    throw new Error(`Y SPORTS ${MUTLAK_ALT_YAS} yaşından küçükler için uygun değildir.`);
  }
  const ulkeKodu = ulkeKoduNormalize(ulke);
  hukukBak('kayit', { yas: age, kucuk: veliOnayiGerekli(age, ulkeKodu), veliEposta: parentEmail });
  if (veliOnayiGerekli(age, ulkeKodu)) {
    if (!parentEmail) {
      throw new Error(
        `${rizaYasi(ulkeKodu)} yaşından küçükler için veli e-postası zorunludur.`);
    }
    const ayri = veliEpostasiAyriMi(parentEmail, email);
    if (!ayri.ok) throw new Error(ayri.hata);
  }

  return kayitSirasinda(async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);

    try { await updateProfile(user, { displayName: fullName }); } catch (_) {}
    try { await sendEmailVerification(user); } catch (_) {}

    return hesapProfiliniAc({
      uid: user.uid, email: user.email, fullName, birthDate, role, parentEmail, ulke, belgeOnayi,
    });
  });
}

/**
 * Yaşa bağlı hesap kaydını açar: users/, rol koleksiyonu ve gerekiyorsa
 * veli onay kaydı.
 *
 * signUp DIŞINDA da çağrılır: Google ile giren yeni kullanıcının doğum
 * tarihi yoktur, onu topladıktan sonra buradan geçer. İki yol da AYNI
 * fonksiyondan geçsin diye ayrıldı — küçük/veli mantığı kopyalanırsa
 * yollardan biri sessizce kapıyı atlar (Google girişinde tam bu oldu).
 *
 * @returns {Promise<{uid, minor, consentToken: string|null}>}
 */
export async function hesapProfiliniAc({ uid, email, fullName, birthDate, role, parentEmail, ulke, belgeOnayi }) {
  const age = ageFromBirthDate(birthDate);
  if (age === null) throw new Error('Doğum tarihi geçersiz.');
  if (yasCokKucuk(age)) {
    throw new Error(`Y SPORTS ${MUTLAK_ALT_YAS} yaşından küçükler için uygun değildir.`);
  }
  if (!role) throw new Error('Hesap türünü seç.');   // rol sonradan değişmez; tahmin edilmez

  // VELİ ONAYI EŞİĞİ ÜLKEYE GÖRE DEĞİŞİR.
  // Eskiden sabit `age < 18` yazıyordu. Platform tüm dünyaya açılacağı için
  // bu yanlış: çocuğun kendi başına rıza verebileceği yaş ülkeye göre farklı.
  // Ülke bilinmiyorsa en KATI eşik (18) uygulanır — bkz. yasKurallari.js.
  const ulkeKodu = ulkeKoduNormalize(ulke);
  const minor = veliOnayiGerekli(age, ulkeKodu);
  hukukBak('kayit', { yas: age, kucuk: minor, veliEposta: parentEmail });
  if (minor) {
    if (!parentEmail) {
      throw new Error(
        `${rizaYasi(ulkeKodu)} yaşından küçükler için veli e-postası zorunludur.`);
    }
    // Çocuk, veli alanına KENDİ ikinci adresini yazarak onayı kendi kendine
    // verebiliyordu (onay anahtarı zaten ekranında görünüyor). En bariz yol
    // burada kapatılıyor; Gmail'in +etiket ve nokta hileleri de sayılıyor.
    const ayri = veliEpostasiAyriMi(parentEmail, email);
    if (!ayri.ok) throw new Error(ayri.hata);
  }

  const consentToken = minor ? generateConsentToken() : null;

  // Veli onay isteği — veli kendi e-postasıyla girince bunu listesinde görür.
  // users'tan ÖNCE yazılır: users yazılır yazılmaz bekleme ekranı açılıp bu kaydı dinler;
  // kayıt henüz yoksa kural reddeder, dinleme kopar ve velinin onayı ekrana hiç düşmez.
  if (minor) {
    await setDoc(doc(db, 'parentalConsents', consentToken), {
      uid,
      role,                                   // kanıt kaydı hangi sözleşmeyi yazacağını buradan bilir
      athleteName: fullName,
      athleteEmail: email,
      birthDate,
      parentEmail: parentEmail.trim().toLowerCase(),
      status: 'pending',
      createdAt: serverTimestamp(),
      // SON KULLANMA — süresiz geçerli anahtar bırakılmaz.
      // serverTimestamp() üzerinde aritmetik yapılamadığı için istemci saatiyle
      // yazılır; asıl denetim firestore.rules'ta request.time (SUNUCU saati) ile
      // yapılır. İstemcinin bunu ileri atması yalnızca KENDİ hesabını etkiler.
      expiresAt: new Date(Date.now() + JETON_GECERLILIK_MS),
    }, { merge: true });
  }

  // users/{uid} — tek kaynak
  await setDoc(doc(db, 'users', uid), {
    uid,
    email,
    fullName,
    role,
    birthDate,
    // Veli eşiği bu ülkeye göre hesaplandı. Kayda YAZILIYOR ki sonradan
    // "bu hesaba neden veli onayı istendi/istenmedi" sorusu cevaplanabilsin.
    ulke: ulkeKodu,
    rizaYasiUygulanan: rizaYasi(ulkeKodu),
    isMinor: minor,
    // Rıza yaşının altında, onay gelene kadar hesap kısıtlı
    consentStatus: minor ? 'pending' : 'not_required',
    parentEmail: minor ? parentEmail.trim().toLowerCase() : null,
    // Güncel onay isteğinin kimliği; kural onayı buradan bulur
    consentToken: consentToken,
    // Sözleşme gereği: küçüklerde profil varsayılan olarak kısıtlı görünür
    visibility: minor ? 'restricted' : 'public',
    // Kayıtta işaretlenen belgeler aynı anda yazılır. 18 yaş altında yazılmaz: çocuğa, velisi onayladıktan sonra sorulur.
    ...(belgeOnayi && !minor ? belgeOnayi : {}),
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
    await setDoc(doc(db, cols[role], uid), {
      uid, fullName, isMinor: minor,
      createdAt: serverTimestamp(),   // baş denetçi "iki gündür onay bekliyor"u buradan bilir
      // Koç, kulüp paneli ve yönetici temsilcinin adını bu iki alandan okur.
      ...(role === 'temsilci' ? { ad: fullName.trim().replace(/\s+\S+$/, ''), soyad: fullName.trim().match(/\s(\S+)$/)?.[1] || '' } : {}),
      visibility: minor ? 'restricted' : 'public',
      // Kurum hesapları YÖNETİCİ ONAYI bekler (firestore.rules → onayliKurum).
      // Sporcu kaydına bu alan yazılmaz.
      ...(role !== 'sporcu' ? { onayli: false } : { dogumYili: birthDate.slice(0, 4) }),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  return { uid, minor, consentToken };
}

/**
 * Yeni onay isteği açar: süre dolunca ya da veli adresi yanlış yazıldıysa.
 * Eski doküman DEĞİŞTİRİLMEZ (kanıt zinciri bozulmasın); yeni bir doküman açılır
 * ve users kaydı yeni anahtarı gösterir.
 */
export async function onayJetonunuYenile(uid, veliEposta) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) throw new Error('Hesap kaydı bulunamadı.');
  const p = snap.data();
  if (!p.isMinor) throw new Error('Bu hesap için veli onayı gerekmiyor.');
  if (p.consentStatus === 'approved') throw new Error('Hesap zaten onaylanmış.');
  const parentEmail = String(veliEposta || p.parentEmail || '').trim().toLowerCase();
  const ayri = veliEpostasiAyriMi(parentEmail, p.email);
  if (!ayri.ok) throw new Error(ayri.hata);

  const yeni = generateConsentToken();
  await setDoc(doc(db, 'parentalConsents', yeni), {
    uid,
    role: p.role,
    athleteName: p.fullName,
    athleteEmail: p.email,
    birthDate: p.birthDate,
    parentEmail,
    status: 'pending',
    createdAt: serverTimestamp(),
    expiresAt: new Date(Date.now() + JETON_GECERLILIK_MS),
    oncekiJeton: p.consentToken || null,
  }, { merge: true });

  await setDoc(doc(db, 'users', uid), {
    consentToken: yeni,
    parentEmail,
    updatedAt: serverTimestamp(),
  }, { merge: true });

  return yeni;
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
  // Yaşı BİLİNMEYEN hesap yetişkin sayılmaz. Google ile giren yeni kullanıcının
  // doğum tarihi yoktur; `isMinor` undefined olduğu için buradan 'true' dönüyor
  // ve 14 yaşındaki biri veli onayı kapısını tamamen atlayarak uygulamaya
  // giriyordu. Yaş bilgisi yoksa hesap AKTİF DEĞİL — profilini tamamlamalı.
  if (!yasBilgisiVar(profile)) return false;
  if (!profile.isMinor) return true;
  return profile.consentStatus === 'approved';
}

/** Hesabın yaş bilgisi var mı? Yoksa doğum tarihi sorulmalıdır. */
export function yasBilgisiVar(profile) {
  return !!profile && ageFromBirthDate(profile.birthDate) !== null;
}

// Velinin kendi tarafı: VeliOnayService.js
