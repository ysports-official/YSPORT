/**
 * ÖDEME TAKİBİ — her sponsorluk anlaşmasında kim, ne kadar, ne zamana kadar almalı? SAF fonksiyonlar.
 * Para göndermez: sponsorun yaptığı ödemeleri dekontla kaydeder ve kalanı hesaplar.
 * Anlaşma ve olaylar değişmez/silinmez; yanlış olay "iptal" olayıyla düşer.
 */
import { payHesapla } from './ajanKurallari.js';

export const ALICI_ADI = Object.freeze({ sporcu: 'Sporcu', platform: 'Y SPORTS', kulup: 'Kulüp', federasyon: 'Federasyon', temsilci: 'İl temsilcisi' });
/** Süreler sözleşme metninden. Kulüp, federasyon, temsilci ve sporcu için kesin süre YOK (avukat sorusu S2). */
export const SURE = Object.freeze({ platformVade: 15, bakanlikBildirimi: 10, yukumlulukRaporu: 10 });

const dur = (m) => { throw new Error(m); };
const gunMu = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t || '') && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t;
export const gunEkle = (t, n) => new Date(Date.parse(t) + n * 864e5).toISOString().slice(0, 10);

export function anlasmaOlustur(v, bugun) {
  const y = (k) => String(v[k] || '').trim();
  const a = { sporcu: y('sporcu'), sponsor: y('sponsor'), federasyon: y('federasyon'), kulup: y('kulup'), temsilci: y('temsilci'), brutKurus: v.brutKurus, imza: v.imza, kucuk: v.kucuk, veliOnay: v.kucuk ? v.veliOnay || '' : '' };
  if (!a.sporcu || !a.sponsor || !a.federasyon) dur('Sporcu, sponsor ve federasyon adını yaz.');
  if (!Number.isInteger(a.brutKurus) || a.brutKurus <= 0 || a.brutKurus > 1e11) dur('Sponsorluk bedelini yaz.');
  if (!gunMu(a.imza) || a.imza > bugun) dur('İmza tarihini kontrol et. İleri tarih girilemez.');
  if (typeof a.kucuk !== 'boolean') dur('Sporcunun 18 yaşından küçük olup olmadığını seç.');
  // Sporcu sözleşmesi m.2.4: veli onayı ödeme ve yayından ÖNCE alınır.
  if (a.kucuk && (!gunMu(a.veliOnay) || a.veliOnay > a.imza)) dur('18 yaşından küçük sporcuda veli onayı imzadan önce alınmış olmalı.');
  return a;
}

/** İptal edilmemiş olaylar. iptal olayının hedefi: olayın kimliği. */
export const gecerliOlaylar = (olaylar, anlasmaId) => {
  const l = olaylar.filter((o) => o.anlasmaId === anlasmaId);
  const iptal = new Set(l.filter((o) => o.tur === 'iptal').map((o) => o.hedef));
  return l.filter((o) => o.tur !== 'iptal' && !iptal.has(o.id));
};
/** Dekonttaki net tutar + stopaj − KDV = paydan düşen brüt tutar. */
export const kapanan = (o) => o.kurus + (o.kesintiKurus || 0) - (o.kdvKurus || 0);

export function anlasmaDurumu(a, olaylar, bugun) {
  const l = gecerliOlaylar(olaylar, a.id);
  const bul = (tur) => l.find((o) => o.tur === tur);
  const fesih = bul('fesih'), fatura = bul('fatura');
  const pay = payHesapla(a.brutKurus, { kulup: !!a.kulup, temsilci: !!a.temsilci });
  const kalemler = Object.entries(pay).filter(([, k]) => k > 0).map(([alici, kurus]) => {
    const odenen = l.filter((o) => o.tur === 'odeme' && o.alici === alici).reduce((t, o) => t + kapanan(o), 0);
    const sonTarih = alici === 'platform' && fatura ? gunEkle(fatura.tarih, SURE.platformVade) : null;
    const kalan = kurus - odenen;
    return { alici, ad: alici === 'platform' ? 'Y SPORTS' : a[alici], kurus, odenen, kalan, sonTarih, gecikti: !fesih && kalan > 0 && !!sonTarih && sonTarih < bugun };
  });
  const bitis = bul('bitti');
  const is = (kod, ad, sonTarih, olay) => ({ kod, ad, sonTarih, bitti: olay?.tarih || null, gecikti: !fesih && !olay && !!sonTarih && sonTarih < bugun });
  const isler = [
    is('fatura', 'Y SPORTS faturasını kes', null, fatura),
    is('bildirim', 'Sporcu sözleşmeyi Bakanlığa bildirsin (e-Devlet)', gunEkle(a.imza, SURE.bakanlikBildirimi), bul('bildirim')),
    is('bitti', 'Kampanya bitişini işle', null, bitis),
    ...(bitis ? [is('rapor', 'Yükümlülük raporu ve sporcunun Bakanlık bilgi formu', gunEkle(bitis.tarih, SURE.yukumlulukRaporu), bul('rapor'))] : []),
  ];
  return { kalemler, isler, fesih: fesih?.tarih || null, tamam: kalemler.every((k) => k.kalan === 0) && isler.every((i) => i.bitti) };
}

