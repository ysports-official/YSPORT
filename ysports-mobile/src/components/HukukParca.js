/** Hukuk ekranının ve yönetici panelinin ortak verisi. */
import { useEffect, useMemo, useState } from 'react';
import { collection, getDocsFromServer, limit, orderBy, query, startAfter, where } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { ISLEMLER } from '../services/hukukKapisi';
import { metinleriOku } from '../services/hukukAjani';
import { PAY_ORANLARI } from '../services/ajanKurallari';
import { BELGELER, SOZLESMELER } from '../data/legalTexts';
import { SORULAR } from '../data/hukukSorulari';
import { gunYaz, useKoleksiyonlar } from './MuhasebeParca';

export const METINLER = metinleriOku({ ...SOZLESMELER, ...BELGELER }, PAY_ORANLARI);
export const EK = { metinler: METINLER, sorular: SORULAR };
const gunu = (t) => gunYaz(t?.toDate?.() || new Date());

/** Herkese açık sporcular, 100'er 100'er (kural daha fazlasına izin vermez). */
async function acikSporcular() {
  const l = [];
  for (let son = null; ;) {
    const s = await getDocsFromServer(query(collection(db, 'sporcular'), where('visibility', '==', 'public'), orderBy('__name__'), ...(son ? [startAfter(son)] : []), limit(100)));
    l.push(...s.docs.map((d) => ({ ...d.data(), id: d.id })));
    if (s.size < 100) return l;
    son = s.docs[s.size - 1];
  }
}

export function useAcikSporcular() {
  const [liste, setListe] = useState(null);
  const [hata, setHata] = useState(false);
  useEffect(() => { acikSporcular().then(setListe, () => setHata(true)); }, []);
  return { liste, hata };
}

export function useHukuk() {
  const { v, hata } = useKoleksiyonlar(['hukukKayitlari', 'hukukOzet', 'destekSorulari', 'anlasmalar', 'hukukIzleri']);
  const { liste: acikL, hata: acikHata } = useAcikSporcular();
  const veri = useMemo(() => {
    if (!v || !acikL) return null;
    const acik = new Map(acikL.map((s) => [s.id, s])), ozet = new Map(v.hukukOzet.map((o) => [o.id, o]));
    return {
      kayitlar: v.hukukKayitlari.map((k) => ({ ...k, sira: k.at?.toMillis?.() || Date.now() })),
      ozetler: v.hukukOzet, anlasmalar: v.anlasmalar,
      izler: v.hukukIzleri.map((i) => ({ id: i.id, ad: ISLEMLER[i.islem]?.ad || i.islem, sonuc: i.sonuc, kodlar: i.kodlar, ms: i.at?.toMillis?.() || Date.now() })).filter((i) => i.ms > Date.now() - 30 * 864e5).sort((x, y) => y.ms - x.ms),
      destek: v.destekSorulari.map((d) => ({ id: d.id, soru: d.soru, cevaplandi: !!d.cevap, gun: gunu(d.createdAt), cevapGun: d.cevap ? gunu(d.cevapTarihi) : '' })),
      sporcular: [...new Set([...acik.keys(), ...ozet.keys()])].map((id) => {
        const s = acik.get(id), o = ozet.get(id);
        return { id, ad: s?.fullName || `Hesap ${id.slice(0, 6)}`, visibility: s ? 'public' : 'restricted', isMinor: o ? o.cocuk : s?.isMinor, consentStatus: o ? o.onay : s?.consentStatus, dogum: o?.dogum || s?.dogumYili };
      }),
    };
  }, [v, acikL]);
  return { hata: hata || acikHata, veri };
}
