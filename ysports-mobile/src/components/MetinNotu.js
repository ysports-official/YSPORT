/** Güncellenen sözleşmenin üstündeki not; metin güncelse hiçbir şey çizmez. */
import React from 'react';
import { Text, View } from 'react-native';
import { guncelleniyor, METIN_NOTU } from '../services/metinDurumu';
import { renk } from '../theme';

export default function MetinNotu({ belge }) {
  if (!guncelleniyor(belge)) return null;
  return (
    <View style={{ backgroundColor: renk.uyariSis, borderRadius: 12, padding: 14, marginVertical: 12 }}>
      <Text style={{ color: renk.uyari, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{METIN_NOTU}</Text>
    </View>
  );
}
