/** AI ölçüm kaydının saf kuralları: sayfadan gelen veriyi süzme ve kendi geçmişiyle karşılaştırma. */
import { HAREKETLER, DAL_HAREKET } from '../data/aiHareketler.js';

const sayi = (v, enAz = -1e4, enCok = 1e4) => (typeof v === 'number' && Number.isFinite(v) && v >= enAz && v <= enCok ? v : null);

/** Yalnız beklenen alanları alır; geçersiz ölçümde null döner. */
export function seansiDogrula(ham) {
  if (!ham || typeof ham !== 'object' || ham.gecerli !== true || !Object.hasOwn(HAREKETLER, ham.hareket)) return null;
  const metrikler = {};
  for (const m of (Array.isArray(ham.metrikler) ? ham.metrikler : []).slice(0, 20)) {
    if (typeof m?.k === 'string' && /^[a-z_]{1,20}$/i.test(m.k) && sayi(m.deger) !== null) metrikler[m.k] = m.deger;
  }
  if (!Object.keys(metrikler).length) return null;
  const k = ham.kalite || {};
  return {
    hareket: ham.hareket,
    sporAdi: Object.hasOwn(DAL_HAREKET, ham.sporAdi) ? ham.sporAdi : null,
    metrikler,
    cekim: ham.kaynak === 'video' ? 'video' : 'canli',
    // Kare hızı ve görünürlük ölçümün güvenini belirler; iki ölçüm neden farklı çıktı sorusunun cevabı burada.
    kalite: { sure: sayi(k.sure, 0), kareHizi: sayi(k.kareHizi, 0), gorunurluk: sayi(k.gorunurluk, 0, 100) },
    yontem: 'mediapipe_pose_lite_v1',
  };
}

const ms = (t) => t?.toMillis?.() ?? (typeof t === 'number' ? t : 0);
export const oncekiler = (kayitlar) => kayitlar.filter((k) => k.metrikler).map((k) => ({ t: ms(k.createdAt), metrikler: k.metrikler, kareHizi: k.kalite?.kareHizi })).sort((a, b) => b.t - a.t);

/** Hız endeksi ve havada kalma kare hızına bağlıdır (aynı servis 30 karede 15,7, 18 karede 10,9 çıkar): farklı hızda çekilenler kıyaslanmaz. */
export const kiyasla = (onceki, kareHizi) => (onceki ? Object.fromEntries(Object.entries(onceki.metrikler).filter(([k]) =>
  !/^(hiz|hava|yaklasik)/.test(k) || Math.abs((onceki.kareHizi || 0) - (kareHizi || 0)) <= 3)) : {});

/** Fark metni. İyi/kötü demez: açının ya da temponun büyümesi her harekette iyi değildir. */
export function farkYaz(deger, onceki) {
  if (typeof onceki !== 'number' || typeof deger !== 'number') return null;
  const f = +(deger - onceki).toFixed(2);
  return f === 0 ? 'geçen seferle aynı' : `geçen sefer ${String(onceki).replace('.', ',')} (${f > 0 ? '+' : '−'}${String(Math.abs(f)).replace('.', ',')})`;
}
