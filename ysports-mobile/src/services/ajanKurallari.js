/**
 * OTOMASYON AJANLARI — tek kişinin şirketi yönetmesi için. SAF fonksiyonlar.
 *
 * Hiçbir ajan kendi başına dışarıya iş YAPMAZ: her biri `ajanOnerileri` koleksiyonuna "bekliyor"
 * durumunda bir ÖNERİ yazar; yönetici Ajan onayı ekranında onaylar ya da reddeder.
 * Para hareketi, sözleşme, hukuk ve pay oranı kararı hiçbir ajanda yoktur.
 *
 *  kayit     — eksik profil ve bekleyen veli onayı için hatırlatma taslağı
 *  temsilci  — il temsilcisine görev (onay bekleyen sporcu, 30 gündür ölçümsüz sporcu)
 *  destek    — soruya SSS'den taslak cevap; emin değilse "yöneticiye sor"
 *  sponsor   — sponsora uygun sporcu listesiyle teklif TASLAĞI (görünürlük sponsorGorunum.js)
 *  muhasebe  — ödemelerin belirlenen paylara göre raporu; para hareketi yapmaz
 *
 * functions/ajanKurallari.js bu dosyanın BİREBİR kopyasıdır (sunucuKopyalari.test.mjs).
 */
import { sponsoraGorunurMu, sponsorProfili } from './sponsorGorunum.js';

const GUN = 864e5;
const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) || 0 : 0);
const adi = (s) => s?.fullName || [s?.ad, s?.soyad].filter(Boolean).join(' ') || 'İsimsiz';

/** Her öneri aynı biçimde. anahtar: aynı öneri her gün yeniden yazılmasın (belge kimliği). */
export const oneri = (ajan, anahtar, baslik, metin, veri = {}) => ({ ajan, anahtar: `${ajan}_${anahtar}`.replace(/[^\w-]/g, '_').slice(0, 140), baslik, metin, veri, durum: 'bekliyor' });

/** Yaşı bilinmeyen de çocuk sayılır; veli onayı gelmeden ölçüm istenmez. */
const onayli = (s) => s.isMinor === false || s.consentStatus === 'approved';

/* ─── KAYIT ─── */
export function kayitAjani(sporcular, simdi = Date.now()) {
  const l = [];
  for (const [id, s] of sporcular) {
    const kayit = ms(s.createdAt), yas = simdi - kayit;   // tarihi okunamayan kayıt da hatırlatılır
    // Onayını geri alan ya da reddeden veliye yeniden yazılmaz.
    if (!onayli(s) && (!s.consentStatus || s.consentStatus === 'pending') && yas > 3 * GUN) {
      l.push(oneri('kayit', `veli_${id}`, `${adi(s)}: veli onayı ${kayit ? `${Math.floor(yas / GUN)} gündür` : 'hâlâ'} bekliyor`,
        'Taslak (veliye): Merhaba, çocuğunuzun Y SPORTS kaydı onayınızı bekliyor. Uygulamayı indirip girişte "Veliyim" seçeneğiyle, kayıtta yazılan e-postayla girerek onaylayabilirsiniz. Onay vermezseniz profil kimseye görünmez.', { sporcu: id, kanal: 'veli_eposta' }));
    }
    const eksik = ['sporDali', 'sehir'].filter((a) => !String(s[a] || '').trim());
    if (eksik.length && yas > 1 * GUN) {
      l.push(oneri('kayit', `eksik_${id}`, `${adi(s)}: profil eksik (${eksik.join(', ')})`,
        'Taslak (sporcuya): Profilini tamamla; branş ve il olmadan kulüpler seni bulamaz.', { sporcu: id, eksik, kanal: 'uygulama_bildirimi' }));
    }
  }
  return l;
}

