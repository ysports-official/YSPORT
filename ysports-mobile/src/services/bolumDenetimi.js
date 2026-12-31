/**
 * BÖLÜM DENETÇİLERİ ve BAŞ DENETÇİ. SAF; yönetici paneli açılınca çalışır.
 * Muhasebe, Hukuk, Ajanlar ve Büyüme'nin kendi denetçisi var; burada Kayıt, Video, Ölçüm, Sponsorluk, Kulüp ve Federasyon denetlenir.
 * Baş denetçi hepsini toplar ve denetçilerin kendisini de sınar: bilinen hatayı yakalayamayan denetçi "bozuk" sayılır.
 * Yalnız bulur ve söyler; hiçbir kaydı değiştirmez. Çocuk adı yazmaz.
 */
import { SPORTS_CATALOG, seansYuku, testAlanlari } from '../data/sportsCatalog.js';
import { gelisimSkoru, AILE_PROFILI } from './bransDegerlendirme.js';
import { sakincaliSponsor } from './hukukKapisi.js';
import { sade } from './cevapAjani.js';
import { ILLER } from './kartKurallari.js';

const GUN = 864e5;
const DALLAR = new Set(SPORTS_CATALOG.map((s) => s.name));
export const BOLUMLER = Object.freeze({
  kayit: ['Kayıt', 'account-plus-outline'], video: ['Video ve paylaşım', 'video-outline'], olcum: ['Ölçüm', 'speedometer'],
  sponsorluk: ['Sponsorluk', 'handshake-outline'], kulup: ['Kulüpler', 'shield-home-outline'], federasyon: ['Federasyonlar ve temsilciler', 'bank-outline'],
});
export const KURALLAR = Object.freeze({
  DAL_TANINMIYOR: ['kayit', 'uyari', 'Sporcunun dalı listede yok', 'Sporcudan kartında dalını yeniden seçmesini iste.'],
  AYNI_SPORCU: ['kayit', 'uyari', 'Aynı kişi iki kez kayıtlı olabilir', 'İki kartı aç, aynı kişiyse birini sildir.'],
  YAS_CELISKI: ['kayit', 'hata', 'Hesaptaki yaş durumu ile kart uyuşmuyor', 'Sporcu 18 yaş altı görünüyor ama kartı herkese açık. Hukuk ekranına bak, kartı kapattır.'],
  VIDEO_COCUK_ACIK: ['video', 'hata', 'Gizli olması gereken sporcunun videosu herkese açık', 'Yönetici panelinde videoyu reddet; akıştan hemen kalkar.'],
  VIDEO_RED_ACIK: ['video', 'hata', 'Reddedilen video hâlâ herkese açık', 'Videoyu yeniden reddet; akıştan kalkar.'],
  VIDEO_ADRES: ['video', 'hata', 'Video bizim depomuzda değil', 'Videoyu reddet ve sporcudan yeniden yüklemesini iste.'],
  VIDEO_BEKLIYOR: ['video', 'uyari', 'İki günden uzun süredir inceleme bekleyen içerik var', 'Yönetici panelinden izleyip karar ver.'],
  SIKAYET_BEKLIYOR: ['video', 'hata', 'Bakılmamış şikâyet var', 'Şikâyeti hemen incele. Çocukla ilgiliyse önce içeriği kapat.'],
  PUAN_ARALIK: ['olcum', 'hata', 'Sporcunun puanı 0 ile 100 dışında', 'Sporcudan ölçümünü yeniden girmesini iste.'],
  PUAN_OLCUMSUZ: ['olcum', 'uyari', 'Ölçümü olmayan sporcunun puanı var', 'Puan ölçüme dayanmıyor. Sporcudan ölçüm girmesini iste.'],
  HESAP_BOZUK: ['olcum', 'hata', 'Ölçüm hesabı bilinen sonucu vermiyor', 'Uygulama hatasıdır. Yazılımcıya ilet; düzelene kadar puanlara güvenme.'],
  TEKLIF_COCUK: ['sponsorluk', 'hata', '18 yaş altı sporcuya sponsorluk teklifi yazılmış', 'Avukat cevabı gelene kadar işlem yapma. Kulübü ara, teklifi sildir.'],
  TEKLIF_SAKINCALI: ['sponsorluk', 'hata', 'Sponsor bahis, alkol ya da tütünle ilgili olabilir', 'Teklifi durdur, avukata sor.'],
  TEKLIF_YANITSIZ: ['sponsorluk', 'uyari', 'Bir haftadan uzun süredir yanıtsız teklif var', 'Sporcuya kulübü aracılığıyla hatırlat.'],
  YATIRIM_GECIKTI: ['sponsorluk', 'uyari', 'Kabul edilen teklifin parası iki haftadır onaylanmadı', 'Bankaya bak. Para geldiyse yönetici panelinden onayla.'],
  KURUM_BEKLIYOR: ['', 'uyari', 'İki günden uzun süredir onay bekleyen hesap var', 'Kim olduğunu doğrula, sonra yönetici panelinden onayla ya da reddet.'],
  KURUM_AYNI: ['', 'hata', 'Aynı adla iki onaylı hesap var', 'İkisi de aynı sporcuları görür. Hangisi gerçek, doğrula; diğerinin hesabını sildir.'],
  KURUM_EKSIK: ['', 'uyari', 'Onaylı hesabın adı, ili ya da dalı eksik veya listede yok', 'Böyleyken sporcularını ya da il temsilcisini göremez. Arayıp düzeltmesini iste.'],
});

