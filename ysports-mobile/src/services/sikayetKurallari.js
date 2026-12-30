/** Şikâyet kuyruğunun saf kuralları. Süre sözü sözleşme m.8.5'ten: ModerasyonService bunu dışa verir. */
export const SIKAYET_INCELEME_SAAT = 48;
const SAAT = 3600000;

/** Çocuk güvenliği önce, sonra en eski. */
export const sikayetSirala = (l) => [...l].sort((a, b) => (b.sebep === 'cocuk_guvenligi') - (a.sebep === 'cocuk_guvenligi') || a.ms - b.ms);

export function sikayetSuresi(ms, simdi = Date.now()) {
  const kalan = SIKAYET_INCELEME_SAAT - (simdi - ms) / SAAT;
  return kalan > 0 ? { gecti: false, yazi: `Karar için ${Math.ceil(kalan)} saat kaldı` } : { gecti: true, yazi: `Süre ${Math.floor(-kalan)} saat önce doldu` };
}
