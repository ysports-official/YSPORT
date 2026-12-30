/**
 * HUKUK KAPISI — bir işlem yapılmadan ÖNCE yasal duruma bakar. SAF fonksiyonlar.
 *   uygun  → işlem sürer
 *   eksik  → durur, neyin eksik olduğunu söyler
 *   avukat → durur, konu avukata sorulmadan yapılmaz (hukukSorulari.js)
 * Hukuki görüş vermez; yalnız yazılı kuralı uygular. Bilinmeyen bilgi "yok" sayılır, izin sayılmaz.
 * Aynı şartların önemli olanları firestore.rules'ta da vardır.
 */
import { MADDELER, atif } from '../data/mevzuat.js';
import { MUTLAK_ALT_YAS } from './yasKurallari.js';

/** 5651 ek m.4/7: sosyal ağlar için alt sınır. Y SPORTS'un bu kapsamda olup olmadığını avukat söyleyecek (soru a9). */
export const SOSYAL_AG_YASI = 15;
const cocuk = (v) => v.kucuk !== false;               // yaşı bilinmeyen çocuk sayılır
const bos = (m) => !String(m ?? '').trim();
const sade = (m) => String(m ?? '').toLocaleLowerCase('tr').replace(/[ışçğüö]/g, (c) => ({ ı: 'i', ş: 's', ç: 'c', ğ: 'g', ü: 'u', ö: 'o' })[c]);
/** Gençlerin korunması: adı ya da işi bunlardan olan sponsor avukata sorulmadan sporcuyla eşleşmez. */
const SAKINCALI_SOZ = [
  /\b(\w*bahis\w*|bahse\w*|\w*superbet\w*|iddaa|kumar\w*|\w*casino\w*|\w*kasino\w*|poker(ci)?|x?bet|\d+x?bet\w*|bets?\d+\w*|betting|gambling|slot(s|ter)?|rulet|blackjack|ganyan\w*|at yarisi|sans (oyun|topu)\w*|piyango\w*|loto|spor toto)\b/,
  /\b(alkol\w*|bira|biraci\w*|birahane\w*|beer|brewery|pilsen|pilsner|raki|sarap|sarap(ci|cilik|evi|cisi)|wine|winery|v[ow][dt]ka(ci\w*)?|viski|whiske?y|likor\w*|konyak|tekila|tequila|sampanya|cin tonik|meyhane\w*|tekel)\b/,
  /\b(sigara|sigaraci\w*|tutun\w*|puro|vape\w*|nargile\w*|nikotin|tobacco|cigar\w*|elikit|e likit|cannabis|esrar)\b/,
];
/** "…bet" ile biten bahis siteleri; sohbet, rekabet gibi sözler hariç. */
const BET = /\b(?!\w*(sohbet|muhabbet|rekabet|isabet|serbet|nobet|gurbet|akibet|musibet|rutubet|heybet|hitabet|alfabet|alphabet|elizabet|diyabet|karabet|garabet|kitabet|tibet|nisbet|ebet|izabet)\b)\w{3,}bet\b/;
export const sakincaliSponsor = (ad) => { const m = sade(ad).replace(/[^a-z0-9]+/g, ' '); return SAKINCALI_SOZ.some((r) => r.test(m)) || BET.test(m); };
/** 11 haneli T.C. kimlik numarası (0 ile başlamaz), IBAN ya da 16 haneli kart numarası */
export const kimlikVar = (m) => /(^|\D)[1-9]\d{10}(\D|$)/.test(String(m ?? '')) || /\bTR[ -]?\d{2}[\d -]{20,}/i.test(String(m ?? ''))
  || /(^|\D)\d{4}([ -]?\d{4}){3}(?!\d)/.test(String(m ?? '')) || /\b(T\.? ?C|kimlik)\D{0,12}[1-9](\d ?){9}\d(?!\d)/i.test(String(m ?? ''));

