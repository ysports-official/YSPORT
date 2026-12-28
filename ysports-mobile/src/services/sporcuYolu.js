/**
 * SPORCUNUN YOLU — kayıttan sponsora, ödemeye ve sonrasına kadar tek liste. SAF.
 * Sporcu, kulüp, federasyon, il temsilcisi ve yönetici AYNI adımları görür; her adımda sıradaki işi kimin yapacağı yazar.
 * Tutar ve pay oranı burada geçmez. 18 yaş altında sponsorluk adımları kapalıdır (Medeni K. m.345, avukat sorusu a11).
 */
import { puanBekliyor, puanlanabilir } from './puanDurumu.js';

export const GEREKEN_OLCUM = 4;
export const KIM = Object.freeze({ sporcu: 'Sporcu', veli: 'Veli', temsilci: 'İl temsilcisi', kulup: 'Kulüp', platform: 'Y SPORTS' });

/** kim: sıradaki işi yapan · sen: sporcuya söylenen · kurum: kulüp, federasyon ve temsilciye söylenen · ekran/dugme: sporcunun düğmesi */
export const ADIMLAR = Object.freeze({
  kayit: { ad: 'Kayıt', kim: 'sporcu', sen: 'Hesabın açıldı.', kurum: 'Sporcu hesabını açtı.' },
  veli: { ad: 'Veli onayı', kim: 'veli', sen: 'Velin kendi telefonundan onay verecek. Onay gelene kadar profilin kimseye görünmez.', kurum: 'Veliye onayı kendi telefonundan nasıl vereceğini anlat. Onun yerine onay verme.', ekran: 'ProfileSettings', dugme: 'Onay durumunu gör' },
  kart: { ad: 'Sporcu kartı', kim: 'sporcu', sen: 'Spor dalını ve ilini yaz. Kulübün, temsilcin ve sponsor seni bunlarla bulur.', kurum: 'Spor dalı ya da ili eksik. Kartını birlikte tamamlayın.', ekran: 'ProfileSettings', dugme: 'Bilgilerimi tamamla' },
  olcum: { ad: 'Ölçüm', kim: 'sporcu', sen: `Puanın için en az ${GEREKEN_OLCUM} test sonucu gerekiyor.`, kurum: `En az ${GEREKEN_OLCUM} test sonucu gerekiyor. Bir antrenmanda birlikte ölçüp girmesini sağla.`, ekran: 'PerformansGiris', dugme: 'Ölçüm gir' },
  dogrulama: { ad: 'Puanın doğrulanması', kim: 'temsilci', sen: 'İl temsilcin ölçümlerini doğrulayınca puanın yayınlanır.', kurum: 'İl temsilcisi ölçümlere bakıp doğrular.', ekran: 'SporcuDashboard', dugme: 'Ölçümlerimi gör' },
  sozlesme: { ad: 'Sporcu sözleşmesi', kim: 'sporcu', sen: 'Sözleşmeni oku ve imzala. Anlamadığın yeri imzalamadan sor.', kurum: 'Sporcu sözleşmesini okuyup imzalayacak. Onun yerine imzalama.', ekran: 'SozlesmeImza', dugme: 'Oku ve imzala' },
  sponsor: { ad: 'Sponsor bulunması', kim: 'platform', sen: 'Profilin sponsorlara görünüyor. Y SPORTS dalına ve iline uyan sponsor arıyor. Ne zaman bulunacağının sözü verilemez.', kurum: 'Y SPORTS dalına ve iline uyan sponsor arıyor. Sporcuya tarih ya da para sözü verme.', ekran: 'SporcuKart', dugme: 'Kartımı güçlendir' },
  teklif: { ad: 'Teklife cevap', kim: 'sporcu', sen: 'Sana bir teklif geldi. Oku, istersen ailene ve kulübüne danış, sonra kabul et ya da reddet.', kurum: 'Teklif geldi, sporcunun cevabı bekleniyor. Kararı kendisi verir.', ekran: 'Bildirimler', dugme: 'Teklifi aç' },
  odeme: { ad: 'Ödeme', kim: 'platform', sen: 'Teklifi kabul ettin. Y SPORTS ödemenin bankaya gelip gelmediğini izliyor; gelince burada görürsün.', kurum: 'Y SPORTS ödemeyi izliyor. Gelince bu adım tamamlanır.', ekran: 'Destek', dugme: 'Soru sor' },
  sonra: { ad: 'Sponsorluk sürüyor', kim: 'sporcu', sen: 'Sponsora verdiğin sözleri yerine getir, ölçümünü iki ayda bir yenile. Bu, sonraki sponsorluğa da hazırlar.', kurum: 'Sporcunun sponsora verdiği sözleri ve ölçümünü takip et.', ekran: 'PerformansGiris', dugme: 'Ölçümümü yenile' },
});
/** Genel puan çıkmayan dallar (okçuluk, satranç gibi): puan yerine dalın sonucu ve temsilcinin doğrulaması beklenir. */
const PUANSIZ_DAL = {
  olcum: { sen: 'Dalının sonuçlarını gir. Bu dalda genel puan hesaplanmaz.', kurum: 'Dalının sonuçlarını girmesini sağla. Bu dalda genel puan hesaplanmaz.' },
  dogrulama: { ad: 'Sonuçların doğrulanması', sen: 'İl temsilcin sonuçlarına bakıp doğrulayacak.', kurum: 'İl temsilcisi sonuçlara bakıp doğrular.' },
};
const SPONSORLUK = ['sozlesme', 'sponsor', 'teklif', 'odeme', 'sonra'];
export const YAS_NOTU = '18 yaşından küçüklerde sponsorluk adımları şimdilik kapalı. Bu sürede ölçüm ve gelişim devam eder.';
const GELISIM = { sen: 'Bugünkü adımların tamam. Ölçümünü iki ayda bir yenile, kulübünün verdiği çalışmaları işaretle.', kurum: 'Adımları tamam. Ölçümünü iki ayda bir yeniletin.', ekran: 'PerformansGiris', dugme: 'Ölçümümü yenile', kim: 'sporcu', ad: 'Gelişimini sürdür' };

