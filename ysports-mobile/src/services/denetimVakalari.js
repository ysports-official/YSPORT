/**
 * DENETÇİ AJANIN EĞİTİM VAKALARI. Yeni bir hata türü yaşanınca ya da mali müşavir bir durum söyleyince
 * buraya bir vaka ekle: girdi + ajanın bulması gereken kodlar. Testler hepsini her seferinde dener.
 */
import { giderBelgesi, hizmetFaturasi, tahsilat, tersKayit } from './muhasebe.js';

const G = (belgeNo, matrah = 10000, ek = {}) => ({ ...giderBelgesi({ satici: 'Sunucu', belgeNo, tarih: '2026-12-10', matrah, kdvKurus: matrah / 5, ...ek }), giris: ek.giris || '2026-12-10' });
const F = (belgeNo, matrah = 100000, kdvKurus = matrah / 5, tarih = '2026-12-05') => ({ ...hizmetFaturasi({ alici: 'Marka', belgeNo, tarih, matrah, kdvKurus }), giris: tarih });
const T = (bankaNo, kurus) => ({ ...tahsilat({ bankaNo, tarih: '2026-12-08', kurus }), giris: '2026-12-08' });
const A = (ek) => ({ id: 'a1', sporcu: 'Ali', sponsor: 'Marka', federasyon: 'TFF', kulup: '', temsilci: '', brutKurus: 1000000, imza: '2026-12-01', kucuk: false, veliOnay: '', ...ek });
const O = (id, tur, tarih, ek) => ({ id, anlasmaId: 'a1', tur, tarih, ...ek });
const bildirim = O('b', 'bildirim', '2026-12-03'), fatura = O('f', 'fatura', '2026-12-05', { belgeNo: 'YS1', kurus: 100000, kdvKurus: 20000 });
const ode = (id, alici, kurus, ek) => O(id, 'odeme', '2026-12-08', { alici, belgeNo: id, kurus, kesintiKurus: 0, kdvKurus: 0, ...ek });
const E = 'METIN_ESKI';   // sözleşme metinleri güncellenene kadar her anlaşmada çıkar

