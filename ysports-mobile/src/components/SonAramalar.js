/**
 * SON ARAMALAR — Instagram/TikTok arama sayfası gibi: kutu boşken son aramalar çip olarak çıkar,
 * tek tek × ile silinir, "Temizle" hepsini siler. Yalnız bu cihazda (AsyncStorage) tutulur.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ikon from '../theme/Ikon';
import { renk } from '../theme';
import { aramaEkle } from '../services/aramaGecmisi';

export function useSonAramalar(anahtar) {
  const k = `ysports.sonArama.${anahtar}`;
  const [liste, setListe] = useState([]);
  useEffect(() => { AsyncStorage.getItem(k).then((v) => setListe(JSON.parse(v || '[]'))).catch(() => {}); }, [k]);
  const yaz = useCallback((l) => { setListe(l); AsyncStorage.setItem(k, JSON.stringify(l)).catch(() => {}); }, [k]);
  return {
    liste,
    ekle: (q) => yaz(aramaEkle(liste, q)),
    sil: (q) => yaz(liste.filter((x) => x !== q)),
    temizle: () => yaz([]),
  };
}

export default function SonAramalar({ arama, onSec }) {
  if (!arama.liste.length) return null;
  return (
    <View style={st.kap}>
      <View style={st.ust}>
        <Text style={st.baslik}>Son aramalar</Text>
        <TouchableOpacity onPress={arama.temizle} hitSlop={8}><Text style={st.temizle}>Temizle</Text></TouchableOpacity>
      </View>
      <View style={st.cipler}>
        {arama.liste.map((q) => (
          <View key={q} style={st.cip}>
            <TouchableOpacity onPress={() => onSec(q)} style={st.cipSol}>
              <Ikon ad="bekle" boyut={14} renkli={renk.metinSolgun} />
              <Text style={st.cipYazi} numberOfLines={1}>{q}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => arama.sil(q)} hitSlop={8} accessibilityLabel={`${q} aramasını sil`}>
              <Ikon ad="kapat" boyut={14} renkli={renk.metinSolgun} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  kap: { paddingHorizontal: 16, paddingBottom: 8 },
  ust: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  baslik: { color: renk.metin, fontSize: 14, fontWeight: '800' },
  temizle: { color: renk.vurgu, fontSize: 13, fontWeight: '700' },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: renk.yuzey, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7, maxWidth: '100%' },
  cipSol: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  cipYazi: { color: renk.metinIkinci, fontSize: 13 },
});
