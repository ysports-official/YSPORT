/**
 * BÜYÜME AJANI — kayıt nerede takılıyor, hangi sponsora hangi sporcu uyuyor, hedefe ne kaldı? SAF. Yönetici paneli açılınca çalışır.
 * Yalnız sayar, eşleştirir ve önerir: mesaj, teklif ya da söz GÖNDERMEZ. Yönetici kısıtlı (18 yaş altı, onaysız) profilleri okuyamaz;
 * onlar burada yalnız SAYIDIR (hukukOzet'te ad yok).
 */
import { tercihineUygun, tercihVar } from './ajanKurallari.js';
import { sponsoraGorunurMu } from './sponsorGorunum.js';
import { ILLER } from './kartKurallari.js';
import { listedenBul } from './aramaGecmisi.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';

export const HEDEF = Object.freeze({ sporcu: 10, sponsor: 3 });   // tek ilde gerçek deneme
const GUN = 864e5, HAFTA = 7 * GUN, DALLAR = SPORTS_CATALOG.map((s) => s.name);
const firmaAdi = (t) => t?.firmaAdi || `Hesap ${String(t?.id || '?').slice(0, 6)}`;

export const KURALLAR = Object.freeze({
  VELI_GECIKTI: ['uyari', 'Veli onayı üç günden uzun süredir bekliyor', 'Kulübün ve il temsilcisinin ekranında hatırlatma çıkıyor. Azalmazsa temsilciyi ara.'],
  KART_EKSIK: ['uyari', 'Sporcunun branşı ya da ili yazılı değil', 'Sponsor eşleşmesine giremez. Sporcu eksiğini Bildirimler sayfasında görüyor.'],
  KART_TANINMAZ: ['uyari', 'Sporcunun ilinin ya da branşının yazımı listede yok', 'Bu yazımla sponsor tercihi tutmaz. Sporcudan kartını listeden seçerek düzeltmesini iste.'],
  SPONSOR_CELISKI: ['uyari', 'Sponsor aynı branşı hem istemiş hem istememiş', 'Hiçbir sporcu uymaz. Sponsoru arayıp hangisini istediğini sor.'],
  SPONSOR_TERCIHSIZ: ['uyari', 'Sponsor tercihini yazmadı', 'Sporcular sayfasında hatırlatma görüyor. Yazmazsa arayıp hangi branş ve ili istediğini sor.'],
  SPONSOR_ESSIZ: ['uyari', 'Sponsorun aradığı sporcu yok', 'O ilin temsilcisinden bu branşta kulüplerle görüşmesini iste.'],
  SPORCU_ESSIZ: ['bilgi', 'Hiçbir sponsorun aramadığı hazır sporcu var', 'Yeni sponsor ararken önce bu branş ve illere bak.'],
  AZALDI: ['uyari', 'Görünen sporcu sayısı geçen haftadan az', 'Geri alınan veli onayı ya da silinen hesap olabilir. Hukuk ekranına da bak.'],
});

/** ozetler: hukukOzet [{ id, rol, cocuk, onay, atMs }] · sporcular: herkese açık [{ id, ... }] · tercihler: [{ id, firmaAdi, branslar, iller }] */
export function say({ ozetler = [], sporcular = [], tercihler = [] }) {
  const acik = sporcular.filter(sponsoraGorunurMu), kayit = [...new Map(ozetler.filter((o) => o.rol === 'sporcu').map((o) => [o.id, o])).values()];
  return {
    sporcu: new Set([...kayit.map((o) => o.id), ...sporcular.map((s) => s.id)]).size,
    veli: kayit.filter((o) => o.cocuk !== false && o.onay !== 'approved').length,
    gorunur: acik.length,
    hazir: acik.filter((s) => s.sporDali && s.sehir).length,
    sponsor: new Set([...ozetler.filter((o) => o.rol === 'sponsor').map((o) => o.id), ...tercihler.map((t) => t.id)]).size,
    tercihli: tercihler.filter(tercihVar).length,
  };
}

/** Her sponsora uyan sporcu sayısı. Sponsor bunları kendi Sporcular sayfasında "Sana uygun" altında görür. */
export const esles = ({ sporcular = [], tercihler = [] }) => tercihler.filter(tercihVar)
  .map((t) => ({ id: t.id, firma: firmaAdi(t), istek: [(t.branslar || []).join(', '), (t.iller || []).join(', ')].filter(Boolean).join(' · ') || `${t.istenmeyenBranslar.join(', ')} dışında hepsi`,
    uyan: sporcular.filter((s) => sponsoraGorunurMu(s) && tercihineUygun(t, s)).length }))
  .sort((a, b) => a.uyan - b.uyan || a.firma.localeCompare(b.firma, 'tr'));