export const VAKALAR = [
  { ad: 'boş defter', beklenen: [] },
  { ad: 'temiz ay', defter: [G('1'), G('2', 20000), F('YS1'), F('YS2', 50000)], beklenen: [] },
  { ad: 'dengesiz fiş', defter: [{ ...G('1'), satirlar: [{ hesap: '770', borc: 10000, alacak: 0 }, { hesap: '320', borc: 0, alacak: 9000 }] }], beklenen: ['DENGE'] },
  { ad: 'aynı kayıt iki kez', defter: [G('1'), G('1')], beklenen: ['MUKERRER'] },
  { ad: 'aynı tutar iki numara', defter: [G('1'), G('1A')], beklenen: ['BENZER_BELGE'] },
  { ad: 'aynı tutar ama ayrı aylar: abonelik', defter: [G('1'), G('2', 10000, { tarih: '2026-11-10', giris: '2026-11-10' })], beklenen: ['KDV_BEYANI'] },
  { ad: 'KDV yanlış yazılmış', defter: [G('1', 10000, { kdvKurus: 1800 })], beklenen: ['KDV_ORANI'] },
  { ad: 'yüzde 1 ve 10 KDV normal', defter: [G('1', 10000, { kdvKurus: 100 }), G('2', 30000, { kdvKurus: 3000 })], beklenen: [] },
  { ad: 'KDV’siz fatura', defter: [F('YS1', 100000, 0)], beklenen: ['FATURA_KDVSIZ'] },
  { ad: 'fatura numarası atlamış', defter: [F('YS1'), F('YS3', 50000)], beklenen: ['FATURA_ATLAMA'] },
  { ad: 'iptal edilen fatura boşluk sayılmaz', defter: [F('YS1'), F('YS2', 60000), tersKayit(F('YS2', 60000), { belgeNo: 'IPTAL-YS2', tarih: '2026-12-06' }), F('YS3', 50000)], beklenen: [] },
  { ad: 'virgül kaymış gider', defter: [G('1', 10000), G('2', 11000), G('3', 12000), G('4', 1000000)], beklenen: ['OLAGAN_DISI'] },
  { ad: 'geç girilen gider', defter: [G('1', 10000, { tarih: '2026-10-05', giris: '2026-12-10' })], beklenen: ['GEC_KAYIT'] },
  { ad: 'geçen yılın gideri', bugun: '2027-01-29', defter: [G('1', 10000, { tarih: '2026-12-30', giris: '2027-01-29' })], beklenen: ['YIL_ASIMI'] },
  { ad: 'KDV beyan ayı', bugun: '2027-01-05', defter: [G('1')], beklenen: ['KDV_BEYANI'] },
  { ad: 'düzgün anlaşma', anlasmalar: [A()], olaylar: [bildirim, fatura], defter: [F('YS1')], beklenen: [E] },
  { ad: 'tamamı ödenmiş anlaşma', anlasmalar: [A()], olaylar: [bildirim, fatura, ode('d1', 'platform', 120000, { kdvKurus: 20000 }), ode('d2', 'sporcu', 722500, { kesintiKurus: 127500 }), ode('d3', 'federasyon', 50000)], defter: [F('YS1'), T('d1', 120000)], bugun: '2027-01-30', beklenen: [E] },
  { ad: 'bakanlık bildirimi gecikmiş', anlasmalar: [A()], bugun: '2026-12-12', beklenen: [E, 'GECIKEN_IS'] },
  { ad: 'bakanlık bildirimi yaklaşıyor', anlasmalar: [A()], bugun: '2026-12-09', beklenen: [E, 'YAKLASAN_IS'] },
  { ad: 'yükümlülük raporu gecikmiş', anlasmalar: [A()], olaylar: [bildirim, O('x', 'bitti', '2026-12-04')], beklenen: [E, 'GECIKEN_IS'] },
  { ad: 'sponsor faturayı ödememiş', anlasmalar: [A()], olaylar: [bildirim, fatura], defter: [F('YS1')], bugun: '2026-12-21', beklenen: [E, 'GECIKEN_ODEME'] },
  { ad: 'faturanın son günü bugün', anlasmalar: [A()], olaylar: [bildirim, fatura], defter: [F('YS1')], bugun: '2026-12-20', beklenen: [E, 'YAKLASAN_ODEME'] },
  { ad: 'fazla ödeme', anlasmalar: [A()], olaylar: [bildirim, fatura, ode('d', 'federasyon', 50001)], defter: [F('YS1')], beklenen: [E, 'FAZLA_ODEME'] },
  { ad: 'fatura kesilmeden ödeme', anlasmalar: [A()], olaylar: [bildirim, ode('d', 'sporcu', 850000)], beklenen: [E, 'FATURA_KESILMEDI'] },
  { ad: 'fatura defterde yok', anlasmalar: [A()], olaylar: [bildirim, fatura], beklenen: [E, 'FATURA_DEFTERDE_YOK'] },
  { ad: 'fatura tutarı farklı', anlasmalar: [A()], olaylar: [bildirim, fatura], defter: [F('YS1', 90000)], beklenen: [E, 'FATURA_DEFTERDE_YOK'] },
  { ad: 'tahsilat defterde yok', anlasmalar: [A()], olaylar: [bildirim, fatura, ode('d1', 'platform', 120000, { kdvKurus: 20000 })], defter: [F('YS1')], beklenen: [E, 'TAHSILAT_DEFTERDE_YOK'] },
  { ad: 'iptal edilen ödeme sayılmaz', anlasmalar: [A()], olaylar: [bildirim, fatura, ode('d', 'federasyon', 90000), O('i', 'iptal', '2026-12-09', { hedef: 'd' })], defter: [F('YS1')], beklenen: [E] },
  { ad: 'veli onayı yok', anlasmalar: [A({ kucuk: true })], olaylar: [bildirim], beklenen: [E, 'VELI_ONAYI'] },
  { ad: 'veli onayı imzadan sonra', anlasmalar: [A({ kucuk: true, veliOnay: '2026-12-02' })], olaylar: [bildirim], beklenen: [E, 'VELI_ONAYI'] },
  { ad: 'yaşı bilinmeyen çocuk sayılır', anlasmalar: [A({ kucuk: undefined })], olaylar: [bildirim], beklenen: [E, 'VELI_ONAYI'] },
  { ad: 'fesihte açık pay', anlasmalar: [A()], olaylar: [O('x', 'fesih', '2026-12-09')], bugun: '2027-01-30', beklenen: [E, 'FESIH_ACIK'] },
];
