/** Alttan açılan koyu eylem menüsü (artı düğmesi). Android'in beyaz uyarı kutusunun yerine. */
import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ikon from '../theme/Ikon';
import { renk } from '../theme';

export default function EylemSayfasi({ acik, baslik, eylemler, onKapat }) {
  const alt = useSafeAreaInsets().bottom;
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={onKapat} statusBarTranslucent>
      <TouchableOpacity style={s.perde} activeOpacity={1} onPress={onKapat} accessibilityLabel="Kapat">
        <View style={[s.sayfa, { paddingBottom: 16 + alt }]} onStartShouldSetResponder={() => true}>
          <View style={s.tutamak} />
          <Text style={s.baslik}>{baslik}</Text>
          {eylemler.map((e) => (
            <TouchableOpacity key={e.baslik} style={s.satir} onPress={() => { onKapat(); e.onPress(); }}>
              <View style={s.daire}><Ikon ad={e.ikon} boyut={24} renkli={renk.metin} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.ad}>{e.baslik}</Text>
                <Text style={s.alt}>{e.alt}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const s = StyleSheet.create({
  perde: { flex: 1, justifyContent: 'flex-end', backgroundColor: renk.perde },
  sayfa: { backgroundColor: renk.yuzey2, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingTop: 8 },
  tutamak: { width: 40, height: 4, borderRadius: 2, backgroundColor: renk.metinSolgun, alignSelf: 'center', marginBottom: 12 },
  baslik: { color: renk.metin, fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  daire: { width: 48, height: 48, borderRadius: 24, backgroundColor: renk.cizgi, alignItems: 'center', justifyContent: 'center' },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
});
