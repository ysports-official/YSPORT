/**
 * İL TEMSİLCİSİ DESTEĞİ — her temsilciyle tek tek ilgilenir: kime bugün yazılmalı, ne söylenmeli? SAF; yönetici ekranı açılınca çalışır.
 * Moral, destek, yol gösterme ve hata uyarısı hazırlar; yönetici okuyup gönderir, temsilci panelinde görür.
 * Temsilci işçi değildir (sözleşme m.1.2): emir, ceza, sıralama ve başkasıyla kıyas yok. Yalnız sayı kullanır, sporcu adı geçmez.
 */
import { ISLER } from './kocAjani.js';
import { KURALLAR as TK } from './temsilciDenetimi.js';

const GUN = 864e5;
const gunMs = (g) => { const [y, a, d] = String(g || '').split('-').map(Number); return y ? new Date(y, a - 1, d).getTime() : 0; };
const kucuk = (m) => m.charAt(0).toLocaleLowerCase('tr') + m.slice(1);

/** hâl: [sıra, ad, kaç günde bir ilgilenilir] */
export const HALLER = Object.freeze({
  zorlaniyor: [0, 'Zorlanıyor', 7], sessiz: [1, 'Sesi çıkmıyor', 7], hata: [2, 'Düzeltilecek hata var', 7], yeni: [3, 'Yeni başladı', 7],
  eksik: [4, 'Bekleyen işi var', 14], basarili: [5, 'Çok iyi gidiyor', 14], yolunda: [6, 'Yolunda', 30],
});
export const TURLER = Object.freeze({ destek: 'Destek', uyari: 'Hata uyarısı', moral: 'Moral', tebrik: 'Tebrik', hosgeldin: 'Hoş geldin' });
const TUR = { zorlaniyor: 'destek', sessiz: 'destek', hata: 'uyari', yeni: 'hosgeldin', eksik: 'uyari', basarili: 'tebrik', yolunda: 'moral' };
const bulgu = (k, sv) => Object.entries(k?.denetim || {}).filter(([x, n]) => n > 0 && TK[x]?.[0] === sv);

