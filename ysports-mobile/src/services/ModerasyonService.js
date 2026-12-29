/**
 * Y SPORTS — İÇERİK MODERASYONU (bildir / engelle)
 *
 * NEDEN VAR: Google Play "Kullanıcı Türetimli İçerik" politikası, kullanıcıya
 * AÇILAN İÇERİK için uygulama İÇİNDE hem şikâyet hem de kullanıcı engelleme
 * yolu sunmayı ZORUNLU tutuyor. Y SPORTS'ta iki açık akış var:
 *   • Keşfet  — collectionGroup('videolar'), visibility=='public'
 *   • Yetenek Avı — sporcular, visibility=='public'
 * İkisinde de bu iki eylem bulunmak zorunda.
 *
 * TASARIM KARARLARI
 *
 * 1) Engellenenler ayrı bir alt koleksiyon DEĞİL, `users/{uid}.engellenenler`
 *    dizisi. Sebep: `users/{uid}` üzerinde zaten "yalnızca sahibi okur/yazar"
 *    kuralı var — yeni güvenlik kuralı, yeni dizin, yeni okuma yolu gerekmiyor.
 *    Bir kullanıcının engel listesi yüzlerce kayda çıkmaz; çıkarsa alt
 *    koleksiyona taşınır.
 *
 * 2) Engel SÜZME İSTEMCİDE. Firestore sorgusu "şu 40 uid HARİÇ" diyemez
 *    (not-in en fazla 10 değer alır ve sorguyu dizine mahkûm eder). Akışlar
 *    zaten en fazla 60-100 kayıt çekiyor, süzme cihazda bedava.
 *
 * 3) Şikâyet kaydı DEĞİŞTİRİLEMEZ ve yalnızca yönetici okur — şikâyet eden
 *    kişinin kimliği hedefe sızmamalı. Kural: `sikayetler` (firestore.rules).
 */
import {
  doc, getDoc, setDoc, collection, addDoc, serverTimestamp,
  arrayUnion, arrayRemove, writeBatch,
} from 'firebase/firestore';
import { db, auth } from './FirebaseConfig';
import { SIKAYET_INCELEME_SAAT } from './sikayetKurallari';

/**
 * Şikâyet sebepleri. Serbest metin TEK BAŞINA yeterli değil: inceleyen kişi
 * kategorisiz yığını sıralayamaz. `anahtar` Firestore'a yazılır, `baslik`
 * kullanıcıya gösterilir.
 */
export const SIKAYET_SEBEPLERI = [
  { anahtar: 'cocuk_guvenligi', baslik: 'Çocuğu tehlikeye atan içerik',
    aciklama: 'Reşit olmayan birinin güvenliğini tehdit eden paylaşım' },
  { anahtar: 'cinsel',          baslik: 'Cinsel içerik',
    aciklama: 'Müstehcen görüntü veya metin' },
  { anahtar: 'siddet',          baslik: 'Şiddet veya nefret söylemi',
    aciklama: 'Tehdit, hakaret, ırkçılık, hedef gösterme' },
  { anahtar: 'taciz',           baslik: 'Taciz veya zorbalık',
    aciklama: 'Kişiyi hedef alan ısrarlı rahatsız etme' },
  { anahtar: 'sahte',           baslik: 'Sahte hesap / yanıltıcı bilgi',
    aciklama: 'Başkasının kimliğine bürünme, uydurma ölçüm' },
  { anahtar: 'telif',           baslik: 'Bana ait içerik izinsiz kullanılmış',
    aciklama: 'Telif veya kişilik hakkı ihlali' },
  { anahtar: 'diger',           baslik: 'Diğer',
    aciklama: 'Yukarıdakilere girmiyor' },
];

const gecerliSebep = (a) => SIKAYET_SEBEPLERI.some(s => s.anahtar === a);

/**
 * Şikâyetin değerlendirileceği azami süre (saat) — TEK KAYNAK.
 *
 * DİKKAT — bu sayı bir HUKUKİ TAAHHÜTTÜR, arayüz metni değil. Sporcu sözleşmesi
 * m.8.5 "Platform, şikâyetleri 48 saat içinde değerlendirir" diyor.
 * Arayüz bir süre "24 saat içinde bakacak" yazıyordu; iki farklı süre
 * taahhüdü, kullanıcıya GÖSTERİLEN kısa olanın esas alınmasına yol açar
 * (güven ilkesi) ve sözleşmeyi fiilen 24 saate çeker. Sayı buraya alındı ki
 * ekran metni sözleşmeden ayrışamasın.
 *
 * Sayı sikayetKurallari.js'tedir; sözleşmedeki süre değişirse ÖNCE orası değişmeli.
 */
