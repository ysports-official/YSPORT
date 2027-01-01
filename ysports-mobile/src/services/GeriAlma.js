/**
 * GERİ ALMA — kişinin ya da yöneticinin kendi yaptığı işi geri alması; yetkiyi firestore.rules denetler, burada yeni yetki yoktur.
 * Uçtan uca sınama: scripts/tamSinama.mjs, "Geri alma" bölümü.
 */
import { collection, deleteDoc, doc, getDocs, increment, limit, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from './FirebaseConfig';

/** Kulübün sponsor satırı hangi teklife ait? Yeni kayıtlarda kimlik aynıdır; eskilerde iki kayıt aynı anda yazıldığı için saat birebir tutar. */
export const satirTeklifi = (satir, teklifler) => teklifler.find((t) => t.id === satir.id)
  || teklifler.find((t) => t.createdAt && satir.createdAt && t.sponsorAdi === satir.sponsorAdi && t.createdAt.isEqual(satir.createdAt)) || null;
export async function kulupTeklifleri(uid) {
  return (await getDocs(query(collection(db, 'sponsorTeklifleri'), where('kulupUid', '==', uid), limit(500)))).docs.map((d) => ({ ...d.data(), id: d.id }));
}
/** Teklif ve kulübün listesindeki satırı birlikte kalkar. Sporcu o arada kabul ettiyse kural reddeder, ikisi de kalır. */
export async function teklifGeriCek(uid, satir, teklif) {
  const b = writeBatch(db);
  if (teklif) b.delete(doc(db, 'sponsorTeklifleri', teklif.id));
  b.delete(doc(db, 'kulupler', uid, 'sponsorlar', satir.id));
  await b.commit();
}

export const soruGeriCek = (id) => deleteDoc(doc(db, 'destekSorulari', id));

export async function lisanslarim(uid) {
  const l = (await getDocs(query(collection(db, 'lisanslar'), where('fedUid', '==', uid), limit(500)))).docs.map((d) => ({ ...d.data(), id: d.id }));
  return l.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
export async function lisansSil(uid, id) {
  const b = writeBatch(db);
  b.delete(doc(db, 'lisanslar', id));
  b.update(doc(db, 'federasyonlar', uid), { lisansSayisi: increment(-1) });
  await b.commit();
}

/** İl boşalınca kural onayı da düşürür: temsilci ilindeki sporcuları o an göremez olur. */
export const gorevBirak = (uid) => updateDoc(doc(db, 'ilTemsilcileri', uid), { il: '', onayli: false, gorevBirakti: serverTimestamp() });

/** Yönetici: kurum onayı. Kaldırılan hesap bekleyenler listesine düşmez, "Onaylı kurumlar" altında kalır. */
export const kurumOnayla = (ref, yonetici) => updateDoc(ref, { onayli: true, onaylayan: yonetici, onayTarihi: serverTimestamp(), onayKaldirildi: null });
export const kurumOnayiKaldir = (ref, yonetici) => updateDoc(ref, { onayli: false, onaylayan: yonetici, onayKaldirildi: serverTimestamp() });
