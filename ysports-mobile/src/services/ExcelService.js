/** Excel dosyasını kullanıcının seçtiği klasöre yazar. Dosya hiçbir yere yüklenmez. */
import { Directory } from 'expo-file-system';
import { xlsxYap } from './excel';

const TUR = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** @returns dosya adı; kullanıcı klasör seçmezse null */
export async function excelKaydet(ad, sayfalar) {
  let klasor;
  try { klasor = await Directory.pickDirectoryAsync(); } catch (e) { if (/cancel/i.test(`${e.code} ${e.message}`)) return null; throw e; }
  const dosya = klasor.createFile(ad, TUR);
  dosya.write(xlsxYap(sayfalar));
  return ad;
}