export { SIKAYET_INCELEME_SAAT };

/**
 * Şikâyeti inceleme kuyruğuna yazar.
 *
 * @param hedef {{ tur:'video'|'sporcu', id:string, sahipUid:string, baslik?:string }}
 * @param sebep SIKAYET_SEBEPLERI anahtarlarından biri
 * @param aciklama serbest metin (isteğe bağlı, 500 karakterde kesilir)
 */
export async function sikayetGonder(hedef, sebep, aciklama = '') {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Şikâyet için oturum açık olmalı.');
  if (!hedef?.id || !hedef?.tur) throw new Error('Şikâyet edilecek içerik belirsiz.');
  if (!gecerliSebep(sebep)) throw new Error('Bir sebep seçmelisin.');

  await addDoc(collection(db, 'sikayetler'), {
    bildirenUid: uid,
    hedefTur:    hedef.tur,
    hedefId:     hedef.id,
    // Video için sahip = videoyu yükleyen sporcu; sporcu kartı için kendisi.
    hedefSahipUid: hedef.sahipUid || hedef.id,
    hedefBaslik: (hedef.baslik || '').slice(0, 200),
    sebep,
    aciklama:    String(aciklama || '').slice(0, 500),
    durum:       'pending',
    createdAt:   serverTimestamp(),
  });
}

const videoYolu = (s) => doc(db, 'sporcular', s.hedefSahipUid, 'videolar', s.hedefId);
/** Yönetici: şikâyet edilen videonun kaydı; silinmişse null. */
export const sikayetVideosu = async (s) => (await getDoc(videoYolu(s))).data() || null;

/** Yönetici kararı: 'sorunsuz' | 'kaldirildi' (video yayından kalkar) | 'islem_yapildi'. */
export async function sikayetKarari(s, karar) {
  const uid = auth.currentUser?.uid, b = writeBatch(db);
  if (karar === 'kaldirildi' && await sikayetVideosu(s)) {
    b.update(videoYolu(s), { visibility: 'restricted', reviewStatus: 'rejected', reviewedBy: uid, reviewedAt: new Date().toISOString() });
  }
  b.update(doc(db, 'sikayetler', s.id), { durum: 'incelendi', karar, inceleyen: uid, incelendiAt: serverTimestamp() });
  await b.commit();
}

/**
 * Kullanıcıyı engeller. Engellenen kişinin içeriği akışlardan kaybolur.
 *
 * Not: Bu tek yönlü bir GİZLEMEDİR, karşılıklı iletişim kesme değil —
 * Y SPORTS'ta henüz mesajlaşma yok. Mesajlaşma eklendiğinde bu liste orada
 * da okunmalı.
 */
export async function kullaniciEngelle(hedefUid) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Engelleme için oturum açık olmalı.');
  if (!hedefUid) throw new Error('Engellenecek kullanıcı belirsiz.');
  if (hedefUid === uid) throw new Error('Kendini engelleyemezsin.');

  await setDoc(doc(db, 'users', uid), {
    engellenenler: arrayUnion(hedefUid),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

/** Engeli kaldırır (Ayarlar → Engellediklerim). */
export async function engelKaldir(hedefUid) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Oturum açık olmalı.');
  await setDoc(doc(db, 'users', uid), {
    engellenenler: arrayRemove(hedefUid),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

/**
 * Engellenen uid listesi. Okunamazsa BOŞ döner: engel listesi alınamadı diye
 * akışın tamamen boş kalması, birkaç engellinin görünmesinden daha kötü.
 */
export async function engellenenleriOku() {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const snap = await getDoc(doc(db, 'users', uid));
    const liste = snap.exists() ? snap.data().engellenenler : null;
    return Array.isArray(liste) ? liste : [];
  } catch (e) {
    console.warn('engellenenleriOku:', e.message);
    return [];
  }
}

/** Akış süzgeci: `uidAlani` kaydın sahip uid'sini veren alan adı. */
export function engellileriEle(kayitlar, engelliler, uidAlani = 'uid') {
  if (!engelliler?.length) return kayitlar;
  const kume = new Set(engelliler);
  return kayitlar.filter(k => !kume.has(k[uidAlani]));
}
