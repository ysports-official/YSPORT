/**
 * HUKUK DENETÇİSİ — sözleşme onayları, 18 yaş altı, KVKK başvuruları ve metin tutarlılığı. SAF fonksiyonlar.
 *
 * Hukuki görüş VERMEZ, metin değiştirmez. Her bulgu yazılı bir kuraldır; yeni hata = hukukVakalari.js'e yeni vaka.
 * Kayıtlar (hukukKayitlari) yalnız eklenir: { id, tur: basvuru|sonuc|cevap|metinOnayi|iptal, tarih, ... }
 */
const dur = (m) => { throw new Error(m); };
const gunMu = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t || '') && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t;
const gunEkle = (t, n) => new Date(Date.parse(t) + n * 864e5).toISOString().slice(0, 10);
/** Hafta sonu sayılmaz. Resmî tatiller hesaba katılmaz: son gün gerçekten daha ERKEN çıkabilir, geç çıkmaz. */
export function isGunuEkle(t, n) {
  let g = t;
  while (n > 0) { g = gunEkle(g, 1); if (![0, 6].includes(new Date(g).getUTCDay())) n--; }
  return g;
}

/**
 * Süreler ve dayanakları (28.12.2026'da bakıldı):
 * 30 gün → 6698 m.13/2 ve Aydınlatma Metni m.6 · 5 iş günü → 6698 m.9/5 · veli → Sporcu sözleşmesi m.2.6 ("geri alma anında")
 * 72 saat → Kurul kararı 2019/10. Saat tutulmadığı için güvenli tarafta 2 gün sayılır.
 */
export const KONULAR = Object.freeze({
  bilgi: { ad: 'Bilgi isteme', son: (t) => gunEkle(t, 30) },
  silme: { ad: 'Veri silme', son: (t) => gunEkle(t, 30) },
  duzeltme: { ad: 'Veri düzeltme', son: (t) => gunEkle(t, 30) },
  itiraz: { ad: 'Yapay zekâ ölçümüne itiraz', son: (t) => gunEkle(t, 30) },
  veli: { ad: 'Veli onayını geri alma', son: (t) => t },
  ihlal: { ad: 'Veri ihlali (Kurul\'a bildirim)', son: (t) => gunEkle(t, 2) },
  aktarim: { ad: 'Standart sözleşme (Kurum\'a bildirim)', son: (t) => isGunuEkle(t, 5) },
});

/** Kimlik, hesap, telefon numarası ve e-posta kayda girmez: kayıtlar silinemediği için kişisel veri tutulmaz. */
export const kisiselVeriVar = (m) => /\d[\d ]{8,}\d/.test(m) || /\S+@\S+\.\S+/.test(m) || /\w ?[[(](at|et)[\])] ?\w/i.test(m)
  || /(^|\D)(\+?9?0[ .(-]*)?5\d\d[ .)-]*\d{3}[ .-]*\d\d[ .-]*\d\d(?!\d)/.test(m) || /(^|\D)0[ (]*[2-4]\d\d[ .)-]*\d{3}[ .-]*\d\d[ .-]*\d\d(?!\d)/.test(m);

