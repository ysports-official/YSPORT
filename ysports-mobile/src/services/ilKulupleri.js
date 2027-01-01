/** Listedeki sporcuların illerinde bulunan kulüpler (ilçe başlığı için). Bütün ülke okunmaz. */
import { collection, getDocsFromServer, query, where } from 'firebase/firestore';
import { db } from './FirebaseConfig';

export async function ilKulupleri(sporcular) {
  const iller = [...new Set(sporcular.map((s) => s.sehir || s.il).filter(Boolean))], l = [];
  for (let i = 0; i < iller.length; i += 30) l.push(getDocsFromServer(query(collection(db, 'kulupler'), where('sehir', 'in', iller.slice(i, i + 30)))));   // "in" en çok 30 değer alır
  return (await Promise.all(l)).flatMap((x) => x.docs.map((d) => d.data()));
}
