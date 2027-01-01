/**
 * DAL ANSİKLOPEDİSİNDE ARAMA — telefonda, çevrimdışı. SAF. Türkçe ekleri ve küçük yazım yanlışını tanır.
 * Puan: sorudaki anlamlı kelimelerin ne kadarı konuda geçiyor (seyrek kelime daha değerli). Tanınmayan kelime puanı düşürür; böylece uydurmaz.
 */
import { sade } from './cevapAjani.js';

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