export function kayitOlustur(v, kayitlar, { metinler, sorular }, bugun) {
  const y = (k, ad, az, cok) => {
    const m = String(v[k] || '').trim().replace(/\s+/g, ' ');
    if (m.length < az) dur(`${ad} yaz.`);
    if (m.length > cok) dur(`${ad} çok uzun.`);
    if (kisiselVeriVar(m)) dur('E-posta, telefon, T.C. ya da hesap numarası yazma. Bu kayıt silinemez.');
    return m;
  };
  if (!gunMu(v.tarih) || v.tarih > bugun) dur('Tarihi 28.12.2026 gibi yaz. İleri tarih girilemez.');
  const canli = gecerli(kayitlar), o = { tur: v.tur, tarih: v.tarih };
  if (v.tur === 'basvuru') {
    if (!Object.hasOwn(KONULAR, v.konu)) dur('Başvurunun konusunu seç.');
    return { ...o, konu: v.konu, not: y('not', 'Kısa not', 3, 300) };
  }
  if (v.tur === 'sonuc') {
    const b = canli.find((k) => k.id === v.hedef && k.tur === 'basvuru') || dur('Başvuru bulunamadı.');
    if (canli.some((k) => k.tur === 'sonuc' && k.hedef === b.id)) dur('Bu başvuru zaten sonuçlandı.');
    if (v.tarih < b.tarih) dur('Sonuç tarihi başvurudan önce olamaz.');
    return { ...o, hedef: b.id, not: y('not', 'Ne yapıldığını', 3, 300) };
  }
  if (v.tur === 'cevap') {
    if (!sorular.some((s) => s.id === v.soru)) dur('Soru bulunamadı.');
    return { ...o, soru: v.soru, kim: y('kim', 'Cevabı verenin adını', 3, 80), not: y('not', 'Cevabı', 2, 1000) };
  }
  if (v.tur === 'metinOnayi') {
    const m = metinler.find((x) => x.belge === v.belge) || dur('Metin bulunamadı.');
    if (m.celiskiler.length) dur('Bu metin uygulamayla çelişiyor. Önce metin düzeltilmeli, sonra onay işlenmeli.');
    return { ...o, belge: m.belge, surum: m.surum, kim: y('kim', 'Avukatın adını', 3, 80) };
  }
  if (v.tur === 'iptal') {
    const h = canli.find((k) => k.id === v.hedef) || dur('Kayıt bulunamadı.');
    if (h.tur === 'basvuru' && canli.some((k) => k.tur === 'sonuc' && k.hedef === h.id)) dur('Önce başvurunun sonucunu iptal et.');
    return { ...o, hedef: h.id };
  }
  return dur('Bilinmeyen kayıt.');
}

