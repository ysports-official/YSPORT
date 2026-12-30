/** AJAN DENETÇİSİ — cevap ajanlarını ve il temsilcisi koçunu denetler. SAF. Yönetici paneli açılınca çalışır. */
import { BILGI } from '../data/ajanBilgi.js';
import { dalSinavlari } from './dalAjani.js';
import { KURALLAR as TK } from './temsilciDenetimi.js';
import { cevapla, metinSorunlari, sinav } from './cevapAjani.js';

export const KURALLAR = Object.freeze({
  DAL_SINAVI_BOZUK: ['hata', 'Bir spor dalı ajanı sınavda yanlış cevap verdi', 'Bu, uygulama güncellemesiyle düzelir. Yazılımcıya ilet.'],
  SINAV_BOZUK: ['hata', 'Cevap ajanı sınavda yanlış cevap verdi', 'Son öğretilen cevabı durdur ya da sorusunu daha açık yaz.'],
  OGRETIM_SORUNLU: ['hata', 'Öğretilen cevapta sakıncalı bilgi var', 'Cevabı durdur, düzeltip yeniden öğret.'],
  PLAN_TUTARSIZ: ['hata', 'Temsilcinin plan sayıları tutmuyor', 'Temsilcinin panelini yeniden açmasını iste; düzelmezse kayıtlarını kontrol et.'],
  TEMSILCI_HATASI: ['hata', 'Temsilcinin denetçisi işinde hata buldu', 'Temsilci doğrusunu kendi panelinde görüyor. Birkaç günde düzelmezse ara.'],
  TEMSILCI_EKSIGI: ['uyari', 'Temsilcinin bekleyen ya da kontrol edilecek işi var', 'Temsilci listeyi panelinde görüyor. Uzun sürerse ara, yardım gerekiyor mu sor.'],
  COK_YARAMADI: ['uyari', 'Kullanıcılar bu cevabı işe yaramaz buldu', 'Cevabı düzelt.'],
  CEVAP_DURDU: ['bilgi', 'Beğenilmeyen cevap durduruldu', 'Aşağıda "Düzelt"e dokun; kaydedince ajan yeniden kullanır.'],
  SORU_BEKLIYOR: ['uyari', 'İki günden uzun süredir cevap bekleyen soru var', 'Destek soruları ekranından cevapla, sonra ajana öğret.'],
  TEMSILCI_SESSIZ: ['uyari', 'Temsilci iki haftadır planına bakmadı', 'Ara, bir engeli var mı sor.'],
  TEMSILCI_ZORLANIYOR: ['uyari', 'Temsilci üç haftadır hiçbir işi bitiremedi', 'Koç hedefleri küçülttü. Arayıp birlikte ilk adımı at.'],
});
const GUN = 864e5;

/** Son düzeltmeden sonraki oylar (durdurulan cevapta hepsi; yoksa durma nedeni kaybolurdu): en az 3 oy ve yarıdan çoğu olumsuz. */
export function yaramayanlar(bilgiler, geri) {
  const at = new Map(bilgiler.map((b) => [b.id, b.durum === 'kapali' ? 0 : b.atMs || 0])), t = new Map();
  for (const g of geri) {
    if ((g.atMs || 0) < (at.get(g.bilgi) || 0)) continue;
    const o = t.get(g.bilgi) || { iyi: 0, kotu: 0 }; o[g.iyi ? 'iyi' : 'kotu']++; t.set(g.bilgi, o);
  }
  return [...t].filter(([, o]) => o.iyi + o.kotu >= 3 && o.kotu > o.iyi).map(([id, o]) => ({ id, ...o }));
}
export const soruMetni = (id, bilgiler) => bilgiler.find((b) => b.id === id)?.soru || BILGI.find((b) => b.id === id)?.soru || id;