export function buyumeDenetle({ ozetler = [], sporcular = [], tercihler = [], kocler = [], haftalar = [], hafta = '', simdi = Date.now() }) {
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };
  const gec = ozetler.filter((o) => o.rol === 'sporcu' && o.cocuk !== false && o.onay !== 'approved' && !(simdi - o.atMs <= 3 * GUN)).length;
  if (gec) {
    const iller = kocler.filter((k) => k.sayilar?.veli > 0).map((k) => `${k.il} ${k.sayilar.veli}`).join(', ');
    ekle('VELI_GECIKTI', `${gec} sporcu${iller ? ` (temsilcilerin saydığı: ${iller})` : ''}`);
  }
  for (const s of sporcular) if (sponsoraGorunurMu(s) && !(s.sporDali && s.sehir)) ekle('KART_EKSIK', s.fullName || `Hesap ${s.id.slice(0, 6)}`);
    else if (sponsoraGorunurMu(s) && !(listedenBul(DALLAR, s.sporDali) && listedenBul(ILLER, s.sehir))) ekle('KART_TANINMAZ', `${s.fullName || `Hesap ${s.id.slice(0, 6)}`}: ${s.sporDali} · ${s.sehir}`);
  const yazan = new Set(tercihler.filter(tercihVar).map((t) => t.id));
  for (const id of new Set([...ozetler.filter((o) => o.rol === 'sponsor').map((o) => o.id), ...tercihler.map((t) => t.id)])) {
    if (!yazan.has(id)) ekle('SPONSOR_TERCIHSIZ', tercihler.find((t) => t.id === id)?.firmaAdi || `Hesap ${id.slice(0, 6)}`);
  }
  // İstenen her branş istenmeyenlerde de varsa sorun sporcuda değil, tercihtedir.
  const celiskili = new Set(tercihler.filter((t) => t.branslar?.length && t.branslar.every((x) => listedenBul(t.istenmeyenBranslar || [], x))).map((t) => t.id));
  for (const t of tercihler) if (celiskili.has(t.id)) ekle('SPONSOR_CELISKI', `${firmaAdi(t)}: ${t.branslar.join(', ')}`);
  for (const e of esles({ sporcular, tercihler })) if (!e.uyan && !celiskili.has(e.id)) ekle('SPONSOR_ESSIZ', `${e.firma}: ${e.istek}`);
  const essiz = yazan.size ? sporcular.filter((s) => sponsoraGorunurMu(s) && s.sporDali && s.sehir && !tercihler.some((t) => tercihineUygun(t, s))) : [];
  if (essiz.length) ekle('SPORCU_ESSIZ', `${essiz.length} sporcu: ${[...new Set(essiz.map((s) => `${s.sehir} ${s.sporDali}`))].slice(0, 5).join(', ')}`);
  const onceki = haftalar.filter((h) => h.id < hafta).sort((x, y) => (x.id < y.id ? 1 : -1))[0], { gorunur } = say({ ozetler, sporcular, tercihler });
  if (onceki && gorunur < onceki.gorunur) ekle('AZALDI', `${onceki.gorunur} → ${gorunur}`);
  return b;
}

/** En çok sporcunun takıldığı adım; yoksa sponsor tarafındaki eksik. Yöneticiye "önce şunu yap". */
export function oncelik(s) {
  if (!s.sporcu) return 'Önce ilk sporcuyu kaydettir: bir kulüple görüşüp üç sporcu ekletmek iyi bir başlangıç.';
  const eksikKart = s.gorunur - s.hazir;
  if (s.veli && s.veli >= eksikKart) return `Önce veli onayı: ${s.veli} sporcu bu adımda bekliyor.`;
  if (eksikKart > 0) return `Önce kart bilgisi: ${eksikKart} sporcunun branşı ya da ili eksik.`;
  if (s.hazir < HEDEF.sporcu) return `Önce yeni sporcu: hedefe ${HEDEF.sporcu - s.hazir} sporcu kaldı.`;
  if (s.sponsor < HEDEF.sponsor) return `Önce sponsor: hedefe ${HEDEF.sponsor - s.sponsor} sponsor kaldı.`;
  return 'Deneme hedefi tamam. Sıradaki adım gerçek deneme.';
}

/** Geçmiş haftaların hızından tahmin. haftalar: [{ id: 'YYYY-AA-GG', hazir }]. Hız ölçülemiyorsa boş metin. */
export function tahmin(haftalar, simdiki, hafta) {
  if (simdiki.hazir >= HEDEF.sporcu) return '';
  const ilk = haftalar.filter((h) => h.id < hafta && Number.isFinite(h.hazir)).sort((x, y) => (x.id < y.id ? 1 : -1)).slice(0, 4).pop();   // en çok son dört hafta
  if (!ilk) return '';
  const sure = Math.round((Date.parse(hafta) - Date.parse(ilk.id)) / HAFTA), hiz = (simdiki.hazir - ilk.hazir) / sure;
  if (hiz < 0) return `Son ${sure} haftada hazır sporcu ${ilk.hazir - simdiki.hazir} azaldı.`;
  if (!hiz) return `Son ${sure} haftada hazır sporcu artmadı.`;
  if ((HEDEF.sporcu - simdiki.hazir) / hiz > 52) return 'Bu hızla hedefe ulaşmak bir yıldan uzun sürer.';
  return `Bu hızla 10 sporcuya yaklaşık ${Math.ceil((HEDEF.sporcu - simdiki.hazir) / hiz)} haftada ulaşılır.`;
}

