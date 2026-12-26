/**
 * Sporcunun yazdığı kulüp adını, onaylı kulübün KENDİ yazımına çevirir ("samsunspor" → "Samsunspor").
 * Kulüp sporcusunu bu adın birebir aynısıyla bulur; harf farkı bağlantıyı koparıyordu.
 */
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { listedenBul } from './aramaGecmisi';

export async function kulupAdiniEsle(ad) {
  const t = String(ad || '').trim();
  if (!t) return '';
  try {
    // ponytail: 500 kulüp; aşılırsa adın sade hâli kayda yazılıp ona göre sorgulanır.
    const s = await getDocs(query(collection(db, 'kulupler'), where('onayli', '==', true), limit(500)));
    return listedenBul(s.docs.map((d) => d.data().kulupAdi || ''), t) || t;
  } catch { return t; }   // okunamazsa yazılan ad kalır
}
