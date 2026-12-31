/**
 * Antrenörün takım notu → satırlar. Yapay zeka yok: isimler kulübün sporcu listesinden, testler hizliKayit'tan tanınır.
 * "dikey: Efe 48, Zehra 35" → [{ sporcu, test, deger, birim, taraf }]. Kişi kesin değilse sporcu null; antrenör seçer (aynı adlılar `adaylar`da).
 */
import { TESTLER } from '../data/sahaTestleri.js';
import { adlar, araliktaMi, DOLGU, DUZELTME, sade, sayilariCevir, SONUC, testleriBul } from './hizliKayit.js';

// Yapılmamış iş: "haftaya 4,20 koşmak istiyor" bütün cümleyi, "hedef 50" yalnız kendi virgülüne kadar olanı düşürür.
const PLAN = /(?<![a-z])(?:yarin|haftaya|seneye|isti(?:yor|yoruz)|(?!bacak)[a-z]+(?:acak|ecek|acagiz|ecegiz)(?![a-z]))/;
const HEDEF = /(?<![a-z])hedef/;
// Kişi adı olmayan sık kelimeler. Burada olmayan bir kelime, yeni bir kişi olabilir diye sonucu öncekine yazdırmaz.
const FIIL = /^(?:kos(?:tu|tular|mus)|at(?:ti|mis|ip)|yap(?:ti|mis)|sicra(?:di|mis|ma[a-z]*)|cik(?:ti|mis)|ulasti|bitirdi|cekti|iyi[a-z]*|cok|ile|ise|ki|test[a-z]*|sonuc[a-z]*|sure[a-z]*|hiz[a-z]*|adet|set|tekrar|bugun|gecen|ay|hafta|ikisi|hepsi|sprint|kere|kez|yas[a-z]*|numara|kilo|kilometre|ama|diye|yaz(?:di|dim|misim)|o|bu|su|erisim[a-z]*|saglik|top[a-z]*|ceviklik|donus|mesafe[a-z]*|tutma|jump|jamp|adim|n?inki|n?unki)$/;

