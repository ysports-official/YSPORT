/**
 * BASİT ELEKTRONİK İMZA — saf kurallar (node ile test edilir).
 *
 * İmza çizgisi SVG yolu olarak tutulur ("M x y L x y ..."), 300x120 kutuda.
 * Güvenli elektronik imza DEĞİLDİR (5070 s. Kanun); sözleşme m.14'teki
 * elektronik onayın görsel karşılığıdır. Yazdırılabilir sayfa site/sozlesme/.
 */
export const SITE = 'https://ysports-31e37.web.app';
/** Belgenin bugünkü sürümü, doğrulanabilir (kodlu) imzayla imzalanmış mı? */
export const imzaliMi = (k, b) => !!k?.kod && !!b && k.surum === b.surum;
export const IMZA_AZAMI = 6000;   // karakter — Firestore ve adres sınırı için

/** Yalnız M/L komutları ve sayılar; sayılar 0-300 / 0-120 kutusuna kırpılır. */
export function imzaYoluTemizle(yol) {
  if (typeof yol !== 'string') return null;
  const parcalar = yol.trim().split(/\s+/);
  const cikti = [];
  for (let i = 0; i < parcalar.length;) {
    const k = parcalar[i];
    if (k !== 'M' && k !== 'L') return null;
    const x = Number(parcalar[i + 1]), y = Number(parcalar[i + 2]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    cikti.push(`${k} ${Math.round(Math.min(300, Math.max(0, x)))} ${Math.round(Math.min(120, Math.max(0, y)))}`);
    i += 3;
  }
  const s = cikti.join(' ');
  // Tek noktalık "imza" imza sayılmaz
  if (cikti.filter((c) => c[0] === 'L').length < 5) return null;
  return s.length <= IMZA_AZAMI ? s : null;
}

const iki = (n) => String(n).padStart(2, '0');
export function tarihMetni(ms) {
  const d = new Date(ms);
  return `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()} ${iki(d.getHours())}:${iki(d.getMinutes())}`;
}

/** Yazdırma sayfasının adresi. Kişisel bilgi # sonrasında: sunucuya gitmez. */
export function yazdirmaAdresi({ anahtar, ad, ms, surum, imza, kod }) {
  const sayfa = `${SITE}/sozlesme/${encodeURIComponent(anahtar)}.html`;
  if (!imza) return sayfa;
  const p = new URLSearchParams({ ad: ad || '', tarih: ms ? tarihMetni(ms) : '', surum: surum || '', imza, ...(kod ? { kod } : {}) });
  return `${sayfa}#${p.toString()}`;
}
