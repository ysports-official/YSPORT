/**
 * Hukuk kapısının uygulama tarafı: bilgiyi toplar, hukukKontrol'e sorar, sonucu yazar, uygun değilse DURDURUR.
 * Kayıt: hukukIzleri/{id} = { uid, islem, sonuc, kodlar, at }. Ad, metin ve tutar yazılmaz.
 */
import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';
import { hukukKontrol } from './hukukKapisi';
import { imzaliMi } from './imzaKurallari';
import { metinleriOku } from './hukukAjani';
import { PAY_ORANLARI } from './ajanKurallari';
import { BELGELER, SOZLESMELER } from '../data/legalTexts';

/** Sporcu ve sponsor metinleri uygulamayla çelişmiyor mu? Çelişki varken gerçek sponsorluk ilerlemez. */
export const metinUygun = () => metinleriOku({ sporcu: SOZLESMELER.sporcu, sponsor: SOZLESMELER.sponsor }, PAY_ORANLARI).every((m) => !m.celiskiler.length);

/** Kişinin yaş, onay, veli izni ve rıza durumu. Okunamayan bilgi izin sayılmaz; hata fırlatır. */
export async function kisiDurumu(uid) {
  const s = await getDoc(doc(db, 'users', uid));
  const u = s.data() || {}, kucuk = u.isMinor !== false;
  const veli = kucuk && u.consentToken ? (await getDoc(doc(db, 'parentalConsents', u.consentToken))).data() : null;
  return {
    kucuk, onay: veli?.status === 'revoked' ? 'revoked' : u.consentStatus, veliIzin: veli?.permissions,
    aydinlatma: u.consents?.aydinlatma?.surum === BELGELER.aydinlatma.surum,
    rizaOlcum: u.rizalar?.ai_olcum?.verildi === true, rizaKesfet: u.rizalar?.kesfet_yayin?.verildi === true,
    imzali: imzaliMi(u.imzalar?.sporcu, SOZLESMELER.sporcu), metinUygun: metinUygun(),
  };
}

export function izYaz({ islem, sonuc, kodlar }) {
  const uid = auth.currentUser?.uid;
  // Kayıt yazılamazsa işlem bozulmaz: karar zaten verildi.
  if (uid) addDoc(collection(db, 'hukukIzleri'), { uid, islem, sonuc, kodlar, at: serverTimestamp() }).catch((e) => console.warn('hukuk kaydı:', e.message));
}

export class HukukEngeli extends Error {
  constructor(sonuc) { super(sonuc.mesaj); this.name = 'HukukEngeli'; this.sonuc = sonuc; }
}
/** Uygunsa sonucu döner, değilse HukukEngeli fırlatır (mesajı kullanıcıya gösterilir). */
export function hukukBak(islem, v) {
  const s = hukukKontrol(islem, v);
  izYaz(s);
  if (s.sonuc !== 'uygun') throw new HukukEngeli(s);
  return s;
}
