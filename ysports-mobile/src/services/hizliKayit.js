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
  // Satırlar ayrı kalır; baştaki "1)" "2." sıra numarasıdır, sonuç değil.
  return String(yazi).split(/\r?\n/).map((s) => satirCevir((s.includes('(') ? s : s.replace(/(^|\s)\d{1,2}\)(?=\s*\p{L})/gu, '$1')).replace(/^\s*\d{1,2}[.-]\s+(?=\p{L})/u, ''))).filter(Boolean).join('\n');
}
function satirCevir(yazi) {
  // "beş on beş çeviklik" test adıdır, 5,15 değil.
  const ham = String(yazi).replace(/(^|\s)beş on beş(?=\s+(?:çeviklik|test))/gi, '$15-10-5').split(/\s+/).filter(Boolean);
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

export const sade = (s) => kucuk(s).replace(/[ışğüöç]/g, (c) => 'isguoc'['ışğüöç'.indexOf(c)]);
export const kelimeler = (s) => sade(s).replace(/['’]\S*/g, '').split(/[^\p{L}]+/u).filter(Boolean);

/** Listedeki adın aranan kelimeleri; "Elif Su Demir" için bitişik "elifsu" da sayılır. */
export const adlar = (ad) => { const k = kelimeler(ad); return k.length > 2 ? [...k, k.slice(0, -1).join('')] : k; };

/** Modelin yazdığı adı listede arar. Notta geçmeyen soyadı sayılmaz; tek kişi çıkmazsa null. */
export function sporcuBul(ad, not, liste) {
  const n = new Set(kelimeler(not)), a = kelimeler(ad).filter((x) => n.has(x));
  if (!a.length) return null;
  const l = liste.filter((s) => { const t = adlar(s.ad); return a.every((x) => t.includes(x)); });
  return l.length === 1 ? l[0] : null;
}

const sayilar = (s) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));

/** Modelin çıkardığı kayıtları süzer. Notta olmayan sayı atılır; kişi belirsizse antrenör seçer. */
export function kayitlariDenetle(kayitlar, not, liste) {
  const s = (sade(not).match(SONUC) ?? []).map((x) => Number(x.replace(',', '.'))), cik = [];
  for (const k of Array.isArray(kayitlar) ? kayitlar : []) {
    if (!Object.hasOwn(TESTLER, k?.test) || !Number.isFinite(k.deger)) continue;
    const t = TESTLER[k.test], adet = s.filter((x) => x === k.deger).length;
    // "30 metre" yazısındaki 30 mesafedir, sonuç değil.
    const mesafe = sayilar(t.ad).includes(k.deger) ? 1 : 0;
    if (adet <= mesafe) continue;
    if (!araliktaMi(k.test, k.deger) && t.tur !== 'tepki') continue;
    const sporcu = sporcuBul(k.sporcu, not, liste);
    if (cik.some((c) => c.test === k.test && c.deger === k.deger && c.sporcu === sporcu)) continue;
    cik.push({ sporcu, yazilan: k.sporcu, test: k.test, deger: k.deger, birim: t.birim });
  }
  // Aynı sonucu bir de adsız yazdıysa adsız olan fazladır.
  return cik.filter((c) => c.yazilan || !cik.some((o) => o.yazilan && o.test === c.test && o.deger === c.deger));
}

// ─── Yapay zekasız tanıma: antrenör ya da sporcu kısa not yazar, tablo çıkar ───
const M = '(?:m|mt|metre[a-z]*)(?![a-z])';
// Özelden genele: önce eşleşen kazanır. Desenler Türkçe harfleri sadeleştirilmiş yazıda aranır.
const TANI = [
  ['ucan_30', `ucan 30(?: ?${M})?`], ['topla_20', `(?:topla 20 ?${M}|20 ?${M} topla)`],
  ['tek_bacak_6m', `(?:6 ?${M} tek bacak[a-z]*|tek bacak[a-z]* 6 ?${M})`],
  ['sprint_10', `10 ?${M}`], ['sprint_20', `20 ?${M}`], ['sprint_30', `30 ?${M}`],
  ['pro_ceviklik', '5 ?- ?10 ?- ?5'], ['c505', '505'], ['t_yarim', 'yarim t[a-z]*'], ['mat', '(?:t[- ]test[a-z]*|mat)(?![a-z])'],
  ['lane_agility', 'lane[a-z]*'], ['line_drill', 'line drill'], ['spider', 'spider'], ['yildiz_kort', 'kort yildiz[a-z]*'],
  ['illinois_topla', 'illinois[a-z]*(?: topla)?'], ['slalom_topla', '(?:topla )?slalom[a-z]*'],
  ['squat_jump', '(?:squat|skuat)(?: (?:jump|camp|camb)[a-z]*)?'], ['tek_bacak_dikey', 'tek bacak dikey[a-z]*'],
  ['uclu_sicrama', 'tek bacak uclu'], ['capraz_uclu', 'capraz uclu'], ['tek_bacak_mesafe', 'tek bacak ileri'],
  ['yana_15', '15 ?(?:sn|saniye)[a-z]* yana'], ['yana_sicrama', 'yana sicra[a-z]*'], ['bes_adim', '5 adim'],
  ['cmj', '(?:cmj|aktif sicra[a-z]*|dikey[a-z]*)'], ['patlayici_sinav', 'patlayici sinav[a-z]*'],
  ['erisim_yaklasma', 'yaklasmali erisim[a-z]*'], ['erisim_tek', 'tek kol erisim[a-z]*'],
  ['hucum_erisim', 'hucum[a-z]*'], ['blok_erisim', 'blok[a-z]*'], ['altigen', 'altigen[a-z]*'], ['duvara_top', 'duvara top[a-z]*'],
  ['top_basustu', 'bas ustu[a-z]*|basustu[a-z]*'], ['top_gogus', 'gogus[a-z]*'], ['top_geri', 'geriye? saglik'], ['top_yan', 'yana? saglik'],
  ['servis_hizi', 'servis[a-z]*'], ['smac_hizi', 'smac[a-z]*'],
  ['omuz_dis', 'omuz dis[a-z]*'], ['omuz_ic', 'omuz ic[a-z]*'], ['kalca_ice', 'kalca ic[a-z]*'], ['kalca_disa', 'kalca dis[a-z]*'],
  ['y_denge_kol', 'y denge[a-z]* kol'], ['y_denge', 'y denge[a-z]*'], ['diz_duvar', 'diz ?[-–]? ?duvar[a-z]*'], ['bilek_acisi', 'bilek aci[a-z]*'], ['hit_turn', 'hit[a-z &]*turn'],
].map(([id, d]) => [id, new RegExp(`(?<![a-z\\d])(?<!\\d[.,:-])(?:${d})`, 'g')]);
export const DUZELTME = /(?<![a-z])(?:pardon|karistir|duzelt|yanlis|degil|hayir|yok|olacak)/;
// Birim kelimeleri ekiyle birlikte tam aranır: "4,82 Kerem" içindeki "kere", "Yasin" içindeki "yas" birim değildir.
export const SONUC = /(?<!\d)(?<!\d[:.,-])\d+(?:[.,]\d+)?(?![\d:-])(?![.,]\d)(?! ?(?:kere|kez|tekrar|set|deneme|yas|numara|gun|hafta|mac|kilo|kg|dakika|dk|antrenman)(?:l[aei]r)?(?:[dt][ae](?:ki)?|dir|dur|l[iu]k|l[iu]|s?inda(?:ki)?|[aei]|y[aei])?(?![a-z]))/g;

/** Elle yazılan sonuç bu test için olabilir mi? */
export function araliktaMi(test, deger) {
  const t = Object.hasOwn(TESTLER, test) ? TESTLER[test] : null;
  const [az, cok] = t?.tur === 'elle' ? [t.enAz, t.enCok] : t?.tur === 'sure' ? [0.3, 180] : t?.tur === 'sicrama' ? [1, 123] : [1, 0];
  return Number.isFinite(deger) && deger >= az && deger <= cok;
}

// Sonuçtan sonra tanımadığımız bir ad ve sayı gelirse ("servis 142, tek ayak 180") o sayı önceki testin değildir.
export const DOLGU = /^(?:cm|sm|m|metre|santim[a-z]*|sn|saniye[a-z]*|km|sa|saat[a-z]*|kg|derece[a-z]*|puan|sag[a-z]*|sol[a-z]*|ve|da|de|sonra[a-z]*|once|ilk[a-z]*|ikinci[a-z]*|ucuncu[a-z]*|son[a-z]*|en|iyi[a-z]*|bir|daha|tekrar|deneme[a-z]*|bugun|dun|pardon|duzelt[a-z]*|yanlis|degil|hayir|yok|olacak)$/;
const yabanciyiKes = (s) => {
  const sayilar = [...s.matchAll(/\d+(?:[.,:]\d+)*/g)];
  for (let i = 1; i < sayilar.length; i++) {
    const bas = sayilar[i - 1].index + sayilar[i - 1][0].length;
    const ara = s.slice(bas, sayilar[i].index);
    if (!DUZELTME.test(ara + s.slice(sayilar[i].index)) && (ara.match(/[a-z]+/g) ?? []).some((k) => !DOLGU.test(k))) return s.slice(0, bas);
  }
  return s;
};

/** Nottaki, tabloya girmeyen sayılar; ekranda söylenir ki sessizce kaybolmasın. */
export function disaridaKalan(yazi, kayitlar) {
  let n = sade(sayilariCevir(yazi));
  for (const [, d] of TANI) n = n.replace(d, (x) => ' '.repeat(x.length));
  const kalan = kayitlar.map((k) => k.deger);
  return (n.match(/\d+(?:[.,]\d+)?/g) ?? []).filter((x) => {
    const i = kalan.indexOf(Number(x.replace(',', '.')));
    if (i >= 0) kalan.splice(i, 1);
    return i < 0;
  });
}

/** Sadeleştirilmiş nottaki test adları, yazılış sırasıyla: [{ test, bas, son }]. */
export function testleriBul(n, tani = TANI) {
  const bulunan = [];
  for (const [test, d] of tani) for (const m of n.matchAll(d)) {
    const bas = m.index, son = bas + m[0].length;
    if (!bulunan.some((b) => bas < b.son && son > b.bas)) bulunan.push({ test, bas, son });
  }
  bulunan.sort((a, b) => a.bas - b.bas);
  // "5 adım 10 metre" → 10 metre burada sprint değil, sonuçtur.
  return bulunan.filter((b, i) => {
    const o = bulunan[i - 1];
    return !(o && /^sprint_/.test(b.test) && TESTLER[o.test].birim === 'm' && !/\d/.test(n.slice(o.son, b.bas)));
  });
}

/** Model için: "Ali 30 metre 4,52" → { not: "Ali sprint_30 4,52", testler: ["sprint_30"] }. Model yalnız bu testlerden seçer. */
export function testleriIsaretle(yazi) {
  const n = sade(yazi), l = testleriBul(n, [...TANI, ['tepki', /(?<![a-z])tepki[a-z]*(?: suresi[a-z]*)?/g]]);
  let not = '', i = 0;
  for (const b of l) { not += yazi.slice(i, b.bas) + b.test; i = b.son; }
  return { not: not + yazi.slice(i), testler: [...new Set(l.map((b) => b.test))] };
}

/** "30 metre 4,52, dikey 41" → [{ test, deger, birim, taraf }]. taraf gerekli ama yazılmamışsa null. */
export function notuAyikla(yazi) {
  const n = sade(sayilariCevir(yazi)), l = testleriBul(n);
  const cik = [];
  l.forEach((b, i) => {
    const sonra = yabanciyiKes(n.slice(b.son, l[i + 1]?.bas ?? n.length)), once = i ? '' : n.slice(0, b.bas);
    let s = sonra.match(SONUC) ?? [];
    if (!s.length && l.length === 1) s = once.match(SONUC) ?? [];
    if (DUZELTME.test(sonra)) s = s.slice(-1);
    const t = TESTLER[b.test], y = once + ' ' + sonra, taraf = !t.taraf ? undefined : /(?<![a-z])sag(?!lik)/.test(y) ? 'sag' : /(?<![a-z])sol/.test(y) ? 'sol' : null;
    for (const x of s) { const deger = Number(x.replace(',', '.')); if (araliktaMi(b.test, deger)) cik.push({ test: b.test, deger, birim: t.birim, ...(t.taraf ? { taraf } : {}) }); }
  });
  return cik;
}
