import { imzaliMi } from './imzaKurallari.js';
import { sadelestir } from './aramaGecmisi.js';

/**
 * Bildirim merkezi — "Sistem" bölümü kullanıcının KENDİ verisinden hesaplanır.
 * Sunucuda kişiye özel bildirim kaydı yok (Cloud Functions yok); uydurma bildirim gösterilmez.
 * Her öğe: { id, ikon, baslik, alt, onem: 'uyari'|'bilgi'|'tamam', hedef: { ekran, params } }
 */
export function sistemBildirimleri({ role, user = {}, sporcu = {}, videolar = [], belgeler = [], teklifler = [] }) {
  const l = [];
  if (user.isMinor !== false && role === 'sporcu') {
    const d = user.consentStatus;
    if (d === 'approved') l.push({ id: 'veli', ikon: 'onay', baslik: 'Velin onay verdi', alt: 'Profilin sponsorlara görünebilir', onem: 'tamam' });
    else l.push({ id: 'veli', ikon: 'kilit', baslik: d === 'revoked' ? 'Veli onayı geri alındı' : 'Veli onayı bekleniyor',
      alt: 'Onay gelene kadar profilin herkese kapalı', onem: 'uyari' });
  }
  for (const b of belgeler) {
    const k = user.imzalar?.[b.anahtar];
    if (!k) l.push({ id: 'imza-' + b.anahtar, ikon: 'sozlesme', baslik: `${b.baslik} imzanı bekliyor`, alt: 'Oku ve imzala', onem: 'uyari',
      hedef: { ekran: 'SozlesmeImza', params: { anahtar: b.anahtar } } });
    else if (!imzaliMi(k, b)) l.push({ id: 'imza-' + b.anahtar, ikon: 'sozlesme', baslik: k.surum === b.surum ? `${b.baslik}: imzanı yenile` : `${b.baslik} güncellendi`, alt: k.surum === b.surum ? 'Yeni imza doğrulama kodu taşıyor' : 'Yeni metni oku, yeniden imzala', onem: 'uyari',
      hedef: { ekran: 'SozlesmeImza', params: { anahtar: b.anahtar } } });
  }
  if (role === 'sporcu') {
    for (const t of teklifler) l.push({ id: 't-' + t.id, ikon: 'sozlesme', teklif: t, ...teklifYazi(t, user.isMinor === false) });
    const eksik = [!(sporcu.fotoUrl || user.photoURL) && 'fotoğraf', !(sporcu.sporDali || user.sport) && 'branş',
      !(sporcu.sehir || user.city) && 'il', !sporcu.sporcuNotu && 'not'].filter(Boolean);
    if (eksik.length) l.push({ id: 'kart', ikon: 'sporcu', baslik: 'Sporcu kartın eksik', alt: `${eksik.join(', ')} ekle`, onem: 'bilgi',
      hedef: { ekran: 'SporcuKart' } });
    for (const v of videolar) {
      const ad = v.title || v.baslik || 'Videon';
      if (v.reviewStatus === 'approved') l.push({ id: 'v-' + v.id, ikon: 'onay', baslik: `"${ad}" onaylandı`, alt: 'Akışta ve kartında görünüyor', onem: 'tamam' });
      else if (v.reviewStatus === 'rejected') l.push({ id: 'v-' + v.id, ikon: 'uyari', baslik: `"${ad}" yayınlanmadı`, alt: 'İnceleme sonucu: uygun bulunmadı', onem: 'uyari',
        hedef: { ekran: 'MediaCenter' } });
      else if (v.visibility === 'public') l.push({ id: 'v-' + v.id, ikon: 'bekle', baslik: `"${ad}" inceleniyor`, alt: 'Onaylanınca herkese görünür', onem: 'bilgi' });
    }
  }
  const sira = { uyari: 0, bilgi: 1, tamam: 2 };
  return l.sort((a, b) => sira[a.onem] - sira[b.onem]);
}

