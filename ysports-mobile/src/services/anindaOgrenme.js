/**
 * ANINDA ÖĞRENME — ajanın bilmediği soruyu iki yoldan öğrenmesi. SAF.
 *  1) Kişi "bunu soruyordum" diye konu seçer: aynı soruda bu telefonda artık sormadan cevap verir. Yeni bilgi üretmez, denetlenmiş cevaba bağlar.
 *  2) Yönetici cevabı öğretir (ajanBilgi): bütün telefonlar canlı dinlediği için güncelleme beklenmez.
 * İkisi de yalnız ajan bilmediğinde ya da emin olmadığında devreye girer; güvenlik, sağlık ve para süzgecinin önüne geçemez.
 */
import { SPORTS_CATALOG, sporBul } from '../data/sportsCatalog.js';
import { ROLLER, cevapla, sade } from './cevapAjani.js';
import { dalCevapla, dalKonu, ornekSorular } from './dalAjani.js';

const SINIR = 200;
const emin_degil = (c) => c.tur === 'secenek' || c.tur === 'bilmiyor';

/** secimler: [[ajan, sade soru, konu]], en yeni başta */
export function secimEkle(secimler, ajan, soru, id) {
  const m = sade(soru).slice(0, 200);
  return m ? [[ajan, m, id], ...secimler.filter(([a, s]) => a !== ajan || s !== m)].slice(0, SINIR) : secimler;
}
/** Ajan emin değilse kişinin daha önce seçtiği konu; yoksa null. */
export const secimBul = (secimler, ajan, soru, c) => (emin_degil(c) ? secimler.find(([a, s]) => a === ajan && s === sade(soru))?.[2] || null : null);

const on = (s) => `${s.name}: `;
/** Yöneticiye giden dal sorusu dalın adıyla başlar; öğretilince yalnız o dalın ajanına gider. */
export const dalSorusu = (sporId, soru) => on(sporBul(sporId)) + soru;
export const dalSorusuMu = (soru) => SPORTS_CATALOG.some((s) => String(soru || '').startsWith(on(s)));

/** Dal ajanının cevabı: önce kendi bilgisi ve süzgeçleri, bilmiyorsa yöneticinin öğrettiği, sonra kişinin eski seçimi. */
export function dalSor(sporId, soru, rol, ogrenilen = [], secimler = []) {
  const c = dalCevapla(sporId, soru), s = sporBul(sporId);
  if (!s || !emin_degil(c)) return c;
  const r = ROLLER[rol] ? rol : 'sporcu';
  const l = ogrenilen.filter((b) => b.durum === 'acik' && b.soru.startsWith(on(s)) && b.roller.includes(r)).map((b) => ({ ...b, soru: b.soru.slice(on(s).length) }));
  const o = l.length ? cevapla(r, soru, l) : null;
  if (o?.tur === 'cevap' && l.some((b) => b.id === o.id)) return { tur: 'cevap', id: o.id, soru: o.soru, metin: `${on(s)}${o.metin}` };
  const id = secimBul(secimler, `dal:${sporId}`, soru, c);
  return id && ornekSorular(sporId).some((x) => x.id === id) ? dalKonu(sporId, id) : c;
}
