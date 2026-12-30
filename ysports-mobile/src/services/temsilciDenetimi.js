/**
 * TEMSİLCİNİN DENETÇİSİ — temsilcinin yaptığı işi kayıtlardan kontrol eder, hatayı ve doğrusunu söyler. SAF.
 * Temsilci panelini açınca kendiliğinden çalışır; yöneticiye yalnız SAYI gider (kocOzet.denetim), sporcu adı gitmez.
 * Temsilci işçi değildir (sözleşme m.1.2): denetçi ceza ya da puan vermez; bulur, doğrusunu gösterir.
 */
import { puanBekliyor } from './puanDurumu.js';

const GUN = 864e5, DK = 6e4;
const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) || 0 : 0);
const adi = (s) => s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') || 'İsimsiz';
export const EN_AZ_OLCUM = 4;

export const KURALLAR = Object.freeze({
  OLCUMSUZ_ONAY: ['hata', 'Ölçümü yetmeyen sporcunun puanı onaylanmış', `En az ${EN_AZ_OLCUM} ölçüm gerekir. Sporcuyla eksik testleri yapıp yeniden doğrula.`],
  ADAY_GECIKTI: ['hata', 'Aday üç günden uzun süredir karar bekliyor', 'Kulübü ara, sporcuyu doğrula, bugün karar ver.'],
  HIZLI_KARAR: ['uyari', 'Kısa sürede çok sayıda aday onaylanmış', 'Her aday için kulüple konuştuğundan emin ol. Emin olmadığını yeniden sor.'],
  AYNI_PUAN: ['uyari', 'Arka arkaya çok sporcuya aynı yıldız verilmiş', 'Yıldızı yalnız izlediğin sporcuya ver. İzlemediklerini sahada gör, puanı düzelt.'],
  VELI_GECIKTI: ['uyari', 'Veli onayı bir haftadan uzun süredir bekliyor', 'Kulübüyle birlikte veliye ulaş. Onayı veli kendi telefonundan verir.'],
  PUAN_GECIKTI: ['uyari', 'İki haftadır kayıtlı sporcunun ölçümü doğrulanmadı', 'Bir antrenmanda ölçümünü yaptır, sonra doğrula.'],
  OLCUM_ESKI: ['uyari', 'Ölçümü iki aydan eski', 'Yeniden ölçüm için sporcuya hedef gönder.'],
  KART_EKSIK: ['uyari', 'Sporcunun dalı yazılı değil', 'Kartını tamamlaması için hedef gönder. Dalı yoksa sponsorla eşleşemez.'],
});

/** Yalnız temsilcinin gördüğü bulgular: firestore.rules yöneticiye giden özette bu kodları kabul etmez, biri giderse kaydın tamamı reddedilir. */
export const KENDI_KURALLARI = Object.freeze({
  ONAYSIZ_OLCUM: ['hata', 'Veli onayı olmayan sporcunun ölçümü doğrulanmış', 'Bu sporcuyla ölçüm yapma. Önce veli onaylasın, sonra yeniden doğrula.'],
  PUAN_GECERSIZ: ['hata', 'Sporcunun puanı olamayacak bir sayı', 'Ölçümü yeniden gir ve doğrula. Düzelmezse yöneticiye sor.'],
  HIZLI_RET: ['uyari', 'Kısa sürede çok sayıda aday reddedilmiş', 'Her aday için kulüple konuştuğundan emin ol. Yanlış reddettiğin varsa yöneticiye yaz.'],
  AYNI_SPORCU: ['uyari', 'Aynı ad ve dalda iki kayıt var', 'Aynı kişi mi, kulübüne sor. Aynıysa hangisinin kapanacağını yöneticiye yaz.'],
});
const HEPSI = { ...KURALLAR, ...KENDI_KURALLARI }, SIRA = { hata: 0, uyari: 1 };