/** t: { id, ad, il, onayMs } · k: kocOzet ({ atMs, gecmis, hedefler, denetim, sayilar }) */
export function halBul(t, k, simdi) {
  if (simdi - Math.max(k?.atMs || 0, t.onayMs || 0) > 14 * GUN) return 'sessiz';
  if (!k) return 'yeni';
  if (bulgu(k, 'hata').length) return 'hata';
  const g = k.gecmis || [], son = g.slice(-2);
  if (son.length === 2 && son.every((x) => x.verilen > 0 && x.biten === 0)) return 'zorlaniyor';
  if (!g.length) return 'yeni';
  if (bulgu(k, 'uyari').length) return 'eksik';
  return son.length === 2 && son.every((x) => x.verilen > 0 && x.biten >= x.verilen) ? 'basarili' : 'yolunda';
}
/** Yazılacak metin. onceki: daha önce gönderilen sayısı; aynı cümle art arda gitmesin. */
export function mesaj(t, k, hal, onceki = 0) {
  const sec = (l) => l[onceki % l.length], ilk = String(t.ad || '').trim().split(/\s+/)[0], ad = ilk ? `Merhaba ${ilk}, ` : 'Merhaba, ';
  const is = (k?.hedefler || []).find((h) => h.biten < h.hedef && ISLER[h.tip]), adim = is ? `Bu hafta yalnız şununla başla: ${kucuk(ISLER[is.tip].ad(1))}. ${ISLER[is.tip].nasil}` : 'Bu hafta tek bir kulübü ziyaret etmen yeter.';
  const liste = (sv) => bulgu(k, sv).map(([x, n]) => `• ${TK[x][1]} (${n}). ${TK[x][2]}`).join('\n');
  switch (hal) {
    case 'zorlaniyor': return ad + sec([
      `son haftalar zor geçmiş görünüyor. Bu işin başı böyle olur, yalnız değilsin. ${adim} Takıldığın yeri yaz, birlikte çözelim.`,
      `planın yürümediğini gördüm, hedefleri küçülttük. ${adim} Seni en çok ne zorluyor? Yazarsan ona göre yardım ederim.`]);
    case 'sessiz': return ad + sec([
      `bir süredir paneline bakmadığını gördüm. Umarım iyisindir. Bir engel varsa yaz; istersen telefonda konuşalım, ilk adımı birlikte atalım.`,
      `${t.il} için desteğin değerli. Şu ara vaktin yoksa sorun değil, bunu yazman yeter; planı sana göre hafifletelim.`]);
    case 'hata': return `${ad}emeğin için teşekkürler. İşlerinde düzeltilmesi gereken bir şey gördüm:\n${liste('hata')}\nPanelindeki "Denetçin" bölümünde hangisi olduğu yazıyor. Emin olmadığın yerde bana sor.`;
    case 'eksik': return `${ad}işler ilerliyor. Büyümeden halledebileceğin şunlar var:\n${liste('uyari')}\nHepsini bir günde yapman gerekmiyor; en üsttekinden başla.`;
    case 'yeni': return `${ad}aramıza hoş geldin. ${t.il} için ilk haftanda tek hedefin olsun: panelini aç ve bir kulüp antrenörüyle tanış. Sorularını uygulamadaki yardımcıya sorabilirsin, cevap bulamazsan bana yaz.`;
    case 'basarili': return ad + sec([
      `iki haftadır planındaki her işi bitirdin, eline sağlık. ${t.il} sporcuları için fark yaratıyorsun. İşine en çok ne yaradı? Öteki temsilcilere de önerelim.`,
      `yine bütün planı tamamladın. Emeğini görüyorum, teşekkür ederim. Kendine de zaman ayırmayı unutma.`]);
    default: return ad + sec([
      `işlerin yolunda gidiyor, teşekkür ederim. ${t.il} için aklında bir fikir ya da ihtiyacın olan bir şey var mı?`,
      `düzenli çalışman belli oluyor. Bir şeye ihtiyacın olursa yaz.`]);
  }
}
/** Bütün onaylı temsilciler, bugün ilgilenilmesi gereken önce. kayitlar: temsilciDestek ({ id, gecmis: [{ tur, gun }] }) */
export function destekListesi(temsilciler, kocler, kayitlar, simdi) {
  const koc = new Map(kocler.map((k) => [k.id, k])), kayit = new Map(kayitlar.map((k) => [k.id, k]));
  return temsilciler.filter((t) => t.onayli === true && t.il).map((t) => {
    // İl değiştiyse eski ilin sayısı yeni ile yazılmaz.
    const k0 = koc.get(t.id), k = k0?.il === t.il ? k0 : undefined, hal = halBul(t, k, simdi), g = kayit.get(t.id)?.gecmis || [], son = gunMs(g.at(-1)?.gun);
    const gunGecti = son ? Math.floor((simdi - son) / GUN) : null;
    return { t, k, hal, tur: TUR[hal], sonGun: g.at(-1)?.gun || '', bugun: gunGecti === null || gunGecti < 0 || gunGecti >= HALLER[hal][2], metin: mesaj(t, k, hal, g.length), gecmis: g };
  }).sort((a, b) => b.bugun - a.bugun || HALLER[a.hal][0] - HALLER[b.hal][0] || a.t.il.localeCompare(b.t.il, 'tr'));
}
export const gonder = (x, metin, gun) => {
  const m = String(metin || '').trim();
  if (m.length < 5 || m.length > 1500) throw new Error('Mesaj boş ya da çok uzun.');
  return { mesaj: m, gecmis: [...x.gecmis, { tur: x.tur, gun }].slice(-60) };
};
/** Sporcusu olan ama onaylı temsilcisi olmayan iller, kalabalık önce. */
export function bosIller(sporcular, temsilciler) {
  const dolu = new Set(temsilciler.filter((t) => t.onayli === true).map((t) => t.il)), m = new Map();
  for (const s of sporcular) if (s.sehir && !dolu.has(s.sehir)) m.set(s.sehir, (m.get(s.sehir) || 0) + 1);
  return [...m].map(([il, n]) => ({ il, n })).sort((a, b) => b.n - a.n || a.il.localeCompare(b.il, 'tr'));
}

export const KURALLAR = Object.freeze({
  YARDIM_BEKLIYOR: ['hata', 'Zorlanan ya da sesi çıkmayan temsilciyle ilgilenilmedi', 'İl temsilcisi desteği ekranından yaz ya da ara.'],
  HATA_SOYLENMEDI: ['uyari', 'İşinde hata bulunan temsilciye haber verilmedi', 'Hazır uyarıyı oku ve gönder.'],
  KAYIT_BOZUK: ['uyari', 'Temsilciyle son konuşmanın tarihi okunamıyor', 'Yazılımcıya ilet. O zamana kadar temsilciyi kendin ara.'],
  HEP_UYARI: ['uyari', 'Temsilciye üst üste üç kez yalnız uyarı gitmiş', 'Uyarı yetmiyor. Ara, işi bir kez birlikte yapın.'],
  UNUTULDU: ['uyari', 'Temsilciyle bir buçuk aydır konuşulmadı', 'Hâlini sor, kısa bir teşekkür yaz.'],
});
export function destekDenetle({ temsilciler = [], kocler = [], kayitlar = [], simdi = Date.now() }) {
  const b = [], ekle = (kod, x) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede: `${x.t.il} · ${x.t.ad || 'Adı yazılmamış'}` }); };
  for (const x of destekListesi(temsilciler, kocler, kayitlar, simdi)) {
    if (x.sonGun && !(gunMs(x.sonGun) > gunMs('2020-01-01') && gunMs(x.sonGun) <= simdi)) { ekle('KAYIT_BOZUK', x); continue; }
    const son = x.sonGun ? (simdi - gunMs(x.sonGun)) / GUN : Infinity, uc = x.gecmis.slice(-3);
    if (['zorlaniyor', 'sessiz'].includes(x.hal) && son > 10) ekle('YARDIM_BEKLIYOR', x);
    else if (x.hal === 'hata' && son > 10) ekle('HATA_SOYLENMEDI', x);
    else if (!['yeni', 'zorlaniyor', 'sessiz', 'hata'].includes(x.hal) && son > 45 && simdi - (x.t.onayMs || 0) > 45 * GUN) ekle('UNUTULDU', x);
    if (['hata', 'eksik'].includes(x.hal) && uc.length === 3 && uc.every((g) => g.tur === 'uyari')) ekle('HEP_UYARI', x);
  }
  const s = { hata: 0, uyari: 1 };
  return b.sort((x, y) => s[x.seviye] - s[y.seviye]);
}

