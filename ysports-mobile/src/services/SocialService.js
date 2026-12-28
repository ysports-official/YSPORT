/**
 * Y SPORTS — sosyal medya gönderisi bildirimi
 *
 * Sporcu, @ysports etiketiyle paylaştığı Instagram/TikTok gönderisinin
 * bağlantısını buraya bırakır; YÖNETİCİ bakıp onaylar.
 *
 * Neden otomatik doğrulama yok: Instagram/TikTok gönderi içeriğini
 * üçüncü taraf uygulamalara programatik olarak vermiyor. Ayrıntı ve
 * kabul kuralları için: `sosyalRules.js`.
 *
 * Kayıt: sporcular/{uid}/sosyalGonderiler/{docId}
 */
import {
  collection, addDoc, getDocs, query, where, orderBy, onSnapshot, serverTimestamp, limit,
} from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { hukukBak, kisiDurumu } from './HukukServisi';
import { baglantiyiDenetle } from './sosyalRules';

/**
 * Gönderi bağlantısını inceleme kuyruğuna bırakır.
 * @throws bağlantı geçersizse ya da aynı bağlantı zaten bildirilmişse
 */
export async function gonderiBildir(uid, hamLink) {
  if (!uid) throw new Error('Oturum bulunamadı.');

  const sonuc = baglantiyiDenetle(hamLink);
  if (!sonuc.ok) throw new Error(sonuc.hata);
  hukukBak('gonderi', await kisiDurumu(uid));

  const koleksiyon = collection(db, 'sporcular', uid, 'sosyalGonderiler');

  // Aynı gönderiyi ikinci kez bildirmek kuyruğu şişirir — sessizce engelle.
  const ayni = await getDocs(query(koleksiyon, where('url', '==', sonuc.url), limit(1)));
  if (!ayni.empty) {
    throw new Error('Bu gönderiyi zaten bildirmişsin. Sonucu aşağıdaki listeden takip edebilirsin.');
  }

  const data = {
    url: sonuc.url,
    platform: sonuc.platform,
    reviewStatus: 'pending',
    createdAt: serverTimestamp(),
  };
  const created = await addDoc(koleksiyon, data);
  return { id: created.id, ...data };
}

/** Sporcunun bildirdiği gönderileri canlı dinler. Aboneliği iptal eden fonksiyon döner. */
export function gonderileriIzle(uid, cb, onError) {
  const q = query(
    collection(db, 'sporcular', uid, 'sosyalGonderiler'),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))), onError);
}
