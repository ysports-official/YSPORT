/**
 * AI ölçüm kaydı — analiz sayfasından (WebView) gelen sonucu Firestore'a NATIVE tarafta yazar.
 *
 * NEDEN NATIVE: oturum gerçek kullanıcının ve firestore.rules devrede. Sayfa yalnızca ölçer;
 * ondan gelen her şey güvenilmez girdidir, yalnız bilinen alanlar alınır.
 */
import { collection, addDoc, getDocs, query, where, limit, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { seansiDogrula } from './aiSeansKurallari';

/** @throws oturum yoksa ya da veri geçersizse */
export async function aiSeansiKaydet(uid, ham) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const veri = seansiDogrula(ham);
  if (!veri) throw new Error('Ölçüm verisi geçersiz.');
  await addDoc(collection(db, 'sporcular', uid, 'performans'), { ...veri, kaynak: 'ai_kamera', createdAt: serverTimestamp() });
  return veri;
}

/** Sporcunun AI ölçümleri. Sıralama cihazda: ek dizin gerekmesin. */
export async function aiKayitlari(uid) {
  if (!uid) return [];
  // ponytail: 300 kayıt; daha fazlasını biriktiren olursa createdAt dizini eklenir.
  const s = await getDocs(query(collection(db, 'sporcular', uid, 'performans'), where('kaynak', '==', 'ai_kamera'), limit(300)));
  return s.docs.map((d) => d.data());
}
