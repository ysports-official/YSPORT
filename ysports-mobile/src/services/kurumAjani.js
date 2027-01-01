/**
 * KULÜP ve FEDERASYON ASİSTANI — kayıtlara bakar, sıradaki işleri en önemliden başlayarak söyler. SAF.
 * İş bitince liste kendiliğinden kısalır. git: { ekran, params } ya da { eylem } (panelin kendi düğmesi).
 */
import { sade } from './cevapAjani.js';
import { puanBekliyor } from './puanDurumu.js';
import { yol } from './sporcuYolu.js';

const GUN = 864e5;
const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) || 0 : 0);
const gunMs = (g) => { const [y, a, d] = String(g || '').split('-').map(Number); return y ? new Date(y, a - 1, d).getTime() : 0; };
export const adi = (s) => s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') || 'İsimsiz';
export const KAYIT_DAVETI = 'Merhaba, kulübün seni Y SPORTS\'a ekledi. Uygulamayı indirip sporcu hesabını aç. Kayıtta kulübümüzün adını aynen yaz. 18 yaşından küçüksen velinin e-postası da gerekir; profilin velin onaylayınca açılır. Kayıt için kimseye para ödeme.';
export const YOKLAMA_SAYISI = 30;

/** Onaylanmış adaylardan hesabı henüz açılmamış olanlar (ad ve soyadla eşlenir). */
export const hesapAcmayan = (adaylar, sporcular) => {
  const var_ = new Set(sporcular.map((s) => sade(adi(s)).trim()).filter((x) => x !== 'isimsiz'));
  // Aynı aday iki kez yazılmışsa bir kez sayılır.
  return adaylar.filter((a) => { const ad = sade(adi(a)).trim(); if (a.durum !== 'onaylandi' || var_.has(ad)) return false; if (ad !== 'isimsiz') var_.add(ad); return true; });
};
/** Son en az 4 yoklamanın yarısından azına gelenler. Nedeni sorulmaz, yazılmaz. */
export function azGelen(yoklama = [], sporcular = []) {
  const son = (yoklama || []).filter((y) => Array.isArray(y.gelen)).slice(-8);   // geleni yazılmamış yoklama kimsenin aleyhine sayılmaz
  return son.length < 4 ? [] : sporcular.filter((s) => { const l = son.filter((y) => !y.liste || y.liste.includes(s.id)); return l.length >= 4 && l.filter((y) => y.gelen.includes(s.id)).length * 2 < l.length; });
}
/** Yoklamaya bugünü ekler; aynı gün yeniden alınırsa düzeltir. Son 30 gün saklanır. liste: o gün kadroda olanlar. */
export const yoklamaEkle = (yoklama, gun, gelen, liste) => [...(yoklama || []).filter((y) => y.gun !== gun), { gun, gelen, liste }].sort((a, b) => (a.gun < b.gun ? -1 : 1)).slice(-YOKLAMA_SAYISI);

const liste = (rol, filtre) => ({ ekran: 'SporcuListesi', params: { role: rol, filtre } });
const adimda = (sporcular, kod) => sporcular.filter((s) => yol({ sporcu: s }).siradaki.kod === kod);
const olcumEski = (s, simdi) => !puanBekliyor(s) && ms(s.sgdGuncelleme) > 0 && simdi - ms(s.sgdGuncelleme) > 60 * GUN;

/** durum: kulupler/{uid}/egitim/durum → { yoklama: [{ gun, gelen, liste }], konu: { kod, gun } } */
/** Tarihi okunamayan ya da ileride görünen kayıt "yapıldı" sayılmaz. */
const gunOldu = (g, simdi) => { const m = gunMs(g); return m > 0 && m <= simdi ? (simdi - m) / GUN : Infinity; };

