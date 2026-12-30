/**
 * Sponsorun okuyabildiği TEK sporcu kaydı: sponsorKartlari/{uid}. Asıl kayıtta puan, kulüp, lisans ve doğum yılı da var;
 * sponsor onu okuyamaz (firestore.rules). Kart sporcunun kendi telefonunda yazılır, kural her alanı asıl kayıtla karşılaştırır.
 */
import { deleteDoc, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { sponsorKarti } from './sponsorGorunum';
import { ILLER } from './kartKurallari';
import { yazimDuzelt } from './aramaGecmisi';
import { SPORTS_CATALOG } from '../data/sportsCatalog';

const ref = (uid) => doc(db, 'sponsorKartlari', uid);
const yaz = async (uid, s) => {
  const k = sponsorKarti(s);
  if (k) await setDoc(ref(uid), { ...k, updatedAt: serverTimestamp() }); else await deleteDoc(ref(uid));
};
export const kartiYansit = async (uid) => yaz(uid, (await getDoc(doc(db, 'sporcular', uid))).data());

/** Eski kayıtta il/branş listedeki yazımla değilse ("İstanbul ") düzeltir; temsilci ve federasyon sporcuyu bu yazımla arar. */
export async function kaydiDuzelt(uid) {
  const [s, u] = (await Promise.all(['sporcular', 'users'].map((k) => getDoc(doc(db, k, uid))))).map((x) => x.data());
  if (!s) return;
  const y = yazimDuzelt(s, u, { sehir: ILLER, sporDali: SPORTS_CATALOG.map((x) => x.name) });
  if (Object.keys(y).length) await setDoc(doc(db, 'sporcular', uid), { ...y, updatedAt: serverTimestamp() }, { merge: true });
}

/** Asıl kayıt değiştikçe kartı yeniler. Başarısız olursa sonraki değişiklikte ya da açılışta yeniden denenir. */
export function kartiIzle(uid) {
  let son;
  kaydiDuzelt(uid).catch((e) => console.warn('kayıt yazımı:', e.message));
  return onSnapshot(doc(db, 'sporcular', uid), { includeMetadataChanges: true }, (d) => {
    // Çevrimdışı boş önbellek "kayıt yok" sanılıp kart silinmesin.
    if (d.metadata.fromCache || d.metadata.hasPendingWrites) return;
    const s = d.data(), m = JSON.stringify(sponsorKarti(s));
    if (m === son) return;
    son = m;
    yaz(uid, s).catch((e) => { son = undefined; console.warn('sponsor kartı:', e.message); });
  }, () => {});
}
