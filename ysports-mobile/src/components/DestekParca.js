/** Federasyon ilişkileri ve il temsilcisi desteği: ekranların ve yönetici panelinin ortak verisi, bulgu listesi. */
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useAjanlar } from './AjanParca';
import { useAcikSporcular } from './HukukParca';
import { st, useKoleksiyonlar } from './MuhasebeParca';
import { renk } from '../theme';

export function useFederasyonlar() {
  const { v, hata } = useKoleksiyonlar(['federasyonIliskileri', 'sponsorTeklifleri']), { liste, hata: h2 } = useAcikSporcular();
  return { veri: useMemo(() => v && liste && { kayitlar: v.federasyonIliskileri, sporcular: liste, teklifDallari: v.sponsorTeklifleri.map((t) => t.sporDali).filter(Boolean) }, [v, liste]), hata: hata || h2 };
}
export function useTemsilciDestek() {
  const { v, hata } = useKoleksiyonlar(['temsilciDestek']), { veri: a, hata: h2 } = useAjanlar(), { liste, hata: h3 } = useAcikSporcular();
  return { veri: useMemo(() => v && a && liste && { kayitlar: v.temsilciDestek, temsilciler: a.temsilciler, kocler: a.kocler, sporcular: liste }, [v, a, liste]), hata: hata || h2 || h3 };
}
const RENK = { hata: renk.hata, uyari: renk.uyari, bilgi: renk.metinIkinci };
export const Bulgular = ({ liste }) => (
  <View style={st.kart}>
    <Text style={st.bolum}>Denetçi</Text>
    {!liste.length && <Text style={st.metin}>Sorun bulunmadı.</Text>}
    {liste.map((b, i) => (
      <View key={i} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: RENK[b.seviye], paddingLeft: 10 }}>
        <Text style={[st.metin, { fontWeight: '700' }]}>{b.baslik}</Text><Text style={st.metin}>{b.nerede}</Text><Text style={st.solgun}>{b.yap}</Text>
      </View>
    ))}
  </View>
);