/** Kulübün veliye göndereceği genel mesaj; ad ve kişisel bilgi yok. */
export const VELI_MESAJI = 'Merhaba, çocuğunuzun Y SPORTS kaydı veli onayınızı bekliyor. Uygulamayı kendi telefonunuza indirin, girişte "Veliyim, çocuğumun hesabını onaylayacağım"ı seçin ve kayıtta yazılan e-postayla girin. Bilgileri okuyup karar verebilirsiniz; onay vermezseniz profil kimseye görünmez.';

/* ─── DENETÇİNİN SINAVI ─── */
const SIMDI = Date.parse('2026-12-28T10:00:00Z');
const S = (id, ek) => ({ id, fullName: `Sporcu ${id}`, visibility: 'public', isMinor: false, sporDali: 'Futbol', sehir: 'Ordu', ...ek });
const O = (id, ek) => ({ id, rol: 'sporcu', cocuk: true, onay: 'pending', atMs: SIMDI - 5 * GUN, ...ek });
const T = (id, ek) => ({ id, firmaAdi: `Firma ${id}`, branslar: ['Futbol'], iller: ['Ordu'], istenmeyenBranslar: [], ...ek });
export const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'veli beş gündür bekliyor', ozetler: [O('1')], beklenen: ['VELI_GECIKTI'] },
  { ad: 'veli tam üç gündür bekliyor', ozetler: [O('1', { atMs: SIMDI - 3 * GUN })], beklenen: [] },
  { ad: 'bekleyen velinin tarihi okunamıyor', ozetler: [O('1', { atMs: undefined })], beklenen: ['VELI_GECIKTI'] },
  { ad: 'yaşı bilinmeyen çocuk sayılır', ozetler: [O('1', { cocuk: undefined })], beklenen: ['VELI_GECIKTI'] },
  { ad: 'veli onaylamış', ozetler: [O('1', { onay: 'approved' })], beklenen: [] },
  { ad: 'kulüp hesabı veli beklemez', ozetler: [O('1', { rol: 'kulup' })], beklenen: [] },
  { ad: 'branşı yok', sporcular: [S('1', { sporDali: '' })], beklenen: ['KART_EKSIK'] },
  { ad: 'ili yanlış yazılmış', sporcular: [S('1', { sehir: 'Rize Merkez' })], beklenen: ['KART_TANINMAZ'] },
  { ad: 'branşı yanlış yazılmış', sporcular: [S('1', { sporDali: 'Salon Sporu' })], beklenen: ['KART_TANINMAZ'] },
  { ad: 'küçük harfle yazılmış', sporcular: [S('1', { sporDali: 'futbol', sehir: 'ORDU' })], beklenen: [] },
  { ad: 'onaysız çocuğun kartı söylenmez', sporcular: [S('1', { isMinor: true, consentStatus: 'pending', sehir: 'Rize Merkez' })], beklenen: [] },
  { ad: 'sponsor tercihsiz', ozetler: [O('f', { rol: 'sponsor' })], beklenen: ['SPONSOR_TERCIHSIZ'] },
  { ad: 'sponsora uyan yok', tercihler: [T('f')], beklenen: ['SPONSOR_ESSIZ'] },
  { ad: 'sponsora uyan var', tercihler: [T('f')], sporcular: [S('1')], beklenen: [] },
  { ad: 'aynı branş hem istenmiş hem istenmemiş', tercihler: [T('f', { istenmeyenBranslar: ['futbol'] })], sporcular: [S('1')], beklenen: ['SPONSOR_CELISKI', 'SPORCU_ESSIZ'] },
  { ad: 'iki branştan yalnız biri çelişkili', tercihler: [T('f', { branslar: ['Futbol', 'Boks'], istenmeyenBranslar: ['Futbol'] })], beklenen: ['SPONSOR_ESSIZ'] },
  { ad: 'hiçbir sponsorun aramadığı sporcu', tercihler: [T('f')], sporcular: [S('1'), S('2', { sporDali: 'Boks' })], beklenen: ['SPORCU_ESSIZ'] },
  { ad: 'sponsor yokken sporcuya eşi yok denmez', sporcular: [S('1')], beklenen: [] },
  { ad: 'firma adı yazılmamış iki sponsor', tercihler: [T('f', { firmaAdi: undefined }), T('g', { firmaAdi: undefined })], beklenen: ['SPONSOR_ESSIZ'] },
  { ad: 'geçen haftadan az', haftalar: [{ id: '2026-12-21', gorunur: 2 }], sporcular: [S('1')], beklenen: ['AZALDI'] },
  { ad: 'yalnız son hafta karşılaştırılır', haftalar: [{ id: '2026-12-14', gorunur: 9 }, { id: '2026-12-21', gorunur: 1 }], sporcular: [S('1')], beklenen: [] },
  { ad: 'eski haftanın sayısı yok', haftalar: [{ id: '2026-12-21' }], beklenen: [] },
];
/** Bölüm denetçisiyle aynı biçimde sınanır. */
export const sinavIcin = (g) => buyumeDenetle({ simdi: SIMDI, hafta: '2026-12-28', ...g });
