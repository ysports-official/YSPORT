/** Son aramalar listesine ekle: boş/çok kısa olanı alma, tekrarı başa taşı (büyük-küçük harf farkı yok), en çok 8. */
export function aramaEkle(liste, q, azami = 8) {
  const t = String(q || '').trim();
  if (t.length < 2) return liste;
  const k = t.toLocaleLowerCase('tr-TR');
  return [t, ...liste.filter((x) => x.toLocaleLowerCase('tr-TR') !== k)].slice(0, azami);
}

/** Elle yazılan adı listedeki yazımıyla döndürür: "samsun" → "Samsun". Yoksa ''. */
export function listedenBul(liste, t) {
  const k = sadelestir(t).trim();
  return (k && liste.find((x) => sadelestir(x).trim() === k)) || '';
}

/** Listeye uymayan yazımı düzeltir, boş alanı yedek kayıttan doldurur; tanınmayan yazıya dokunmaz. Yalnız değişecek alanlar döner. */
export function yazimDuzelt(s, yedek, listeler) {
  const y = {};
  for (const [alan, liste] of Object.entries(listeler)) {
    const dogru = listedenBul(liste, String(s?.[alan] || '').trim() ? s[alan] : yedek?.[alan]);
    if (dogru && dogru !== s?.[alan]) y[alan] = dogru;
  }
  return y;
}

/** Aramada Türkçe harf farkını yok say: "yuzme" → "Yüzme", "IZMIR" → "İzmir". */
export function sadelestir(s) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u' };
  return String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]|i̇/g, (c) => tr[c] || c);
}
