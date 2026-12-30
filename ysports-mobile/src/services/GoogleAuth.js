/**
 * Y SPORTS — Google ile giriş
 *
 * KM'deki (kaldirim-muhendisi) çalışan desenin aynısı, tek farkla:
 * KM webClientId'yi koda GÖMÜYOR — burada `google-services.json`'dan OKUNUYOR.
 * Böylece Firebase'den yeni dosya indirilince kod düzenlemeye gerek kalmıyor,
 * ve yanlış/eski bir kimliğin kodda unutulma ihtimali ortadan kalkıyor.
 *
 * ÇALIŞMA ŞARTI: Firebase Console'da Google sağlayıcısının açık olması.
 * Açık değilse google-services.json'da `oauth_client` boş gelir ve bu dosya
 * hazirMi() === false döner — düğme gösterilmez, sessizce patlamaz.
 *
 * NATIVE MODÜL: OTA ile gitmez, yeni APK derlemesi gerekir.
 */
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { getDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';

// Tip 3 = web istemcisi. Native Google Sign-In Android'de bile BUNU ister
// (android istemcisi ayrı kaydedilir ama configure'a web olan verilir).
function webClientIdOku() {
  try {
    const g = require('../../google-services.json');
    const clients = g?.client?.[0]?.oauth_client || [];
    return clients.find(c => c.client_type === 3)?.client_id || null;
  } catch (_) {
    return null;
  }
}

export const WEB_CLIENT_ID = webClientIdOku();

// ponytail: tembel require — Expo Go'da native modül yok, orada çökmesin
let GoogleSignin = null;
try {
  GoogleSignin = require('@react-native-google-signin/google-signin').GoogleSignin;
  if (WEB_CLIENT_ID) {
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID, offlineAccess: true });
  }
} catch (_) {}

/** Google girişi kullanılabilir mi? Değilse düğmeyi HİÇ gösterme. */
export function hazirMi() {
  return !!WEB_CLIENT_ID && !!GoogleSignin;
}

/** Neden hazır değil — ekranda göstermek için değil, log/geliştirici için. */
export function neden() {
  if (!WEB_CLIENT_ID) {
    return 'google-services.json içinde web OAuth istemcisi yok — '
         + 'Firebase Console → Authentication → Sign-in method → Google açılmalı.';
  }
  if (!GoogleSignin) {
    return 'Native modül yüklü değil — Expo Go\'da çalışmaz, APK derlemesi gerekir.';
  }
  return null;
}

/** Google hesabı seçtirir, Firebase kimliğini döner. Veli onayı da bunu kullanır. */
export async function googleKimligi() {
  if (!hazirMi()) throw new Error(neden() || 'Google girişi kullanılamıyor.');

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  // Eski seçim telefonda kalırsa Google sormadan aynı hesapla girer; telefon başkasında ya da velide olabilir.
  try { await GoogleSignin.signOut(); } catch (_) {}
  const sonuc = await GoogleSignin.signIn();
  if (sonuc?.type === 'cancelled') throw Object.assign(new Error('Giriş iptal edildi.'), { code: 'SIGN_IN_CANCELLED' });

  // Kütüphane sürümüne göre iki farklı yerde durabiliyor (KM'de de böyle)
  const idToken = sonuc?.data?.idToken ?? sonuc?.idToken;
  if (!idToken) throw new Error('Google kimlik jetonu alınamadı.');

  return GoogleAuthProvider.credential(idToken);
}

/**
 * Google ile giriş yapar ve Firebase oturumu açar.
 * @param rol RoleSelectScreen'den gelen rol anahtarı (users/{uid}.role)
 * @returns { uid, yeniKullanici }
 */
export async function googleIleGiris(rol = 'sporcu') {
  const { user } = await signInWithCredential(auth, await googleKimligi());
  // Profil kaydı: merge:true — var olan alanlar (consents, cinsiyet, boy) EZİLMEZ.
  // role yalnızca ilk girişte yazılır; sonraki girişlerde rolü değiştirmeyiz.
  // "Yeni" = Y SPORTS kaydı yok. Google hesabının ilk girişine bakmak yetmez: çocuğunu onaylayan
  // veli aynı adresle daha önce girmiştir; sonra sponsor olarak girince rolü yazılmıyor, giriş hata veriyordu.
  const yeni = !(await getDoc(doc(db, 'users', user.uid))).exists();

  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: user.email || null,
    displayName: user.displayName || null,
    girisYontemi: 'google',
    ...(yeni ? { role: rol } : {}),
    updatedAt: serverTimestamp(),
  }, { merge: true });

  return { uid: user.uid, yeniKullanici: yeni };
}
