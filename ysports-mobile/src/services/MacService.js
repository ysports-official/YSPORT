/** Maç analizi kayıtları: sporcular/{uid}/performans (kaynak: mac_analizi). Video hiçbir yere yüklenmez. */
import { collection, addDoc, doc, getDocs, query, updateDoc, where, limit, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';
import { macDogrula } from './macKurallari';

const yol = (uid) => collection(db, 'sporcular', uid, 'performans');

export const onay = (tur) => ({ onaylayan: auth.currentUser?.uid || '', onayTur: tur, onayTarihi: serverTimestamp() });

/** @param onayTur 'kulup' | 'temsilci': kurum sporcusu adına sayıyorsa kayıt onaylı doğar. Yetkiyi firestore.rules denetler. */
export async function macKaydet(uid, ham, dal, onayTur) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const veri = macDogrula(ham, dal);
  if (!veri) throw new Error('Kaydedilecek olay yok.');
  const r = await addDoc(yol(uid), { ...veri, kaynak: 'mac_analizi', createdAt: serverTimestamp(), ...(onayTur ? onay(onayTur) : {}) });
  return { ...veri, id: r.id, ...(onayTur ? { onayTur } : {}) };
}

export async function macKayitlari(uid) {
  if (!uid) return [];
  // ponytail: 200 maç; fazlası olursa createdAt dizini eklenir.
  const s = await getDocs(query(yol(uid), where('kaynak', '==', 'mac_analizi'), limit(200)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export const macOnayla = (uid, id, onayTur) => updateDoc(doc(yol(uid), id), onay(onayTur));
