import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { sadelestir } from '../services/aramaGecmisi';
import { SPORTS_CATALOG } from '../data/sportsCatalog';
import { renk } from '../theme';
import Ikon from '../theme/Ikon';

/** Aranabilir branş listesi. */
export default function DalListesi({ secili, onSec }) {
  const [ara, setAra] = useState('');
  return (
    <>
      <TextInput style={st.ara} placeholder="Branş ara" placeholderTextColor={renk.metinSolgun} value={ara} onChangeText={setAra} />
      <FlatList data={SPORTS_CATALOG.filter((s) => sadelestir(s.name).includes(sadelestir(ara).trim()))} keyExtractor={(s) => String(s.id)} keyboardShouldPersistTaps="handled" initialNumToRender={16}
        ListEmptyComponent={<Text style={st.bos}>Bu adla branş yok.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={st.satir} onPress={() => onSec(item.name)}>
            <Text style={st.ad}>{item.name}</Text>
            {item.name === secili && <Ikon ad="onay" boyut={20} renkli={renk.vurgu} />}
          </TouchableOpacity>
        )} />
    </>
  );
}

const st = StyleSheet.create({
  ara: { backgroundColor: renk.yuzey, color: renk.metin, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, marginHorizontal: 16, marginBottom: 8 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  ad: { color: renk.metin, fontSize: 15 },
  bos: { color: renk.metinIkinci, fontSize: 15, textAlign: 'center' },
});
