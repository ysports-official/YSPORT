/** Sporcunun yolu ve hedefleri: Firestore okuma/yazma. Kurallar: sporcuYolu.js, yetki: firestore.rules (yonlendirme). */
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './FirebaseConfig';
import { imzaBelgesi } from './imzaBelgeleri';
import { imzaliMi } from './imzaKurallari';
import { olcumSayisi } from './puanDurumu';
import { guncelOlcumler } from './SgdSync';
import { tekliflerim } from './SponsorlukService';
import { teklifDurumu } from './sporcuYolu';
import { haftaBasi } from './kocAjani';

const durumRef = (uid) => doc(db, 'sporcular', uid, 'yol', 'durum');
const hedefler = (uid) => collection(db, 'sporcular', uid, 'yonlendirme');

/** Sporcunun kendi telefonu: adımları gerçek kayıtlardan bulur, kurumların görebileceği özeti yazar (tutar ve sponsor adı yok). */
export async function yolumuOku(uid) {
  const [sp, u, perf, tekl, eski] = await Promise.all([
    getDoc(doc(db, 'sporcular', uid)), getDoc(doc(db, 'users', uid)), getDocs(collection(db, 'sporcular', uid, 'performans')), tekliflerim(uid), getDoc(durumRef(uid)),
  ]);
  const user = u.data() || {};
  // Onay ve yaşın kaynağı kişinin hesabıdır; sporcu kartındaki kopya gecikebilir.
  const sporcu = { ...user, ...sp.data(), isMinor: user.isMinor, consentStatus: user.consentStatus };
  const d = { olcum: olcumSayisi(sporcu.sporDali, guncelOlcumler(perf.docs.map((x) => x.data()))), imzali: imzaliMi(user.imzalar?.sporcu, imzaBelgesi('sporcu')), teklif: teklifDurumu(tekl) };
  const e = eski.data();
  if (sp.exists() && (!e || Object.keys(d).some((k) => d[k] !== e[k]))) setDoc(durumRef(uid), { ...d, at: serverTimestamp() }).catch((x) => console.warn('yol:', x.message));
  return { sporcu, ...d };
}
const ozet = (s) => { const d = s.data() || {}; return { olcum: d.olcum ?? null, imzali: d.imzali ?? null, teklif: d.teklif ?? null }; };
/** Kurum: sporcunun kartı ve kendi telefonunun yazdığı özet. */
export async function yolunuOku(uid) {
  const [sp, d] = await Promise.all([getDoc(doc(db, 'sporcular', uid)), getDoc(durumRef(uid))]);
  if (!sp.exists()) throw new Error('kayıt yok');
  return { sporcu: sp.data(), ...ozet(d) };
}
/** Kurumun bütün sporcularının özeti: { uid: {...} }. ponytail: sporcu başına bir okuma; il başına yüzlerce sporcuda karta sayaç yazmaya geçilir. */
export async function yollariOku(sporcular) {
  const l = await Promise.all(sporcular.map((s) => getDoc(durumRef(s.id)).then((d) => [s.id, ozet(d)], () => [s.id, {}])));
  return Object.fromEntries(l);
}

export const hedefleriOku = (uid) => getDocs(query(hedefler(uid), orderBy('at', 'desc'), limit(20))).then((s) => s.docs.map((d) => ({ id: d.id, ...d.data() })));
/** Aynı konu aynı sporcuya haftada bir kez gider: kimlikte hafta yazar. Zaten gitmişse sessizce geçilir. */
export async function hedefGonder(uidler, konu, rol, veren, gun) {
  let giden = 0, once = 0, hata = 0;
  for (const uid of uidler) {
    const r = doc(hedefler(uid), `${veren}_${konu}_${haftaBasi(gun)}`);
    try {
      if ((await getDoc(r)).exists()) { once++; continue; }
      await setDoc(r, { konu, kimden: rol, veren, durum: 'acik', at: serverTimestamp() });
      giden++;
    } catch (e) { hata++; console.warn('hedef:', e.message); }
  }
  return { giden, once, hata };
}
export const hedefYapildi = (uid, id) => updateDoc(doc(hedefler(uid), id), { durum: 'yapildi', yapildiAt: serverTimestamp() });
export const gonderimMetni = ({ giden, once, hata }) => [giden && `${giden} sporcuya gönderildi.`, once && `${once} sporcuya bu hafta zaten gönderilmişti.`, hata && `${hata} sporcuya gönderilemedi. İnternetini kontrol edip yeniden dene.`].filter(Boolean).join(' ') || 'Gönderilecek sporcu yok.';