/** kod: [sonuç, dayanak, mesaj, sorunVarMi(v), avukat sorusu] */
export const KURALLAR = Object.freeze({
  YAS_YOK: ['eksik', 'tm14', 'Doğum tarihi yazılmadan hesap açılamaz.', (v) => v.yas === null || v.yas === undefined],
  YAS_ALT: ['eksik', 'ay41', `Y SPORTS ${MUTLAK_ALT_YAS} yaşından küçükler için uygun değildir.`, (v) => typeof v.yas === 'number' && v.yas < MUTLAK_ALT_YAS],
  YAS_ON_BES: ['avukat', 'in15', `${SOSYAL_AG_YASI} yaşından küçükler için şimdilik hesap açamıyoruz.`, (v) => typeof v.yas === 'number' && v.yas >= MUTLAK_ALT_YAS && v.yas < SOSYAL_AG_YASI, 'a9'],
  VELI_EPOSTA: ['eksik', 'tm14', '18 yaşından küçükler için velinin e-posta adresi gerekir.', (v) => cocuk(v) && bos(v.veliEposta)],
  VELI_ONAY: ['eksik', 'tm14', 'Velin onay vermeden bu işlem yapılamaz.', (v) => cocuk(v) && v.onay !== 'approved'],
  VELI_VIDEO: ['eksik', 'fi86', 'Velin görüntü yüklemene izin vermemiş. Velinden yeni onay istemelisin.', (v) => cocuk(v) && v.onay === 'approved' && v.veliIzin?.videoYukleme !== true],
  VELI_OLCUM: ['eksik', 'kv5', 'Velin yapay zekâ ölçümüne izin vermemiş.', (v) => cocuk(v) && v.veliIzin?.aiAnaliz !== true],
  RIZA_OLCUM: ['eksik', 'kv5', 'Ölçüm için yapay zekâ izni gerekir. Ayarlar\'daki veri izinlerinden verebilirsin.', (v) => v.rizaOlcum !== true],
  AYDINLATMA: ['eksik', 'kv10', 'Önce KVKK aydınlatma metnini okuyup onaylaman gerekir.', (v) => v.aydinlatma !== true],
  KIMLIK: ['eksik', 'tc136', 'Metinde T.C. kimlik, IBAN ya da kart numarası var. Çıkarıp yeniden dene.', (v) => kimlikVar(v.metin)],
  KURUM_ONAY: ['eksik', 'sp47', 'Hesabın yönetici tarafından onaylanmadan kurum adına işlem yapılamaz.', (v) => v.kurumOnayli !== true],
  KISI_HABER: ['eksik', 'kv10', 'Sporcunun, 18 yaşından küçükse velisinin haberi ve izni olmadan adı eklenemez.', (v) => v.haberVar !== true],
  SPONSOR_AD: ['eksik', 'tb1', 'Sponsorun adını yaz.', (v) => !/[\p{L}\d]/u.test(String(v.sponsor ?? ''))],
  BEDEL: ['eksik', 'tb1', 'Teklifin tutarını yaz.', (v) => !/[1-9]/.test(String(v.tutar ?? '')) || /^\s*[-−]/.test(String(v.tutar))],
  SAKINCALI: ['avukat', 'ay58', 'Bahis, alkol ya da tütünle ilgili sponsor avukata sorulmadan sporcuyla eşleştirilemez.', (v) => sakincaliSponsor(v.sponsor), 'a10'],
  COCUK_SPONSOR: ['avukat', 'tm345', '18 yaşından küçük sporcunun sponsorluğu avukata sorulmadan ilerlemez.', cocuk, 'a11'],
  IMZA: ['eksik', 'tb21', 'Önce sporcu sözleşmesini oku ve imzala.', (v) => v.imzali !== true],
  METIN: ['avukat', 'tb27', 'Sözleşme metni henüz avukat onayından geçmedi. Onaydan sonra kabul edebilirsin.', (v) => v.metinUygun !== true, 'a1'],
  LISANS: ['eksik', 'sy5', 'Sponsorluk için sporcunun lisansı gerekir. Lisans numarasını federasyon ekler.', (v) => v.lisansli !== true],
  SPONSOR_BORC: ['eksik', 'sy13', 'Vergi ya da SGK borcu yüzünden takipte olan firma sponsor olamaz. Sponsordan yazılı beyan al.', (v) => v.sponsorTemiz !== true],
  SOZLESME_BILGI: ['eksik', 'sy8', 'Sözleşmede tarafların adresi ve vergi bilgisi, tutar, başlangıç ve bitiş, yer, sporcunun banka hesabı ve uyuşmazlık yolu yazmalı.', (v) => v.sozlesmeTam !== true],
  ACIK_SPORCU: ['eksik', 'ay41', 'Bu sporcunun profili herkese açık değil. İletişim isteği gönderilemez.', (v) => v.acik !== true],
});