/** Sporcunun tekliflerinden tek kelimelik durum; tutar ve sponsor adı çıkmaz. */
export function teklifDurumu(teklifler = []) {
  const l = teklifler.filter((t) => t.durum !== 'red');
  if (l.some((t) => t.durum === 'kabul' && t.yatirimGeldi)) return 'odendi';
  if (l.some((t) => t.durum === 'kabul')) return 'kabul';
  return l.length ? 'geldi' : 'yok';
}

/**
 * v: { sporcu: sporcular belgesi, olcum: farklı test sayısı (bilinmiyorsa null), imzali: true/false/null, teklif: teklifDurumu }
 * durum: bitti · simdi (sıradaki tek adım) · sonra · kapali · bilinmiyor
 */
export function yol({ sporcu = {}, olcum = null, imzali = null, teklif = null } = {}) {
  const yetiskin = sporcu.isMinor === false, puanli = puanlanabilir(sporcu.sporDali), puan = !puanBekliyor(sporcu), T = ['yok', 'geldi', 'kabul', 'odendi'].indexOf(teklif);
  const bitti = {
    kayit: true, veli: yetiskin || sporcu.consentStatus === 'approved', kart: !!(sporcu.sporDali && (sporcu.sehir || sporcu.il)),
    olcum: puan || (olcum ?? 0) >= (puanli ? GEREKEN_OLCUM : 1), dogrulama: puan,
    sozlesme: imzali, sponsor: T >= 1, teklif: T >= 2, odeme: T >= 3, sonra: false,
  };
  // Cevap bekleyen teklif ve gelmesi beklenen ödeme her şeyin önüne geçer; eksik ölçümün arkasında kalmasın.
  const once = yetiskin && ['', 'teklif', 'odeme'][T];
  let bulundu = false;
  const adimlar = Object.entries(ADIMLAR).map(([kod, ham]) => {
    const a = puanli ? ham : { ...ham, ...PUANSIZ_DAL[kod] };
    if (!yetiskin && SPONSORLUK.includes(kod)) return { kod, ...a, durum: 'kapali' };
    if (bitti[kod] === true) return { kod, ...a, durum: 'bitti' };
    // Kurum, sporcunun imzasını göremez: bilinmeyen adım yolu tıkamaz, "bitti" de denmez.
    if (bitti[kod] === null) return { kod, ...a, durum: 'bilinmiyor' };
    if (bulundu || (once && kod !== once)) return { kod, ...a, durum: 'sonra' };
    bulundu = true;
    return { kod, ...a, durum: 'simdi' };
  });
  const acik = adimlar.filter((a) => a.durum !== 'kapali');
  return { adimlar, yetiskin, siradaki: adimlar.find((a) => a.durum === 'simdi') || { kod: 'gelisim', ...GELISIM }, biten: acik.filter((a) => a.durum === 'bitti').length, toplam: acik.length };
}

