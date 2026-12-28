/** HUKUK DENETÇİSİNİN EĞİTİM VAKALARI. Yeni bir durum yaşanınca ya da avukat söyleyince buraya ekle: girdi + beklenen kodlar. */
const M = (belge = 'sporcu', ek) => ({ belge, baslik: belge, surum: 's2', celiskiler: [], ...ek });
const OK = (belge = 'sporcu', surum = 's2') => ({ id: `ok_${belge}_${surum}`, tur: 'metinOnayi', belge, surum, tarih: '2026-12-01', kim: 'Avukat' });
const B = (konu, tarih, id = 'b') => ({ id, tur: 'basvuru', konu, tarih, not: 'x' });
const S = (tarih, hedef = 'b') => ({ id: `s${hedef}`, tur: 'sonuc', hedef, tarih, not: 'x' });
const Q = [{ id: 'q1', kime: 'avukat', once: true, soru: '?' }, { id: 'q2', kime: 'avukat', once: false, soru: '?' }];
const C = (ek) => ({ id: 'c', ad: 'Ali', isMinor: true, consentStatus: 'approved', visibility: 'restricted', dogum: '2010', ...ek });
const D = (soru, ek) => ({ soru, cevaplandi: false, gun: '2026-12-10', ...ek });

export const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'başvuru süresinde', kayitlar: [B('bilgi', '2026-12-10')], beklenen: [] },
  { ad: 'başvurunun son haftası', kayitlar: [B('silme', '2026-11-20')], beklenen: ['BASVURU_YAKIN'] },
  { ad: '30. gün hâlâ süresinde', kayitlar: [B('silme', '2026-11-15')], beklenen: ['BASVURU_YAKIN'] },
  { ad: '31. gün gecikmiş', kayitlar: [B('silme', '2026-11-14')], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'sonuçlanan başvuru', kayitlar: [B('silme', '2026-10-01'), S('2026-10-20')], beklenen: [] },
  { ad: 'iptal edilen başvuru', kayitlar: [B('silme', '2026-10-01'), { id: 'i', tur: 'iptal', hedef: 'b', tarih: '2026-10-02' }], beklenen: [] },
  { ad: 'sonucu iptal edilen başvuru yeniden açılır', kayitlar: [B('silme', '2026-10-01'), S('2026-10-20'), { id: 'i', tur: 'iptal', hedef: 'sb', tarih: '2026-10-21' }], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'veli geri alması aynı gün', kayitlar: [B('veli', '2026-12-15')], beklenen: ['BASVURU_YAKIN'] },
  { ad: 'veli geri alması ertesi güne kalmış', kayitlar: [B('veli', '2026-12-14')], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'veri ihlali 3. gün', kayitlar: [B('ihlal', '2026-12-12')], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'standart sözleşme hafta sonu sayılmaz', kayitlar: [B('aktarim', '2026-12-10')], beklenen: ['BASVURU_YAKIN'] },
  { ad: 'destekte silme isteği', destek: [D('Merhaba verilerimi silin lütfen')], beklenen: ['DESTEKTE_BASVURU'] },
  { ad: 'destekte hesap kapatma', destek: [D('hesabımı kapatmak istiyorum')], beklenen: ['DESTEKTE_BASVURU'] },
  { ad: 'büyük harfle silme isteği', destek: [D('VERİLERİMİ SİLİN')], beklenen: ['DESTEKTE_BASVURU'] },
  { ad: 'destekten veli geri alması aynı gün biter', destek: [D('onayımı geri çekiyorum')], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'destekte cevapsız kalan istek', destek: [D('hesabımın silinmesini istiyorum', { gun: '2026-11-01' })], beklenen: ['BASVURU_GECIKTI'] },
  { ad: 'geçen ay on sekiz oldu', sporcular: [C({ dogum: '2008-11' })], beklenen: ['ON_SEKIZ'] },
  { ad: 'bu ay on sekiz oluyor: gün bilinmez, kesin değil', sporcular: [C({ dogum: '2008-12' })], beklenen: [] },
  { ad: 'on dört yaşında', sporcular: [C({ dogum: '2012-01' })], beklenen: ['ON_BES_ALTI'] },
  { ad: 'bu ay on beş oluyor', sporcular: [C({ dogum: '2011-12' })], beklenen: [] },
  { ad: 'yalnız yıl: on beş olabilir', sporcular: [C({ dogum: '2011' })], beklenen: [] },
  { ad: 'avukat yüzünden duran işlem', izler: [{ ad: 'Teklif', sonuc: 'avukat' }, { ad: 'Teklif', sonuc: 'avukat' }, { ad: 'Video', sonuc: 'eksik' }], beklenen: ['ISLEM_DURDU'] },
  { ad: 'eksik bilgi yüzünden duran işlem hukuk sorunu değildir', izler: [{ ad: 'Video', sonuc: 'eksik' }, { ad: 'Video', sonuc: 'uygun' }], beklenen: [] },
  { ad: 'destekte sıradan soru', destek: [D('Videom neden yüklenmiyor?')], beklenen: [] },
  { ad: 'destekte cevaplanmış istek', destek: [D('KVKK başvurusu', { cevaplandi: true })], beklenen: [] },
  { ad: 'onaylı çocuk', sporcular: [C()], beklenen: [] },
  { ad: 'onaysız çocuk kısıtlı', sporcular: [C({ consentStatus: 'pending' })], beklenen: [] },
  { ad: 'onaysız çocuk herkese açık', sporcular: [C({ consentStatus: 'pending', visibility: 'public' })], beklenen: ['COCUK_ACIK'] },
  { ad: 'yaşı bilinmeyen herkese açık', sporcular: [C({ isMinor: undefined, consentStatus: undefined, visibility: 'public' })], beklenen: ['COCUK_ACIK'] },
  { ad: 'onaylı çocuk herkese açık', sporcular: [C({ visibility: 'public' })], beklenen: ['GENC_ACIK'] },
  { ad: 'yaş doğrulama günü yaklaşıyor', bugun: '2027-01-05', ozetler: [{ id: 'u' }], beklenen: ['YAS_DOGRULAMA'] },
  { ad: 'yaş doğrulama: avukat cevapladı', bugun: '2027-01-05', ozetler: [{ id: 'u' }], kayitlar: [{ id: 'c9', tur: 'cevap', soru: 'a9', tarih: '2027-01-02', kim: 'A', not: 'girmez' }], beklenen: [] },
  { ad: 'yetişkin herkese açık', sporcular: [C({ isMinor: false, visibility: 'public', consentStatus: 'not_required', dogum: '2000' })], beklenen: [] },
  { ad: 'veli geri almış', sporcular: [C({ consentStatus: 'revoked' })], beklenen: ['VELI_GERI_ALDI'] },
  { ad: 'on sekizini doldurmuş', sporcular: [C({ dogum: '2007' })], beklenen: ['ON_SEKIZ'] },
  { ad: 'bu yıl dolduracak: kesin değil', sporcular: [C({ dogum: '2008' })], beklenen: [] },
  { ad: 'onaylı metin, güncel kullanıcı', metinler: [M()], kayitlar: [OK()], ozetler: [{ id: 'u', rol: 'sporcu', sozlesme: 's2', aydinlatma: 'x' }], beklenen: [] },
  { ad: 'eski sürüme verilen avukat onayı yetmez', metinler: [M()], kayitlar: [OK('sporcu', 's1')], beklenen: ['METIN_ONAYSIZ'] },
  { ad: 'eski sürümü onaylamış kullanıcı', metinler: [M()], kayitlar: [OK()], ozetler: [{ id: 'u', rol: 'sporcu', sozlesme: 's1' }, { id: 'k', rol: 'kulup', sozlesme: 's1' }], beklenen: ['ESKI_SURUM'] },
  { ad: 'çelişkili metin', metinler: [M('sporcu', { celiskiler: ['pay'] })], kayitlar: [OK()], beklenen: ['METIN_CELISKI'] },
  { ad: 'onaysız metinle anlaşma', metinler: [M('sponsor')], anlasmalar: [{}], beklenen: ['METIN_ONAYSIZ', 'ANLASMA_ONAYSIZ_METIN'] },
  { ad: 'onaylı metinle anlaşma', metinler: [M(), M('sponsor')], kayitlar: [OK(), OK('sponsor')], anlasmalar: [{}], beklenen: [] },
  { ad: 'cevapsız öncelikli soru', sorular: Q, beklenen: ['SORU_BEKLIYOR'] },
  { ad: 'cevaplanan öncelikli soru', sorular: Q, kayitlar: [{ id: 'c1', tur: 'cevap', soru: 'q1', tarih: '2026-12-02', kim: 'A', not: 'evet' }], beklenen: [] },
];
