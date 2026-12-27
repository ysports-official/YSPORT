/** Büyüme ekranının ve yönetici panelinin ortak verisi. Haftada bir sayıları saklar; tahmin bu geçmişten çıkar. */
import { useEffect, useMemo, useRef } from 'react';
import { doc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { say } from '../services/buyumeAjani';
import { haftaBasi } from '../services/kocAjani';
import { useAcikSporcular } from './HukukParca';
import { bugun, paketYaz, useKoleksiyonlar } from './MuhasebeParca';

export function useBuyume() {
  const { v, hata } = useKoleksiyonlar(['hukukOzet', 'sponsorTercihleri', 'kocOzet', 'buyumeHafta']);
  const { liste, hata: listeHata } = useAcikSporcular();
  const veri = useMemo(() => v && liste && {
    ozetler: v.hukukOzet.map((o) => ({ ...o, atMs: o.at?.toMillis?.() || Date.now() })),
    sporcular: liste, tercihler: v.sponsorTercihleri, kocler: v.kocOzet, haftalar: v.buyumeHafta, hafta: haftaBasi(bugun()),
  }, [v, liste]);
  const yazildi = useRef(false);
  useEffect(() => {
    if (!veri || yazildi.current) return;
    yazildi.current = true;
    const s = say(veri), eski = veri.haftalar.find((h) => h.id === veri.hafta);
    if (!eski || Object.keys(s).some((k) => s[k] !== eski[k])) paketYaz([[doc(db, 'buyumeHafta', veri.hafta), s]]);
  }, [veri]);
  return { veri, hata: hata || listeHata };
}
