/** Yönetici panelindeki denetim düğmeleri: panel açılınca bütün denetçiler kendiliğinden çalışır, sonucu burada yazar. */
import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { useBasDenetim } from './BasDenetim';
import { renk } from '../theme';

const RENK = { hata: renk.hata, uyari: renk.uyari, bekle: renk.metinIkinci, iyi: renk.basari };
export const bolumSonucu = (b) => (b.okunamadi ? ['Okunamadı', renk.uyari] : !b.bulgular ? ['Kontrol ediliyor…', renk.metinIkinci]
  : b.hata ? [`${b.hata} sorun${b.uyari ? `, ${b.uyari} uyarı` : ''}`, renk.hata] : b.uyari ? [`${b.uyari} uyarı`, renk.uyari] : ['Sorun bulunmadı', renk.basari]);

export default function DepartmanDugmeleri({ navigation, stil, yaziStil }) {
  const d = useBasDenetim();
  const dugme = (ad, ikon, yazi, r, ekran) => (
    <TouchableOpacity key={ad} style={stil} onPress={() => navigation.navigate(ekran)}>
      <Text style={yaziStil}><I name={ikon} size={14} color={renk.metinIkinci} /> {ad}: <Text style={{ color: r }}>{yazi}</Text></Text>
    </TouchableOpacity>
  );
  return <>
    {dugme('Baş denetçi', 'shield-check-outline', d.durum, RENK[d.seviye], 'BasDenetim')}
    {['Muhasebe', 'Hukuk', 'Ajanlar', 'Büyüme', 'Sponsor bulma', 'Federasyon ilişkileri', 'İl temsilcisi desteği'].map((ad) => { const b = d.bolumler.find((x) => x.ad === ad); return dugme(ad, b.ikon, ...bolumSonucu(b), b.ekran); })}
  </>;
}
