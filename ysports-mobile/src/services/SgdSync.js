/**
 * Hesaplanan SGD'yi sporcunun herkese açık kaydına yazar.
 *
 * NEDEN GEREKLİ: SGD cihazda hesaplanıyor. Spor dalı ekranı "bu daldaki
 * sporcuları SGD sırasıyla göster" diyorsa, puanın Firestore'da DURUYOR olması
 * gerekir — başkasının ölçümlerini okuyup onun adına hesaplayamayız
 * (kurallar da izin vermez, vermemeli).
 *
 * SgdService saf tutuluyor (node ile test edilebilsin diye), Firestore'a
 * dokunan kısım burada.
 */
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';

/**
 * @param uid    sporcu
 * @param sonuc  sgdHesapla() çıktısı
 * Yetersiz ölçümde de yazılır (sgdScore: null) — böylece eski/yanlış bir puan
 * listede asılı kalmaz.
 */
export async function sgdKaydet(uid, sonuc) {
  if (!uid) return;
  try {
    await setDoc(doc(db, 'sporcular', uid), {
      sgdScore: sonuc?.sgd ?? null,
      sgdTestSayisi: sonuc?.testSayisi ?? 0,
      sgdBant: sonuc?.bant ?? null,
      sgdGuncelleme: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    // Sıralama bilgisi kritik değil; yazılamazsa sessiz geç.
    console.warn('[SgdSync]', e.message);
  }
}
