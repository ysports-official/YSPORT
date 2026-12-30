/**
 * İL TEMSİLCİSİ KOÇU — temsilcinin GERÇEK kayıtlarına bakar, haftalık plan önerir, işin bitip bitmediğini
 * kayıtlardan kendi sayar ve kendini ayarlar. SAF; telefonda çalışır, sunucu gerekmez.
 *
 * Öğrenme: her hafta kapanınca her iş türü için "kaçı bitti" yazılır. Biten türde hedef büyür, bitmeyende küçülür;
 * sonuç veren iş öne geçer. Onay ve veli işleri geri plana düşmez.
 * Temsilci işçi değildir (sözleşme m.1.2): koç ÖNERİR, emir vermez, ceza ya da bedel hesabı yapmaz.
 * kocOzet/{uid} belgesinde yalnız sayı durur; sporcu adı yazılmaz.
 */
import { puanBekliyor } from './puanDurumu.js';

const GUN = 864e5;
export const YILLIK_ETKINLIK = 4;   // temsilci sözleşmesi m.3.2
const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) || 0 : 0);
const gunMs = (g) => { const [y, a, d] = g.split('-').map(Number); return new Date(y, a - 1, d).getTime(); };
const yaz = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Haftanın pazartesisi (YYYY-AA-GG). */
export function haftaBasi(gun) { const d = new Date(gunMs(gun)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return yaz(d); }

/** oncelik: başlangıç sırası · sabit: öğrenme geri plana atamaz · ilk: ilk hafta hedefi · fark: baştaki sayıya göre ölçülür */
export const ISLER = Object.freeze({
  aday: { oncelik: 100, sabit: true, ilk: 5, ad: (n) => `${n} aday sporcuya karar ver`, neden: 'Kulüpler cevabını bekliyor.', nasil: 'Önce kulübü ara, sporcunun orada olduğunu doğrula. Sonra panelden onayla ya da reddet.', bilgi: 't_aday' },
  veli: { oncelik: 80, sabit: true, ilk: 2, fark: true, ad: (n) => `${n} sporcunun veli onayını tamamlat`, neden: 'Veli onayı olmayan çocuk kimseye görünmez.', nasil: 'Veliye onayı kendi telefonundan nasıl vereceğini anlat. Onun yerine sen verme.', bilgi: 't_veli' },
  dogrula: { oncelik: 70, ilk: 5, ad: (n) => `${n} sporcunun ölçümünü doğrula`, neden: 'Doğrulanmayan ölçüm puana dönüşmez.', nasil: 'En az 4 ölçümü olanı doğrula. Eksiği olana sahada kısa test yap.', bilgi: 't_dogrula' },
  degerlendir: { oncelik: 50, ilk: 5, ad: (n) => `${n} sporcuya antrenör puanı ver`, neden: 'Saha gözlemin puanın bir parçası.', nasil: 'Sporcuyu izledikten sonra 1 ile 5 arasında yıldız ver.', bilgi: 't_yildiz' },
  sporcu: { oncelik: 45, ilk: 3, ad: (n) => `${n} yeni sporcunun kaydolmasına yardım et`, neden: 'İlinde sporcu arttıkça kulüp ve sponsor ilgisi de artabilir.', nasil: 'Bir antrenmana git, birkaç kısa test yap ve kartı göster. 18 yaş altında önce veliyle konuş.', bilgi: 't_sporcu' },
  kulup: { oncelik: 40, ilk: 1, fark: true, ad: (n) => `${n} yeni kulübe hesap açtır`, neden: 'Bir kulüp bir antrenmanda birçok sporcu demek.', nasil: 'Antrenörden 10 dakika iste, telefonunda bir sporcu kartı göster.', bilgi: 't_kulup' },
  etkinlik: { oncelik: 35, ilk: 1, ad: () => 'Bir seçme ya da tanıtım günü yap', neden: `Yılda en az ${YILLIK_ETKINLIK} etkinlik planlanıyor.`, nasil: 'Saha ve antrenörle gün belirle, panelden duyur. Bitince buradan işaretle.', bilgi: 't_etkinlik' },
  duyuru: { oncelik: 30, ilk: 1, ad: () => 'İline bir duyuru yaz', neden: 'Son 30 günde duyuru yapmadın.', nasil: 'Yaklaşan bir test ya da seçme gününü iki cümleyle yaz.', bilgi: 'duyuru' },
});
const EN_COK = 20;

/** ham: { sporcular, adaylar, duyurular, kulup, etkinlikler } · hafta: ölçülecek haftanın pazartesisi. */
export function olc(ham, uid, hafta, simdi = Date.now()) {
  const bas = gunMs(hafta), son = bas + 7 * GUN, icinde = (t) => { const m = ms(t); return m >= bas && m < son; };
  const { sporcular = [], adaylar = [], duyurular = [], etkinlikler = [], kulup = 0 } = ham;
  // Yaşı bilinmeyen de çocuk sayılır. Veli onayı gelmeden ölçüm ve değerlendirme önerilmez.
  const onayli = (s) => s.isMinor === false || s.consentStatus === 'approved';
  const bugun = yaz(new Date(simdi)), yil = bugun.slice(0, 4), benim = duyurular.filter((d) => d.createdBy === uid);
  const sayi = {
    sporcu: sporcular.length, kulup,
    aday: adaylar.filter((a) => !a.durum || a.durum === 'bekliyor').length,
    veli: sporcular.filter((s) => !onayli(s)).length,
    dogrula: sporcular.filter((s) => onayli(s) && puanBekliyor(s)).length,
    degerlendir: sporcular.filter((s) => onayli(s) && !s.kocPuani).length,
    etkinlik: etkinlikler.filter((g) => g.startsWith(yil) && g <= bugun).length,
  };
  return {
    sayi, duyuruVar: benim.some((d) => simdi - ms(d.createdAt) < 30 * GUN),
    yapilan: {
      aday: adaylar.filter((a) => a.kararVeren === uid && icinde(a.kararTarihi)).length,
      dogrula: sporcular.filter((s) => s.sgdDogrulayan === uid && !puanBekliyor(s) && icinde(s.sgdGuncelleme)).length,
      degerlendir: sporcular.filter((s) => s.kocDegerlendiren === uid && s.kocPuani && icinde(s.kocTarih)).length,
      sporcu: sporcular.filter((s) => icinde(s.createdAt)).length,
      duyuru: benim.filter((d) => icinde(d.createdAt)).length,
      etkinlik: etkinlikler.filter((g) => haftaBasi(g) === hafta).length,
    },
  };
}
const bitenSayi = (h, d) => Math.min(h.hedef, Math.max(0, ISLER[h.tip].fark ? (h.tip === 'veli' ? h.bas - d.sayi.veli : d.sayi.kulup - h.bas) : d.yapilan[h.tip]));

/** Bu işe ihtiyaç var mı, en çok kaç tane? */
function ihtiyac(tip, d) {
  if (['aday', 'veli', 'dogrula', 'degerlendir'].includes(tip)) return d.sayi[tip];
  if (tip === 'etkinlik') return d.sayi.etkinlik < YILLIK_ETKINLIK && d.sayi.sporcu > 0 ? 1 : 0;
  if (tip === 'duyuru') return d.duyuruVar ? 0 : 1;
  return EN_COK;
}
const oran = (o) => (o ? (o.b + 1) / (o.v + 2) : 0.5);

export function planYap(d, ogrenme = {}) {
  return Object.entries(ISLER).map(([tip, is]) => {
    const n = ihtiyac(tip, d);
    return { tip, n, puan: is.oncelik * (is.sabit ? 1.5 : 0.5 + oran(ogrenme[tip])) };
  }).filter((x) => x.n > 0).sort((a, b) => b.puan - a.puan).slice(0, 3)
    .map(({ tip, n }) => ({ tip, hedef: Math.min(n, ogrenme[tip]?.k || ISLER[tip].ilk), bas: ISLER[tip].fark ? d.sayi[tip] : 0 }));
}

/** Biten haftadan öğren: hedefe ulaştıysa büyüt, yarısına varmadıysa küçült. */
export function ogren(ogrenme, hedefler, d) {
  const y = { ...ogrenme };
  for (const h of hedefler) {
    const b = bitenSayi(h, d), o = { v: 0, b: 0, ...y[h.tip] };
    const tekil = ['etkinlik', 'duyuru'].includes(h.tip);
    if (!(o.k > 0)) o.k = ISLER[h.tip].ilk;
    const k = tekil ? 1 : b >= h.hedef ? Math.min(EN_COK, h.hedef < o.k ? o.k : Math.ceil(o.k * 1.5)) : b * 2 < h.hedef ? Math.max(1, Math.ceil(o.k / 2)) : o.k;
    // Eski haftalar zamanla unutulsun: son 8 hafta kadar ağırlık.
    const s = o.v >= 8 ? 0.5 : 1;
    y[h.tip] = { v: Math.round(o.v * s) + 1, b: Math.round(o.b * s) + (b >= h.hedef ? 1 : 0), k };
  }
  return y;
}

/** Panel her açılışta çağırır: hafta değiştiyse eskiyi kapatıp öğrenir ve yeni plan yapar; değişmediyse ilerlemeyi sayar. */
export function ilerle(ozet, ham, uid, il, bugun, simdi = Date.now()) {
  const hafta = haftaBasi(bugun), etkinlikler = (ozet?.etkinlikler || []).filter((g) => /^\d{4}-\d\d-\d\d$/.test(g)).slice(-40);
  const h = { ...ham, etkinlikler };
  let hedefler = (ozet?.hedefler || []).filter((h) => ISLER[h.tip]), gecmis = ozet?.gecmis || [], ogrenme = ozet?.ogrenme || {};
  const ayniIl = ozet?.il === il;
  if (ozet && !ayniIl) { hedefler = []; }   // il değişti: eski ilin hedefi ölçülemez
  if (!ozet || !ayniIl || ozet.hafta !== hafta) {
    if (hedefler.length && ozet.hafta < hafta) {   // telefonun saati geri alındıysa yaşanmamış haftadan öğrenilmez
      const e = olc(h, uid, ozet.hafta, simdi);
      ogrenme = ogren(ogrenme, hedefler, e);
      gecmis = [...gecmis, { hafta: ozet.hafta, verilen: hedefler.length, biten: hedefler.filter((x) => bitenSayi(x, e) >= x.hedef).length }].slice(-12);
    }
    hedefler = planYap(olc(h, uid, hafta, simdi), ogrenme);
  }
  const d = olc(h, uid, hafta, simdi);
  return { il, hafta, hedefler: hedefler.map(({ tip, hedef, bas }) => ({ tip, hedef, bas, biten: bitenSayi({ tip, hedef, bas }, d) })), gecmis, ogrenme, sayilar: d.sayi, etkinlikler };
}

/* ─── KONUŞMA ─── */
const seri = (gecmis) => { let n = 0; for (const g of [...gecmis].reverse()) { if (g.biten < g.verilen) break; n++; } return n; };
export function kocMesaji(o, ad = '') {
  const merhaba = ad ? `Merhaba ${ad}. ` : 'Merhaba. ';
  const kalan = o.hedefler.filter((h) => h.biten < h.hedef), son = o.gecmis[o.gecmis.length - 1], s = seri(o.gecmis);
  if (!o.hedefler.length) return `${merhaba}Bu hafta için bekleyen iş görünmüyor.`;
  if (!kalan.length) return `${merhaba}Bu haftanın planı bitti, eline sağlık. Pazartesi yeni plan hazır olur.`;
  const gecen = !son ? 'Bu ilk haftamız, küçük başlayalım. ' : s > 1 ? `${s} haftadır planı bitiriyorsun. ` : son.biten === son.verilen ? 'Geçen hafta planı bitirdin. '
    : son.biten ? `Geçen hafta ${son.verilen} işin ${son.biten} tanesi bitti. ` : 'Geçen hafta plan yürümedi, hedefleri küçülttüm. ';
  return `${merhaba}${gecen}Önce şunu öneririm: ${ISLER[kalan[0].tip].ad(kalan[0].hedef - kalan[0].biten)}. ${ISLER[kalan[0].tip].neden}`;
}
export const planMetni = (o) => (o.hedefler.length ? o.hedefler.map((h, i) => `${i + 1}. ${ISLER[h.tip].ad(h.hedef)} (${h.biten}/${h.hedef})\n${ISLER[h.tip].nasil}`).join('\n\n') : 'Bu hafta için bekleyen iş görünmüyor.');
export function durumMetni(o) {
  const v = o.gecmis.reduce((t, g) => t + g.verilen, 0), b = o.gecmis.reduce((t, g) => t + g.biten, 0), s = o.sayilar;
  return [`${o.il}: ${s.sporcu} sporcu, ${s.kulup} kulüp.`, `Bekleyen aday: ${s.aday}. Veli onayı eksik: ${s.veli}. Puanı doğrulanmamış: ${s.dogrula}.`,
    `Bu yıl etkinlik: ${s.etkinlik}/${YILLIK_ETKINLIK}.`, v ? `Son ${o.gecmis.length} haftada önerilen ${v} işin ${b} tanesi bitti.` : 'Henüz biten hafta yok.'].join('\n');
}
/** Aylık faaliyet raporu taslağı (sözleşme m.3.3); temsilci okuyup kendisi gönderir. */
export function raporMetni(o, ham, uid, bugun) {
  const ay = bugun.slice(0, 7), ayda = (t) => { const m = ms(t); return m > 0 && yaz(new Date(m)).startsWith(ay); };
  const { sporcular = [], adaylar = [], duyurular = [] } = ham, s = o.sayilar;
  return [`${o.il} aylık faaliyet raporu (${ay.split('-').reverse().join('.')})`, '',
    `Kayıtlı sporcu: ${s.sporcu} (bu ay yeni: ${sporcular.filter((x) => ayda(x.createdAt)).length})`, `Kulüp: ${s.kulup}`,
    `Karar verdiğim aday: ${adaylar.filter((x) => x.kararVeren === uid && ayda(x.kararTarihi)).length}`,
    `Doğruladığım sporcu: ${sporcular.filter((x) => x.sgdDogrulayan === uid && ayda(x.sgdGuncelleme)).length}`,
    `Duyuru: ${duyurular.filter((x) => x.createdBy === uid && ayda(x.createdAt)).length}`, `Etkinlik: ${o.etkinlikler.filter((g) => g.startsWith(ay)).length}`,
    `Bekleyen iş: ${s.aday} aday, ${s.veli} veli onayı, ${s.dogrula} doğrulanmamış puan`, '', 'Sorunlar ve notlar: '].join('\n');
}
/** Bütün illerde hangi öneri işe yarıyor? Yönetici görür. */
export function neIseYariyor(ozetler) {
  const t = {};
  for (const o of ozetler) for (const [tip, x] of Object.entries(o.ogrenme || {})) if (ISLER[tip] && x.v > 0) { t[tip] = t[tip] || { v: 0, b: 0 }; t[tip].v += x.v; t[tip].b += x.b; }
  return Object.entries(t).map(([tip, x]) => ({ tip, ...x })).sort((a, b) => b.b / b.v - a.b / a.v);
}
