// Onay karar mantığı — Firebase'e bağımlı değil, bu yüzden node ile test edilebilir.
import { gerekenBelgeler } from '../data/legalTexts.js';  // .js uzantisi: Metro da node de cozebilsin (test)

/**
 * Kayıtlı onaylara bakıp hangi belgelerin eksik/eskimiş olduğunu döner.
 * Sürüm eşleşmiyorsa onay YOK sayılır — metin değişmiş demektir.
 */
export function eksikHesapla(kayitli, rol) {
  const k = kayitli || {};
  return gerekenBelgeler(rol).filter(b => k[b.anahtar]?.surum !== b.surum);
}

/* ═══════════════════════════════════════════════════════════════════════
   VELİ ONAYI — SÜRE KURALLARI
   Tek kaynak: aşağıdaki iki sabit. Hem istemci hem firestore.rules aynı
   sayıyı kullanır; rules dosyasında da bu sabitler yorumla işaretlidir.
   ═══════════════════════════════════════════════════════════════════════ */

/** Onay anahtarının geçerlilik süresi. Dolduktan sonra jeton REDDEDİLİR. */
export const JETON_GECERLILIK_SAAT = 72;

/**
 * Veli onayını verdikten sonra hiçbir gerekçe göstermeden geri alabileceği
 * süre. KVKK açık rızada "her zaman geri alınabilir"dir; bu pencere yalnızca
 * TEK DOKUNUŞLA, kimlik doğrulamasına gerek kalmadan cayma hakkıdır.
 */
export const CAYMA_SURESI_SAAT = 24;

const SAAT_MS = 60 * 60 * 1000;
export const JETON_GECERLILIK_MS = JETON_GECERLILIK_SAAT * SAAT_MS;
export const CAYMA_SURESI_MS = CAYMA_SURESI_SAAT * SAAT_MS;

/** Onay kanıtının hangi kanaldan alındığı. Şimdilik tek kanal var. */
export const ONAY_KANALI = 'veli_uygulama_ici';

/**
 * E-posta adresini KARŞILAŞTIRMA için sadeleştirir.
 * Gmail'de `ad+etiket@gmail.com` ile `ad@gmail.com` AYNI kutuya düşer ve
 * noktalar yok sayılır; bu yüzden düz metin karşılaştırması yetmez.
 */
export function epostaSadelestir(deger) {
  const s = String(deger ?? '').trim().toLowerCase();
  const [kullanici, alan] = s.split('@');
  if (!kullanici || !alan) return s;
  let k = kullanici.split('+')[0];                 // +etiket kısmını at
  if (/^(gmail|googlemail)\.com$/.test(alan)) {
    k = k.replace(/\./g, '');                      // Gmail noktayı yok sayar
  }
  return `${k}@${alan}`;
}

/**
 * Veli e-postası, sporcunun kendi adresinden GERÇEKTEN farklı mı?
 *
 * Onayı yalnız bu adresin doğrulanmış sahibi verebilir; çocuk kendi adresini
 * yazarsa onayı kendine verirdi.
 * SINIR: çocuk bambaşka bir kutu da açabilir; bunu e-posta ile anlamak mümkün değil.
 *
 * @returns {{ok: true} | {ok: false, hata: string}}
 */
export function veliEpostasiAyriMi(veliEposta, sporcuEposta) {
  const veli = String(veliEposta ?? '').trim();
  if (!veli.includes('@') || veli.length < 5) {
    return { ok: false, hata: 'Geçerli bir veli e-posta adresi girin.' };
  }
  // Sporcunun adresi bilinmiyorsa karşılaştırılamaz; akışı engelleme.
  const sporcu = String(sporcuEposta ?? '').trim();
  if (!sporcu) return { ok: true };

  if (epostaSadelestir(veli) === epostaSadelestir(sporcu)) {
    return {
      ok: false,
      hata: 'Veli e-postası kendi adresinle aynı olamaz — onayı velinin '
          + 'kendisi vermelidir.',
    };
  }
  return { ok: true };
}

/**
 * Firestore Timestamp | Date | ISO dizge | milisaniye → milisaniye.
 * Çözemezse null döner (uydurma tarih üretmez).
 */
export function zamanaCevir(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.getTime();
  if (typeof v.toMillis === 'function') {          // Firestore Timestamp
    try { return v.toMillis(); } catch (_) { return null; }
  }
  if (typeof v.seconds === 'number') return v.seconds * 1000;   // düz nesne hali
  if (typeof v === 'string') {
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : t;
  }
  return null;
}

/**
 * Jetonun son kullanma anı (ms).
 * expiresAt yazılıysa o; yoksa createdAt + 72 saat; ikisi de yoksa null.
 * (null = "bilinmiyor" → jeton GEÇERSİZ sayılır, açık uçlu bırakılmaz.)
 */
export function jetonBitisZamani(kayit) {
  const k = kayit || {};
  const acik = zamanaCevir(k.expiresAt);
  if (acik !== null) return acik;
  const olusma = zamanaCevir(k.createdAt);
  return olusma === null ? null : olusma + JETON_GECERLILIK_MS;
}

