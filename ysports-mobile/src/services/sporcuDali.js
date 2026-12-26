import { doc, getDoc } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { sadelestir } from './aramaGecmisi';
import { SPORTS_CATALOG } from '../data/sportsCatalog';

/** Sporcunun profilindeki dalın katalogdaki adı; yoksa null. */
export async function sporcununDali(uid) {
  const [a, b] = await Promise.all(['users', 'sporcular'].map((k) => getDoc(doc(db, k, uid)).then((s) => s.data()?.sporDali).catch(() => null)));
  const bul = (x) => x && SPORTS_CATALOG.find((s) => sadelestir(s.name) === sadelestir(x).trim())?.name;
  return bul(b) || bul(a) || null;
}
