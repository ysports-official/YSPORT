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
 *  muhasebe  — ödemelerin iki pay seçeneğine göre raporu; karar vermez, para hareketi yapmaz
 *
 * functions/ajanKurallari.js bu dosyanın BİREBİR kopyasıdır (sunucuKopyalari.test.mjs).
 */
import { sponsoraGorunurMu, sponsorProfili } from './sponsorGorunum.js';

const GUN = 864e5;
const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) || 0 : 0);
const adi = (s) => s?.fullName || [s?.ad, s?.soyad].filter(Boolean).join(' ') || 'İsimsiz';

/** Her öneri aynı biçimde. anahtar: aynı öneri her gün yeniden yazılmasın (belge kimliği). */
export const oneri = (ajan, anahtar, baslik, metin, veri = {}) => ({ ajan, anahtar: `${ajan}_${anahtar}`.replace(/[^\w-]/g, '_').slice(0, 140), baslik, metin, veri, durum: 'bekliyor' });

/* ─── KAYIT ─── */
export function kayitAjani(sporcular, simdi = Date.now()) {
  const l = [];
  for (const [id, s] of sporcular) {
    const yas = simdi - ms(s.createdAt);
    if (s.isMinor !== false && s.consentStatus === 'pending' && yas > 3 * GUN) {
      l.push(oneri('kayit', `veli_${id}`, `${adi(s)}: veli onayı ${Math.floor(yas / GUN)} gündür bekliyor`,
        'Taslak (veliye): Merhaba, çocuğunuzun Y SPORTS kaydı onayınızı bekliyor. Onay bağlantısı e-postanızda. Onay vermezseniz profil kimseye görünmez.', { sporcu: id, kanal: 'veli_eposta' }));
    }
    const eksik = ['sporDali', 'sehir'].filter((a) => !s[a]);
    if (eksik.length && yas > 1 * GUN) {
      l.push(oneri('kayit', `eksik_${id}`, `${adi(s)}: profil eksik (${eksik.join(', ')})`,
        'Taslak (sporcuya): Profilini tamamla; branş ve il olmadan kulüpler seni bulamaz.', { sporcu: id, eksik, kanal: 'uygulama_bildirimi' }));
    }
  }
  return l;
}

/* ─── TEMSİLCİ ─── */
export function temsilciAjani(temsilciler, sporcular, sonOlcum = {}, simdi = Date.now()) {
  const l = [];
  for (const [tid, t] of temsilciler) {
    if (t.onayli !== true || !t.il) continue;
    const ilde = sporcular.filter(([, s]) => s.sehir === t.il);
    const bekleyen = ilde.filter(([, s]) => s.onayDurumu === 'bekliyor');
    const olcumsuz = ilde.filter(([id]) => simdi - (sonOlcum[id] || 0) > 30 * GUN);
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
  { anahtar: ['veli', 'onay', 'çocuk', 'cocuk'], cevap: '18 yaş altı sporcunun profili veli onayı gelene kadar kimseye görünmez. Onay bağlantısı veliye e-postayla gider; Ayarlar → Veli onayı ekranından yeniden gönderilebilir.' },
  { anahtar: ['sil', 'hesap', 'kapat'], cevap: 'Hesabını Ayarlar → Hesabı sil ekranından silebilirsin. Silinen veriler geri gelmez.' },
  { anahtar: ['video', 'yükle', 'yukle'], cevap: 'Video Medya ekranından yüklenir. Açık profilde video herkese görünür; 18 yaş altında veli onayı gerekir.' },
  { anahtar: ['ölçüm', 'olcum', 'sprint', 'sıçrama', 'sicrama'], cevap: 'AI ölç ekranında Futbol → sprint ya da sıçrama seç. Telefon sabit, tüm vücut görünür, ışık yeterli olmalı; kontrol listesi yeşile dönünce ölçüm başlar.' },
  { anahtar: ['şifre', 'sifre', 'giriş', 'giris'], cevap: 'Giriş ekranında "Şifremi unuttum" ile e-postana sıfırlama bağlantısı gelir. Şifreni kimseyle paylaşma; Y SPORTS şifre sormaz.' },
]);
const kelimeler = (x) => String(x || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/).filter(Boolean);
const YONETICIYE = ['para', 'ödeme', 'odeme', 'iade', 'sözleşme', 'sozlesme', 'avukat', 'dava', 'şikayet', 'sikayet', 'taciz', 'kvkk'];
export function destekAjani(id, soru) {
  const k = kelimeler(soru);
  const hassas = k.some((w) => YONETICIYE.some((y) => w.startsWith(y)));
  const puanli = SSS.map((s) => ({ s, p: s.anahtar.filter((a) => k.some((w) => w.startsWith(a))).length })).sort((a, b) => b.p - a.p);
  const en = puanli[0];
  if (hassas || !en || en.p < 1 || (puanli[1] && puanli[1].p === en.p)) {
    return oneri('destek', id, 'Destek: yöneticinin cevabı gerekli', `Soru: "${String(soru).slice(0, 300)}". Ajan cevap bilmiyor${hassas ? ' (para/hukuk/şikâyet konusu)' : ''}; cevabı sen yaz.`, { soru: id, yoneticiyeSor: true, taslak: '' });
  }
  return oneri('destek', id, 'Destek: taslak cevap hazır', `Soru: "${String(soru).slice(0, 300)}"`, { soru: id, yoneticiyeSor: false, taslak: en.s.cevap });
}

