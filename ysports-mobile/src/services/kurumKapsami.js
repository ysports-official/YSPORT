/**
 * KURUM KAPSAMI — onaylı kurum yalnız kendi sporcusunu görür (firestore.rules → kapsamda()).
 * Kural sorguda da aynı şartı ister: süzgeçsiz sorgu reddedilir. SAF dosya, node ile test edilir.
 */
export const KAPSAM = Object.freeze({
  kulup:      { kol: 'kulupler',       alan: 'kulupAdi', sporcu: ['kulup'],       ad: 'kulüp adını' },
  federasyon: { kol: 'federasyonlar',  alan: 'sporDali', sporcu: ['sporDali'],    ad: 'spor dalını' },
  temsilci:   { kol: 'ilTemsilcileri', alan: 'il',       sporcu: ['sehir', 'il'], ad: 'görev ilini' },
});

/** Sporcu sorgusuna eklenecek [alan, değer] çiftleri; her biri ayrı sorgudur. Yetki yoksa boş. */
export function kapsamSuzgeci(role, kurum) {
  const k = KAPSAM[role], deger = k && kurum?.[k.alan];
  return kurum?.onayli === true && deger ? k.sporcu.map((a) => [a, deger]) : [];
}

/** Yönetici kararı bekleyen kurum. Görevini bırakan ya da onayı bilerek kaldırılan hesap bekleyen iş sayılmaz. */
export const onayBekliyorMu = (k) => k.onayli !== true && !k.onayKaldirildi && !(k.gorevBirakti && !k.il);

/** Kapsamı belirleyen alan değişiyorsa onay düşer; kural `onayli: false` yazılmasını şart koşar. */
export function onayDuser(role, eski, yeni) {
  const { alan } = KAPSAM[role];
  return eski?.onayli === true && (eski[alan] || '') !== (yeni[alan] || '');
}