/* ─── TEMSİLCİ ─── */
/** adaylar: pendingAthletes — kulübün eklediği, temsilcinin kararını bekleyen sporcular. Eski kayıtta `durum` yok. */
export function temsilciAjani(temsilciler, sporcular, sonOlcum = {}, simdi = Date.now(), adaylar = []) {
  const l = [];
  for (const [tid, t] of temsilciler) {
    if (t.onayli !== true || !t.il) continue;
    const ilde = sporcular.filter(([, s]) => s.sehir === t.il || s.il === t.il);   // kural da iki alana bakar (kapsamda)
    const bekleyen = [...ilde.filter(([, s]) => s.onayDurumu === 'bekliyor'), ...adaylar.filter(([, a]) => a.il === t.il && (!a.durum || a.durum === 'bekliyor'))];
    const olcumsuz = ilde.filter(([id, s]) => onayli(s) && simdi - (sonOlcum[id] || 0) > 30 * GUN);
    if (!bekleyen.length && !olcumsuz.length) continue;
    const gorevler = [
      ...bekleyen.slice(0, 10).map(([id, s]) => ({ sporcu: id, is: `${adi(s)} kaydını onayla ya da reddet` })),
      ...olcumsuz.slice(0, 10).map(([id, s]) => ({ sporcu: id, is: `${adi(s)} için saha testi yap (30 gündür ölçüm yok)` })),
    ];
    l.push(oneri('temsilci', `${tid}_${new Date(simdi).toISOString().slice(0, 10)}`, `${t.il} temsilcisine ${gorevler.length} görev`,
      `Onaylarsan ${t.fullName || 'temsilci'} uygulamada görev listesini ve hatırlatmayı görür.`, { temsilci: tid, gorevler }));
  }
  return l;
}

/* ─── DESTEK ─── Bilmediğini uydurmaz: eşleşme zayıfsa yöneticiye sorar. */
export const SSS = Object.freeze([
  { anahtar: ['veli', 'onay', 'çocuk', 'cocuk'], cevap: '18 yaş altı sporcunun profili veli onayı gelene kadar kimseye görünmez. Velin uygulamayı kendi telefonuna indirir, girişte "Veliyim, çocuğumun hesabını onaylayacağım"ı seçer ve kayıtta yazılan e-postayla girip onaylar.' },
  { anahtar: ['sil', 'hesap', 'hesab', 'kapat'], gerek: /(^| )(hesap|hesab|üyeli)[^ ]*( [^ ]+)* (sil|kapat)(?!ah)/, cevap: 'Hesabını Bana Özel menüsündeki Hesabımı Sil sayfasından silebilirsin. Silinen veriler geri gelmez.' },
  { anahtar: ['video', 'yükle', 'yukle'], cevap: 'Video Medya ekranından yüklenir. Açık profilde video herkese görünür; 18 yaş altında veli onayı gerekir.' },
  { anahtar: ['ölçüm', 'olcum', 'sprint', 'sıçrama', 'sicrama'], cevap: 'AI ölç ekranında Futbol → sprint ya da sıçrama seç. Telefon sabit, tüm vücut görünür, ışık yeterli olmalı; kontrol listesi yeşile dönünce ölçüm başlar.' },
  { anahtar: ['şifre', 'sifre', 'giriş', 'giris'], cevap: 'Giriş ekranında "Şifremi unuttum" ile e-postana sıfırlama bağlantısı gelir. Şifreni kimseyle paylaşma; Y SPORTS şifre sormaz.' },
]);
const kelimeler = (x) => String(x || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/).filter(Boolean);
const YONETICIYE = ['para', 'ödeme', 'odeme', 'iade', 'sözleşme', 'sozlesme', 'avukat', 'dava', 'şikayet', 'şikâyet', 'sikayet', 'taciz', 'kvkk',
  'tl', 'ücret', 'ucret', 'vergi', 'fatura', 'sponsor', 'komisyon', 'tehdit', 'istismar', 'intihar', 'zarar', 'polis', 'mesaj', 'çalın', 'calin',
  'sakat', 'ağrı', 'agri', 'yaralan', 'ilaç', 'ilac', 'doping', 'kilo', 'zayıfla', 'zayifla', 'hasta', 'doktor', 'takviye', 'kreatin', 'protein', 'vitamin', 'vurdu', 'dövdü', 'dovdu', 'şiddet', 'siddet', 'korkuyor', 'lira'];
export function destekAjani(id, soru) {
  const k = kelimeler(soru);
  const hassas = k.some((w) => YONETICIYE.some((y) => w.startsWith(y)));
  const metin = k.join(' ');
  const puanli = SSS.filter((s) => !s.gerek || s.gerek.test(metin)).map((s) => ({ s, p: s.anahtar.filter((a) => k.some((w) => w.startsWith(a))).length })).sort((a, b) => b.p - a.p);
  const en = puanli[0];
  if (hassas || !en || en.p < 1 || (puanli[1] && puanli[1].p === en.p)) {
    return oneri('destek', id, 'Destek: yöneticinin cevabı gerekli', `Soru: "${String(soru).slice(0, 300)}". Ajan cevap bilmiyor${hassas ? ' (para, hukuk, sağlık, güvenlik ya da şikâyet konusu)' : ''}; cevabı sen yaz.`, { soru: id, yoneticiyeSor: true, taslak: '' });
  }
  return oneri('destek', id, 'Destek: taslak cevap hazır', `Soru: "${String(soru).slice(0, 300)}"`, { soru: id, yoneticiyeSor: false, taslak: en.s.cevap });
}