/* ─── SPONSOR EŞLEŞTİRME ─── Teklif yalnız TASLAK; gönderen yönetici. */
export function sponsorAjani(sponsorlar, sporcular, enCok = 5) {
  const l = [];
  for (const [sid, sp] of sponsorlar) {
    if (sp.onayli === false) continue;
    const branslar = sp.branslar || [], iller = sp.iller || [], istenmeyen = sp.istenmeyenBranslar || [];
    const aday = sporcular.filter(([, s]) => sponsoraGorunurMu(s))
      .map(([id, s]) => ({ p: sponsorProfili(id, s), puan: (branslar.includes(s.sporDali) ? 2 : 0) + (iller.includes(s.sehir) ? 1 : 0) }))
      .filter((x) => x.puan > 0 && !istenmeyen.includes(x.p.sporDali))
      .sort((a, b) => b.puan - a.puan || a.p.ad.localeCompare(b.p.ad, 'tr')).slice(0, enCok);
    if (!aday.length) continue;
    l.push(oneri('sponsor', `${sid}_${aday.map((x) => x.p.id).join('_')}`, `${sp.firmaAdi || 'Sponsor'} için ${aday.length} sporcu`,
      'Teklif TASLAĞI. Tutar ve koşulları sen belirlersin; onaylamadan sponsora ya da sporcuya hiçbir şey gitmez.',
      { sponsor: sid, sporcular: aday.map((x) => ({ id: x.p.id, ad: x.p.ad, sporDali: x.p.sporDali, sehir: x.p.sehir, yasGrubu: x.p.yasGrubu })) }));
  }
  return l;
}

/* ─── MUHASEBE / PAY RAPORU ─── Karar vermez; iki seçeneği yan yana koyar. */
export const PAY_SECENEKLERI = Object.freeze({
  sozlesme: { ad: 'Sözleşme metni (80/12/5/3)', oran: { sporcu: 80, platform: 12, kulup: 5, temsilci: 3 }, eksikSporcuya: ['kulup', 'temsilci'] },
  kod: { ad: 'Uygulama kodu (75/10/5/5/5)', oran: { sporcu: 75, platform: 10, kulup: 5, federasyon: 5, temsilci: 5 }, eksikSporcuya: ['kulup'] },
});
export function payHesapla(tutarKurus, var_, secenek) {
  const { oran, eksikSporcuya } = PAY_SECENEKLERI[secenek];
  const o = { ...oran };
  for (const a of eksikSporcuya) if (o[a] && !var_[a]) { o.sporcu += o[a]; o[a] = 0; }
  const p = {}; let top = 0;
  for (const [a, y] of Object.entries(o)) { p[a] = Math.floor((tutarKurus * y) / 100); top += p[a]; }
  p.platform += tutarKurus - top;
  return p;
}
export function muhasebeAjani(odemeler, donem) {
  const satir = odemeler.filter(([, o]) => Number.isInteger(o.tutarKurus) && o.tutarKurus > 0).map(([id, o]) => {
    const v = { kulup: !!o.kulupUid, temsilci: !!o.temsilciUid, federasyon: !!o.federasyonUid };
    return { odeme: id, tutarKurus: o.tutarKurus, sozlesme: payHesapla(o.tutarKurus, v, 'sozlesme'), kod: payHesapla(o.tutarKurus, v, 'kod') };
  });
  if (!satir.length) return [];
  const topla = (s) => satir.reduce((t, r) => { for (const [a, k] of Object.entries(r[s])) t[a] = (t[a] || 0) + k; return t; }, {});
  const toplam = satir.reduce((t, r) => t + r.tutarKurus, 0);
  return [oneri('muhasebe', `rapor_${donem}`, `${donem} pay raporu: ${satir.length} ödeme`,
    'Yalnız rapor. Para hareketi yapılmadı. Hangi pay oranının geçerli olacağı SENİN kararın; sözleşme ve kod şu an farklı. Onay yalnız "okudum" demektir.',
    { donem, toplamKurus: toplam, sozlesme: topla('sozlesme'), kod: topla('kod'), satir: satir.slice(0, 200), farklar: ['Sözleşmede federasyon payı yok; kodda %5.', 'Sözleşmede temsilci yoksa payı sporcuya geçer; kodda geçmez.'] })];
}

/** Yönetici kararı: yalnız durum ve not değişir; öneri içeriği değiştirilemez. */
export function karar(o, onay, not = '') {
  if (!o || o.durum !== 'bekliyor') return null;
  return { durum: onay ? 'onaylandi' : 'reddedildi', yoneticiNotu: String(not).slice(0, 2000) };
}
