/**
 * AI ölçüm kaydı — analiz sayfasından (WebView) gelen sonucu Firestore'a NATIVE tarafta yazar.
 *
 * NEDEN NATIVE: oturum gerçek kullanıcının ve firestore.rules devrede. Sayfa yalnızca ölçer;
 * ondan gelen her şey güvenilmez girdidir, yalnız bilinen alanlar alınır.
 */
import { collection, addDoc, getDocs, query, where, limit, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { seansiDogrula, oncekiler } from './aiSeansKurallari';

/** @throws oturum yoksa ya da veri geçersizse */
export async function aiSeansiKaydet(uid, ham) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const veri = seansiDogrula(ham);
  if (!veri) throw new Error('Ölçüm verisi geçersiz.');
  await addDoc(collection(db, 'sporcular', uid, 'performans'), { ...veri, kaynak: 'ai_kamera', createdAt: serverTimestamp() });
  return veri;
}

/** Aynı hareketin eski ölçümleri, yeniden eskiye. Sıralama cihazda: ek dizin gerekmesin. */
export async function aiGecmisi(uid, hareket) {
  if (!uid) return [];
  // ponytail: hareket başına 100 kayıt; daha fazlasını biriktiren olursa createdAt dizini eklenir.
  const s = await getDocs(query(collection(db, 'sporcular', uid, 'performans'), where('hareket', '==', hareket), limit(100)));
  return oncekiler(s.docs.map((d) => d.data()));
}