/** İptal edilmemiş kayıtlar. */
export function gecerli(kayitlar) {
  const iptal = new Set(kayitlar.filter((k) => k.tur === 'iptal').map((k) => k.hedef));
  return kayitlar.filter((k) => k.tur !== 'iptal' && !iptal.has(k.id));
}
const sade = (m) => String(m).toLocaleLowerCase('tr').replace(/[ışçğüöâîû]/g, (c) => ({ ı: 'i', ş: 's', ç: 'c', ğ: 'g', ü: 'u', ö: 'o', â: 'a', î: 'i', û: 'u' })[c]).replace(/[^a-z0-9]+/g, ' ');
/** Destek sorusu KVKK başvurusuysa konusu, değilse null. Kuşkuluysa başvuru sayılır: fazladan cevap vermek zararsızdır. */
export function kvkkKonusu(soru) {
  const m = sade(soru), kendi = /\b(veri|bilgi|hesab|hesap|profil|foto|goruntu|resim|resm|uyelig|kayd|kayit)/;
  // Sızıntı önce gelir: Kurul'a bildirim süresi en kısa olan odur. İhlal olup olmadığına yönetici bakar.
  if (/\b(veri|bilgi|hesab|hesap|sifre|foto|video)\w*( \w+){0,3} (calin|sizdi|sizmis|sizint|ele gec|hacklen|kirildi|kirilmis)/.test(m) || /\bbiri\w*( \w+){0,2} hesabim\w*( \w+)? (gir|kullan)|\bbaskas\w*( \w+){0,2} hesabim\w*( \w+)? (gir|kullan)/.test(m)
    || /\bbaska(si|sinin| birinin| sporcunun| bir sporcunun| kisinin)( \w+)? (bilgi|veri|hesab|mesaj)\w*( \w+)? gor(uyor|unuyor|dum|undu)/.test(m)) return 'ihlal';
  if (/\b(onay|riza|izin|izn|muvafakat)\w*( \w+)? (geri|iptal|kaldir)|vazgec\w* .*\b(onay|riza)|\b(onay|riza|izin|izn|muvafakat)\w* .*vazgec|\b(onayim|rizam|iznim)\w* cek/.test(m)
    || /\bartik\b.*\b(izin|onay|riza)\w* (vermiyor|vermek istemiyor)|\b(izin|onay|riza)\w* (vermiyor|vermek istemiyor)\w* artik/.test(m)) return 'veli';
  if (/\b(sil(?!ind|inm[iu]s)|kaldir|kapat|yok e[dt])/.test(m) && kendi.test(m)) return 'silme';
  if (/\bunutulma hak|\buyelik\w* (cik|ayril)|\bbeni( \w+)? (sistem|uygulama|liste|kayit)\w* (cikar|sil)|\b(yayindan|internetten|siteden) (kalksin|cek|cikar|kaldir(in|iniz|il|ir m|ma))|\bbana ait\b.*\bsil|\bhicbir sey\w* kalmasin|\b(uyelig|hesab)\w* sonlandir/.test(m)
    || /\b(video|data|adim|ismim|isim|cocugum|kizim|oglum)\w*.*\b(sil|kaldir|cikar|yok ed)(in|iniz|menizi|manizi|ilsin|insin|[ae]?r misin\w*|ir misin\w*)\b/.test(m)) return 'silme';
  if (/itiraz/.test(m) && /olcum|puan|yapay|analiz|sonuc/.test(m)) return 'itiraz';
  if (/\b(olcum|puan|yapay|analiz)/.test(m) && !/\b(hakem|mac|juri)/.test(m) && /kabul etmiyor|haksiz|\b(yeniden|tekrar) (bak|degerlendir|incele)|\binsan\w*( \w+)? (bak|degerlendir|incele)/.test(m)) return 'itiraz';
  if (/duzelt|yanlis|hatali/.test(m) && /\b(kisisel|veri|bilgi|dogum|adim|soyad|ismim|boyum|kilom|cinsiyetim)/.test(m) || /\bsoyad\w* degis/.test(m)) return 'duzeltme';
  if (/\b6698\b|\bhakkimda( \w+)? (ne|neler|hangi|tutulan|topla\w*|sakla\w*|bil\w*)\b|\b(veri|bilgi)lerim\w*( \w+){0,2} (kopya|yurt|sakla|tutul|zarar|tazminat|ucuncu|satt|satil)/.test(m)) return 'bilgi';
  return /kvkk|kisisel veri|hangi (veri|bilgi)|(veri|bilgi)lerim\w* (\w+ )?(iste|gor|ogren|ver|paylas|aktar)/.test(m) ? 'bilgi' : null;
}
/** destek: [{ id, soru, cevaplandi, gun, cevapGun }] — KVKK isteği olanlar kendiliğinden başvuru sayılır, cevaplanınca kapanır. */
export function basvurular(kayitlar, bugun, destek = []) {
  const l = gecerli(kayitlar);
  const gelen = destek.flatMap((d) => { const konu = kvkkKonusu(d.soru); return konu ? [{ id: `destek_${d.id}`, destek: true, konu, tarih: d.gun, not: 'Destek sorusundan geldi', cevap: d.cevaplandi ? { tarih: d.cevapGun || d.gun, not: 'Destekten cevaplandı' } : null }] : []; });
  return [...l.filter((k) => k.tur === 'basvuru'), ...gelen].map((b) => {
    // Konusu ya da tarihi okunamayan başvuru denetimi durdurmaz, bozuk diye gösterilir.
    if (!Object.hasOwn(KONULAR, b.konu) || !gunMu(b.tarih) || b.tarih > bugun) return { ...b, bozuk: true, ad: KONULAR[b.konu]?.ad || 'Konusu okunamayan başvuru', tarih: gunMu(b.tarih) ? b.tarih : bugun, sonGun: bugun, sonuc: b.cevap || l.find((k) => k.tur === 'sonuc' && k.hedef === b.id) || null, gecikti: false };
    const sonuc = b.cevap || l.find((k) => k.tur === 'sonuc' && k.hedef === b.id) || null, sonGun = KONULAR[b.konu].son(b.tarih);
    return { ...b, ad: KONULAR[b.konu].ad, sonGun, sonuc, gecikti: sonuc ? sonuc.tarih > sonGun : sonGun < bugun };
  }).sort((x, y) => !!x.sonuc - !!y.sonuc || x.sonGun.localeCompare(y.sonGun));
}
/** Sorunun son cevabı ya da null. */
export const cevabi = (kayitlar, soruId) => gecerli(kayitlar).filter((k) => k.tur === 'cevap' && k.soru === soruId).sort((a, b) => a.tarih.localeCompare(b.tarih) || (a.sira || 0) - (b.sira || 0)).pop() || null;
export const metinOnayi = (kayitlar, m) => gecerli(kayitlar).find((k) => k.tur === 'metinOnayi' && k.belge === m.belge && k.surum === m.surum) || null;