/** Kurumun sporcuları hangi adımda? [{ kod, ad, kim, n }] yol sırasıyla. */
export function dagilim(sporcular, durumlar = {}) {
  const n = {};
  for (const s of sporcular) { const k = yol({ sporcu: s, ...durumlar[s.id] }).siradaki; (n[k.kod] ||= { kod: k.kod, ad: k.ad, kim: k.kim, n: 0 }).n++; }
  const sira = [...Object.keys(ADIMLAR), 'gelisim'];
  return Object.values(n).sort((a, b) => sira.indexOf(a.kod) - sira.indexOf(b.kod));
}

/**
 * YÖNLENDİRMELER — kulüp, federasyon ve il temsilcisinin sporcuya verdiği hedef.
 * Serbest yazı YOK: yetişkinle çocuk arasında kapalı yazışma açılmaz, sağlık bilgisi de yazılamaz. Konu bu listeden seçilir.
 * Aynı liste firestore.rules'ta da vardır (yonlendirmeKonusu).
 */
const HEP = ['kulup', 'temsilci', 'federasyon'];
export const KONULAR = Object.freeze({
  kart: ['Kartındaki eksikleri tamamla', ['kulup', 'temsilci']],
  veli: ['Velinle veli onayı adımına birlikte bakın', ['kulup', 'temsilci']],
  olcum: ['Ölçümünü yenile ve sonuçlarını gir', HEP],
  mac: ['Bir maçını ya da yarışını kaydet', ['kulup', 'temsilci']],
  teknik: ['Bu hafta teknik çalışmaya ağırlık ver', ['kulup']],
  surat: ['Bu hafta sürat çalışmasına ağırlık ver', ['kulup']],
  dayaniklilik: ['Bu hafta dayanıklılık çalışmasına ağırlık ver', ['kulup']],
  esneklik: ['Bu hafta esneklik çalışmasına ağırlık ver', ['kulup']],
  lisans: ['Lisans işlemin için kulübünle görüş', ['kulup', 'federasyon']],
  secme: ['Duyurulan seçmeye hazırlan, tarihi kulübüne sor', ['temsilci', 'federasyon']],
  kural: ['Dalının kurallarını ve yaş gruplarını oku', ['federasyon']],
});
/** Veli onayı gelmeden çocuğa yalnız kart ve veli hedefi verilir; yetişkine veli hedefi verilmez. Kuralda da böyledir. */
export const konuUygun = (kod, s) => (s.isMinor === false ? kod !== 'veli' : s.consentStatus === 'approved' ? kod !== 'veli' : ['kart', 'veli'].includes(kod));
export const CALISMA = ['teknik', 'surat', 'dayaniklilik', 'esneklik'];
export const konularim = (rol) => Object.entries(KONULAR).filter(([, [, r]]) => r.includes(rol)).map(([kod, [ad]]) => ({ kod, ad }));
export const VEREN = Object.freeze({ kulup: 'Kulübün', temsilci: 'İl temsilcin', federasyon: 'Federasyonun' });