export function takimNotuAyikla(yazi, sporcular) {
  const n = sade(sayilariCevir(yazi)), testler = testleriBul(n);
  const testte = (i) => testler.some((t) => i >= t.bas && i < t.son);
  const kadro = sporcular.map((s) => ({ s, ad: adlar(s.ad) }));

  // Olaylar: test, kişi, bilinmeyen kelime, sayı.
  const olay = testler.map((t) => ({ tur: 'test', test: t.test, bas: t.bas, son: t.son }));
  let onceki = null;
  for (const m of n.matchAll(/([a-z]+)(['’][a-z]*)?/g)) {
    if (testte(m.index) || /\d['’]$/.test(n.slice(0, m.index))) continue;   // "31'e" içindeki ek kelime değildir
    const uyan = kadro.filter((k) => k.ad.includes(m[1])), son = m.index + m[0].length;
    if (uyan.length) {
      // Yan yana iki kelime aynı kişiyse ad + soyaddır.
      const ortak = onceki && /^ +$/.test(n.slice(onceki.son, m.index)) ? onceki.uyan.filter((k) => uyan.includes(k)) : [];
      if (ortak.length) { onceki.uyan = ortak; onceki.son = son; } else olay.push(onceki = { tur: 'kisi', uyan, bas: m.index, son });
    } else if (!DOLGU.test(m[1]) && !FIIL.test(m[1]) && !DUZELTME.test(m[1])) olay.push({ tur: 'yabanci', bas: m.index, son });
  }
  for (const m of n.matchAll(SONUC)) if (!testte(m.index)) olay.push({ tur: 'sayi', deger: Number(m[0].replace(',', '.')), bas: m.index, son: m.index + m[0].length });
  olay.sort((a, b) => a.bas - b.bas);

  // i'nin içinde bulunduğu parça; ayraç sayının içindeyse ("4,20") bölmez.
  const parca = (i, ayrac) => { let bas = 0; for (const m of n.matchAll(ayrac)) { if (m.index > i) return n.slice(bas, m.index); bas = m.index; } return n.slice(bas); };
  const planli = (i) => PLAN.test(parca(i, /\.(?!\d)|[;\n]/g).replace(/olacak/g, '')) || HEDEF.test(parca(i, /[.,](?!\d)|[;\n]/g));
  // "geçen ay 41 olan Yiğit bugün 45": eski sonuç, yanında bugünkü varsa alınmaz.
  const eski = (o) => /(?<![a-z])(?:gecen [a-z]+|onceki|eski[a-z]*)[a-z ]*$/.test(n.slice(0, o.bas)) && /^[^.;\n]*(?<![a-z])(?:bugun|simdi)/.test(n.slice(o.son));
  const tek = new Set(testler.map((t) => t.test)).size === 1 ? testler[0].test : null;
  const sayilar = olay.filter((o) => o.tur === 'sayi'), kisiler = olay.filter((o) => o.tur === 'kisi');
  // "4,33 Efe, 4,90 Zehra": sayı önce, isim sonra.
  const isimSonra = tek && kisiler.length > 1 && kisiler.length === sayilar.length && sayilar.every((s, i) => s.bas < kisiler[i].bas && (!i || s.bas > kisiler[i - 1].bas));

  // "Efe ve Zehra 44 ve 38": art arda yazılan kişiler, art arda gelen sonuçlarla sırayla eşleşir. Sayılar tutmuyorsa kimseye yazılmaz.
  const sirali = new Map();
  for (let i = 0; i < olay.length; i++) {
    if (olay[i].tur !== 'kisi') continue;
    const g = [olay[i]];
    while (olay[i + 1]?.tur === 'kisi' && /^(?: *, *| +(?:ve|ile) +| +)$/.test(n.slice(olay[i].son, olay[i + 1].bas))) g.push(olay[++i]);
    if (g.length < 2) continue;
    const s = []; for (let j = i + 1; j < olay.length && olay[j].tur !== 'kisi' && olay[j].tur !== 'yabanci'; j++) if (olay[j].tur === 'sayi') s.push(olay[j]);
    s.forEach((x, j) => sirali.set(x, s.length === g.length && g[j].uyan.length === 1 ? g[j].uyan[0].s : null));
  }

  const cik = [];
  const sil = (k) => { const e = k ? cik.findLastIndex((c) => c.sporcu === k) : -1; if (e >= 0) cik.splice(e, 1); };
  let test = null, adaylar = [], kisi, sonSayi = null, yabanci = false, kisiBas = -1;   // kisi undefined: henüz ad yok, null: belirsiz
  olay.forEach((o, i) => {
    const ara = sonSayi ? n.slice(sonSayi.son, o.bas) : '';
    if (o.tur === 'test') { test = o.test; return; }
    if (o.tur === 'yabanci') {
      // "Efe 4,33 Tolga 4,51", "Zehra gelmedi, Tolga 4,51": listede olmayan biri olabilir.
      const y = olay[i + 1];
      if ((sonSayi && sonSayi.bas > kisiBas) || (y?.tur === 'sayi' && /^ *$/.test(n.slice(o.son, y.bas))) || /[,.;\n] *$/.test(n.slice(0, o.bas))) yabanci = true;
      return;
    }
    if (o.tur === 'kisi') {
      kisi = o.uyan.length === 1 ? o.uyan[0].s : null; yabanci = false; kisiBas = o.bas; adaylar = o.uyan.length > 1 ? o.uyan.map((x) => x.s) : [];
      // "4,41 pardon o Ozan'ındı", "Tuna değil Derin", "36 yazdım ama Melis'in sonucuymuş": ardından yeni sonuç gelmiyorsa kişi düzeltmesidir.
      const sonraki = olay.slice(i + 1).find((x) => x.tur === 'sayi' || x.tur === 'test'), sonrasi = n.slice(o.son, sonraki?.bas ?? n.length);
      if (/^ (?:sil|iptal|sayma)(?![a-z])/.test(sonrasi)) { sil(kisi); return; }
      if (/^ (?:gelme|gelemedi|yok(?:tu)?(?![a-z])|katilma|izinli|hasta|sakat)/.test(sonrasi)) { kisi = null; return; }   // gelmeyene sonuç yazılmaz
      const yeniSonuc = sonraki && !/[.;\n]/.test(sonrasi);
      if (cik.length > 0 && !yeniSonuc && (DUZELTME.test(ara) || /^ ?sonucuymus/.test(sonrasi) || /^ (?:degil|yanlis)/.test(sonrasi))) cik[cik.length - 1].sporcu = kisi;
      return;
    }
    if (eski(o)) return;
    const t = test ?? tek, once = sonSayi;
    sonSayi = o;
    if (!t || planli(o.bas) || !araliktaMi(t, o.deger)) return;
    const k = !isimSonra && sirali.has(o) ? sirali.get(o) : isimSonra ? (() => { const u = kisiler[sayilar.indexOf(o)].uyan; return u.length === 1 ? u[0].s : null; })() : yabanci ? null : kisi ?? null;
    const T = TESTLER[t], y = n.slice(once?.son ?? 0, o.bas), arka = n.slice(o.son).match(/^ ?(sag|sol)(?![a-z])(?! *\d)/)?.[1];
    const yonler = y.match(/(?<![a-z])(?:sag(?!lik)|sol)/g);
    const taraf = !T.taraf ? undefined : yonler?.at(-1) ?? arka ?? null;
    const satir = { sporcu: k, ...(!k && !yabanci && adaylar.length ? { adaylar } : {}), test: t, deger: o.deger, birim: T.birim, ...(T.taraf ? { taraf } : {}) };
    // Düzeltme: aynı kişinin aynı testteki son sonucunun yerine geçer.
    if (DUZELTME.test(ara) || /^ ?(?:[a-z]+ )?(?:olacak|yap(?![a-z]))/.test(n.slice(o.son))) {
      const e = cik.findLastIndex((c) => c.test === t && c.sporcu === k && (c.taraf ?? null) === (taraf ?? null));
      if (e >= 0) { cik[e] = satir; return; }
    }
    cik.push(satir);
  });
  // "ikisini ters yazdım": son iki sonucun kişileri yer değiştirir.
  if (/(?<![a-z])ters yaz/.test(n) && cik.length === 2 && cik[0].test === cik[1].test) [cik[0].sporcu, cik[1].sporcu] = [cik[1].sporcu, cik[0].sporcu];
  return cik;
}