/** Yeni olayı denetler; uygunsa kaydedilecek halini döner. */
/**
 * Kaydın veritabanı kimliği. Aynı dekont, fatura ya da iptal iki telefondan aynı anda girilirse kimlik aynı çıkar ve
 * veritabanı ikinciyi reddeder (kayıtlar değiştirilemez). İptal edilen belge yeniden girilebilsin diye sıra eklenir.
 */
export function olayKimligi(o, olaylar) {
  if (o.tur === 'iptal') return `iptal_${o.hedef}`;
  const ayni = (x) => x.tur === o.tur && (o.tur === 'odeme' ? x.belgeNo === o.belgeNo : x.anlasmaId === o.anlasmaId);
  const n = olaylar.filter((x) => ayni(x) && olaylar.some((i) => i.tur === 'iptal' && i.hedef === x.id)).length;
  return `${o.tur}_${encodeURIComponent(o.tur === 'odeme' ? o.belgeNo : o.anlasmaId)}${n ? `#${n}` : ''}`;
}

export function olayOlustur(a, olaylar, v, bugun) {
  const l = gecerliOlaylar(olaylar, a.id), d = anlasmaDurumu(a, olaylar, bugun);
  if (!gunMu(v.tarih) || v.tarih > bugun) dur('Tarihi kontrol et. İleri tarih girilemez.');
  if (v.tarih < a.imza) dur('Tarih, sözleşme imzasından önce olamaz.');
  const o = { anlasmaId: a.id, tur: v.tur, tarih: v.tarih };
  if (d.fesih) dur('Anlaşma feshedilmiş; yeni kayıt eklenemez.');
  if (v.tur === 'odeme') {
    const k = d.kalemler.find((x) => x.alici === v.alici) || dur('Bu anlaşmada böyle bir alıcı yok.');
    const no = String(v.belgeNo || '').trim() || dur('Dekont numarasını yaz.');
    if (olaylar.some((x) => x.tur === 'odeme' && x.belgeNo === no && !olaylar.some((i) => i.tur === 'iptal' && i.hedef === x.id))) dur('Bu dekont numarası zaten kayıtlı.');
    if (v.alici === 'platform' && !l.some((x) => x.tur === 'fatura')) dur('Önce Y SPORTS faturasını kaydet.');
    for (const n of [v.kurus, v.kesintiKurus, v.kdvKurus]) if (!Number.isInteger(n) || n < 0) dur('Tutarları kontrol et.');
    if (!v.kurus) dur('Dekonttaki tutarı yaz.');
    Object.assign(o, { alici: v.alici, belgeNo: no, kurus: v.kurus, kesintiKurus: v.kesintiKurus, kdvKurus: v.kdvKurus });
    const n = kapanan(o);
    if (n <= 0) dur('KDV, ödenen tutardan büyük olamaz.');
    if (n > k.kalan) dur('Ödeme, kalan paydan fazla. Tutarı, stopajı ve KDV\'yi kontrol et.');
    return o;
  }
  if (!['fatura', 'bildirim', 'bitti', 'rapor', 'fesih'].includes(v.tur)) dur('Bilinmeyen işlem.');
  if (l.some((x) => x.tur === v.tur)) dur('Bu iş zaten işlenmiş.');
  if (v.tur === 'rapor' && !l.some((x) => x.tur === 'bitti')) dur('Önce kampanya bitişini işle.');
  if (v.tur === 'fatura') {
    o.belgeNo = String(v.belgeNo || '').trim() || dur('Fatura numarasını yaz.');
    if (!Number.isInteger(v.kdvKurus) || v.kdvKurus < 0) dur('KDV tutarını yaz.');
    o.kdvKurus = v.kdvKurus;
    o.kurus = d.kalemler.find((x) => x.alici === 'platform').kurus;
  }
  return o;
}
