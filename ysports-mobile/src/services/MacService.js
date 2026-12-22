/** Maç analizi kayıtları: sporcular/{uid}/performans (kaynak: mac_analizi). Video hiçbir yere yüklenmez. */
import { collection, addDoc, getDocs, query, where, limit, serverTimestamp } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { macDogrula } from './macKurallari';

const yol = (uid) => collection(db, 'sporcular', uid, 'performans');

export async function macKaydet(uid, ham, dal) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const veri = macDogrula(ham, dal);
  if (!veri) throw new Error('Kaydedilecek olay yok.');
  await addDoc(yol(uid), { ...veri, kaynak: 'mac_analizi', createdAt: serverTimestamp() });
  return veri;
}

export async function macKayitlari(uid) {
  if (!uid) return [];
  // ponytail: 200 maç; fazlası olursa createdAt dizini eklenir.
  const s = await getDocs(query(yol(uid), where('kaynak', '==', 'mac_analizi'), limit(200)));
  return s.docs.map((d) => d.data());
}
