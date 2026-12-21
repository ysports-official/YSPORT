/**
 * AI seans kaydı — WebView'dan gelen ölçümü Firestore'a NATIVE tarafta yazar.
 *
 * NEDEN NATIVE: app_bundle.html eskiden doğrudan Firestore'a yazıyordu ve
 * bunu KENDİ (anonim olabilen) oturumuyla yapıyordu. Yani yaş/veli kapısından
 * geçmemiş bir kimlikle sporcu kaydına yazılabiliyordu. Artık WebView yalnızca
 * ölçüyor, yazmayı burası yapıyor: oturum gerçek kullanıcının ve
 * firestore.rules devrede.
 */
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';

/** WebView'dan gelen ham veriden YALNIZCA beklenen alanları alır. */
export function seansiDogrula(ham) {
  if (!ham || typeof ham !== 'object') return null;

  const sayi = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const metin = (v, enFazla = 60) =>
    (typeof v === 'string' && v.length <= enFazla ? v : null);

  const punchCount = sayi(ham.punchCount);
  const dur = sayi(ham.dur);
  // Ölçüm yoksa kayıt açmanın anlamı yok.
  if (punchCount === null && dur === null) return null;

  return {
    sport: metin(ham.sport, 40) || 'bilinmiyor',
    dur,
    punchCount,
    // Birim adları BİLEREK "Index": bunlar bağıl değerler, m/s değil.
    maxSpeedIndex: sayi(ham.maxSpeedIndex),
    avgSpeedIndex: sayi(ham.avgSpeedIndex),
    birim: metin(ham.birim, 40) || 'govde_boyu_sn',
    yontem: metin(ham.yontem, 60) || 'mediapipe_pose',
    // Ölçümün güvenilirliği kare hızına bağlı; kaydedilmezse iki seansın
    // neden farklı çıktığı sonradan anlaşılamaz.
    efektifFps: sayi(ham.efektifFps),
    weakSide: metin(ham.weakSide, 200),
  };
}

/**
 * Seansı `sporcular/{uid}/performans` altına yazar.
 * @throws oturum yoksa ya da veri geçersizse
 */
export async function aiSeansiKaydet(uid, ham) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const veri = seansiDogrula(ham);
  if (!veri) throw new Error('Ölçüm verisi geçersiz.');

  await addDoc(collection(db, 'sporcular', uid, 'performans'), {
    ...veri,
    kaynak: 'ai_kamera',
    createdAt: serverTimestamp(),
  });
  return veri;
}
