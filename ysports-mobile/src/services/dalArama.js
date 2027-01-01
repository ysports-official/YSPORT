/**
 * DAL ANSİKLOPEDİSİNDE ARAMA — telefonda, çevrimdışı. SAF. Türkçe ekleri ve küçük yazım yanlışını tanır.
 * Puan: sorudaki anlamlı kelimelerin ne kadarı konuda geçiyor (seyrek kelime daha değerli). Tanınmayan kelime puanı düşürür; böylece uydurmaz.
 */
import { sade } from './cevapAjani.js';
import { ANSIKLOPEDI } from '../data/dalAnsiklopedi/index.js';

const BOS = new Set('ve veya ya da de ki mi mu ile icin gibi ama bir bu su o ben bana beni benim sen sana biz bize siz ne neler nedir neydi kim kimdir kimdi kimler nasil nasildir neden nicin niye nerede nereden nereye hangi hangisi hangileri kac kaci var yok olur olarak olan oldu olmus eder edilir yapilir demek denir denen anlat anlatir anlatsana misin musun soyle soyler acikla ogret ogrenmek yapayim yapmaliyim istiyorum isterim merak ediyorum hakkinda bilgi ver verir bilgin biliyor biliyorsun lutfen acaba en cok daha her sey seyi spor sporu sporun sporda sporunda zaman yapar yapiyor yapilir ise yarar yariyor yaramaz onemli dogru mudur midir say sayar misiniz peki brans bransi dal dali dallar deadline adi adlari adini isimleri takimda takimlarda takiminda turleri cesitleri ortaya isim ismi cesit cesidi sey bekliyor lazim gerekir yeterli gore kadar sonra once gecer gecen gecti kez kere defa yapmak atilir atilmali atmak atmayi atarken yaparken dikkat etmeli etmeliyim edilir nelere tavsiye'.split(' '));
const KISA = new Set(['ip', 'at', 'ok', 'su', 'av', 'ev', '1x', '2x', '4x']);   // iki harfli ama anlamlı spor sözleri
const EK = /(?:[iu]yor(?:um|sun|uz|lar)?|mis|mus|di|du|ti|tu|lari|leri|lar|ler|nin|nun|dan|den|(?<!s)tan|ten|yla|yle|dir|dur|tir|tur|si|su|yi|yu|ya|ye|ni|nu|na|ne|da|de|ta|te|la|le|in|un|im|um|i|u|a|e)$/;
const kok = (w) => {
  for (let y; w.length > 4 && (y = w.replace(EK, '')) !== w && y.length >= 3;) w = y;
  return w.replace(/(?<!m)b$/, 'p').replace(/d$/, 't').replace(/g$/, 'k');
};
/** Çekimli fiil soruda az bilgi taşır: "kim bıraktı", "nerede oturuyor". */
const FIIL = /^(?!(demir|seker|hamur|bakir|komur|tamir|sehir|ekmek|yemek|cakmak|parmak|irmak|mimar|bilet\w*|yazilir|\w*pinar|\w+[iu]y[ae]t[iu])$).*([iu]yor(um|sun|uz|lar)?|\w{4}[dt][iu](m|lar)?|m[iu]s(lar)?|[ae]ca[kg]\w*|[ae]ce[kg]\w*|m[ae]l[iu]\w*|[iu]r[iu]m|\w*([iu]l|n)[iu]r|(yap|ed|ol|gid|gel|al|ver|calis|bul|kal|cik|gir|bas|dus|vur|at|tut|kos|kir|sur|kes|gec|kazan|oyna|basla|ogren|kullan|art|don|dur|uc|yuz|bin|kay|ziplay|kork|yet|gor|bil|iste|sev|say|sayil|sec|yaz|oku|gerek|gelis|degis|ilerle|yuksel)[aeiu]?r|m[ae](k|y[iu]))$/;
const ham = (m) => sade(m).split(' ').filter((w) => (w.length > 2 || KISA.has(w)) && !BOS.has(w));
const kelimeler = (m) => [...new Set(ham(m).map(kok))];

