/** AI ölçüm kaydının saf kuralları: sayfadan gelen veriyi süzme ve kendi geçmişiyle karşılaştırma. */
import { HAREKETLER, DAL_HAREKET } from '../data/aiHareketler.js';

const sayi = (v, enAz = -1e4, enCok = 1e4) => (typeof v === 'number' && Number.isFinite(v) && v >= enAz && v <= enCok ? v : null);

/** Yalnız beklenen alanları alır; geçersiz ölçümde null döner. */
export function seansiDogrula(ham) {
  if (!ham || typeof ham !== 'object' || ham.gecerli !== true || !Object.hasOwn(HAREKETLER, ham.hareket)) return null;
  const metrikler = {}, adlar = {};
  for (const m of (Array.isArray(ham.metrikler) ? ham.metrikler : []).slice(0, 20)) {
    if (typeof m?.k === 'string' && /^[a-z][a-z0-9_]{0,19}$/i.test(m.k) && sayi(m.deger) !== null) {
      metrikler[m.k] = m.deger;
      adlar[m.k] = [String(m.ad || m.k).slice(0, 40), String(m.birim || '').slice(0, 20)];
    }
  }
  if (!Object.keys(metrikler).length) return null;
  const k = ham.kalite || {};
  return {
    hareket: ham.hareket,
    sporAdi: Object.hasOwn(DAL_HAREKET, ham.sporAdi) ? ham.sporAdi : null,
    metrikler,
    adlar,   // grafikte görünen ad ve birim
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

/** Kayıtları hareket başına zaman serilerine çevirir; en son ölçülen hareket önce. */
export function aiSerileri(kayitlar) {
  const grup = new Map();
  for (const k of kayitlar) if (k.metrikler && Object.hasOwn(HAREKETLER, k.hareket)) grup.set(k.hareket, [...(grup.get(k.hareket) || []), k]);
  return [...grup].map(([hareket, liste]) => {
    const o = oncekiler(liste), son = o[0], ad = Object.assign({}, ...liste.map((k) => k.adlar));
    const anahtar = Object.keys(son.metrikler).sort((a, b) => (b === 'tekrar') - (a === 'tekrar') || (b === 'sure') - (a === 'sure'));
    return {
      hareket, ad: HAREKETLER[hareket].ad, t: son.t, adet: o.length,
      seriler: anahtar.map((m) => ({
        id: m, label: ad[m]?.[0] || (m === 'tekrar' ? 'Tekrar' : m), birim: ad[m]?.[1] || '', yon: null,
        noktalar: o.map((x) => ({ t: x.t, deger: kiyasla(x, son.kareHizi)[m] })).filter((n) => typeof n.deger === 'number').reverse(),
      })),
    };
  }).sort((a, b) => b.t - a.t);
}

/** Fark metni. İyi/kötü demez: açının ya da temponun büyümesi her harekette iyi değildir. */
export function farkYaz(deger, onceki) {
  if (typeof onceki !== 'number' || typeof deger !== 'number') return null;
  const f = +(deger - onceki).toFixed(2);
  return f === 0 ? 'geçen seferle aynı' : `geçen sefer ${String(onceki).replace('.', ',')} (${f > 0 ? '+' : '−'}${String(Math.abs(f)).replace('.', ',')})`;
}