export const ISLEMLER = Object.freeze({
  kayit: { ad: 'Hesap açma', kurallar: ['YAS_YOK', 'YAS_ALT', 'YAS_ON_BES', 'VELI_EPOSTA'] },
  imza: { ad: 'Sözleşme imzalama', kurallar: ['VELI_ONAY'] },
  video: { ad: 'Video yükleme', kurallar: ['AYDINLATMA', 'VELI_ONAY', 'VELI_VIDEO'] },
  fotograf: { ad: 'Fotoğraf yükleme', kurallar: ['AYDINLATMA', 'VELI_ONAY', 'VELI_VIDEO'] },
  gonderi: { ad: 'Sosyal medya gönderisi', kurallar: ['AYDINLATMA', 'VELI_ONAY'] },
  olcum: { ad: 'Yapay zekâ ölçümü', kurallar: ['AYDINLATMA', 'VELI_ONAY', 'VELI_OLCUM', 'RIZA_OLCUM'] },
  teklif: { ad: 'Sponsorluk teklifi gönderme', kurallar: ['KURUM_ONAY', 'SPONSOR_AD', 'BEDEL', 'SAKINCALI'] },
  teklifSporcu: { ad: 'Belirli bir sporcuya teklif', kurallar: ['KURUM_ONAY', 'SPONSOR_AD', 'BEDEL', 'SAKINCALI', 'COCUK_SPONSOR'] },
  kabul: { ad: 'Teklifi kabul etme', kurallar: ['COCUK_SPONSOR', 'SAKINCALI', 'LISANS', 'IMZA', 'METIN'] },
  anlasma: { ad: 'Anlaşma kaydetme', kurallar: ['SAKINCALI', 'COCUK_SPONSOR', 'LISANS', 'SPONSOR_BORC', 'SOZLESME_BILGI', 'METIN'] },
  aday: { ad: 'Kulübün sporcu eklemesi', kurallar: ['KURUM_ONAY', 'KISI_HABER'] },
  lisans: { ad: 'Lisans kaydı', kurallar: ['KURUM_ONAY'] },
  duyuru: { ad: 'Duyuru yayınlama', kurallar: ['KURUM_ONAY', 'KIMLIK'] },
  eslesme: { ad: 'Gözlemcinin sporcu seçmesi', kurallar: ['ACIK_SPORCU'] },
  hesapSil: { ad: 'Hesap silme', kurallar: [], dayanak: ['kv7', 'ay20'] },
});

/** @returns {{ islem, sonuc: 'uygun'|'eksik'|'avukat', kodlar: string[], mesaj: string, dayanak: string[], sorular: string[] }} */
export function hukukKontrol(islem, v = {}) {
  const i = Object.hasOwn(ISLEMLER, islem) && ISLEMLER[islem];
  if (!i) throw new Error(`Hukuk kuralı yazılmamış işlem: ${islem}`);
  const kodlar = i.kurallar.filter((k) => KURALLAR[k][3](v));
  // Önce kişinin düzeltebileceği eksik söylenir.
  const ilk = kodlar.find((k) => KURALLAR[k][0] === 'eksik') || kodlar[0];
  return {
    islem, kodlar,
    sonuc: !kodlar.length ? 'uygun' : kodlar.some((k) => KURALLAR[k][0] === 'avukat') ? 'avukat' : 'eksik',
    mesaj: ilk ? `${KURALLAR[ilk][2]}\n\nDayanak: ${atif(KURALLAR[ilk][1])}` : '',
    dayanak: [...new Set([...(i.dayanak || []), ...kodlar.map((k) => KURALLAR[k][1])])],
    sorular: [...new Set(kodlar.map((k) => KURALLAR[k][4]).filter(Boolean))],
  };
}

/** Hukuk ekranı için: işlem, şartları ve dayanakları. */
export const islemListesi = () => Object.entries(ISLEMLER).map(([id, i]) => ({
  id, ad: i.ad, sartlar: i.kurallar.map((k) => ({ kod: k, sonuc: KURALLAR[k][0], mesaj: KURALLAR[k][2], atif: atif(KURALLAR[k][1]), ozet: MADDELER[KURALLAR[k][1]][2] })),
  dayanak: (i.dayanak || []).map((k) => ({ atif: atif(k), ozet: MADDELER[k][2] })),
}));