/** Kendiliğinden durdurulacak ÖĞRETİLMİŞ cevaplar. Yalnız kapatır, hiçbir şey açmaz ya da değiştirmez. */
export const durdurulacaklar = (bilgiler, geri) => {
  const kotu = new Set(yaramayanlar(bilgiler, geri).map((x) => x.id));
  return bilgiler.filter((b) => b.durum === 'acik' && (kotu.has(b.id) || metinSorunlari(b).length));
};

/** temsilciler: [{ id, ad, il, onayli, onayMs }] · kocler: [{ id, il, atMs, hedefler, gecmis }] · destek: [{ soru, cevap, atMs }] */
export function ajanDenetle({ simdi = Date.now(), ...v }) {
  const [bilgiler, geri, temsilciler, kocler, destek] = ['bilgiler', 'geri', 'temsilciler', 'kocler', 'destek'].map((ad) => v[ad] || []);
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };
  const acik = bilgiler.filter((x) => x.durum === 'acik');
  for (const x of sinav(bilgiler).filter((x) => !bilgiler.some((k) => k.id === x.beklenen))) ekle('SINAV_BOZUK', x.soru);
  for (const x of dalSinavlari()) if (x.yanlis.length) ekle('DAL_SINAVI_BOZUK', `${x.ad} · ${x.yanlis.length} yanlış`);
  for (const x of acik) for (const s of metinSorunlari(x)) ekle('OGRETIM_SORUNLU', `${x.soru} · ${s}`);
  for (const x of yaramayanlar(bilgiler, geri)) ekle(bilgiler.find((k) => k.id === x.id)?.durum === 'kapali' ? 'CEVAP_DURDU' : 'COK_YARAMADI', `${soruMetni(x.id, bilgiler)} · ${x.kotu} olumsuz, ${x.iyi} olumlu`);
  for (const d of destek) if (!d.cevap && !(simdi - d.atMs <= 2 * GUN)) ekle('SORU_BEKLIYOR', `${d.atMs > 0 ? `${Math.floor((simdi - d.atMs) / GUN)} gün` : 'Tarihi yok'}: ${String(d.soru).slice(0, 80)}`);
  const koc = new Map(kocler.map((k) => [k.id, k]));
  for (const t of temsilciler) {
    if (t.onayli !== true || !t.il) continue;
    const k = koc.get(t.id), ad = `${t.il} · ${t.ad}`;
    const at = (x) => (x > 0 && x <= simdi + GUN ? x : 0);   // ileri tarihli kayıt "yeni baktı" sayılmaz
    if (simdi - Math.max(at(k?.atMs), at(t.onayMs)) > 14 * GUN) { ekle('TEMSILCI_SESSIZ', ad); continue; }
    if (!k) continue;
    if (k.il === t.il && [...(k.hedefler || []), ...(k.gecmis || []).map((g) => ({ biten: g.biten, hedef: g.verilen }))].some((h) => !(h.biten >= 0 && h.biten <= h.hedef))) ekle('PLAN_TUTARSIZ', ad);
    for (const [sv, kod] of [['hata', 'TEMSILCI_HATASI'], ['uyari', 'TEMSILCI_EKSIGI']]) {
      const l = Object.entries(k.denetim || {}).filter(([x, n]) => n > 0 && TK[x]?.[0] === sv);
      if (l.length) ekle(kod, `${ad}: ${l.map(([x, n]) => `${TK[x][1]} (${n})`).join(', ')}`);
    }
    const son = (k.gecmis || []).slice(-3);
    if (k.il === t.il && son.length === 3 && son.every((g) => g.biten === 0)) ekle('TEMSILCI_ZORLANIYOR', ad);
  }
  const s = { hata: 0, uyari: 1, bilgi: 2 };
  return b.sort((x, y) => s[x.seviye] - s[y.seviye]);
}
/** Yöneticiye taslak: ajan bu soruya bugün ne cevap verirdi? */
export const taslak = (rol, soru, bilgiler) => { const c = cevapla(rol, soru, bilgiler); return c.tur === 'cevap' && !c.koc ? c.metin : ''; };
