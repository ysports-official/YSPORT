/**
 * Sponsorun okuyabildiği TEK sporcu kaydı: sponsorKartlari/{uid}. Asıl kayıtta puan, kulüp, lisans ve doğum yılı da var;
 * sponsor onu okuyamaz (firestore.rules). Kart sporcunun kendi telefonunda yazılır, kural her alanı asıl kayıtla karşılaştırır.
 */
import { deleteDoc, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { sponsorKarti } from './sponsorGorunum';

const ref = (uid) => doc(db, 'sponsorKartlari', uid);
const yaz = async (uid, s) => {
  const k = sponsorKarti(s);
  if (k) await setDoc(ref(uid), { ...k, updatedAt: serverTimestamp() }); else await deleteDoc(ref(uid));
};
export const kartiYansit = async (uid) => yaz(uid, (await getDoc(doc(db, 'sporcular', uid))).data());

/** Asıl kayıt değiştikçe kartı yeniler. Başarısız olursa sonraki değişiklikte ya da açılışta yeniden denenir. */
export function kartiIzle(uid) {
  let son;
  return onSnapshot(doc(db, 'sporcular', uid), { includeMetadataChanges: true }, (d) => {
    // Çevrimdışı boş önbellek "kayıt yok" sanılıp kart silinmesin.
    if (d.metadata.fromCache || d.metadata.hasPendingWrites) return;
    const s = d.data(), m = JSON.stringify(sponsorKarti(s));
    if (m === son) return;
    son = m;
    yaz(uid, s).catch((e) => { son = undefined; console.warn('sponsor kartı:', e.message); });
  }, () => {});
}
