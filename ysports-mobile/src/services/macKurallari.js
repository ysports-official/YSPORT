/** Maç analizi kaydının saf kuralları. Kayıtta yalnız HAM olaylar durur; oranlar buradan türer. */
import { dalOlaylari } from '../data/macAnalizi.js';

export const EN_COK_OLAY = 1000;
export const AZ_DENEME = 10;   // bunun altında yüzde tek olayla çok oynar
const yuvarla = (n) => +n.toFixed(1);

/** Sayfadan gelen veriyi süzer; geçersizse null. olay: { k, t (sn), s (isabette 1/0) } */
export function macDogrula(ham, dal) {
  const tanim = new Map(dalOlaylari(dal).map((o) => [o.k, o]));
  const sure = ham?.sure;
  if (!tanim.size || !Array.isArray(ham?.olaylar) || !Number.isFinite(sure) || sure <= 0 || sure > 6 * 3600) return null;
  const olaylar = [];
  for (const o of ham.olaylar.slice(0, EN_COK_OLAY)) {
    const d = tanim.get(o?.k);
    if (!d || !Number.isFinite(o.t) || o.t < 0 || o.t > sure + 1) continue;
    olaylar.push(d.tur === 'isabet' ? { k: d.k, t: +o.t.toFixed(2), s: o.s === 1 ? 1 : 0 } : { k: d.k, t: +o.t.toFixed(2) });
  }
  if (!olaylar.length) return null;
  return { sporAdi: dal, sure: Math.round(sure), cekim: ham.kaynak === 'video' ? 'video' : 'canli', olaylar: olaylar.sort((a, b) => a.t - b.t) };
}

/** Olay başına satır: { k, ad, tur, deger, birim, yon, yazi, az }. deger grafiğe ve kıyasa giden sayıdır. */
export function macOzeti(kayit) {
  return dalOlaylari(kayit.sporAdi).flatMap((d) => {
    const l = kayit.olaylar.filter((o) => o.k === d.k), n = l.length;
    if (!n) return [];
    if (d.tur === 'isabet') {
      const b = l.filter((o) => o.s === 1).length;
      return [{ ...d, deger: Math.round((100 * b) / n), birim: '%', yon: 'yuksek', yazi: `${b}/${n}`, az: n < AZ_DENEME }];
    }
    if (d.tur === 'gecis') {
      if (n < 2) return [];
      const f = l.slice(1).map((o, i) => o.t - l[i].t), top = f.reduce((a, x) => a + x, 0);
      return [{ ...d, deger: yuvarla(top / f.length), birim: 'sn', yon: null, az: false, araliklar: f.map(yuvarla),
        yazi: `${f.length} aralık · en kısa ${String(yuvarla(Math.min(...f))).replace('.', ',')} sn` }];
    }
    // Süreler farklı olduğu için sayı 10 dakikaya oranlanır; çok kısa kayıtta oran yanıltır, verilmez.
    return [{ ...d, deger: kayit.sure >= 60 ? yuvarla((n * 600) / kayit.sure) : null, birim: '/10 dk', yon: null, yazi: `${n} kez`, az: false }];
  });
}

const ms = (t) => t?.toMillis?.() ?? (typeof t === 'number' ? t : 0);
export const macSirala = (kayitlar, dal) => kayitlar.filter((k) => k.sporAdi === dal && Array.isArray(k.olaylar)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));

export const ONAY_ADI = { kulup: 'Kulüp onaylı', temsilci: 'İl temsilcisi onaylı' };
export const onayYazi = (k) => (Object.hasOwn(ONAY_ADI, k.onayTur) ? ONAY_ADI[k.onayTur] : 'Sporcunun beyanı');

/** Bir dalın geçmişini grafik serilerine çevirir. */
export function macSerileri(kayitlar, dal) {
  const seri = new Map(dalOlaylari(dal).map((d) => [d.k, null]));
  for (const k of macSirala(kayitlar, dal).reverse()) {
    for (const o of macOzeti(k)) {
      if (o.deger === null) continue;
      if (!seri.get(o.k)) seri.set(o.k, { id: o.k, label: o.ad, birim: o.birim, yon: o.yon, noktalar: [] });
      seri.get(o.k).noktalar.push({ t: ms(k.createdAt), deger: o.deger });
    }
  }
  return [...seri.values()].filter(Boolean);
}