export function kulupIsleri({ simdi = Date.now(), ...v }) {
  const sporcular = v.sporcular || [], adaylar = v.adaylar || [], takvim = v.takvim || {}, durum = v.durum || {};
  const l = [], ekle = (kod, n, baslik, nasil, git) => { if (n) l.push({ kod, n, baslik, nasil, git }); };
  const hesapsiz = hesapAcmayan(adaylar, sporcular).length, veli = adimda(sporcular, 'veli').length, kart = adimda(sporcular, 'kart').length, olcum = adimda(sporcular, 'olcum').length;
  const eski = sporcular.filter((s) => olcumEski(s, simdi)).length, az = azGelen(durum.yoklama, sporcular).length;
  const antrenman = Object.values(takvim).some((x) => String(x || '').trim()), son = durum.yoklama?.at(-1);
  if (!sporcular.length && !adaylar.length) ekle('ILK', 1, 'İlk sporcunu ekle', 'Adını yaz; il temsilcin onaylayınca sporcu hesabını açar.', { eylem: 'ekle' });
  ekle('ILCE', v.kulup?.sehir && !v.kulup.ilce ? 1 : 0, 'Kulübünün ilçesini yaz', 'İl temsilcin ve federasyonun sporcularını ilçe ilçe görür.', { eylem: 'ayar' });
  ekle('HESAP', hesapsiz, `${hesapsiz} sporcu onaylandı ama hesabını açmadı`, 'Kayıt mesajını gönder. Hesabı kendisi açar.', { eylem: 'davet' });
  ekle('VELI', veli, `${veli} sporcunun veli onayı bekliyor`, 'Veliye hatırlatma mesajı gönder.', liste('kulup', 'veli'));
  ekle('KART', kart, `${kart} sporcunun dalı ya da ili eksik`, 'Listeden sporcuyu aç, "Kartını tamamla" hedefini gönder.', liste('kulup', 'kart'));
  ekle('OLCUM', olcum, `${olcum} sporcunun ölçümü eksik`, 'Bir antrenmanda dört kısa test yaptır, sonuçları sporcu girsin.', liste('kulup', 'olcum'));
  if (sporcular.length) {
    ekle('TAKVIM', antrenman ? 0 : 1, 'Antrenman saatlerini yaz', 'Haftalık takvim dolunca yoklama hatırlatması başlar.', { eylem: 'takvim' });
    ekle('YOKLAMA', antrenman && gunOldu(son?.gun, simdi) > 7 ? 1 : 0, 'Bu hafta yoklama alınmadı', 'Antrenmanda gelenleri işaretle.', { eylem: 'yoklama' });
    ekle('KONU', gunOldu(durum.konu?.gun, simdi) >= 7 ? 1 : 0, 'Haftanın çalışma konusunu seç', 'Bütün kadroya tek dokunuşla gider; yapan işaretler.', { eylem: 'konu' });
  }
  ekle('DEVAM', az, `${az} sporcu antrenmanların yarısından azına geldi`, 'Kendisi ya da ailesiyle konuş. Sağlık nedenini buraya yazma.', { eylem: 'yoklama' });
  ekle('ESKI', eski, `${eski} sporcunun ölçümü iki aydan eski`, 'Yeniden ölçüm için hedef gönder.', liste('kulup', 'eski'));
  return l;
}

const lisanssiz = (s) => !String(s.lisansNo ?? '').trim();
export function federasyonIsleri({ simdi = Date.now(), ...v }) {
  const sporcular = v.sporcular || [], duyurular = v.duyurular || [], durum = v.durum || {};
  const l = [], ekle = (kod, n, baslik, nasil, git) => { if (n) l.push({ kod, n, baslik, nasil, git }); };
  const lisans = sporcular.filter(lisanssiz).length, eski = sporcular.filter((s) => olcumEski(s, simdi)).length;
  ekle('LISANS', lisans, `${lisans} sporcunun lisans numarası yazılı değil`, 'Listeden sporcuyu aç; lisansı varsa numarasını yaz, yoksa "Lisans işlemin" hedefini gönder.', liste('federasyon', 'lisans'));
  ekle('DUYURU', duyurular.some((d) => simdi - ms(d.createdAt) < 30 * GUN) ? 0 : 1, 'Bu ay duyuru yapmadın', 'Seçme, kamp ya da kural değişikliğini iki cümleyle yaz.', { eylem: 'duyuru' });
  if (sporcular.length) ekle('KONU', gunOldu(durum.konu?.gun, simdi) >= 30 ? 1 : 0, 'Ayın yönlendirmesini seç', 'Dalındaki bütün sporculara tek dokunuşla gider.', { eylem: 'konu' });
  ekle('ESKI', eski, `${eski} sporcunun ölçümü iki aydan eski`, 'Yeniden ölçüm için hedef gönder.', liste('federasyon', 'eski'));
  return l;
}
/** Sporcu listesinin süzgeçleri. */
export const SUZGEC = Object.freeze({
  veli: ['Veli onayı bekleyenler', (s) => yol({ sporcu: s }).siradaki.kod === 'veli'],
  kart: ['Kartı eksik olanlar', (s) => yol({ sporcu: s }).siradaki.kod === 'kart'],
  olcum: ['Ölçümü eksik olanlar', (s) => yol({ sporcu: s }).siradaki.kod === 'olcum'],
  eski: ['Ölçümü eskiyenler', (s) => olcumEski(s, Date.now())],
  lisans: ['Lisansı yazılı olmayanlar', lisanssiz],
});
