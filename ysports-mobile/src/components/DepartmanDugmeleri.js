/** Yönetici panelindeki Muhasebe, Hukuk ve Ajanlar düğmeleri: panel açılınca üç denetçi kendiliğinden çalışır, sonucu burada yazar. */
import React, { useMemo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { denetle } from '../services/denetimAjani';
import { hukukDenetle } from '../services/hukukAjani';
import { ajanDenetle } from '../services/ajanDenetimi';
import { useAjanlar } from './AjanParca';
import { bugun, useMuhasebe } from './MuhasebeParca';
import { EK, useHukuk } from './HukukParca';
import { renk } from '../theme';

const sonuc = (hata, l) => {
  if (hata) return ['Okunamadı', renk.uyari];
  if (!l) return ['Kontrol ediliyor…', renk.metinIkinci];
  const n = l.filter((b) => b.seviye === 'hata').length, u = l.filter((b) => b.seviye === 'uyari').length;
  return n ? [`${n} sorun${u ? `, ${u} uyarı` : ''}`, renk.hata] : u ? [`${u} uyarı`, renk.uyari] : ['Sorun bulunmadı', renk.basari];
};

export default function DepartmanDugmeleri({ navigation, stil, yaziStil }) {
  const m = useMuhasebe(), h = useHukuk(), a = useAjanlar();
  const ml = useMemo(() => m.veri && denetle({ ...m.veri, bugun: bugun() }), [m.veri]);
  const hl = useMemo(() => h.veri && hukukDenetle({ ...h.veri, ...EK, bugun: bugun() }), [h.veri]);
  const al = useMemo(() => a.veri && ajanDenetle(a.veri), [a.veri]);
  return [['Muhasebe', 'calculator-variant-outline', sonuc(m.hata, ml)], ['Hukuk', 'scale-balance', sonuc(h.hata, hl)], ['Ajanlar', 'robot-outline', sonuc(a.hata, al)]].map(([ad, ikon, [yazi, r]]) => (
    <TouchableOpacity key={ad} style={stil} onPress={() => navigation.navigate(ad)}>
      <Text style={yaziStil}><I name={ikon} size={14} color={renk.metinIkinci} /> {ad}: <Text style={{ color: r }}>{yazi}</Text></Text>
    </TouchableOpacity>
  ));
}