/**
 * Metinlerin uygulamayla ve birbiriyle çelişkisi.
 * belgeler: { belge: { baslik, surum, metin } } · oranlar: PAY_ORANLARI
 */
export function metinleriOku(belgeler, oranlar) {
  const ADLAR = [['sporcu', /^\**sporcu/i], ['platform', /^\**(platform|y sports)/i], ['kulup', /^\**kulüp/i], ['federasyon', /^\**federasyon/i], ['temsilci', /^\**[iİ]l temsilcisi/i]];
  return Object.entries(belgeler).filter(([, b]) => b).map(([belge, b]) => {
    // '>' ile başlayan satırlar gerekçedir, hüküm değildir (eski hükümleri anlatırlar).
    const hukum = b.metin.split('\n').filter((s) => !s.trimStart().startsWith('>'));
    const celiskiler = [], bulunan = {};
    for (const s of hukum) {
      const h = s.split('|').map((x) => x.trim()), o = h.length === 4 && /^\**%(\d+)\**$/.exec(h[2]), ad = o && ADLAR.find(([, r]) => r.test(h[1]));
      if (ad) bulunan[ad[0]] = Number(o[1]);
    }
    if (Object.keys(bulunan).length) {
      for (const [k, v] of Object.entries(oranlar)) if (bulunan[k] !== v) celiskiler.push(`${k === 'platform' ? 'Y SPORTS' : { sporcu: 'Sporcu', kulup: 'Kulüp', federasyon: 'Federasyon', temsilci: 'İl temsilcisi' }[k]} payı metinde ${bulunan[k] === undefined ? 'yok' : `%${bulunan[k]}`}, uygulamada %${v}`);
    }
    if (oranlar.federasyon > 0 && hukum.some((s) => /federasyon.*pay\s+almaz/i.test(s.replace(/\*/g, '')))) celiskiler.push(`Metin "federasyon pay almaz" diyor, uygulamada %${oranlar.federasyon}`);
    if (belge === 'aydinlatma' && !hukum.some((s) => /başvuru.*30 gün/i.test(s.replace(/\*/g, '')))) celiskiler.push('Başvuruların 30 günde sonuçlanacağı yazmıyor');
    return { belge, baslik: b.baslik, surum: b.surum, celiskiler };
  });
}

/** Avukata ya da müşavire gönderilecek düz metin: cevapsız sorular ve (avukata) metin farkları. */
export function soruDosyasi(kime, { kayitlar, sorular, metinler }) {
  const acik = sorular.filter((s) => s.kime === kime && !cevabi(kayitlar, s.id));
  const fark = kime === 'avukat' ? metinler.filter((m) => m.celiskiler.length) : [];
  return [`Y SPORTS: ${kime === 'avukat' ? 'avukata' : 'mali müşavire'} sorular`,
    ...acik.map((s, i) => `${i + 1}. ${s.soru}${s.once ? ' (Anlaşma imzalamadan önce gerekli.)' : ''}${s.bulgu ? `\nBizim bulduğumuz: ${s.bulgu}` : ''}`),
    ...(fark.length ? ['', 'Metinlerdeki farklar:', ...fark.map((m) => `${m.baslik}\n${m.celiskiler.map((c) => `- ${c}`).join('\n')}`)] : [])].join('\n');
}

