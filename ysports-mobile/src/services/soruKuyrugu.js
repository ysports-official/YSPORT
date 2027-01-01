/**
 * SORU KUYRUĞU — saatlik eğitimin bulduğu eksikler (scripts/saatlikEgitim.mjs). SAF fonksiyonlar; uygulama kullanmaz.
 * Kuyruk kendini boşaltır: artık doğru cevaplanan soru düşer, yer kalmazsa en eski "emin değil" düşer.
 * Kanun değişikliği her zaman yazılır ve kendiliğinden asla düşmez.
 */
import { sade } from './cevapAjani.js';

export const SINIR = 600;
const ONEM = { emin_degil: 0, yanlis: 1 };   // mevzuat bu listede yok: düşürülemez

/** sor(x) → bugünkü cevabın kimliği; sorulamayan kayıt için undefined. */
export const kuyrukTemizle = (kuyruk, gecildi, sor) => {
  const gec = new Set(gecildi.map(sade));
  return kuyruk.filter((x) => x.tur === 'mevzuat' || (!gec.has(sade(x.soru)) && sor(x) !== x.beklenen));
};

/** Yeni liste döner; eklenmediyse aynı liste. gecildi: bakılıp "eksik değil" denen sorular. */
export function kuyrukEkle(kuyruk, gecildi, yeni, sinir = SINIR) {
  const s = sade(yeni.soru);
  if (kuyruk.some((x) => sade(x.soru) === s)) return kuyruk;
  if (yeni.tur !== 'mevzuat' && gecildi.some((g) => sade(g) === s)) return kuyruk;
  const l = [...kuyruk, yeni];
  if (l.length <= sinir) return l;
  let at = -1;
  l.forEach((x, i) => { if (x.tur in ONEM && (at < 0 || ONEM[x.tur] < ONEM[l[at].tur])) at = i; });   // en önemsizin en eskisi
  if (at < 0) return l;   // hepsi kanun değişikliğiyse sınır aşılır, hiçbiri kaybolmaz
  return l.filter((_, i) => i !== at);
}