/* ─── SPONSOR EŞLEŞTİRME ─── Teklif yalnız TASLAK; gönderen yönetici. */
const dilsiz = (x) => String(x || '').toLocaleLowerCase('tr').trim();
const icinde = (l, x) => (l || []).some((y) => dilsiz(y) === dilsiz(x));
export const tercihVar = (t) => !!(t?.branslar?.length || t?.iller?.length || t?.istenmeyenBranslar?.length);
/** Yazılan her tercih tutmalı: branş yazıldıysa branş, il yazıldıysa il. Hiç tercih yoksa eşleşme yok. */
export const tercihineUygun = (t, s) => tercihVar(t) && !!s?.sporDali && !icinde(t.istenmeyenBranslar, s.sporDali)
  && (!t.branslar?.length || icinde(t.branslar, s.sporDali)) && (!t.iller?.length || icinde(t.iller, s.sehir));
export function sponsorAjani(sponsorlar, sporcular, enCok = 5) {
  const l = [];
  for (const [sid, sp] of sponsorlar) {
    if (sp.onayli === false) continue;
    const aday = sporcular.filter(([, s]) => sponsoraGorunurMu(s) && tercihineUygun(sp, s))
      .map(([id, s]) => ({ p: sponsorProfili(id, s) }))
      .sort((a, b) => a.p.ad.localeCompare(b.p.ad, 'tr')).slice(0, enCok);
    if (!aday.length) continue;
    l.push(oneri('sponsor', `${sid}_${aday.map((x) => x.p.id).join('_')}`, `${sp.firmaAdi || 'Sponsor'} için ${aday.length} sporcu`,
      'Teklif TASLAĞI. Tutar ve koşulları sen belirlersin; onaylamadan sponsora ya da sporcuya hiçbir şey gitmez.',
      { sponsor: sid, sporcular: aday.map((x) => ({ id: x.p.id, ad: x.p.ad, sporDali: x.p.sporDali, sehir: x.p.sehir, yasGrubu: x.p.yasGrubu })) }));
  }
  return l;
}

/* ─── MUHASEBE / PAY RAPORU ─── Karar 28.12.2026 (son): 75/10/5/5/5. Rapordur; para hareketi yok.
 * DİKKAT: sözleşme metinleri hâlâ 80/12/5/3 ve federasyonsuz; yayından önce metinler değişmeli. */
export const PAY_ORANLARI = Object.freeze({ sporcu: 75, platform: 10, kulup: 5, federasyon: 5, temsilci: 5 });
/** Kulüp ya da temsilci yoksa payı sporcuya geçer; yuvarlama artığı da sporcunundur. Federasyon payı her zaman ayrılır. */
export function payHesapla(tutarKurus, var_) {
  const p = {}; let diger = 0;
  for (const a of ['platform', 'kulup', 'federasyon', 'temsilci']) {
    p[a] = a === 'platform' || a === 'federasyon' || var_[a] ? Math.floor((tutarKurus * PAY_ORANLARI[a]) / 100) : 0;
    diger += p[a];
  }
  return { sporcu: tutarKurus - diger, ...p };
}
export function muhasebeAjani(odemeler, donem) {
  const satir = odemeler.filter(([, o]) => Number.isInteger(o.tutarKurus) && o.tutarKurus > 0)
    .map(([id, o]) => ({ odeme: id, tutarKurus: o.tutarKurus, paylar: payHesapla(o.tutarKurus, { kulup: !!o.kulupUid, temsilci: !!o.temsilciUid }) }));
  if (!satir.length) return [];
  const paylar = {};
  for (const r of satir) for (const [a, k] of Object.entries(r.paylar)) paylar[a] = (paylar[a] || 0) + k;
  return [oneri('muhasebe', `rapor_${donem}`, `${donem} pay raporu: ${satir.length} ödeme`,
    'Yalnız rapor. Para hareketi yapılmadı. Tutarlar brüttür; vergi dahil değildir. Onay yalnız "okudum" demektir.',
    { donem, toplamKurus: satir.reduce((t, r) => t + r.tutarKurus, 0), paylar, satir: satir.slice(0, 200) })];
}

/** Yönetici kararı: yalnız durum ve not değişir; öneri içeriği değiştirilemez. */
export function karar(o, onay, not = '') {
  if (!o || o.durum !== 'bekliyor') return null;
  return { durum: onay ? 'onaylandi' : 'reddedildi', yoneticiNotu: String(not).slice(0, 2000) };
}