/**
 * Onay anahtarı şu an kullanılabilir mi?
 * @returns {{gecerli: boolean, sebep: string, kalanMs: number}}
 *   sebep: gecerli | kayit_yok | suresi_doldu | zaten_onayli | geri_alindi | tarih_yok
 */
export function jetonDurumu(kayit, simdiMs = Date.now()) {
  if (!kayit) return { gecerli: false, sebep: 'kayit_yok', kalanMs: 0 };
  if (kayit.status === 'approved') return { gecerli: false, sebep: 'zaten_onayli', kalanMs: 0 };
  if (kayit.status === 'revoked')  return { gecerli: false, sebep: 'geri_alindi', kalanMs: 0 };

  const bitis = jetonBitisZamani(kayit);
  if (bitis === null) return { gecerli: false, sebep: 'tarih_yok', kalanMs: 0 };
  if (simdiMs >= bitis) return { gecerli: false, sebep: 'suresi_doldu', kalanMs: 0 };

  return { gecerli: true, sebep: 'gecerli', kalanMs: bitis - simdiMs };
}

/** Çocuk başına en son istek kalır (yenilenen isteklerin eskisi elenir), yeni olan üstte. */
export function sonOnaylar(kayitlar) {
  const an = (k) => zamanaCevir(k.createdAt) ?? 0;
  const son = new Map();
  for (const k of [...kayitlar].sort((a, b) => an(a) - an(b))) son.set(k.uid, k);
  return [...son.values()].sort((a, b) => an(b) - an(a));
}

/**
 * Onay verildikten sonraki 24 saatlik cayma penceresi hâlâ açık mı?
 * @returns {{acik: boolean, kalanMs: number, bitisMs: number|null}}
 */
export function caymaDurumu(kayit, simdiMs = Date.now()) {
  const kapali = { acik: false, kalanMs: 0, bitisMs: null };
  if (!kayit || kayit.status !== 'approved') return kapali;

  const onay = zamanaCevir(kayit.approvedAt);
  if (onay === null) return kapali;                 // zaman yoksa pencere açılmaz

  const bitis = onay + CAYMA_SURESI_MS;
  if (simdiMs >= bitis) return { acik: false, kalanMs: 0, bitisMs: bitis };
  return { acik: true, kalanMs: bitis - simdiMs, bitisMs: bitis };
}

/** Kalan süreyi "2 gün 3 saat" / "45 dakika" biçiminde yazar. */
export function kalanSureMetni(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return 'süresi doldu';
  const dk = Math.floor(ms / 60000);
  if (dk < 60) return `${dk} dakika`;
  const saat = Math.floor(dk / 60);
  if (saat < 24) return `${saat} saat`;
  const gun = Math.floor(saat / 24);
  const kalanSaat = saat % 24;
  return kalanSaat ? `${gun} gün ${kalanSaat} saat` : `${gun} gün`;
}

/**
 * DENETLENEBİLİR ONAY KANITI.
 *
 * Ne saklanır: onay anı (sunucu saati çağıran tarafından eklenir), onaylanan
 * her metnin anahtarı + içerik özeti (sürüm), jeton kimliği, kanal, kural sürümü.
 * Ne SAKLANMAZ: IP adresi, cihaz parmak izi, konum. KVKK veri minimizasyonu —
 * kanıt için gerekli olan "hangi metin, ne zaman"dır; kim olduğu zaten
 * parentName/uid alanlarında var.
 *
 * Rol tanınmıyorsa veya rolün sözleşmesi yoksa HATA verir. Sporcu sözleşmesine
 * geri düşmek yanlış metni kanıt olarak kaydetmek demektir.
 */
export function onayKaniti({ token, rol, kanal = ONAY_KANALI }) {
  if (!token) throw new Error('Kanıt kaydı için onay anahtarı gerekli.');
  const belgeler = gerekenBelgeler(rol);
  if (!belgeler.some(b => b.anahtar === 'sozlesme')) {
    throw new Error(`'${rol}' rolü için sözleşme metni tanımlı değil; onay kanıtı yazılamaz.`);
  }
  const metinSurumleri = {};
  for (const b of belgeler) metinSurumleri[b.anahtar] = b.surum;

  return {
    jetonKimligi: token,
    rol,
    kanal,
    metinSurumleri,
    kuralSurumu: `jeton${JETON_GECERLILIK_SAAT}s-cayma${CAYMA_SURESI_SAAT}s`,
    // onaySunucuZamani çağıran tarafta serverTimestamp() ile eklenir —
    // saf fonksiyon Firebase'e bağımlı olmasın diye burada üretilmez.
  };
}

/**
 * Yöneticinin hukuk ekranı için onay özeti (hukukOzet/{uid}). Yönetici users kaydını OKUYAMAZ;
 * ad, e-posta, tam doğum tarihi ve sağlık bilgisi bilerek burada yok. Kural, alanların users kaydıyla aynı olmasını şart koşar.
 */
export const onayOzeti = (p) => ({
  rol: p.role || '',
  cocuk: p.isMinor !== false,
  onay: p.consentStatus || '',
  dogumYili: String(p.birthDate || '').slice(0, 4),
  sozlesme: p.consents?.sozlesme?.surum || '',
  aydinlatma: p.consents?.aydinlatma?.surum || '',
});
