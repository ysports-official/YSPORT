/** Ajanlar ekranının ve yönetici panelinin ortak verisi. */
import { useEffect, useMemo, useRef } from 'react';
import { doc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { durdurulacaklar } from '../services/ajanDenetimi';
import { paketYaz, useKoleksiyonlar } from './MuhasebeParca';

const ms = (t) => t?.toMillis?.() || Date.now();   // sunucu saati henüz gelmediyse: şimdi
export const durumYaz = ({ id, soru, cevap, roller }, durum) => paketYaz([[doc(db, 'ajanBilgi', id), { soru, cevap, roller, durum }]]);

export function useAjanlar() {
  const { v, hata } = useKoleksiyonlar(['ajanBilgi', 'ajanGeri', 'kocOzet', 'ilTemsilcileri', 'destekSorulari']);
  const veri = useMemo(() => v && {
    bilgiler: v.ajanBilgi.map((b) => ({ ...b, atMs: ms(b.at) })),
    geri: v.ajanGeri.map((g) => ({ ...g, atMs: ms(g.at) })),
    kocler: v.kocOzet.map((k) => ({ ...k, atMs: ms(k.at) })),
    temsilciler: v.ilTemsilcileri.map((t) => ({ id: t.id, ad: [t.ad, t.soyad].filter(Boolean).join(' ') || 'Adı yazılmamış', il: t.il || '', onayli: t.onayli === true, onayMs: t.onayTarihi?.toMillis?.() || 0 })),
    destek: v.destekSorulari.map((d) => ({ id: d.id, soru: d.soru, rol: d.rol, cevap: d.cevap, atMs: ms(d.createdAt) })),
  }, [v]);
  // Beğenilmeyen ya da sakıncalı ÖĞRETİLMİŞ cevap kendiliğinden susar; yönetici düzeltip yeniden açar.
  const denendi = useRef(new Set());
  useEffect(() => {
    if (!veri) return;
    for (const b of durdurulacaklar(veri.bilgiler, veri.geri)) if (!denendi.current.has(b.id)) { denendi.current.add(b.id); durumYaz(b, 'kapali'); }
  }, [veri]);
  return { veri, hata };
}
