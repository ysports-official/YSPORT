/** Saha testi kayıtları: sporcular/{uid}/performans (kaynak: saha_testi). Video hiçbir yere yüklenmez. */
import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { onay } from './MacService';

const yol = (uid) => collection(db, 'sporcular', uid, 'performans');

/** @param onayTur 'kulup' | 'temsilci': kurum sporcusu adına yazıyorsa. Yetkiyi firestore.rules denetler. */
export async function testKaydet(uid, kayit, onayTur) {
  const r = await addDoc(yol(uid), { ...kayit, kaynak: 'saha_testi', createdAt: serverTimestamp(), ...(onayTur ? onay(onayTur) : {}) });
  return { ...kayit, id: r.id, createdAt: Date.now() };
}
export async function testKayitlari(uid) {
  if (!uid) return [];
  const s = await getDocs(query(yol(uid), where('kaynak', '==', 'saha_testi'), limit(500)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}
