/**
 * Sponsorun kaydettiği sporcular — yalnız bu cihazda (AsyncStorage).
 * Sunucuya yazılmaz: sporcu hakkında yeni bir kişisel veri kaydı açılmasın.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const ANAHTAR = 'ysports.sponsor.kaydedilen';

export async function kaydedilenler() {
  try { return JSON.parse((await AsyncStorage.getItem(ANAHTAR)) || '[]'); } catch { return []; }
}

export async function kaydetDegistir(id) {
  const l = await kaydedilenler();
  const yeni = l.includes(id) ? l.filter((x) => x !== id) : [...l, id];
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeni));
  return yeni;
}
