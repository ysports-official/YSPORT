/**
 * BÜYÜME AJANI — kayıt nerede takılıyor, hangi sponsora hangi sporcu uyuyor, hedefe ne kaldı? SAF. Yönetici paneli açılınca çalışır.
 * Yalnız sayar, eşleştirir ve önerir: mesaj, teklif ya da söz GÖNDERMEZ. Yönetici kısıtlı (18 yaş altı, onaysız) profilleri okuyamaz;
 * onlar burada yalnız SAYIDIR (hukukOzet'te ad yok).
 */
import { tercihineUygun, tercihVar } from './ajanKurallari.js';
import { sponsoraGorunurMu } from './sponsorGorunum.js';

export const HEDEF = Object.freeze({ sporcu: 10, sponsor: 3 });   // tek ilde gerçek deneme
const GUN = 864e5, HAFTA = 7 * GUN;

export const KURALLAR = Object.freeze({
  VELI_GECIKTI: ['uyari', 'Veli onayı üç günden uzun süredir bekliyor', 'Kulübün ve il temsilcisinin ekranında hatırlatma çıkıyor. Azalmazsa temsilciyi ara.'],
  KART_EKSIK: ['uyari', 'Sporcunun branşı ya da ili yazılı değil', 'Sponsor eşleşmesine giremez. Sporcu eksiğini Bildirimler sayfasında görüyor.'],
  SPONSOR_TERCIHSIZ: ['uyari', 'Sponsor tercihini yazmadı', 'Sporcular sayfasında hatırlatma görüyor. Yazmazsa arayıp hangi branş ve ili istediğini sor.'],
  SPONSOR_ESSIZ: ['uyari', 'Sponsorun aradığı sporcu yok', 'O ilin temsilcisinden bu branşta kulüplerle görüşmesini iste.'],
  AZALDI: ['uyari', 'Görünen sporcu sayısı geçen haftadan az', 'Geri alınan veli onayı ya da silinen hesap olabilir. Hukuk ekranına da bak.'],
});

/** ozetler: hukukOzet [{ id, rol, cocuk, onay, atMs }] · sporcular: herkese açık [{ id, ... }] · tercihler: [{ id, firmaAdi, branslar, iller }] */
export function say({ ozetler = [], sporcular = [], tercihler = [] }) {
  const acik = sporcular.filter(sponsoraGorunurMu), kayit = ozetler.filter((o) => o.rol === 'sporcu');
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
  .map((t) => ({ id: t.id, firma: t.firmaAdi, istek: [(t.branslar || []).join(', '), (t.iller || []).join(', ')].filter(Boolean).join(' · ') || `${t.istenmeyenBranslar.join(', ')} dışında hepsi`,
    uyan: sporcular.filter((s) => sponsoraGorunurMu(s) && tercihineUygun(t, s)).length }))
  .sort((a, b) => a.uyan - b.uyan || a.firma.localeCompare(b.firma, 'tr'));

export function buyumeDenetle({ ozetler = [], sporcular = [], tercihler = [], kocler = [], haftalar = [], hafta = '', simdi = Date.now() }) {
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };
  const gec = ozetler.filter((o) => o.rol === 'sporcu' && o.cocuk !== false && o.onay !== 'approved' && simdi - o.atMs > 3 * GUN).length;
  if (gec) {
    const iller = kocler.filter((k) => k.sayilar?.veli > 0).map((k) => `${k.il} ${k.sayilar.veli}`).join(', ');
    ekle('VELI_GECIKTI', `${gec} sporcu${iller ? ` (temsilcilerin saydığı: ${iller})` : ''}`);
  }
  for (const s of sporcular) if (sponsoraGorunurMu(s) && !(s.sporDali && s.sehir)) ekle('KART_EKSIK', s.fullName || `Hesap ${s.id.slice(0, 6)}`);
  const yazan = new Set(tercihler.filter(tercihVar).map((t) => t.id));
  for (const id of new Set([...ozetler.filter((o) => o.rol === 'sponsor').map((o) => o.id), ...tercihler.map((t) => t.id)])) {
    if (!yazan.has(id)) ekle('SPONSOR_TERCIHSIZ', tercihler.find((t) => t.id === id)?.firmaAdi || `Hesap ${id.slice(0, 6)}`);
  }
  for (const e of esles({ sporcular, tercihler })) if (!e.uyan) ekle('SPONSOR_ESSIZ', `${e.firma}: ${e.istek}`);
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
  const ilk = haftalar.filter((h) => h.id < hafta).sort((x, y) => (x.id < y.id ? 1 : -1)).slice(0, 4).pop();   // en çok son dört hafta
  if (!ilk) return '';
  const sure = Math.round((Date.parse(hafta) - Date.parse(ilk.id)) / HAFTA), hiz = (simdiki.hazir - ilk.hazir) / sure;
  if (hiz <= 0) return `Son ${sure} haftada hazır sporcu artmadı.`;
  return `Bu hızla 10 sporcuya yaklaşık ${Math.ceil((HEDEF.sporcu - simdiki.hazir) / hiz)} haftada ulaşılır.`;
}

/** Kulübün veliye göndereceği genel mesaj; ad ve kişisel bilgi yok. */
export const VELI_MESAJI = 'Merhaba, çocuğunuzun Y SPORTS kaydı veli onayınızı bekliyor. Uygulamayı kendi telefonunuza indirin, girişte "Veliyim, çocuğumun hesabını onaylayacağım"ı seçin ve kayıtta yazılan e-postayla girin. Bilgileri okuyup karar verebilirsiniz; onay vermezseniz profil kimseye görünmez.';