/** Bilinen girdiye bilinen sonuç: hesaplar bozulursa burada yakalanır. */
export function hesapSina(h = { seansYuku, gelisimSkoru }) {
  const y = [];
  const esit = (ad, a, b) => { if (a !== b) y.push(ad); };
  esit('seans yükü', h.seansYuku(60, 5), 300); esit('geçersiz süre', h.seansYuku(-1, 5), null);
  esit('değişmeyen sonuç', h.gelisimSkoru(10, 10, 'yuksek'), 50);
  if (!(h.gelisimSkoru(9, 10, 'dusuk') > 50)) y.push('sürede azalma gelişmedir');
  if (!(h.gelisimSkoru(9, 10, 'yuksek') < 50)) y.push('mesafede azalma gerilemedir');
  for (const s of SPORTS_CATALOG) if (!AILE_PROFILI[s.aile] || !s.alanlar.length || !Array.isArray(testAlanlari(s.id))) y.push(`${s.name}: ölçüm tanımı eksik`);
  return y;
}

/**
 * sporcular: yalnız herkese açık kartlar · ozetler: hukukOzet · videolar/gonderiler: [{ id, uid, visibility, reviewStatus, url, atMs }]
 * kulupler/federasyonlar/temsilciler: [{ id, ad, yer, onayli, atMs }] (yer: kulüpte il, federasyonda dal, temsilcide il)
 */