/** Harf farkı (komşu iki harfin yer değişmesi tek fark sayılır). */
function fark(a, b) {
  const d = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
function benzer(a, b) {
  if (a === b) return 1;
  const [k, u] = a.length < b.length ? [a, b] : [b, a];
  if (k.length === 3 && u === k + 'n') return 0.9;   // oyunu → oyu, oyunlar → oyun
  if (/\d/.test(a + b) || k.length < 4) return 0;   // sayı ve kısa kelime ya aynıdır ya değildir
  if (/^[iu]?([dt]as|l[iu]k$)|^[qwx]/.test(u.slice(k.length)) && u.startsWith(k)) return 0;   // mevki / mevkidaş ayrı sözdür; Türkçe ek q, w, x ile başlamaz (fore / forex)
  let o = 0;
  while (o < k.length && k[o] === u[o]) o++;
  if (o >= 4 && /[fhjv]/.test(k.slice(o) + u.slice(o)) && fark(a, b) > 1) return 0;   // Türkçe ekte f, h, j, v olmaz: semah / semaver, bandy / bandaj ayrı sözdür
  if (k.length > 6 && u === k + 'l') return 0.5;   // Dağıstan yer, Dağıstanlı kişi adı
  if (u.startsWith(k) && u.length - k.length <= 4) return 0.9;
  if (o >= 4 && o / k.length >= 0.7 && u.length - o <= 3 && k.length - o <= 1) return 0.85;   // ortak kök: açıldı / açılmış
  if (k[0] !== u[0] || u.length - k.length > 2) return 0;
  const f = fark(a, b);
  if (k.length === 4 && u.length === 4 && f === 1 && [...a].sort().join() !== [...b].sort().join()) return 0;   // köyü / kiyu: dört harfte harf değişmesi başka sözdür
  return f === 1 || (f === 2 && k.length >= 10) ? (k.length > 4 ? 0.8 : 0.6) : 0;
}

const dizinler = new WeakMap();
function dizin(konular) {
  let d = dizinler.get(konular);
  if (d) return d;
  const l = konular.map(([id, soru, es, cevap]) => ({ id, soru, ifade: [soru, ...es].map(kelimeler), baslik: new Set([soru, ...es].flatMap(kelimeler)), govde: new Set(kelimeler(cevap)) }));
  const say = new Map();
  for (const k of l) for (const w of k.baslik) say.set(w, (say.get(w) || 0) + 1);
  // Başlıklardaki en yakın kelimenin seyrekliği; hiç yoksa 0 (tanınmıyor)
  const deger = (w) => { let e = 0, d = 0; for (const [x, n] of say) { const b = benzer(w, x); if (b > e) { e = b; d = Math.log(1 + l.length / n); } if (e === 1) break; } return d; };
  d = { l, deger, enCok: Math.log(1 + l.length) };
  dizinler.set(konular, d);
  return d;
}
const enIyi = (w, kume) => { let e = 0; for (const x of kume) { const b = benzer(w, x); if (b > e) e = b; if (e === 1) break; } return e; };

export const ESIK = 0.62;
/** Dalın adından başka yalnız niyet sözü kalan sorular ("MMA nereden gelmiş", "maç nasıl biter"): kimliği böyle biten konuya gider. */
const NIYET = [
  ['tarih', /^(ilk|basla(di|mis|ngici)|cik(ti|mis|isi)|gel(di|mis)|dog(du|mus)|gecmis\w*|tarih\w*|koken\w*|icat|et(ti|mis)|bul(du|mus|undu|an)|eski(den|si)?)$/],
  ['nedir', /^(yapilan|spor\w*)$/],
  ['kurallar', /^(kural\w*|kazan\w*|bit(er|iyor)|mac\w*|oyna(nir|niyor))$/],
  ['malzeme', /^(malzeme\w*|ekipman\w*|giy\w*|almaliyim|gerekli)$/],
  ['genc', /^(\d+|cocuk\w*|yas(i\w*|ta|tan|lar\w*)?|yapabilir|uygun)$/],
  ['kadin', /^(kadin\w*|kiz\w*|yapabilir|yapar|oynar|uygun)$/],
  ['baslangic', /^(basla(mak|yacagim|yayim|rim|nir|mali\w*|yabilir\w*)|ogrenebilir\w*|yeni)$/],
  ['efsaneler', /^(efsane\w*|unlu\w*|meshur\w*|iyi|sporcu\w*)$/],
  ['olimpiyat', /^(olimp\w*|basladi|girdi)$/],
];
/** [{ id, soru, puan, sira }] — en benzeyen önce. puan ≥ ESIK ise konu soruyu karşılıyor sayılır. */
export function ara(konular, soru, dalAdi = '') {
  // Dalın kendi adı her konuda geçer, ayırt etmez.
  const ad = sade(dalAdi).split(' ').filter((w) => w.length > 2).map((w) => w.replace(/k$|(?<=paten)i$/, '')), s0 = sade(soru), h = ham(soru).filter((w) => !ad.some((a) => w.startsWith(a)));
  const q = [...new Set(h.map(kok))], fiil = new Set(h.filter((w) => FIIL.test(w)).map(kok)), { l, deger, enCok } = dizin(konular);
  const hep = (k) => h.every((w) => k.test(w));
  const ozel = /\bilk (ay|hafta|gun|ders)/.test(s0) && hep(/^(ilk|ay\w*|hafta\w*|gun\w*|ders\w*|ogren\w*|yap\w*)$/) ? '_baslangic' : /\bders/.test(s0) && hep(/^(ders\w*|gec\w*|isle\w*)$/) ? '_antrenman' : '';
  const o = ozel && konular.find(([id]) => id.endsWith(ozel));
  if (o) return [{ id: o[0], soru: o[1], puan: 1, sira: 2 }];
  const niyet = NIYET.find(([n, k]) => (h.length ? h.every((w) => k.test(w)) : n === 'nedir' && (/\b(dal|cesi[dt])/.test(sade(soru)) || ad.some((a) => sade(soru).includes(a)))));
  const n = niyet && konular.find(([id]) => id.endsWith(`_${niyet[0]}`));
  if (n) return [{ id: n[0], soru: n[1], puan: 1, sira: 2 }];
  if (!q.length) return [];
  // Tanınmayan isim (başka bir sporcu, başka bir konu) ağır basar ki yanlış konuya cevap verilmesin.
  const agirlik = new Map(q.map((w) => [w, deger(w) || enCok * (fiil.has(w) ? 0.55 : 1.4)]));
  return l.map((k) => {
    let t = 0, p = 0;
    for (const w of q) {
      const b = enIyi(w, k.baslik), g = b ? 0 : enIyi(w, k.govde) * 0.4;
      const v = agirlik.get(w); t += v; p += v * Math.max(b, g);
    }
    // Eşitliği bozan: sorunun tek bir söyleyişe yakınlığı
    const yakin = Math.max(...k.ifade.map((x) => x.filter((w) => !ad.some((a) => w.startsWith(a)))).map((s) => (s.length ? 2 * q.filter((w) => enIyi(w, s)).length / (q.length + s.length) : 0)));
    return { id: k.id, soru: k.soru, puan: p / t, sira: p / t + yakin / 2 };
  }).filter((x) => x.puan > 0).sort((a, b) => b.sira - a.sira);
}

/* ─── ÖNERİ ─── Cevap verecek kadar emin olunmayan soruda konuları yeniden sıralar. Cevap açmaz; yalnız "Bunu mu sordun?" ve yakın konular buradan gelir. */
/** Sporcunun başka sözle söylediği aynı şey; her satır bir anlam öbeği. */
const ESANLAM = `kadın kız bayan hanım|çocuk küçük minik oğlum kızım genç yaşında bebek|zıpla sıçra atla|vur çarpma değme tekme|ayakkabı pabuç çizme bot|tut kavra yakala kap sarılma|düş devrilme yuvarlan takla kapaklanma|hızlı çabuk sürat tempo acele|yavaş ağır sakin|güvenlik tehlike koru kask önlem|havuz deniz göl nehir ırmak akarsu dere okyanus|çamur balçık ıslak kaygan|tepe yokuş yukarı bayır rampa tırmanma dağ|viraj dönemeç kavis köşe dön çevir savrulma|rakip karşı öteki|kazan yen galip birinci|kaybet yenil pes bırak vazgeç çekil|berabere eşit|heyecan stres titre panik sakin zihin korku ürkmek moral odak düşünce|yağmur hava fırtına sel taşkın rüzgâr iptal|grup arkadaş birlikte beraber kalabalık ortak ekip takım|yalnız tek solo kendi|yasak ceza faul serbest izin ihlal kart|hakem düdük karar işaret|elbise kıyafet giysi giyim forma mayo şort|malzeme ekipman eşya gerek almak seçmek|ünlü efsane meşhur yıldız şampiyon usta|başla yeni acemi öğren ilk|fark aynı benzer değişik|salon kapalı|nefes soluk|denge sallan durmak duruş ayakta|mesafe kilometre metre uzun km|süre dakika saat raunt devre|engel durdur blok kesmek|savun koru karşıla kaçınma|hücum saldırı atak|gösteri artistik hile numara|tarih eski icat bulmak köken doğuş|makine alet cihaz|hoca antrenör koç öğretmen|sopa ıstaka çubuk raket kürek pala|şut kale gol|pas paslaşma vermek|kol el parmak bilek avuç|ayak bacak diz adım|hata yanlış beceremiyor olmuyor|sıcaklık soğuk derece üşüme|rüzgâr esinti|puan sayı skor|bakım temizlik yağla onarım tamir|ruh saygı görgü ayıp centilmen|boy yükseklik ayar|bozul kopar kırılma|uçma dönme süzül|kum plaj sahil kumsal|amerika abd amerikalı|ingiliz ingiltere britanya|engelli tekerlek sandalye para|müzik şarkı ritim|ezber hatırla akıl unut|ısınma esneme hazırlık|dinlen uyku yorul|dal tür çeşit biçim|saha alan zemin ring kafes|çizgi daire halka sınır|aut dışarı çıkma`.split('|').map((g) => [...new Set(g.split(' ').map((w) => kok(sade(w))))]);
const SORU = [/\b(kim\w*|adam\w*|oyuncu\w*|sporcu\w*|sampiyon\w*|yildiz\w*|efsane\w*|usta\w*|\w+li)\b/, /\bnasil\b/, /\b(neden|niye|nicin|niçin)\b/, /\bkac\w*\b/, /\b(nedir|ne demek|deni(r|yor)|adi)\b/, /\b(nere\w*)\b/, /\b(ne zaman|ilk|once|tarih\w*)\b/, /\b(fark\w*|ayni)\b/];
const soruTuru = (m) => SORU.map((r) => r.test(sade(m)));
/** Bütün dallarda aynı işi gören konuların (başlangıç, malzeme, düşme …) ortak sözleri: bir dalda öğretilen söz ötekilerde de tanınır. */
let banka = null;
const sonek = (id) => id.replace(/^[a-z]+_/, '');
function ortak() {
  if (banka) return banka;
  const s = new Map(), df = new Map(); let konuSay = 0;
  for (const [d, l] of Object.entries(ANSIKLOPEDI)) for (const [id, soru, es] of l) {
    konuSay++;
    const k = sonek(id), m = s.get(k) || s.set(k, { dal: new Set(), w: new Map() }).get(k);
    m.dal.add(d);
    for (const w of new Set([soru, ...es].flatMap(kelimeler))) { df.set(w, (df.get(w) || 0) + 1); (m.w.get(w) || m.w.set(w, new Set()).get(w)).add(d); }
  }
  return (banka = { s, df, konuSay });
}
const uclu = (m) => { const t = ` ${ham(m).join(' ')} `, s = new Set(); for (let i = 0; i + 4 <= t.length; i++) s.add(t.slice(i, i + 4)); return s; };
const oneriDizin = new WeakMap();
function zengin(konular) {
  let z = oneriDizin.get(konular);
  if (z) return z;
  const govdeSay = new Map(), l = konular.map(([id, soru, es, cevap]) => {
    const govde = new Set(kelimeler(cevap)); for (const w of govde) govdeSay.set(w, (govdeSay.get(w) || 0) + 1);
    return { id, govde, tur: [soru, ...es].map(soruTuru), uc: [soru, ...es].map(uclu), ucg: uclu(cevap) };
  });
  const ucSay = new Map(); for (const k of l) for (const g of new Set([...k.uc.flatMap((x) => [...x]), ...k.ucg])) ucSay.set(g, (ucSay.get(g) || 0) + 1);
  oneriDizin.set(konular, z = { l, govdeSay, ucSay });
  return z;
}
/** Her konu için ölçüler; ağırlıkları AGIRLIK'ta. Dışa açık: ölçüm betiği aynı hesabı kullanır. */
export function olculer(konular, soru, dalAdi = '') {
  const ad = sade(dalAdi).split(' ').filter((w) => w.length > 2).map((w) => w.replace(/k$|(?<=paten)i$/, ''));
  const q = [...new Set(ham(soru).filter((w) => !ad.some((a) => w.startsWith(a))).map(kok))], temel = new Map(ara(konular, soru, dalAdi).map((x) => [x.id, x]));
  const z = zengin(konular), d = dizin(konular), N = konular.length, b = ortak(), st = soruTuru(soru), uq = [...uclu(soru)];
  const es = q.map((w) => [...new Set(ESANLAM.filter((g) => g.some((x) => benzer(w, x) >= 0.85)).flat())].filter((x) => x !== w));
  const idf = (w, m, n) => { let c = m.get(w) || 0; if (!c) for (const [x, y] of m) if (benzer(w, x) >= 0.85) { c = y; break; } return Math.log((1 + n) / (c || 0.7)); };
  const gi = q.map((w) => idf(w, z.govdeSay, N)), bi = q.map((w) => Math.log((1 + b.konuSay) / (b.df.get(w) || 1)));
  const ui = uq.map((g) => (z.ucSay.has(g) ? Math.log((1 + N) / z.ucSay.get(g)) : 0)), uT = ui.reduce((a, x) => a + x, 0) || 1, gT = gi.reduce((a, x) => a + x, 0) || 1, bT = bi.reduce((a, x) => a + x, 0) || 1;
  return konular.map((k, i) => {
    const t = temel.get(k[0]), y = d.l[i], g = z.l[i], m = b.s.get(sonek(k[0]));
    let fg = 0, fe = 0, feg = 0, fb = 0;
    q.forEach((w, j) => {
      fg += gi[j] * enIyi(w, g.govde);
      if (es[j].length) { fe += Math.max(...es[j].map((x) => enIyi(x, y.baslik) * (d.deger(x) / d.enCok))); feg += Math.max(...es[j].map((x) => enIyi(x, g.govde))); }
      if (m && m.dal.size > 2) { let e = 0; for (const [x, ds] of m.w) { const s = benzer(w, x); if (s >= 0.85) e = Math.max(e, s * Math.min(1, ds.size / 4)); } fb += bi[j] * e; }
    });
    const us = (s) => uq.reduce((a, x, j) => a + (s.has(x) ? ui[j] : 0), 0) / uT;
    const n = q.length || 1, tumUc = new Set(g.uc.flatMap((x) => [...x]));
    return { id: k[0], soru: k[1], f: [t?.puan || 0, t ? (t.sira - t.puan) * 2 : 0, fg / gT, fe / n, feg / n, fb / bT, us(tumUc), us(g.ucg), Math.max(...g.tur.map((v) => v.reduce((a, x, j) => a + (x && st[j] ? 1 : 0), 0) / (1 + st.filter(Boolean).length)))] };
  });
}
// Ağırlıklar, söyleyişi konusundan çıkarılmış 2383 soruyla bulundu. Dalların yarısıyla ayarlanıp öteki yarısında denendi: ilk sıra doğruluğu %53 → %70, ilk üç %75 → %88.
const AGIRLIK = [3.18, 0.34, 1.65, 3, 0.7, 4.86, 2.91, 3.46, 1.27];
/** [{ id, soru, guc }] en yakın önce; `acik`: ilk konu "Bunu mu sordun?" diye sorulacak kadar önde. */
export function oner(konular, soru, dalAdi = '') {
  const l = olculer(konular, soru, dalAdi).map(({ id, soru: o, f }) => ({ id, soru: o, guc: f.reduce((a, x, i) => a + x * AGIRLIK[i], 0) })).sort((a, b) => b.guc - a.guc);
  return { liste: l.filter((x) => x.guc >= 1.5), acik: l[0]?.guc >= 3 && l[0].guc - (l[1]?.guc || 0) >= 1.5 };
}