function teklifYazi(t, yetiskin) {
  const ad = t.sponsorAdi || 'Bir sponsor';
  if (t.yatirimGeldi) return { baslik: `${ad} yatırımı geldi`, alt: t.duyuruIzni ? 'Diğer kullanıcılara duyuruldu' : 'Yalnız sen görüyorsun', onem: 'tamam' };
  if (t.durum === 'kabul') return { baslik: `${ad} teklifini kabul ettin`, alt: 'Yatırım bekleniyor', onem: 'bilgi' };
  if (t.durum === 'red') return { baslik: `${ad} teklifini reddettin`, alt: '', onem: 'bilgi' };
  return { baslik: `${ad} sana sponsorluk teklif etti`, onem: 'uyari',
    alt: [t.miktar && `Teklif: ${t.miktar} ₺`, yetiskin ? 'Yanıtlamak için dokun' : '18 yaşından küçükler için kulübün velinle görüşür'].filter(Boolean).join(' · ') };
}

/** Aktivite: başkalarının yeni videoları ve aldıkları sponsorluklar; kendi videosu ve engellenenler çıkar. */
export function aktiviteBildirimleri(kayitlar = [], { uid, engelliler = [] } = {}) {
  return kayitlar
    .filter((b) => (b.tur === 'yeni_video' || b.tur === 'sponsorluk') && b.sporcuUid !== uid && !engelliler.includes(b.sporcuUid))
    .map((b) => ({ id: b.id, tur: b.tur, sporcuAdi: b.sporcuAdi,
      ...(b.tur === 'sponsorluk'
        ? { ikon: 'sozlesme', onem: 'tamam', baslik: `${b.sporcuAdi || 'Bir sporcu'} sponsor desteği aldı`, alt: b.sponsorAdi ? `Sponsor: ${b.sponsorAdi}` : '' }
        : { ikon: 'video', baslik: `${b.sporcuAdi || 'Bir sporcu'} yeni video paylaştı`, alt: b.videoBaslik || '' }),
      ms: b.createdAt?.toMillis?.() ?? b.ms ?? 0 }))
    .sort((a, b) => b.ms - a.ms);
}

/** Kulüp ve il adı elle yazılıyor: "deneme  sk" ile "Deneme SK" aynı sayılır. */
const adAnahtari = (x) => sadelestir(x).replace(/\s+/g, ' ').trim();

/**
 * Sporcuya düşen duyurular: yalnız KENDİ kulübünün, KENDİ ilinin ve KENDİ dalının federasyonunun duyuruları.
 * Dalı yazılmamış eski federasyon duyurusu gösterilmez: kime ait olduğu bilinemez.
 */
export function duyuruBildirimleri(kayitlar = [], { kulup, il, dal } = {}) {
  const k = adAnahtari(kulup); const i = adAnahtari(il); const b = adAnahtari(dal);
  return kayitlar
    .map((d) => {
      const kulupten = !!k && !!d.kulupUid && adAnahtari(d.kulup) === k;
      const ilden = !!i && d.scope === 'il' && adAnahtari(d.il) === i;
      const federasyondan = !!b && !!d.fedUid && adAnahtari(d.sporDali) === b;
      if (!kulupten && !ilden && !federasyondan) return null;
      const metin = d.metin || d.text || '';
      const gonderen = kulupten ? d.kulup : ilden ? `${d.il} il temsilciliği` : d.federasyon || `${d.sporDali} federasyonu`;
      return { id: 'd-' + d.id, ikon: kulupten ? 'kulup' : 'duyuru', baslik: d.baslik || gonderen,
        alt: d.baslik ? `${gonderen}\n${metin}` : metin, tamMetin: true, onem: 'bilgi',
        ms: d.createdAt?.toMillis?.() ?? d.ms ?? 0 };
    })
    .filter((x) => x && x.alt)
    .sort((a, b) => b.ms - a.ms);
}
