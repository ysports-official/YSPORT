/** Son aramalar listesine ekle: boş/çok kısa olanı alma, tekrarı başa taşı (büyük-küçük harf farkı yok), en çok 8. */
export function aramaEkle(liste, q, azami = 8) {
  const t = String(q || '').trim();
  if (t.length < 2) return liste;
  const k = t.toLocaleLowerCase('tr-TR');
  return [t, ...liste.filter((x) => x.toLocaleLowerCase('tr-TR') !== k)].slice(0, azami);
}

/** Aramada Türkçe harf farkını yok say: "yuzme" → "Yüzme", "IZMIR" → "İzmir". */
export function sadelestir(s) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u' };
  return String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]|i̇/g, (c) => tr[c] || c);
}
