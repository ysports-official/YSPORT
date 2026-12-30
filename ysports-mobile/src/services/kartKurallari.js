/**
 * Y SPORTS — sporcu kartı kuralları (SAF fonksiyonlar, node --test ile test edilir)
 *
 * Sosyal hesap: sporcu kullanıcı adını yazar (sporcular/{uid}.sosyal).
 * Sahiplik: sporcu hesabının biyografisine `dogrulamaKodu(uid)` yazar,
 * temsilci/yönetici bakıp sporcular/{uid}.sosyalDogrulama.<ag> = true yapar.
 * sosyalDogrulama alanını sporcu kendisi yazamaz (firestore.rules).
 */

export const SOSYAL_AGLAR = Object.freeze([
  { ag: 'instagram', ad: 'Instagram', url: (k) => `https://instagram.com/${k}` },
  { ag: 'facebook',  ad: 'Facebook',  url: (k) => `https://www.facebook.com/${k}` },
  { ag: 'tiktok',    ad: 'TikTok',    url: (k) => `https://www.tiktok.com/@${k}` },
  { ag: 'youtube',   ad: 'YouTube',   url: (k) => `https://youtube.com/@${k}` },
  { ag: 'x',         ad: 'X',         url: (k) => `https://x.com/${k}` },
]);

const ALANLAR = {
  instagram: ['instagram.com', 'www.instagram.com'],
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.com', 'www.fb.com'],
  tiktok: ['tiktok.com', 'www.tiktok.com'],
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com'],
  x: ['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'],
};

/**
 * "@ad", "ad" veya profil linki → temiz kullanıcı adı.
 * @returns {{ok:true, kullanici:string} | {ok:false, hata:string}}
 */
export function kullaniciAdiTemizle(ag, ham) {
  if (!ALANLAR[ag]) return { ok: false, hata: 'Bilinmeyen ağ.' };
  let m = String(ham ?? '').trim();
  if (!m) return { ok: false, hata: 'Boş.' };
  if (/^https?:\/\//i.test(m)) {
    let u;
    try { u = new URL(m); } catch { return { ok: false, hata: 'Bağlantı okunamadı.' }; }
    if (!ALANLAR[ag].includes(u.hostname.toLowerCase())) return { ok: false, hata: 'Bu bağlantı bu ağa ait değil.' };
    const yol = u.pathname.split('/').filter(Boolean);
    m = yol[0] || '';
    if (ag === 'facebook') {   // kullanıcı adı olmayan profil: profile.php?id=… ya da people/Ad/numara
      if (m === 'profile.php') m = u.searchParams.get('id') || '';
      else if (m === 'people') m = yol[2] || '';
      else if (/^(share|sharer|groups|pages|p|watch|reel|events|marketplace|story\.php|photo)$/i.test(m)) return { ok: false, hata: 'Bu bağlantıdan profil bulunamıyor. Facebook kullanıcı adını yaz.' };
    }
  }
  m = m.replace(/^@/, '');
  if (!(ag === 'facebook' ? /^[A-Za-z0-9.]{5,50}$/ : /^[A-Za-z0-9._-]{2,30}$/).test(m)) return { ok: false, hata: 'Kullanıcı adı geçersiz.' };
  return { ok: true, kullanici: m };
}

/** uid'den sabit 6 haneli doğrulama kodu (sunucuya yazmaya gerek yok). */
export function dogrulamaKodu(uid) {
  let h = 2166136261;
  for (const c of String(uid)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return String(h % 1000000).padStart(6, '0');
}

/**
 * Temsilcinin göreceği hesaplar. sosyalDogrulama.<ag>: true onaylı · false bakıldı, kod yok (sporcu yeniden kaydedince
 * silinir) · yok = bekliyor.
 */
export function sosyalListe(sporcular) {
  const bekleyen = [], onayli = [];
  for (const s of sporcular || []) for (const { ag, ad: agAd, url } of SOSYAL_AGLAR) {
    const kullanici = s.sosyal?.[ag], d = s.sosyalDogrulama?.[ag];
    if (!kullanici || d === false) continue;
    (d === true ? onayli : bekleyen).push({ uid: s.id, ad: s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') || 'İsimsiz', ag, agAd, kullanici, url: url(kullanici), kod: dogrulamaKodu(s.id) });
  }
  return { bekleyen, onayli };
}

/** Sporcu kaydedince onayı sıfırlanacak ağlar: hesabı değişenler ve "kod yok" denenler. */
export const sifirlanacakAglar = (eski = {}, yeni = {}, dogru = {}) =>
  Object.keys(dogru).filter((ag) => dogru[ag] === false || (dogru[ag] === true && (eski[ag] || '') !== (yeni[ag] || '')));

/** Kart tamamlanma: foto, video, en az 1 sosyal hesap, branş+il. */
export function kartTamamlanma(k = {}) {
  const adimlar = [
    { ad: 'Kart fotoğrafı', tamam: !!k.fotoUrl },
    { ad: k.sporDali ? 'İl' : k.sehir ? 'Branş' : 'Branş ve il', tamam: !!(k.sporDali && k.sehir) },
    { ad: 'Tanıtım videosu', tamam: !!k.videoVar },
    { ad: 'Sosyal medya hesabı', tamam: Object.values(k.sosyal || {}).some(Boolean) },
  ];
  const yuzde = Math.round((adimlar.filter((a) => a.tamam).length / adimlar.length) * 100);
  return { yuzde, eksik: adimlar.filter((a) => !a.tamam).map((a) => a.ad) };
}

/** 81 il (kayıt ekranı listesi). */
export const ILLER = Object.freeze(['Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya','Ardahan','Artvin','Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Iğdır','Isparta','İstanbul','İzmir','Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kilis','Kırıkkale','Kırklareli','Kırşehir','Kocaeli','Konya','Kütahya','Malatya','Manisa','Mardin','Mersin','Muğla','Muş','Nevşehir','Niğde','Ordu','Osmaniye','Rize','Sakarya','Samsun','Şanlıurfa','Siirt','Sinop','Şırnak','Sivas','Tekirdağ','Tokat','Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak']);