export const KURALLAR = Object.freeze({
  COCUK_ACIK: ['hata', '18 yaşından küçük sporcunun profili veli onayı olmadan herkese açık', 'Profili hemen kısıtla ve veli onayını kontrol et.'],
  BASVURU_GECIKTI: ['hata', 'Başvurunun yasal süresi geçti', 'Hemen sonuçlandır ve avukata haber ver.'],
  KAYIT_BOZUK: ['hata', 'Başvuru kaydı okunamıyor', 'Kaydı iptal et, doğru konu ve tarihle yeniden yaz. Süre işlemeye devam eder.'],
  BASVURU_YAKIN: ['uyari', 'Başvurunun son günü yaklaşıyor', 'Son günden önce yazılı cevap ver ve sonucu işle.'],
  DESTEKTE_BASVURU: ['uyari', 'Destekten yeni KVKK başvurusu geldi', 'İsteği yerine getir ve Destek soruları ekranından cevapla. Cevaplayınca kendiliğinden kapanır.'],
  METIN_CELISKI: ['hata', 'Sözleşme metni uygulamayla çelişiyor', 'Avukat onayıyla metni düzelt. O zamana kadar gerçek anlaşma imzalatma.'],
  ANLASMA_ONAYSIZ_METIN: ['hata', 'Avukat onayı olmayan metinle anlaşma kaydedilmiş', 'Avukata göster; gerekirse yeni metinle yeniden imzalat.'],
  METIN_ONAYSIZ: ['uyari', 'Metnin bu sürümünü avukat onaylamadı', 'Avukata gönder; onaylayınca onayı işle.'],
  SORU_BEKLIYOR: ['uyari', 'Anlaşma imzalamadan önce cevaplanması gereken soru var', 'Avukata veya mali müşavire sor, cevabı işle.'],
  ON_SEKIZ: ['uyari', 'Sporcu 18 yaşını doldurdu, hesabı hâlâ çocuk hesabı', 'Sporcunun kendi onayını al. Eski görüntü izinlerini sona erdirme hakkı var.'],
  YAS_CELISKI: ['hata', 'Hesap yetişkin görünüyor, ama doğum tarihi 18 yaşından küçük diyor', 'Doğum tarihini kişiye ve velisine sor. Cevap gelene kadar profili kısıtla.'],
  DOGUM_BOZUK: ['uyari', 'Doğum tarihi gerçek olamaz', 'Doğru tarihi kişiden ya da velisinden öğren.'],
  VELI_GERI_ALDI: ['uyari', 'Veli onayını geri aldı', 'İçeriğin yayından kalktığını kontrol et.'],
  ON_BES_ALTI: ['uyari', '15 yaşından küçük kullanıcı var', 'Avukatın 5651 sayılı Kanun cevabını al. O zamana kadar bu yaşta yeni hesap açılmıyor.'],
  GENC_ACIK: ['uyari', '15-17 yaşındaki sporcunun profili herkese açık', 'Yeni sosyal ağ yönetmeliği bu yaşta gizli hesap istiyor. Avukata sor (a18); cevap gelene kadar yeni profil açma.'],
  YAS_DOGRULAMA: ['uyari', 'Mevcut hesapların yaş doğrulaması için son gün 31.03.2027', 'Avukata Y SPORTS\'un yönetmelik kapsamında olup olmadığını sor. Kapsamdaysa e-Devlet yaş doğrulaması gerekir.'],
  ISLEM_DURDU: ['bilgi', 'Avukat cevabı beklendiği için durdurulan işlem var', 'İlgili avukat sorusunun cevabını al.'],
  ESKI_SURUM: ['bilgi', 'Eski metni onaylamış kullanıcılar var', 'Uygulamayı açınca yeni metin sorulur. Uzun süre açmayanlara haber ver.'],
});
const sira = { hata: 0, uyari: 1, bilgi: 2 };
const goster = (t) => t.split('-').reverse().join('.');
/** dogum: 'YYYY-AA' (gün tutulmaz) ya da yalnız 'YYYY'. 18 KESİN dolmuşsa true. */
const onSekizDoldu = (dogum, bugun) => {
  const [y, a = 13] = String(dogum || '').split('-').map(Number), [by, ba] = bugun.split('-').map(Number);
  return y > 1900 && (by - y) * 12 + ba - a > 216 - (a === 13 ? 1 : 0);
};

/** Ay bilinirse yaş ay üzerinden; yalnız yıl varsa kesin küçükse true. */
const yasAlti = (ay) => (dogum, bugun) => {
  const [y, a = 1] = String(dogum || '').split('-').map(Number), [by, ba] = bugun.split('-').map(Number);
  return y > 1900 && (by - y) * 12 + ba - a < ay;
};
const onBesAlti = yasAlti(180), onSekizAlti = yasAlti(216);

