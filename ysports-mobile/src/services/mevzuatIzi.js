/** Kanun değişince yalnız DAYANDIĞIMIZ maddeler değişti mi? SAF; scripts/saatlikEgitim.mjs kullanır. Madde bulunamazsa "değişti" sayılır. */
import { MADDELER } from '../data/mevzuat.js';

/** '12, 14 ve 15' → ['12','14','15'] · '29/3' → ['29'] · 'ek 4/7' → ['ek 4'] */
export const maddeNolari = (yazi) => yazi.split(/,| ve /).map((x) => x.trim().replace(/\/.*$/, '').toLocaleLowerCase('tr')).filter(Boolean);
export const bizimMaddeler = (kanun) => [...new Set(Object.values(MADDELER).filter(([k]) => k === kanun).flatMap(([, m]) => maddeNolari(m)))];

const BASLIK = /^(ek |geçici |mükerrer )?madde (\d+(?:\/[a-zçğıöşü])?) ?[-–—]/;
/** html → { '14': 'metin', 'ek 4': 'metin' }; dipnot numaraları atılır, çünkü her değişiklikte kayarlar. */
export function maddeMetinleri(html) {
  const duz = html.replace(/<(script|style)[^]*?<\/\1>/gi, '').replace(/\s*\n\s*/g, ' ').replace(/<\/p>|<br[^>]*>|<\/tr>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, ' ')
    .replace(/\s((?:EK |GEÇİCİ |MÜKERRER )?MADDE \d+\s*[-–—])/g, '\n$1');   // bazı kanunlarda madde, kenar başlığıyla aynı satırda başlar
  const r = {}; let ad = null;
  for (const s of duz.split('\n').map((x) => x.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean)) {
    const b = s.toLocaleLowerCase('tr').match(BASLIK);
    if (b) { ad = (b[1] || '') + b[2]; if (r[ad]) { ad = null; continue; } r[ad] = []; }   // sonda yürürlük cetveli aynı numarayı yineler: ilki geçerli
    if (ad) r[ad].push(s);
  }
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.join('\n')]));
}

/** eski ve yeni: { madde: iz }. Değişen ya da okunamayan maddeler. */
export const degisenMaddeler = (maddeler, eski, yeni) => maddeler.filter((m) => !yeni?.[m] || !eski?.[m] || eski[m] !== yeni[m]);