/* ─── DENETÇİNİN SINAVI ─── */
const simdi = new Date(2026, 11, 15, 12).getTime(), T = [{ id: 't', ad: 'Ali Can', il: 'Ordu', onayli: true, onayMs: simdi - 90 * GUN }];
const H = (...l) => l.map((biten) => ({ verilen: 3, biten })), KC = (ek) => [{ id: 't', il: 'Ordu', atMs: simdi - GUN, gecmis: H(1, 2), hedefler: [], ...ek }];
const D = (...l) => [{ id: 't', gecmis: l.map(([tur, gun]) => ({ tur, gun })) }];
export const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'yolunda ve yeni konuşulmuş', temsilciler: T, kocler: KC(), kayitlar: D(['moral', '2026-12-01']), beklenen: [] },
  { ad: 'iki haftadır hiçbir iş bitmemiş', temsilciler: T, kocler: KC({ gecmis: H(0, 0) }), beklenen: ['YARDIM_BEKLIYOR'] },
  { ad: 'zorlanana destek yazılmış', temsilciler: T, kocler: KC({ gecmis: H(0, 0) }), kayitlar: D(['destek', '2026-12-10']), beklenen: [] },
  { ad: 'paneline bakmıyor', temsilciler: T, kocler: KC({ atMs: simdi - 20 * GUN }), beklenen: ['YARDIM_BEKLIYOR'] },
  { ad: 'panelini hiç açmamış', temsilciler: T, beklenen: ['YARDIM_BEKLIYOR'] },
  { ad: 'dün onaylanan temsilci', temsilciler: [{ ...T[0], onayMs: simdi - GUN }], beklenen: [] },
  { ad: 'hata söylenmemiş', temsilciler: T, kocler: KC({ denetim: { OLCUMSUZ_ONAY: 2 } }), beklenen: ['HATA_SOYLENMEDI'] },
  { ad: 'üç uyarı üst üste', temsilciler: T, kocler: KC({ denetim: { OLCUMSUZ_ONAY: 1 } }), kayitlar: D(['uyari', '2026-11-20'], ['uyari', '2026-12-01'], ['uyari', '2026-12-10']), beklenen: ['HEP_UYARI'] },
  { ad: 'iki aydır konuşulmamış', temsilciler: T, kocler: KC(), kayitlar: D(['moral', '2026-10-10']), beklenen: ['UNUTULDU'] },
  { ad: 'son konuşmanın tarihi ileride', temsilciler: T, kocler: KC(), kayitlar: D(['moral', '2027-12-10']), beklenen: ['KAYIT_BOZUK'] },
  { ad: 'son konuşmanın tarihi ters yazılmış', temsilciler: T, kocler: KC(), kayitlar: D(['moral', '10.12.2026']), beklenen: ['KAYIT_BOZUK'] },
  { ad: 'ili değişen temsilcinin eski sayısı kullanılmaz', temsilciler: T, kocler: KC({ il: 'Rize' }), beklenen: ['YARDIM_BEKLIYOR'] },
  { ad: 'adı yazılmamış temsilci', temsilciler: [{ ...T[0], ad: undefined }], kocler: KC(), beklenen: ['UNUTULDU'] },
  { ad: 'tanınmayan denetim kodu', temsilciler: T, kocler: KC({ denetim: { YOK: 3 } }), kayitlar: D(['moral', '2026-12-10']), beklenen: [] },
  { ad: 'bir hafta boş, bir hafta dolu geçmiş', temsilciler: T, kocler: KC({ gecmis: H(0, 1) }), kayitlar: D(['moral', '2026-12-10']), beklenen: [] },
  { ad: 'ili olmayan temsilci', temsilciler: [{ ...T[0], il: '' }], beklenen: [] },
  { ad: 'onaysız temsilci', temsilciler: [{ ...T[0], onayli: false }], beklenen: [] },
];
/** Bölüm denetçisiyle aynı biçimde sınanır. */
export const sinavIcin = (g) => destekDenetle({ simdi, ...g });
