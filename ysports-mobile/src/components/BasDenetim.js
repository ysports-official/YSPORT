/** Bütün denetçilerin ortak sonucu: yönetici paneli ve Denetim ekranı kullanır. Panel açılınca kendiliğinden çalışır. */
import { useEffect, useMemo, useState } from 'react';
import { collection, collectionGroup, getDocsFromServer, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { denetle } from '../services/denetimAjani';
import { VAKALAR as MUHASEBE_VAKA } from '../services/denetimVakalari';
import { hukukDenetle } from '../services/hukukAjani';
import { VAKALAR as HUKUK_VAKA } from '../services/hukukVakalari';
import { ajanDenetle } from '../services/ajanDenetimi';
import { dalSinavlari } from '../services/dalAjani';
import { buyumeDenetle } from '../services/buyumeAjani';
import { BOLUMLER, basDenetle, bolumDenetle, denetciSina } from '../services/bolumDenetimi';
import { VAKALAR as BOLUM_VAKA } from '../services/bolumVakalari';
import { VAKALAR as TEMSILCI_VAKA, sinavIcin } from '../services/temsilciDenetimi';
import { VAKALAR as EKIP_VAKA, ekipDenetle } from '../services/sponsorEkibi';
import { VAKALAR as FED_VAKA, federasyonDenetle } from '../services/federasyonIliskileri';
import { VAKALAR as DESTEK_VAKA, destekDenetle, sinavIcin as destekSinav } from '../services/temsilciDestek';
import { VAKALAR as YAZIM_VAKA, yazimDenetle } from '../services/yazimAjani';
import { useFederasyonlar, useTemsilciDestek } from './DestekParca';
import { useSponsorEkibi } from './SponsorEkibiParca';
import { useAjanlar } from './AjanParca';
import { useBuyume } from './BuyumeParca';
import { bugun, useKoleksiyonlar, useMuhasebe } from './MuhasebeParca';
import { EK, useAcikSporcular, useHukuk } from './HukukParca';

const ms = (t) => t?.toMillis?.() || Date.parse(t) || Date.now();
let sinav = null;
/** Denetçilerin kendi sınavı; kod değişmedikçe sonuç değişmez, bir kez çalışır. */
const sinavlar = () => (sinav ||= [
  { ad: 'Muhasebe', soru: MUHASEBE_VAKA.length, yanlis: denetciSina(denetle, MUHASEBE_VAKA, { bugun: '2026-12-15' }) },
  { ad: 'Hukuk', soru: HUKUK_VAKA.length, yanlis: denetciSina(hukukDenetle, HUKUK_VAKA, { bugun: '2026-12-15' }) },
  { ad: 'Bölümler', soru: BOLUM_VAKA.length, yanlis: denetciSina(bolumDenetle, BOLUM_VAKA) },
  { ad: 'İl temsilcileri', soru: TEMSILCI_VAKA.length, yanlis: denetciSina(sinavIcin, TEMSILCI_VAKA) },
  { ad: 'Sponsor bulma', soru: EKIP_VAKA.length, yanlis: denetciSina(ekipDenetle, EKIP_VAKA, { gun: '2026-12-15' }) },
  { ad: 'Federasyon ilişkileri', soru: FED_VAKA.length, yanlis: denetciSina(federasyonDenetle, FED_VAKA, { gun: '2026-12-15' }) },
  { ad: 'İl temsilcisi desteği', soru: DESTEK_VAKA.length, yanlis: denetciSina(destekSinav, DESTEK_VAKA) },
  { ad: 'Yazım', soru: YAZIM_VAKA.length, yanlis: denetciSina(yazimDenetle, YAZIM_VAKA) },
  { ad: 'Spor dalı ajanları', soru: dalSinavlari().length, yanlis: dalSinavlari().filter((d) => d.yanlis.length).map((d) => d.ad) },
]);

/** Gizli videolar da denetlenir; o yüzden koleksiyon grubunun tamamı okunur. ponytail: binlerce videoda sayfalamaya geçilir. */
function useIcerik() {
  const [d, setD] = useState({ v: null, hata: false });
  useEffect(() => {
    const oku = (ad) => getDocsFromServer(collectionGroup(db, ad)).then((s) => s.docs.map((x) => ({ id: x.id, uid: x.ref.parent.parent?.id, ...x.data(), atMs: ms(x.data().createdAt) })));
    Promise.all([oku('videolar'), oku('sosyalGonderiler')]).then(([videolar, gonderiler]) => setD({ v: { videolar, gonderiler }, hata: false }), () => setD({ v: null, hata: true }));
  }, []);
  return d;
}

function useBolumler() {
  const { v, hata } = useKoleksiyonlar(['hukukOzet', 'sikayetler', 'sponsorTeklifleri', 'kulupler', 'federasyonlar', 'ilTemsilcileri']);
  const { liste, hata: h2 } = useAcikSporcular(), { v: ic, hata: h3 } = useIcerik();
  const veri = useMemo(() => v && liste && ic && {
    ...ic, sporcular: liste, ozetler: v.hukukOzet,
    sikayetler: v.sikayetler.map((s) => ({ ...s, atMs: ms(s.createdAt) })),
    teklifler: v.sponsorTeklifleri.map((t) => ({ ...t, atMs: ms(t.createdAt), yanitMs: ms(t.yanitTarihi) })),
    kulupler: v.kulupler.map((k) => ({ id: k.id, ad: k.kulupAdi, yer: k.sehir || k.il, onayli: k.onayli, atMs: ms(k.createdAt) })),
    federasyonlar: v.federasyonlar.map((k) => ({ id: k.id, ad: k.fedAdi, yer: k.sporDali, onayli: k.onayli, atMs: ms(k.createdAt) })),
    temsilciler: v.ilTemsilcileri.map((k) => ({ id: k.id, ad: k.fullName || [k.ad, k.soyad].filter(Boolean).join(' '), yer: k.il, onayli: k.onayli, atMs: ms(k.createdAt) })),
  }, [v, liste, ic]);
  return { veri, hata: hata || h2 || h3 };
}

/** Yazım ajanı: yayındaki duyurular ve ajana öğretilen cevaplar. Uygulamanın kendi yazılarına her gün scripts/yazimDenetle.mjs bakar. */
function useYazim(bilgiler) {
  const [d, setD] = useState({ l: null, hata: false });
  useEffect(() => { getDocsFromServer(query(collection(db, 'duyurular'), orderBy('createdAt', 'desc'), limit(100))).then((s) => setD({ l: s.docs.map((x) => ({ yer: 'Duyuru', metin: [x.data().baslik, x.data().metin || x.data().text].filter(Boolean).join('\n') })), hata: false }), () => setD({ l: null, hata: true })); }, []);
  const bulgular = useMemo(() => d.l && bilgiler && yazimDenetle({ yazilar: [...d.l, ...bilgiler.filter((b) => b.durum === 'acik').flatMap((b) => [{ yer: `Öğretilen soru, ${b.soru}`, metin: b.soru }, { yer: `Öğretilen cevap, ${b.soru}`, metin: b.cevap }])] }), [d.l, bilgiler]);
  return { bulgular, hata: d.hata };
}

export function useBasDenetim() {
  const m = useMuhasebe(), h = useHukuk(), a = useAjanlar(), b = useBuyume(), k = useBolumler(), e = useSponsorEkibi(), f = useFederasyonlar(), t = useTemsilciDestek(), y = useYazim(a.veri?.bilgiler);
  const fl = useMemo(() => f.veri && federasyonDenetle({ ...f.veri, gun: bugun() }), [f.veri]);
  const tl = useMemo(() => t.veri && destekDenetle(t.veri), [t.veri]);
  const el = useMemo(() => e.veri && ekipDenetle({ ...e.veri, gun: bugun() }), [e.veri]);
  const ml = useMemo(() => m.veri && denetle({ ...m.veri, bugun: bugun() }), [m.veri]);
  const hl = useMemo(() => h.veri && hukukDenetle({ ...h.veri, ...EK, bugun: bugun() }), [h.veri]);
  const al = useMemo(() => a.veri && ajanDenetle(a.veri), [a.veri]);
  const bl = useMemo(() => b.veri && buyumeDenetle(b.veri), [b.veri]);
  const kl = useMemo(() => k.veri && bolumDenetle(k.veri), [k.veri]);
  return useMemo(() => ({ sinavlar: sinavlar(), ...basDenetle([
    { ad: 'Muhasebe', ikon: 'calculator-variant-outline', ekran: 'Muhasebe', bulgular: ml, okunamadi: m.hata },
    { ad: 'Hukuk', ikon: 'scale-balance', ekran: 'Hukuk', bulgular: hl, okunamadi: h.hata },
    { ad: 'Ajanlar', ikon: 'robot-outline', ekran: 'Ajanlar', bulgular: al, okunamadi: a.hata },
    { ad: 'Büyüme', ikon: 'chart-line', ekran: 'Buyume', bulgular: bl, okunamadi: b.hata },
    { ad: 'Sponsor bulma', ikon: 'magnify', ekran: 'SponsorEkibi', bulgular: el, okunamadi: e.hata },
    { ad: 'Federasyon ilişkileri', ikon: 'bank-outline', ekran: 'FederasyonIliski', bulgular: fl, okunamadi: f.hata },
    { ad: 'İl temsilcisi desteği', ikon: 'account-heart-outline', ekran: 'TemsilciDestek', bulgular: tl, okunamadi: t.hata },
    { ad: 'Yazım', ikon: 'spellcheck', bulgular: y.bulgular, okunamadi: y.hata || a.hata },
    ...Object.entries(BOLUMLER).map(([id, [ad, ikon]]) => ({ ad, ikon, bulgular: kl && kl.filter((x) => x.bolum === id), okunamadi: k.hata })),
  ], sinavlar()) }), [ml, hl, al, bl, kl, el, fl, tl, y.bulgular, y.hata, f.hata, t.hata, m.hata, h.hata, a.hata, b.hata, k.hata, e.hata]);
}
