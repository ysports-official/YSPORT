/**
 * Y SPORTS — Yasal onay yönetimi
 *
 * KM'deki desen: aydınlatma + açık rıza + kullanıcı sözleşmesi kabul edilmeden
 * panele girilemez. Buradaki iki fark bilinçli:
 *
 * 1. ONAY SUNUCUYA DA YAZILIYOR. KM yalnızca cihazda tutuyor; cihaz silinince
 *    kanıt gidiyor. KVKK denetiminde "makul çaba"yı ispatlayan şey kayıttır:
 *    kim, ne zaman, metnin HANGİ SÜRÜMÜNÜ onayladı.
 * 2. SÜRÜM = metnin içerik özeti (legalTexts.js). Metin değişince eski onay
 *    kendiliğinden geçersiz olur ve kullanıcıdan yeniden onay istenir.
 *    Elle sürüm artırmak unutulur.
 *
 * Yerel önbellek yalnızca HIZ içindir; doğruluk kaynağı Firestore.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { gerekenBelgeler, RIZALAR, ACIK_RIZA_SURUMU } from '../data/legalTexts';
import { eksikHesapla } from './consentRules';

const CACHE = uid => `consents_${uid}`;

/** Kullanıcının eksik/eskimiş onaylarını döner. Boş dizi = her şey tamam. */
export async function eksikOnaylar(uid, rol) {
  const gereken = gerekenBelgeler(rol);
  if (!uid) return gereken;

  let kayitli = null;

  // Önce sunucu — doğruluk kaynağı orası
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) kayitli = snap.data().consents || {};
  } catch (_) {
    // Çevrimdışı olabilir; önbelleğe düş
  }

  if (kayitli === null) {
    try {
      const raw = await AsyncStorage.getItem(CACHE(uid));
      kayitli = raw ? JSON.parse(raw) : {};
    } catch (_) {
      kayitli = {};
    }
  }

  // Sürüm eşleşmiyorsa onay YOK sayılır — metin değişmiş demektir
  return eksikHesapla(kayitli, rol);
}

/**
 * Onayları kaydeder: önce sunucu (kanıt), sonra cihaz (hız).
 *
 * @param rizalar  { anahtar: true|false } — AÇIK RIZA kalemleri.
 *   Zorunlu belgelerden AYRI tutulur: bunlar isteğe bağlıdır, verilmemesi
 *   uygulamaya girişi engellemez (KVKK — rıza hizmete şart koşulamaz).
 *   Her kalem, hangi metin sürümüne dayandığıyla birlikte yazılır ki
 *   metin değişince eski rızanın neye verildiği belli olsun.
 */
export async function onaylariKaydet(uid, rol, rizalar = {}) {
  if (!uid) throw new Error('Oturum bulunamadı.');

  const kayit = {};
  for (const b of gerekenBelgeler(rol)) {
    kayit[b.anahtar] = {
      surum: b.surum,
      baslik: b.baslik,
      onayTarihi: new Date().toISOString(),
    };
  }

  // Rıza kalemleri: verilmeyenler de AÇIKÇA false yazılır. "Alan yok" ile
  // "reddedildi" farklıdır; denetimde ikisini ayırt edebilmek gerekir.
  const rizaKayit = {};
  const simdi = new Date().toISOString();
  for (const r of RIZALAR) {
    rizaKayit[r.anahtar] = {
      verildi: rizalar[r.anahtar] === true,
      surum: ACIK_RIZA_SURUMU,
      tarih: simdi,
    };
  }

  // merge:true — kullanıcının diğer alanları ezilmesin
  await setDoc(doc(db, 'users', uid), {
    consents: kayit,
    rizalar: rizaKayit,
    consentsUpdatedAt: serverTimestamp(),
  }, { merge: true });

  try {
    await AsyncStorage.setItem(CACHE(uid), JSON.stringify(kayit));
  } catch (_) {
    // Önbellek yazılamazsa sorun değil; sunucuda duruyor
  }
  return kayit;
}

/** Çıkışta önbelleği temizle — başka kullanıcı aynı cihaza girebilir. */
export async function onbellegiTemizle(uid) {
  try { await AsyncStorage.removeItem(CACHE(uid)); } catch (_) {}
}
