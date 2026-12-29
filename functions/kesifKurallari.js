/**
 * KEŞİF AJANI — kulübün "Sporcu ara" ekranı ve haftalık "uygun sporcular" listesi.
 *
 * Kurallar:
 *  - Görünürlük sponsor kuralının AYNISI (sponsorGorunum.js): açık profil; 18 yaş altı yalnız veli onaylı.
 *  - Kart İZİN LİSTESİ ile kurulur: sponsor profili + yaş + mevki + kesif özeti. Sağlık, kilo, boy,
 *    doğum tarihi, iletişim hiçbir zaman eklenmez; yeni bir alan kendiliğinden sızmaz.
 *  - Ölçüm özetini (kesifOzet) sporcu YAZAMAZ; sunucu performans kayıtlarından hesaplar (firestore.rules).
 *  - Transfer/aracılık yok: liste yalnız tanıtır, iletişim uygulama içi teklifle (sponsorTeklifleri gibi) olur.
 *
 * functions/kesifKurallari.js bu dosyanın BİREBİR kopyasıdır (sunucuKopyalari.test.mjs).
 */
import { sponsoraGorunurMu, sponsorProfili } from './sponsorGorunum.js';
import { sporcuYasi } from './yasKurallari.js';

/** Keşifte aranabilen ölçümler. yon: 'dusuk' = küçük iyi (süre). */
export const KESIF_OLCUMLERI = Object.freeze({
  sprint_10: { ad: '10 m sprint', birim: 'sn', yon: 'dusuk', enAz: 1.3, enCok: 4 },
  sprint_20: { ad: '20 m sprint', birim: 'sn', yon: 'dusuk', enAz: 2.4, enCok: 6 },
  sprint_30: { ad: '30 m sprint', birim: 'sn', yon: 'dusuk', enAz: 3.4, enCok: 8 },
  cmj: { ad: 'Aktif sıçrama', birim: 'cm', yon: 'yuksek', enAz: 5, enCok: 90 },
});
export const MEVKILER = Object.freeze(['Kaleci', 'Defans', 'Orta saha', 'Forvet']);
/** Bu mevkiler yalnız futbolundur; başka dalda sorulmaz, gösterilmez, süzülmez. */
export const mevkiVar = (dal) => typeof dal === 'string' && dal.trim().toLowerCase() === 'futbol';

const sayi = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

/** Performans kaydından (saha testi ya da AI ölç) keşif ölçümleri: [{ k, deger, onayli }] */
export function kayittanOlcum(p) {
  if (!p || typeof p !== 'object') return [];
  const onayli = typeof p.onaylayan === 'string' && p.onaylayan !== '';
  const cikti = [];
  if (typeof p.test === 'string' && Object.hasOwn(KESIF_OLCUMLERI, p.test)) cikti.push({ k: p.test, deger: sayi(p.deger), onayli });
  if (p.kaynak === 'ai_kamera' && p.metrikler && typeof p.metrikler === 'object') {
    for (const k of Object.keys(KESIF_OLCUMLERI)) if (k in p.metrikler) cikti.push({ k, deger: sayi(p.metrikler[k]), onayli });
  }
  return cikti.filter((o) => { const t = KESIF_OLCUMLERI[o.k]; return o.deger !== null && o.deger >= t.enAz && o.deger <= t.enCok; });
}

/** Sporcunun kesif özeti: her ölçümün en iyisi. Onaylı (kulüp/temsilci) ölçüm varsa o tercih edilir. */
export function kesifOzeti(kayitlar) {
  const oz = {};
  for (const o of (kayitlar || []).flatMap(kayittanOlcum)) {
    const t = KESIF_OLCUMLERI[o.k], e = oz[o.k];
    const iyi = !e || (o.onayli && !e.onayli) || (o.onayli === e.onayli && (t.yon === 'dusuk' ? o.deger < e.deger : o.deger > e.deger));
    if (iyi) oz[o.k] = { deger: o.deger, onayli: o.onayli };
  }
  return oz;
}

/** Kulübe gösterilecek kart. Görünmemesi gereken sporcu için null. */
export function kesifKarti(id, s, simdi = new Date()) {
  if (!sponsoraGorunurMu(s)) return null;
  const oz = s.kesifOzet && typeof s.kesifOzet === 'object' ? s.kesifOzet : {};
  const olcum = {};
  for (const k of Object.keys(KESIF_OLCUMLERI)) {
    const v = oz[k];
    if (v && sayi(v.deger) !== null) olcum[k] = { deger: v.deger, onayli: v.onayli === true };
  }
  return {
    ...sponsorProfili(id, s),
    yas: sporcuYasi(s, simdi),
    mevki: mevkiVar(s.sporDali) && MEVKILER.includes(s.mevki) ? s.mevki : '',
    olcum,
  };
}