export function bolumDenetle({ simdi = Date.now(), hesaplar, ...v }) {
  const [sporcular, ozetler, videolar, gonderiler, sikayetler, teklifler, kulupler, federasyonlar, temsilciler] = ['sporcular', 'ozetler', 'videolar', 'gonderiler', 'sikayetler', 'teklifler', 'kulupler', 'federasyonlar', 'temsilciler']
    .map((ad) => [...new Map((v[ad] || []).map((x) => [x.id ? `${x.uid || ''}|${x.id}` : x, x])).values()]);   // aynı belge iki kez gelirse bir kez sayılır
  const b = [];
  const ekle = (kod, nerede, bolum = KURALLAR[kod][0]) => { const [, seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, bolum, seviye, baslik, yap, nerede }); };
  // Tarihi olmayan kayıt "yeni" sayılmaz; yoksa sonsuza kadar bekler.
  const gun = (t) => (t > 0 ? Math.floor((simdi - t) / GUN) : Infinity), sure = (t) => (t > 0 ? `${gun(t)} gün` : 'tarihi yok'), kisa = (id) => `Hesap ${String(id).slice(0, 6)}`;
  const ozet = new Map(ozetler.map((o) => [o.id, o])), acik = new Map(sporcular.map((s) => [s.id, s])), adlar = new Map();
  const cocuk = (id) => (ozet.has(id) ? ozet.get(id).cocuk !== false : (acik.has(id) && acik.get(id).isMinor !== false));   // yaşı bilinmeyen de çocuk sayılır

  for (const s of sporcular) {
    const ad = s.fullName || kisa(s.id);
    if (cocuk(s.id)) { ekle('YAS_CELISKI', kisa(s.id)); continue; }
    if (s.sporDali && !DALLAR.has(s.sporDali)) ekle('DAL_TANINMIYOR', `${ad} · ${s.sporDali}`);
    if (s.fullName && s.sehir) { const k = sade(`${s.fullName} ${s.sehir} ${s.dogumYili || ''}`); if (adlar.has(k)) ekle('AYNI_SPORCU', `${ad} · ${s.sehir}`); adlar.set(k, 1); }
    if (s.sgdScore != null) {
      if (!(typeof s.sgdScore === 'number' && s.sgdScore >= 0 && s.sgdScore <= 100)) ekle('PUAN_ARALIK', `${ad} · ${s.sgdScore}`);
      else if (!s.sgdTestSayisi) ekle('PUAN_OLCUMSUZ', ad);
    }
  }
  for (const y of hesapSina(hesaplar)) ekle('HESAP_BOZUK', y);

  for (const v of videolar) {
    if (v.visibility === 'public' && (cocuk(v.uid) || !acik.has(v.uid))) ekle('VIDEO_COCUK_ACIK', kisa(v.uid));
    else if (v.visibility === 'public' && v.reviewStatus === 'rejected') ekle('VIDEO_RED_ACIK', kisa(v.uid));
    if (!/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/ysports-31e37\./.test(v.url || '')) ekle('VIDEO_ADRES', kisa(v.uid));
  }
  for (const v of [...videolar, ...gonderiler]) if (v.reviewStatus === 'pending' && gun(v.atMs) > 2) ekle('VIDEO_BEKLIYOR', `${kisa(v.uid)} · ${sure(v.atMs)}`);
  for (const s of sikayetler) if (!s.durum || s.durum === 'pending') ekle('SIKAYET_BEKLIYOR', `${s.hedefTur === 'video' ? 'Video' : 'Sporcu'} · ${sure(s.atMs)}`);

  for (const t of teklifler) {
    if (t.durum === 'red') continue;
    if (t.athleteId && cocuk(t.athleteId)) ekle('TEKLIF_COCUK', `${t.sponsorAdi} · ${t.kulup || ''}`);
    if (sakincaliSponsor(t.sponsorAdi)) ekle('TEKLIF_SAKINCALI', t.sponsorAdi);
    if (t.athleteId && !t.durum && gun(t.atMs) > 7) ekle('TEKLIF_YANITSIZ', `${t.sponsorAdi} · ${sure(t.atMs)}`);
    if (t.durum === 'kabul' && !t.yatirimGeldi && gun(t.yanitMs || t.atMs) > 14) ekle('YATIRIM_GECIKTI', `${t.sponsorAdi} · ${sure(t.yanitMs || t.atMs)}`);
  }

  for (const [bolum, tur, l] of [['kulup', 'Kulüp', kulupler], ['federasyon', 'Federasyon', federasyonlar], ['federasyon', 'İl temsilcisi', temsilciler]]) {
    const gorulen = new Set();
    for (const k of l) {
      const ad = `${tur}: ${k.ad || kisa(k.id)}`;
      if (k.onayli !== true) { if (gun(k.atMs) > 2) ekle('KURUM_BEKLIYOR', `${ad} · ${sure(k.atMs)}`, bolum); continue; }
      // İl ve dal harfi harfine eşleşir: listede olmayan yazım hiçbir sporcuyu getirmez.
      if (!k.ad || !(tur === 'Federasyon' ? DALLAR.has(k.yer) : ILLER.includes(k.yer))) ekle('KURUM_EKSIK', ad, bolum);
      // Kulüp adıyla, federasyon dalıyla, temsilci iliyle sporcu görür: aynısı iki kez olmamalı.
      const anahtar = sade(tur === 'Kulüp' ? k.ad : k.yer);
      if (anahtar) { if (gorulen.has(anahtar)) ekle('KURUM_AYNI', `${ad} · ${k.yer || ''}`, bolum); gorulen.add(anahtar); }
    }
  }
  const s = { hata: 0, uyari: 1, bilgi: 2 };
  return b.sort((x, y) => s[x.seviye] - s[y.seviye]);
}

