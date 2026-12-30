/**
 * DENETÇİ AJANIN EĞİTİM VAKALARI. Yeni bir hata türü yaşanınca ya da mali müşavir bir durum söyleyince
 * buraya bir vaka ekle: girdi + ajanın bulması gereken kodlar. Testler hepsini her seferinde dener.
 */
import { ayKarnesi, bankaMasrafi, giderBelgesi, giderOdemesi, hizmetFaturasi, tahsilat, tersKayit } from './muhasebe.js';

const G = (belgeNo, matrah = 10000, ek = {}) => ({ ...giderBelgesi({ satici: 'Sunucu', belgeNo, tarih: '2026-12-10', matrah, kdvKurus: matrah / 5, ...ek }), giris: ek.giris || '2026-12-10' });
const F = (belgeNo, matrah = 100000, kdvKurus = matrah / 5, tarih = '2026-12-05') => ({ ...hizmetFaturasi({ alici: 'Marka', belgeNo, tarih, matrah, kdvKurus }), giris: tarih });
const T = (bankaNo, kurus) => ({ ...tahsilat({ bankaNo, tarih: '2026-12-08', kurus }), giris: '2026-12-08' });
const A = (ek) => ({ id: 'a1', sporcu: 'Ali', sponsor: 'Marka', federasyon: 'TFF', kulup: '', temsilci: '', brutKurus: 1000000, imza: '2026-12-01', kucuk: false, veliOnay: '', ...ek });
const O = (id, tur, tarih, ek) => ({ id, anlasmaId: 'a1', tur, tarih, ...ek });
const bildirim = O('b', 'bildirim', '2026-12-03'), fatura = O('f', 'fatura', '2026-12-05', { belgeNo: 'YS1', kurus: 100000, kdvKurus: 20000 });
const ode = (id, alici, kurus, ek) => O(id, 'odeme', '2026-12-08', { alici, belgeNo: id, kurus, kesintiKurus: 0, kdvKurus: 0, ...ek });
// Banka dökümü: [gün, no, kuruş]...; bakiye açılıştan yürür.
const D = (acilis, ...l) => { let b = acilis; const satirlar = l.map(([tarih, no, kurus]) => ({ tarih, no, kurus, bakiye: (b += kurus), aciklama: '' })); return { bas: l[0][0], son: l[l.length - 1][0], acilis, kapanis: b, satirlar }; };
const P = (bankaNo, kurus, tarih = '2026-12-11', f = giderOdemesi) => ({ ...f({ bankaNo, tarih, kurus }), giris: tarih });
const E = 'METIN_ESKI';   // sözleşme metinleri güncellenene kadar her anlaşmada çıkar

