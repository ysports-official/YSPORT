/**
 * Sponsorluk: kulüp teklifi yazar → sporcu yanıtlar → yönetici yatırımın geldiğini onaylar →
 * sporcu izin verdiyse herkese duyurulur (tutar yazılmaz). Yetkiyi firestore.rules denetler.
 */
import { collection, doc, deleteDoc, getDoc, getDocs, limit, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';
import { hukukBak, kisiDurumu } from './HukukServisi';

const oku = async (alan, deger) => {
  const s = await getDocs(query(collection(db, 'sponsorTeklifleri'), where(alan, '==', deger), limit(100)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
};
const teklif = (id) => doc(db, 'sponsorTeklifleri', id);
const duyuru = (id) => doc(db, 'bildirimler', `sponsorluk_${id}`);

export const tekliflerim = (uid) => oku('athleteId', uid);
/** Reddetmek her zaman serbesttir; kabul önce hukuk kontrolünden geçer. */
export async function teklifYanitla(t, durum, duyuruIzni = false) {
  if (durum === 'kabul') {
    const uid = auth.currentUser.uid, [kisi, kart] = await Promise.all([kisiDurumu(uid), getDoc(doc(db, 'sporcular', uid))]);
    hukukBak('kabul', { ...kisi, sponsor: t.sponsorAdi, lisansli: !!String(kart.data()?.lisansNo || '').trim() });
  }
  await updateDoc(teklif(t.id), { durum, duyuruIzni, yanitTarihi: serverTimestamp() });
}

export async function duyuruyuKaldir(t) {
  await updateDoc(teklif(t.id), { duyuruIzni: false });
  if (t.yatirimGeldi) await deleteDoc(duyuru(t.id));
}

/** Yönetici: kabul edilmiş, yatırımı henüz onaylanmamış teklifler. */
export async function yatirimBekleyenler() {
  const l = (await oku('durum', 'kabul')).filter((t) => t.athleteId && !t.yatirimGeldi);
  return Promise.all(l.map(async (t) => {
    const s = await getDoc(doc(db, 'sporcular', t.athleteId)).then((d) => d.data() || {}).catch(() => ({}));
    return { ...t, sporcuAdi: s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') };
  }));
}

export async function yatirimGeldi(t) {
  const b = writeBatch(db);
  b.update(teklif(t.id), { yatirimGeldi: true, yatirimTarihi: serverTimestamp() });
  if (t.duyuruIzni) {
    b.set(duyuru(t.id), { tur: 'sponsorluk', sporcuUid: t.athleteId, sporcuAdi: t.sporcuAdi || 'Bir sporcu',
      sponsorAdi: t.sponsorAdi, teklifId: t.id, createdAt: serverTimestamp() });
  }
  await b.commit();
}
