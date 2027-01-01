/** Sporcunun duyurularını okur: kendi ili, kulübü ve dalı ayrı sorgulanır; yoksa kalabalıkta kendi duyurusu ilk 100'ün dışında kalırdı. */
import { collection, getDocsFromServer, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from './FirebaseConfig';

// FromServer: bağlantı yokken getDocs hata vermez, boş liste döndürür; "duyuru yok" yazısı yanlış olurdu.
// ponytail: kulüp ve dal sorgusu sırasız ve sınırsız (yeni dizin istemez); biri yüzlerce duyuru yazarsa dizin eklenip sınırlanır.
export async function duyurulariOku({ kulup, il, dal }) {
  const d = collection(db, 'duyurular'), sirali = [orderBy('createdAt', 'desc'), limit(100)];
  const s = await Promise.all([
    query(d, ...sirali),   // adı elle, başka yazımla girilmiş kayıtlar için
    il && query(d, where('il', '==', il), ...sirali),
    kulup && query(d, where('kulup', '==', kulup)),
    dal && query(d, where('sporDali', '==', dal)),
  ].filter(Boolean).map((q) => getDocsFromServer(q)));
  return [...new Map(s.flatMap((x) => x.docs).map((x) => [x.id, { id: x.id, ...x.data() }])).values()];
}