/** Denetçiyi bilinen vakalarla sınar: [{ ad, beklenen: [kod], ...girdi }]. Yanlış çıkan vaka adları döner. */
export const denetciSina = (denetci, vakalar, ek = {}) => vakalar.filter(({ ad, beklenen, ...g }) => {
  try { return [...new Set(denetci({ ...ek, ...g }).map((x) => x.kod))].sort().join() !== [...beklenen].sort().join(); } catch { return true; }
}).map((v) => v.ad);

const ONCE = ['VIDEO_COCUK_ACIK', 'YAS_CELISKI', 'SIKAYET_BEKLIYOR', 'TEKLIF_COCUK', 'COCUK_ACIK'];
/** bolumler: [{ ad, ikon, ekran, bulgular: null | [...], okunamadi }] → tek liste, en acil önce. */
export function basDenetle(bolumler, sinavlar = []) {
  const l = bolumler.map((x) => ({ ...x, hata: (x.bulgular || []).filter((b) => b.seviye === 'hata').length, uyari: (x.bulgular || []).filter((b) => b.seviye === 'uyari').length }));
  const bozuk = sinavlar.filter((s) => s.yanlis.length || s.soru === 0);   // sorusu olmayan sınav geçilmiş sayılmaz
  const eksik = l.filter((x) => x.okunamadi), bekleyen = l.length ? l.filter((x) => !x.okunamadi && !x.bulgular) : [1];
  const hata = l.reduce((n, x) => n + x.hata, 0) + bozuk.length, uyari = l.reduce((n, x) => n + x.uyari, 0);
  // Aynı bölümün aynı sorunu tek satırda toplanır; çocuk güvenliği her zaman en üstte.
  const g = new Map();
  for (const x of l) for (const b of x.bulgular || []) if (b.seviye === 'hata') { const k = `${x.ad}|${b.kod}`; g.set(k, { ...b, bolumAdi: x.ad, ekran: x.ekran, yerler: [...(g.get(k)?.yerler || []), b.nerede] }); }
  const isler = [...g.values()].sort((x, y) => ONCE.includes(y.kod) - ONCE.includes(x.kod));
  // Okunamayan ya da bozuk denetçi varken "sorun yok" DENMEZ.
  const durum = bozuk.length ? 'Bir denetçi sınavı geçemedi, sonuçlara güvenme' : hata ? `${hata} sorun var` : eksik.length ? `${eksik.length} bölüm okunamadı` : bekleyen.length ? 'Kontrol ediliyor…' : uyari ? `${uyari} uyarı var` : 'Sorun bulunmadı';
  return { durum, seviye: hata ? 'hata' : eksik.length || uyari ? 'uyari' : bekleyen.length ? 'bekle' : 'iyi', bolumler: [...l].sort((a, b) => b.hata - a.hata || !!b.okunamadi - !!a.okunamadi || b.uyari - a.uyari), isler, bozuk };
}