export const VAKALAR = [
  { ad: 'boş defter', beklenen: [] },
  { ad: 'temiz ay', defter: [G('1'), G('2', 20000), F('YS1'), F('YS2', 50000)], beklenen: [] },
  { ad: 'dengesiz fiş', defter: [{ ...G('1'), satirlar: [{ hesap: '770', borc: 10000, alacak: 0 }, { hesap: '320', borc: 0, alacak: 9000 }] }], beklenen: ['DENGE'] },
  { ad: 'aynı kayıt iki kez', defter: [G('1'), G('1')], beklenen: ['MUKERRER'] },
  { ad: 'aynı tutar iki numara', defter: [G('1'), G('1A')], beklenen: ['BENZER_BELGE'] },
  { ad: 'aynı tutar ama ayrı aylar: abonelik', defter: [G('1'), G('2', 10000, { tarih: '2026-11-10', giris: '2026-11-10' })], beklenen: ['KDV_BEYANI', 'AY_KAPATILMADI'] },
  { ad: 'KDV yanlış yazılmış', defter: [G('1', 10000, { kdvKurus: 1800 })], beklenen: ['KDV_ORANI'] },
  { ad: 'yüzde 1 ve 10 KDV normal', defter: [G('1', 10000, { kdvKurus: 100 }), G('2', 30000, { kdvKurus: 3000 })], beklenen: [] },
  { ad: 'KDV’siz fatura', defter: [F('YS1', 100000, 0)], beklenen: ['FATURA_KDVSIZ'] },
  { ad: 'fatura numarası atlamış', defter: [F('YS1'), F('YS3', 50000)], beklenen: ['FATURA_ATLAMA'] },
  { ad: 'iptal edilen fatura boşluk sayılmaz', defter: [F('YS1'), F('YS2', 60000), tersKayit(F('YS2', 60000), { belgeNo: 'IPTAL-YS2', tarih: '2026-12-06' }), F('YS3', 50000)], beklenen: [] },
  { ad: 'virgül kaymış gider', defter: [G('1', 10000), G('2', 11000), G('3', 12000), G('4', 1000000)], beklenen: ['OLAGAN_DISI'] },
  { ad: 'geç girilen gider', defter: [G('1', 10000, { tarih: '2026-10-05', giris: '2026-12-10' })], beklenen: ['GEC_KAYIT', 'AY_KAPATILMADI'] },
  { ad: 'geçen yılın gideri: hak sürüyor ama dönem geçti', bugun: '2027-01-29', defter: [G('1', 10000, { tarih: '2026-12-30', giris: '2027-01-29' })], beklenen: ['GEC_KAYIT', 'AY_KAPATILMADI'] },
  { ad: 'geçen yılın gideri son günde', bugun: '2027-01-28', defter: [G('1', 10000, { tarih: '2026-12-30', giris: '2027-01-28' })], beklenen: ['KDV_BEYANI', 'AY_KAPATILMADI'] },
  { ad: 'iki yıl önceki gider', bugun: '2027-01-29', defter: [G('1', 10000, { tarih: '2025-12-30', giris: '2027-01-29' })], beklenen: ['YIL_ASIMI', 'AY_KAPATILMADI'] },
  { ad: '28\'i pazar: pazartesi hâlâ süresinde', bugun: '2027-03-29', defter: [G('1', 10000, { tarih: '2027-02-10', giris: '2027-03-29' })], beklenen: ['KDV_BEYANI', 'AY_KAPATILMADI'] },
  { ad: 'KDV beyan ayı', bugun: '2027-01-05', defter: [G('1')], beklenen: ['KDV_BEYANI', 'AY_KAPATILMADI'] },
  { ad: 'düzgün anlaşma', anlasmalar: [A()], olaylar: [bildirim, fatura], defter: [F('YS1')], beklenen: [E] },
  { ad: 'tamamı ödenmiş anlaşma', anlasmalar: [A()], olaylar: [bildirim, fatura, ode('d1', 'platform', 120000, { kdvKurus: 20000 }), ode('d2', 'sporcu', 722500, { kesintiKurus: 127500 }), ode('d3', 'federasyon', 50000)], defter: [F('YS1'), T('d1', 120000)], bugun: '2027-01-30', beklenen: [E, 'BANKA_DOKUM_YOK', 'AY_KAPATILMADI'] },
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
  { ad: 'bankada kaydedilmemiş hareket', defter: [G('1'), P('B1', 12000), P('B2', 500, '2026-12-11', bankaMasrafi)], dokumler: [D(0, ['2026-12-01', 'B0', 0 - 700], ['2026-12-11', 'B1', -12000], ['2026-12-11', 'B2', -500])], eslesmeler: [], beklenen: ['BANKA_DEFTERDE_YOK'] },
  { ad: 'banka tam tutuyor', defter: [G('1'), P('B1', 12000)], dokumler: [D(50000, ['2026-12-11', 'B1', -12000])], beklenen: [] },
  { ad: 'üst üste binen dökümler iki kez sayılmaz', defter: [G('1'), P('B1', 12000)], dokumler: [D(50000, ['2026-12-11', 'B1', -12000]), D(50000, ['2026-12-11', 'B1', -12000])], beklenen: [] },
  { ad: 'elle bağlanan satır', defter: [G('1'), P('X9', 12000)], dokumler: [D(50000, ['2026-12-11', 'B1', -12000])], eslesmeler: [{ satir: '2026-12-11|-12000|38000|B1|1', anahtar: 'banka_X9' }], beklenen: [] },
  { ad: 'bankada olmayan ödeme', defter: [G('1'), P('B1', 12000)], dokumler: [D(50000, ['2026-12-10', 'B8', -1], ['2026-12-12', 'B9', 1])], beklenen: ['BANKADA_YOK', 'BANKA_DEFTERDE_YOK'] },
  { ad: 'tutar bankadan farklı', defter: [G('1'), P('B1', 11000)], dokumler: [D(50000, ['2026-12-11', 'B1', -12000])], beklenen: ['BANKA_TUTAR'] },
  { ad: 'aynı belge, satıcı adı ve numara farklı yazılmış', defter: [{ ...giderBelgesi({ satici: 'Google', belgeNo: 'INV-77', tarih: '2026-12-01', matrah: 10000, kdvKurus: 2000 }), giris: '2026-12-02' }, { ...giderBelgesi({ satici: 'Google Cloud', belgeNo: 'inv 77', tarih: '2026-12-09', matrah: 10000, kdvKurus: 2000 }), giris: '2026-12-09' }], beklenen: ['BENZER_BELGE'] },
  { ad: 'aynı gün içinde eksik hareket', defter: [G('1'), P('B1', 6000), P('B2', 6000)], dokumler: [D(50000, ['2026-12-11', 'B1', -6000]), D(43000, ['2026-12-11', 'B2', -6000])], beklenen: ['BANKA_BOSLUK'] },
  { ad: 'iki döküm arası eksik', defter: [G('1'), P('B1', 6000), P('B2', 6000, '2026-12-14')], dokumler: [D(50000, ['2026-12-11', 'B1', -6000]), D(43000, ['2026-12-14', 'B2', -6000])], beklenen: ['BANKA_BOSLUK'] },
  { ad: 'geçen ayın dökümü yüklenmemiş', defter: [G('1', 10000, { tarih: '2026-10-10', giris: '2026-10-10' }), P('B1', 12000, '2026-10-11')], beklenen: ['BANKA_DOKUM_YOK', 'AY_KAPATILMADI'] },
  { ad: 'kapatılmış ay', bugun: '2027-01-29', defter: [G('1')], kapanislar: [{ ay: '2026-12', durum: 'kapali', karne: ayKarnesi([G('1')], '2026-12') }], beklenen: [] },
  { ad: 'kapalı ay sonradan değişmiş', bugun: '2027-01-29', defter: [G('1'), G('2', 20000)], kapanislar: [{ ay: '2026-12', durum: 'kapali', karne: ayKarnesi([G('1')], '2026-12') }], beklenen: ['KAPALI_AY_DEGISTI'] },
  { ad: 'ileri tarihli gider', defter: [G('1', 10000, { tarih: '2026-12-25' })], beklenen: ['ILERI_TARIH'] },
  { ad: 'yılı yanlış yazılmış gider', defter: [G('1', 10000, { tarih: '2027-12-10' })], beklenen: ['ILERI_TARIH'] },
  { ad: 'bugünün gideri', defter: [G('1', 10000, { tarih: '2026-12-15', giris: '2026-12-15' })], beklenen: [] },
  { ad: 'tarihi olmayan fiş denetimi durdurmaz', defter: [{ ...G('1'), tarih: undefined }, F('YS1', 100000, 0)], beklenen: ['KAYIT_BOZUK', 'FATURA_KDVSIZ'] },
  { ad: 'tarihi ters yazılmış fiş', defter: [{ ...G('1'), tarih: '10.12.2026' }], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'satırları olmayan fiş', defter: [{ ...G('1'), satirlar: undefined }], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'tutarı sayı olmayan fiş', defter: [{ ...G('1'), satirlar: [{ hesap: '770', borc: '100', alacak: 0 }] }], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'belge numarası olmayan fiş', defter: [{ ...G('1'), belgeNo: '' }], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'satırı boş fiş', defter: [{ ...G('1'), satirlar: [] }], beklenen: ['DENGE'] },
  { ad: 'aslı olmayan iptal', defter: [tersKayit(G('1'), { belgeNo: 'I', tarih: '2026-12-11' })], beklenen: ['TERS_SAHIPSIZ'] },
  { ad: 'iptalin tutarı aslından farklı', defter: [G('1'), tersKayit(G('1', 9000), { belgeNo: 'I', tarih: '2026-12-11' })], beklenen: ['TERS_SAHIPSIZ'] },
  { ad: 'düzgün iptal', defter: [G('1'), tersKayit(G('1'), { belgeNo: 'I', tarih: '2026-12-11' })], beklenen: [] },
  { ad: 'fatura sırası tarihle ters', defter: [F('YS1', 100000, 20000, '2026-12-10'), F('YS2', 50000)], beklenen: ['FATURA_SIRA'] },
  { ad: 'aynı gün iki fatura', defter: [F('YS1'), F('YS2', 50000)], beklenen: [] },
  { ad: 'iki ayrı seri karışmaz', defter: [F('YS1', 100000, 20000, '2026-12-10'), F('YT2', 50000)], beklenen: [] },
  { ad: '9. faturadan sonra 10. gelir', defter: [F('YS9'), F('YS10', 50000, 10000, '2026-12-06')], beklenen: [] },
  { ad: 'iptal edilen fatura sırayı bozmaz', defter: [F('YS1', 100000, 20000, '2026-12-10'), tersKayit(F('YS1', 100000, 20000, '2026-12-10'), { belgeNo: 'I', tarih: '2026-12-10' }), F('YS2', 50000)], beklenen: [] },
  { ad: 'imza tarihi olmayan anlaşma', anlasmalar: [A({ imza: undefined })], beklenen: [E, 'KAYIT_BOZUK'] },
  { ad: 'bedeli sayı olmayan anlaşma', anlasmalar: [A({ brutKurus: '10000' })], beklenen: [E, 'KAYIT_BOZUK'] },
  { ad: 'tutarı sayı olmayan ödeme', anlasmalar: [A()], olaylar: [bildirim, ode('d', 'sporcu', '850000')], beklenen: [E, 'KAYIT_BOZUK'] },
  { ad: 'anlaşması olmayan ödeme', olaylar: [ode('d', 'sporcu', 100)], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'başka satıcıdan aynı tutar', defter: [G('1'), G('2', 10000, { satici: 'Elektrik' })], beklenen: [] },
  { ad: 'faturasız gider ödemesi', defter: [P('B1', 12000)], beklenen: ['BELGESIZ_ODEME'] },
  { ad: 'faturasız tahsilat', defter: [T('B1', 12000)], beklenen: ['FATURASIZ_TAHSILAT'] },
];
