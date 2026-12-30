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
import { Platform } from 'react-native';
import { collection, doc, getDoc, getDocs, query, setDoc, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { RIZALAR, ACIK_RIZA_SURUMU } from '../data/legalTexts';
import { guncelleniyor, onayIstenen } from './metinDurumu';
import { eksikHesapla, onayOzeti } from './consentRules';

const CACHE = uid => `consents_${uid}`;

/** Kullanıcının eksik/eskimiş onaylarını döner. Boş dizi = her şey tamam. */
export async function eksikOnaylar(uid, rol) {
  const gereken = onayIstenen(rol);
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
  return eksikHesapla(kayitli, rol).filter((b) => !guncelleniyor(b));
}

/** Belge onayının users kaydına yazılan alanları. Kayıt ekranı da bunu kullanır; aynı onay ikinci kez sorulmasın. */
export function onayAlanlari(rol) {
  const consents = {};
  for (const b of onayIstenen(rol)) {   // güncellenen sözleşme kabul edilmiş gibi yazılmaz
    consents[b.anahtar] = { surum: b.surum, baslik: b.baslik, onayTarihi: new Date().toISOString() };
  }
  return {
    consents,
    onayZamani: serverTimestamp(),
    onayCihazi: { os: Platform.OS, osSurum: String(Platform.Version) },
    consentsUpdatedAt: serverTimestamp(),
  };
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

  const onay = onayAlanlari(rol), kayit = onay.consents;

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
    rizalar: rizaKayit,
    // ─── DELİL KAYDI ───────────────────────────────────────────────
    // Sözleşmeler m.14 "tarih/saat, IP, cihaz kimliği, hash saklanır" diyor.
    // Sözleşmede yazıp yapmamak, uyuşmazlıkta aleyhe karinedir. Bu yüzden
    // cihaz tarafında GERÇEKTEN kaydedilebilen ne varsa kaydediliyor:
    //
    //   onayZamani  : SUNUCU saati. Tek güvenilir zaman budur — aşağıdaki
    //                 kayit[].onayTarihi cihaz saatidir ve kullanıcı saatini
    //                 geri alarak değiştirebilir; o yalnızca bilgi amaçlı.
    //   cihaz       : işletim sistemi ve sürümü. Donanım kimliği BİLEREK
    //                 alınmıyor — KVKK veri minimizasyonu; delil için işletim
    //                 sistemi yeterli, kalıcı cihaz kimliği izleme aracıdır.
    //   metinOzeti  : her belgenin sürümü = metnin içerik özeti (hash). Yani
    //                 "hangi metne onay verildi" sorusu kanıtlanabiliyor.
    //
    // IP ADRESİ HÂLÂ KAYDEDİLMİYOR. İstemcinin kendi IP'sini bildirmesi delil
    // değildir (istemci yalan söyleyebilir); gerçek IP ancak sunucu tarafında
    // (Cloud Function) yakalanır. Veli onayı sunucusuyla aynı işe bağlı.
    ...onay,
  }, { merge: true });

  try {
    await AsyncStorage.setItem(CACHE(uid), JSON.stringify(kayit));
  } catch (_) {
    // Önbellek yazılamazsa sorun değil; sunucuda duruyor
  }
  return kayit;
}

/**
 * Kayıtlı rıza kalemlerini okur. Hiç kayıt yoksa hepsi `false` döner —
 * "kayıt yok" asla "rıza var" anlamına gelmez.
 */
export async function rizalariOku(uid) {
  const bos = Object.fromEntries(RIZALAR.map(r => [r.anahtar, false]));
  if (!uid) return bos;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    const k = snap.exists() ? (snap.data().rizalar || {}) : {};
    return Object.fromEntries(RIZALAR.map(r => [r.anahtar, k[r.anahtar]?.verildi === true]));
  } catch (_) {
    return bos;
  }
}

/**
 * TEK BİR rızayı değiştirir — verir ya da GERİ ALIR.
 *
 * KVKK'da açık rıza HER ZAMAN geri alınabilir; süre sınırı konamaz.
 * (Veli onayındaki 24 saatlik pencere bambaşka bir şey: o, velinin
 * çocuk hesabının TAMAMINI iptal etmesi için. Bu kalemler her an kapatılır.)
 *
 * Geri alma geçmişe etki etmez; o güne kadar yapılmış işlemler geçerli kalır.
 * Bu yüzden geri alma anı `geriAlmaTarihi` olarak ayrıca yazılır.
 */
export async function rizaDegistir(uid, anahtar, verildi) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  if (!RIZALAR.some(r => r.anahtar === anahtar)) {
    throw new Error(`Tanınmayan rıza kalemi: ${anahtar}`);
  }
  const simdi = new Date().toISOString();
  await setDoc(doc(db, 'users', uid), {
    rizalar: {
      [anahtar]: {
        verildi: verildi === true,
        surum: ACIK_RIZA_SURUMU,
        tarih: simdi,
        ...(verildi ? {} : { geriAlmaTarihi: simdi }),
      },
    },
    consentsUpdatedAt: serverTimestamp(),
  }, { merge: true });
  // Keşif rızası geri alınınca yayındaki videolar da akıştan kalkar.
  if (anahtar === 'kesfet_yayin' && !verildi) {
    const s = await getDocs(query(collection(db, 'sporcular', uid, 'videolar'), where('visibility', '==', 'public')));
    await Promise.all(s.docs.map((d) => updateDoc(d.ref, { visibility: 'restricted' })));
  }
}

/** Onay özetini yazar; değişmediyse sunucuya gitmez. Başarısız olursa sonraki açılışta yeniden denenir. */
export async function onayOzetiYaz(uid, profil) {
  const ozet = onayOzeti(profil), metin = JSON.stringify(ozet), anahtar = `onayOzeti_${uid}`;
  try {
    if (await AsyncStorage.getItem(anahtar) === metin) return;
    await setDoc(doc(db, 'hukukOzet', uid), { ...ozet, at: serverTimestamp() });
    await AsyncStorage.setItem(anahtar, metin);
  } catch (e) { console.warn('onay özeti:', e.message); }
}

/** Çıkışta önbelleği temizle — başka kullanıcı aynı cihaza girebilir. */
export async function onbellegiTemizle(uid) {
  try { await AsyncStorage.removeItem(CACHE(uid)); } catch (_) {}
}