/** Aynı dakikalar içinde yapılan en büyük grup: iki uç arası `dk` dakikayı geçmez. */
function enBuyukGrup(l, dk) {
  const s = [...l].sort((a, b) => a.t - b.t); let en = [];
  for (let i = 0, j = 0; j < s.length; j++) { while (s[j].t - s[i].t > dk * DK) i++; if (j - i + 1 > en.length) en = s.slice(i, j + 1); }
  return en;
}

export function temsilciDenetle({ sporcular = [], adaylar = [], uid, simdi = Date.now() }) {
  const g = new Map();
  const ekle = (kod, nerede, id) => { const [seviye, baslik, yap] = HEPSI[kod]; const x = g.get(kod) || { kod, seviye, baslik, yap, yerler: [], idler: [] }; x.yerler.push(nerede); if (id) x.idler.push(id); g.set(kod, x); };
  const gecti = (t, gun) => ms(t) > 0 && simdi - ms(t) > gun * GUN;
  for (const a of adaylar) if ((!a.durum || a.durum === 'bekliyor') && gecti(a.createdAt, 3)) ekle('ADAY_GECIKTI', adi(a));
  const adlar = new Map();
  for (const s of sporcular) {
    const puan = typeof s.sgdScore === 'number', ad = adi(s), onaysiz = s.isMinor !== false && s.consentStatus !== 'approved';
    if (puan && s.sgdDogrulayan === uid && !(s.sgdTestSayisi >= EN_AZ_OLCUM)) ekle('OLCUMSUZ_ONAY', ad, s.id);
    if ((s.sgdScore != null && !(puan && s.sgdScore >= 0 && s.sgdScore <= 100)) || (typeof s.kocPuani === 'number' && ![1, 2, 3, 4, 5].includes(s.kocPuani))) ekle('PUAN_GECERSIZ', ad, s.id);
    // Onay sonradan geri alındıysa eski ölçüm temsilcinin hatası değildir.
    if (puan && onaysiz && s.isMinor === true && s.sgdDogrulayan === uid && s.consentStatus !== 'revoked') ekle('ONAYSIZ_OLCUM', ad, s.id);
    const kim = `${ad.toLocaleLowerCase('tr').trim()}|${s.sporDali || ''}`;
    if (ad !== 'İsimsiz' && adlar.has(kim) && adlar.get(kim) !== s.id) ekle('AYNI_SPORCU', ad, s.id); adlar.set(kim, s.id);
    if (onaysiz) { if (gecti(s.createdAt, 7)) ekle('VELI_GECIKTI', ad, s.id); continue; }   // onaysız çocuktan ölçüm istenmez
    if (!s.sporDali) ekle('KART_EKSIK', ad, s.id);
    if (puanBekliyor(s) && gecti(s.createdAt, 14)) ekle('PUAN_GECIKTI', ad, s.id);
    if (!puanBekliyor(s) && gecti(s.sgdGuncelleme, 60)) ekle('OLCUM_ESKI', ad, s.id);
  }
  // Son 30 günün işi denetlenir; eski bir gün sonsuza kadar uyarı olarak kalmasın.
  const yeni = (t) => ms(t) > simdi - 30 * GUN;
  for (const [durum, kod] of [['onaylandi', 'HIZLI_KARAR'], ['reddedildi', 'HIZLI_RET']]) {
    const karar = enBuyukGrup(adaylar.filter((a) => a.kararVeren === uid && a.durum === durum && yeni(a.kararTarihi)).map((a) => ({ t: ms(a.kararTarihi) })), 2);
    if (karar.length >= 5) ekle(kod, `${karar.length} aday iki dakika içinde`);
  }
  for (const p of [1, 2, 3, 4, 5]) {
    const y = enBuyukGrup(sporcular.filter((s) => s.kocDegerlendiren === uid && s.kocPuani === p && yeni(s.kocTarih)).map((s) => ({ t: ms(s.kocTarih) })), 5);
    if (y.length >= 5) ekle('AYNI_PUAN', `${y.length} sporcuya ${p} yıldız, beş dakika içinde`);
  }
  const sira = Object.keys(HEPSI);
  return [...g.values()].sort((a, b) => SIRA[a.seviye] - SIRA[b.seviye] || sira.indexOf(a.kod) - sira.indexOf(b.kod));
}
/** Yöneticiye giden özet: yalnız kod ve sayı. */
export const denetimSayilari = (bulgular) => Object.fromEntries(bulgular.filter((b) => Object.hasOwn(KURALLAR, b.kod)).map((b) => [b.kod, b.yerler.length]));