/** izler: [{ ad, sonuc }] · ozetler: [{ id, rol, sozlesme, aydinlatma }] · sporcular: [{ id, ad, isMinor, consentStatus, visibility, dogum }] */
export function hukukDenetle({ kayitlar = [], metinler = [], sorular = [], ozetler = [], sporcular = [], destek = [], anlasmalar = [], izler = [], bugun }) {
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };

  for (const x of basvurular(kayitlar, bugun, destek)) {
    if (x.sonuc) continue;
    if (x.bozuk) { ekle('KAYIT_BOZUK', `${x.ad} · kayıt ${x.id}`); continue; }
    if (x.gecikti) ekle('BASVURU_GECIKTI', `${x.ad} · geliş ${goster(x.tarih)} · son gün ${goster(x.sonGun)}`);
    else if (x.sonGun <= gunEkle(bugun, 7)) ekle('BASVURU_YAKIN', `${x.ad} · son gün ${goster(x.sonGun)}`);
    else if (x.destek) ekle('DESTEKTE_BASVURU', `${x.ad} · geliş ${goster(x.tarih)} · son gün ${goster(x.sonGun)}`);
  }

  for (const k of gecerli(kayitlar)) if (k.tur === 'sonuc' && !kayitlar.some((x) => x.tur === 'basvuru' && x.id === k.hedef)) ekle('KAYIT_BOZUK', `Başvurusu olmayan sonuç · kayıt ${k.id}`);

  for (const s of sporcular) {
    const yil = Number(String(s.dogum || '').split('-')[0]);
    if (s.dogum && !(yil > Number(bugun.slice(0, 4)) - 110 && yil <= Number(bugun.slice(0, 4)))) ekle('DOGUM_BOZUK', s.ad);
    else if (s.isMinor === false && onSekizAlti(s.dogum, bugun)) ekle('YAS_CELISKI', s.ad);
    // Yaşı bilinmeyen kişi çocuk sayılır.
    if (s.isMinor === false) continue;
    if (s.visibility === 'public' && s.consentStatus !== 'approved') ekle('COCUK_ACIK', s.ad);
    if (s.visibility === 'public' && s.consentStatus === 'approved' && !onSekizDoldu(s.dogum, bugun)) ekle('GENC_ACIK', s.ad);
    if (s.consentStatus === 'revoked') ekle('VELI_GERI_ALDI', s.ad);
    if (onSekizDoldu(s.dogum, bugun)) ekle('ON_SEKIZ', s.ad);
  }

  const kucukler = sporcular.filter((s) => s.isMinor !== false && onBesAlti(s.dogum, bugun)).length;
  if (kucukler) ekle('ON_BES_ALTI', `${kucukler} hesap`);
  // Geçici m.1: 100 gün kala başlar; a9 cevaplanınca susar.
  if (ozetler.length && bugun >= '2026-12-21' && !cevabi(kayitlar, 'a9')) ekle('YAS_DOGRULAMA', `${ozetler.length} hesap${bugun > '2027-03-31' ? ' · son gün geçti' : ''}`);
  const duran = new Map();
  for (const i of izler) if (i.sonuc === 'avukat') duran.set(i.ad, (duran.get(i.ad) || 0) + 1);
  for (const [ad, n] of duran) ekle('ISLEM_DURDU', `${ad} · ${n} kez`);

  for (const m of metinler) {
    if (m.celiskiler.length) ekle('METIN_CELISKI', `${m.baslik} · ${m.celiskiler.length} fark`);
    else if (!metinOnayi(kayitlar, m)) ekle('METIN_ONAYSIZ', m.baslik);
    const alan = m.belge === 'aydinlatma' ? 'aydinlatma' : 'sozlesme';
    const eski = ozetler.filter((o) => (alan === 'aydinlatma' || o.rol === m.belge) && o[alan] !== m.surum).length;
    if (m.belge !== 'acik_riza' && eski) ekle('ESKI_SURUM', `${m.baslik} · ${eski} kişi`);
  }
  const onaysiz = metinler.some((m) => ['sporcu', 'sponsor'].includes(m.belge) && !metinOnayi(kayitlar, m));
  if (anlasmalar.length && onaysiz) ekle('ANLASMA_ONAYSIZ_METIN', `${anlasmalar.length} anlaşma`);
  const acik = sorular.filter((s) => s.once && !cevabi(kayitlar, s.id)).length;
  if (acik) ekle('SORU_BEKLIYOR', `${acik} soru`);
  return b.sort((x, y) => sira[x.seviye] - sira[y.seviye]);
}