/** Kriter: { yasEnAz, yasEnCok, brans, mevki, il, esik: { sprint_10: 1.9, cmj: 35 }, yalnizOnayli } */
export function kriterUyar(kart, k = {}) {
  if (!kart) return false;
  if (k.brans && kart.sporDali !== k.brans) return false;
  if (k.il && kart.sehir !== k.il) return false;
  if (k.mevki && kart.mevki !== k.mevki) return false;
  if (sayi(k.yasEnAz) !== null && !(kart.yas !== null && kart.yas >= k.yasEnAz)) return false;
  if (sayi(k.yasEnCok) !== null && !(kart.yas !== null && kart.yas <= k.yasEnCok)) return false;
  for (const [t, e] of Object.entries(k.esik || {})) {
    if (!Object.hasOwn(KESIF_OLCUMLERI, t) || sayi(e) === null) continue;
    const o = kart.olcum[t];
    if (!o || (k.yalnizOnayli && !o.onayli)) return false;
    if (KESIF_OLCUMLERI[t].yon === 'dusuk' ? !(o.deger < e) : !(o.deger >= e)) return false;
  }
  return true;
}

/** Firestore sorgusu için eşitlik şartları. visibility kural gereği HER ZAMAN ilk şart. */
export function kesifSorgusu(k = {}) {
  return [['visibility', '==', 'public'], ...(k.brans ? [['sporDali', '==', k.brans]] : []), ...(k.il ? [['sehir', '==', k.il]] : [])];
}

/** Sıralama: eşik konan ilk ölçümde en iyi önde; yoksa onaylı ölçümü çok olan önde. */
export function sirala(kartlar, k = {}) {
  const t = Object.keys(k.esik || {}).find((x) => Object.hasOwn(KESIF_OLCUMLERI, x));
  const puan = (c) => (t && c.olcum[t] ? (KESIF_OLCUMLERI[t].yon === 'dusuk' ? c.olcum[t].deger : -c.olcum[t].deger) : Infinity);
  const onayli = (c) => Object.values(c.olcum).filter((o) => o.onayli).length;
  return [...kartlar].sort((a, b) => puan(a) - puan(b) || onayli(b) - onayli(a) || a.ad.localeCompare(b.ad, 'tr'));
}

/** Ekran ve haftalık ajan aynı yolu kullanır: ham kayıtlar → kartlar → süz → sırala. */
export function kesifAra(kayitlar, k = {}, simdi = new Date()) {
  return sirala(kayitlar.map(([id, s]) => kesifKarti(id, s, simdi)).filter((c) => kriterUyar(c, k)), k);
}

/** Haftalık liste: bu hafta YENİ uyan (önceki listede olmayan) sporcular önce, en çok n. */
export function haftalikListe(kayitlar, k, oncekiIdler = [], n = 20, simdi = new Date()) {
  const once = new Set(oncekiIdler);
  const l = kesifAra(kayitlar, k, simdi);
  const yeni = l.filter((c) => !once.has(c.id)), eski = l.filter((c) => once.has(c.id));
  return [...yeni.map((c) => ({ ...c, yeni: true })), ...eski.map((c) => ({ ...c, yeni: false }))].slice(0, n);
}

/** Kaydedilecek kriteri temizle: bilinmeyen alan ve eşik yazılmaz. */
export function kriterTemizle(k = {}) {
  const esik = {};
  for (const [t, e] of Object.entries(k.esik || {})) {
    const v = typeof e === 'string' ? Number(e.replace(',', '.')) : e;
    if (Object.hasOwn(KESIF_OLCUMLERI, t) && sayi(v) !== null && v > 0) esik[t] = v;
  }
  const yas = (x) => { const v = Number(x); return x !== '' && x !== null && x !== undefined && Number.isInteger(v) && v >= 5 && v <= 60 ? v : null; };
  const yazi = (x) => (typeof x === 'string' ? x.trim().slice(0, 60) : '');
  return { brans: yazi(k.brans), il: yazi(k.il), mevki: mevkiVar(k.brans) && MEVKILER.includes(k.mevki) ? k.mevki : '', yasEnAz: yas(k.yasEnAz), yasEnCok: yas(k.yasEnCok), esik, yalnizOnayli: k.yalnizOnayli === true };
}