/* ─── DENETÇİNİN SINAVI ─── */
const simdi = 1e12, once = (g) => simdi - g * GUN;
const S = (ek) => ({ id: 's', fullName: 'Ali', sporDali: 'Judo', isMinor: false, createdAt: once(40), sgdScore: 50, sgdTestSayisi: 4, sgdDogrulayan: 't', sgdGuncelleme: once(5), ...ek });
const kez = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const VAKALAR = [
  { ad: 'boş', beklenen: [] }, { ad: 'düzgün', sporcular: [S()], beklenen: [] },
  { ad: 'aday dört gündür bekliyor', adaylar: [{ durum: 'bekliyor', createdAt: once(4) }], beklenen: ['ADAY_GECIKTI'] },
  { ad: 'eski kayıtta durum yok', adaylar: [{ createdAt: once(4) }], beklenen: ['ADAY_GECIKTI'] },
  { ad: 'karar verilmiş aday', adaylar: [{ durum: 'reddedildi', createdAt: once(40) }], beklenen: [] },
  { ad: 'üç ölçümle onay', sporcular: [S({ sgdTestSayisi: 3 })], beklenen: ['OLCUMSUZ_ONAY'] },
  { ad: 'başkasının onayı bu temsilciye yazılmaz', sporcular: [S({ sgdTestSayisi: 3, sgdDogrulayan: 'x' })], beklenen: [] },
  { ad: 'veli bekliyor, ölçüm istenmez', sporcular: [S({ isMinor: true, consentStatus: 'pending', sgdScore: null, createdAt: once(20) })], beklenen: ['VELI_GECIKTI'] },
  { ad: 'yaşı bilinmeyen çocuk sayılır', sporcular: [S({ isMinor: undefined })], beklenen: ['VELI_GECIKTI'] },
  { ad: 'puansız on beş gün', sporcular: [S({ sgdScore: null, createdAt: once(15) })], beklenen: ['PUAN_GECIKTI'] },
  { ad: 'puan çıkmayan dal, ölçüm doğrulanmış', sporcular: [S({ sporDali: 'Okçuluk', sgdScore: null, sgdTestSayisi: 0 })], beklenen: [] },
  { ad: 'puan çıkmayan dal, doğrulanmamış', sporcular: [S({ sporDali: 'Okçuluk', sgdScore: null, sgdDogrulayan: null })], beklenen: ['PUAN_GECIKTI'] },
  { ad: 'yeni kayıt', sporcular: [S({ sgdScore: null, createdAt: once(3) })], beklenen: [] },
  { ad: 'eski ölçüm', sporcular: [S({ sgdGuncelleme: once(61) })], beklenen: ['OLCUM_ESKI'] },
  { ad: 'dalı yok', sporcular: [S({ sporDali: '' })], beklenen: ['KART_EKSIK'] },
  { ad: 'bir dakikada beş onay', adaylar: kez(5, (i) => ({ durum: 'onaylandi', kararVeren: 't', kararTarihi: once(1) + i * 1e4 })), beklenen: ['HIZLI_KARAR'] },
  { ad: 'güne yayılan beş onay', adaylar: kez(5, (i) => ({ durum: 'onaylandi', kararVeren: 't', kararTarihi: once(1) + i * 36e5 })), beklenen: [] },
  { ad: 'beş sporcuya aynı yıldız', sporcular: kez(5, (i) => S({ fullName: `Ali ${i}`, kocPuani: 5, kocDegerlendiren: 't', kocTarih: once(1) + i * 1e4 })), beklenen: ['AYNI_PUAN'] },
  { ad: 'yüzden büyük puan', sporcular: [S({ sgdScore: 140 })], beklenen: ['PUAN_GECERSIZ'] },
  { ad: 'sayı olmayan puan', sporcular: [S({ sgdScore: NaN })], beklenen: ['PUAN_GECERSIZ'] },
  { ad: 'yedi yıldız', sporcular: [S({ kocPuani: 7, kocDegerlendiren: 't', kocTarih: once(1) })], beklenen: ['PUAN_GECERSIZ'] },
  { ad: 'sıfır ve yüz geçerli puandır', sporcular: [S({ sgdScore: 0 }), S({ id: 'z', fullName: 'Can', sgdScore: 100 })], beklenen: [] },
  { ad: 'aynı sporcu iki kez', sporcular: [S(), S({ id: 'z', fullName: 'ALİ' })], beklenen: ['AYNI_SPORCU'] },
  { ad: 'aynı ad başka dal', sporcular: [S(), S({ id: 'z', sporDali: 'Boks' })], beklenen: [] },
  { ad: 'adı yazılmamış iki kayıt aynı sayılmaz', sporcular: [S({ fullName: '' }), S({ id: 'z', fullName: '' })], beklenen: [] },
  { ad: 'onaysız çocuğun ölçümü doğrulanmış', sporcular: [S({ isMinor: true, consentStatus: 'pending', createdAt: once(2) })], beklenen: ['ONAYSIZ_OLCUM'] },
  { ad: 'veli onayını sonradan geri almış', sporcular: [S({ isMinor: true, consentStatus: 'revoked', createdAt: once(2) })], beklenen: [] },
  { ad: 'bir dakikada beş ret', adaylar: kez(5, (i) => ({ durum: 'reddedildi', kararVeren: 't', kararTarihi: once(1) + i * 1e4 })), beklenen: ['HIZLI_RET'] },
  { ad: 'başkasının hızlı kararı', adaylar: kez(5, (i) => ({ durum: 'reddedildi', kararVeren: 'x', kararTarihi: once(1) + i * 1e4 })), beklenen: [] },
  { ad: 'tam üç gündür bekleyen aday', adaylar: [{ createdAt: once(3) }], beklenen: [] },
  { ad: 'yazı olarak girilmiş puan', sporcular: [S({ sgdScore: '70' })], beklenen: ['PUAN_GECERSIZ', 'PUAN_GECIKTI'] },
  { ad: 'listeye iki kez gelen aynı kayıt', sporcular: [S(), S()], beklenen: [] },
  { ad: 'genel puanı olmayan dalda eski sonuç', sporcular: [S({ sporDali: 'Satranç', sgdScore: undefined, sgdGuncelleme: once(61) })], beklenen: ['OLCUM_ESKI'] },
  { ad: 'boş kayıtlar', sporcular: [{}], adaylar: [{}], beklenen: [] },
  { ad: 'farklı yıldızlar', sporcular: kez(5, (i) => S({ fullName: `Ali ${i}`, kocPuani: i + 1, kocDegerlendiren: 't', kocTarih: once(1) + i * 1e4 })), beklenen: [] },
  { ad: 'bir ay önceki hız artık söylenmez', adaylar: kez(5, (i) => ({ durum: 'onaylandi', kararVeren: 't', kararTarihi: once(31) + i })), beklenen: [] },
];
/** Bölüm denetçisiyle aynı biçimde sınanır. */
export const sinavIcin = (g) => temsilciDenetle({ uid: 't', simdi, ...g });
