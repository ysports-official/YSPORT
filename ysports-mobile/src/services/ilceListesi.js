/**
 * İLÇE İLÇE LİSTE — sporcu, KULÜBÜNÜN ilçesi altında görünür. SAF.
 * Sporcudan ilçe istenmez: KVKK metni ve sözleşme, sporcunun konumunu yalnız il düzeyinde işleyeceğimizi söyler.
 */
import { ILCELER } from '../data/ilceler.js';
import { listedenBul, sadelestir } from './aramaGecmisi.js';

export const ILCE_YOK = 'İlçesi belli değil';
const ad = (x) => sadelestir(x).replace(/\s+/g, ' ').trim();

/** Yazılan ilçeyi o ilin listesindeki yazımıyla döndürür; "merkez" il adını taşıyan ilçedir. Yoksa ''. */
export const ilceBul = (il, t) => listedenBul(ILCELER[il] || [], ad(t) === 'merkez' ? il : t);

/** [{ il, ilce, baslik, data }] — il, sonra ilçe sırasıyla; ilçesi bilinmeyenler ilin sonunda. Birden çok il varsa başlıkta il de yazar. */
export function ilcelereBol(sporcular = [], kulupler = []) {
  // Ad yetmez: başka ildeki aynı adlı kulübün ilçesi yazılmamalı.
  const yer = new Map();
  for (const k of kulupler) { const i = k.onayli === true && ilceBul(k.sehir, k.ilce); if (i) yer.set(`${k.sehir}|${ad(k.kulupAdi)}`, i); }
  const m = new Map();
  for (const s of sporcular) {
    const il = s.sehir || s.il || '', ilce = yer.get(`${il}|${ad(s.kulup)}`) || '', k = `${il}|${ilce}`;
    if (!m.has(k)) m.set(k, { il, ilce, data: [] });
    m.get(k).data.push(s);
  }
  const l = [...m.values()].sort((a, b) => a.il.localeCompare(b.il, 'tr') || !a.ilce - !b.ilce || a.ilce.localeCompare(b.ilce, 'tr'));
  const cok = new Set(l.map((x) => x.il)).size > 1;
  return l.map((x) => ({ ...x, baslik: [cok && (x.il || 'İli yazılmamış'), x.ilce || ILCE_YOK].filter(Boolean).join(' · ') }));
}
