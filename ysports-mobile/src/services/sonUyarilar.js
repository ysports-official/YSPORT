/** SON UYARILAR — ekranda görünmeyen hataları bellekte tutar; yalnız kişi "Hata bildir"e basınca e-posta taslağına eklenir. Hiçbir yere kendiliğinden gitmez. */
const liste = [];
/** E-posta, hesap kimliği ve bağlantı bildirime girmez. */
export const temizle = (t) => String(t).replace(/https?:\/\/\S+/g, '[bağlantı]').replace(/\S+@\S+/g, '[e-posta]').replace(/\+?\d[\d ]{8,}\d/g, '[numara]').replace(/\b[A-Za-z0-9_-]{20,}\b/g, '[kimlik]').slice(0, 160);
export function uyariEkle(parcalar, an = new Date()) {
  const m = temizle(parcalar.map((x) => x?.message || (typeof x === 'string' ? x : '')).filter(Boolean).join(' '));
  if (!m || /deprecated/i.test(m) || liste.some((x) => x.endsWith(m))) return;
  liste.push(`${String(an.getHours()).padStart(2, '0')}:${String(an.getMinutes()).padStart(2, '0')} ${m}`);
  if (liste.length > 5) liste.shift();
}
export const sonUyarilar = () => [...liste];
/** Uygulama açılırken bir kez: console.warn ve console.error'ı dinler, davranışlarını değiştirmez. */
export function uyarilariDinle(k = console) {
  if (k.__dinleniyor) return;
  k.__dinleniyor = true;
  for (const ad of ['warn', 'error']) { const asil = k[ad]; k[ad] = (...a) => { try { uyariEkle(a); } catch {} asil.apply(k, a); }; }
}
