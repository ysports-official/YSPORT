/** Sponsor bulma ekranının ve yönetici panelinin ortak verisi. */
import { useMemo } from 'react';
import { useAcikSporcular } from './HukukParca';
import { useKoleksiyonlar } from './MuhasebeParca';

export function useSponsorEkibi() {
  const { v, hata } = useKoleksiyonlar(['sponsorAdaylari']), { liste, hata: h2 } = useAcikSporcular();
  return { veri: useMemo(() => v && liste && { adaylar: v.sponsorAdaylari, sporcular: liste }, [v, liste]), hata: hata || h2 };
}
