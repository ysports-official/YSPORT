// Antrenörün yazdığı ya da söylediği nottan ölçüm çıkarırken modele bırakılmayan işler:
// sözlü sayıları rakama çevirmek, sporcuyu listeden bulmak, sonucu notla karşılaştırmak.
import { TESTLER } from '../data/sahaTestleri.js';

const BIR = { sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 };
const ON = { on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
const kucuk = (s) => String(s).replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
const var_ = (o, k) => k !== undefined && Object.hasOwn(o, k);

/** Bir tam sayı okur: "iki yüz altmış sekiz" → [268, 4]. Sayı yoksa null. */
function tamSayi(k, i) {
  let n = 0, j = i;
  if (k[j] === 'yüz') { n = 100; j++; } else if (var_(BIR, k[j]) && BIR[k[j]] > 1 && k[j + 1] === 'yüz') { n = BIR[k[j]] * 100; j += 2; }
  if (var_(ON, k[j])) { n += ON[k[j]]; j++; if (var_(BIR, k[j]) && BIR[k[j]] > 0) n += BIR[k[j++]]; }
  else if (var_(BIR, k[j]) && (j === i || BIR[k[j]] > 0)) n += BIR[k[j++]];
  return j === i ? null : [n, j];
}
/** Ondalık kısmı okur: "elli iki" → "52", "sıfır beş" → "05". */
function kesir(k, i, tekHane) {
  if (k[i] === 'sıfır' && var_(BIR, k[i + 1])) return ['0' + BIR[k[i + 1]], i + 2];
  const s = tamSayi(k, i);
  return s && s[0] < 100 && (s[0] >= 10 || tekHane) ? [String(s[0]), s[1]] : null;
}

/** "otuz metreyi dört elli iki koştu" → "30 metreyi 4,52 koştu". Rakamlara dokunmaz. */
export function sayilariCevir(yazi) {
  const ham = String(yazi).split(/\s+/).filter(Boolean);
  // Noktalama sayıyı bitirir: "otuz, kırk" iki ayrı sayıdır.
  const p = ham.flatMap((h) => { const m = h.match(/^(.*?)([.,;:!?]*)$/); return m[2] && m[1] ? [m[1], { son: m[2] }] : [h]; });
  const k = p.map((x) => (typeof x === 'string' ? kucuk(x) : x.son)), cik = [];
  for (let i = 0; i < k.length;) {
    const s = tamSayi(k, i);
    if (!s) { cik.push(p[i++]); continue; }
    let [n, j] = s, f = null, yaz = String(n);
    if (k[j] === 'buçuk') { yaz += ',5'; j++; }
    else if (k[j] === 'virgül' || k[j] === 'nokta') f = kesir(k, j + 1, true);
    else if (n < 100) f = kesir(k, j, false);
    // "altı metre kırk" = 6,40 m; "on metre bir doksan" ise mesafe + süre.
    if (!f && n < 10 && /^(metre|saniye)$/.test(k[j] ?? '')) { const g = kesir(k, j + 1, false); if (g) f = g; }
    if (f) { yaz += ',' + f[0]; j = f[1]; }
    cik.push(yaz); i = j;
  }
  return cik.reduce((a, x) => (typeof x === 'string' ? (a ? a + ' ' : '') + x : a + x.son), '');
}

const sade = (s) => kucuk(s).replace(/[ışğüöç]/g, (c) => 'isguoc'['ışğüöç'.indexOf(c)]);
const kelimeler = (s) => sade(s).replace(/['’]\S*/g, '').split(/[^\p{L}]+/u).filter(Boolean);

/** Modelin yazdığı adı listede arar. Notta geçmeyen soyadı sayılmaz; tek kişi çıkmazsa null. */
export function sporcuBul(ad, not, liste) {
  const n = new Set(kelimeler(not)), a = kelimeler(ad).filter((x) => n.has(x));
  if (!a.length) return null;
  const l = liste.filter((s) => { const t = kelimeler(s.ad); return a.every((x) => t.includes(x)); });
  return l.length === 1 ? l[0] : null;
}

const sayilar = (s) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));

/** Modelin çıkardığı kayıtları süzer. Notta olmayan sayı atılır; kişi belirsizse antrenör seçer. */
export function kayitlariDenetle(kayitlar, not, liste) {
  const s = sayilar(not), cik = [];
  for (const k of Array.isArray(kayitlar) ? kayitlar : []) {
    if (!Object.hasOwn(TESTLER, k?.test) || !Number.isFinite(k.deger)) continue;
    const t = TESTLER[k.test], adet = s.filter((x) => x === k.deger).length;
    // "30 metre" yazısındaki 30 mesafedir, sonuç değil.
    const mesafe = sayilar(t.ad).includes(k.deger) ? 1 : 0;
    if (adet <= mesafe) continue;
    if (t.enAz !== undefined && (k.deger < t.enAz || k.deger > t.enCok)) continue;
    const sporcu = sporcuBul(k.sporcu, not, liste);
    if (cik.some((c) => c.test === k.test && c.deger === k.deger && c.sporcu === sporcu)) continue;
    cik.push({ sporcu, yazilan: k.sporcu, test: k.test, deger: k.deger, birim: t.birim });
  }
  return cik;
}
