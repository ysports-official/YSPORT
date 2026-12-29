import { renk } from '../../theme';
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, StatusBar, TextInput, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { sporIkonu } from '../../theme/sporIkonu';
import SonAramalar, { useSonAramalar } from '../../components/SonAramalar';
import { sadelestir } from '../../services/aramaGecmisi';

const SPORTS = [
  { id: 1,  name: 'Futbol',           cat: 'Takım' },
  { id: 2,  name: 'Basketbol',         cat: 'Takım' },
  { id: 3,  name: 'Voleybol',          cat: 'Takım' },
  { id: 4,  name: 'Tenis',             cat: 'Bireysel' },
  { id: 5,  name: 'Boks',              cat: 'Dövüş' },
  { id: 6,  name: 'Güreş',             cat: 'Dövüş' },
  { id: 7,  name: 'Yüzme',             cat: 'Bireysel' },
  { id: 8,  name: 'Bisiklet',          cat: 'Bireysel' },
  { id: 9,  name: 'Halter',            cat: 'Bireysel' },
  { id: 10, name: 'Cimnastik',         cat: 'Bireysel' },
  { id: 11, name: 'Su Topu',           cat: 'Takım' },
  { id: 12, name: 'Badminton',         cat: 'Bireysel' },
  { id: 13, name: 'Masa Tenisi',       cat: 'Bireysel' },
  { id: 14, name: 'Judo',              cat: 'Dövüş' },
  { id: 15, name: 'Taekwondo',         cat: 'Dövüş' },
  { id: 16, name: 'Karate',            cat: 'Dövüş' },
  { id: 17, name: 'Okçuluk',           cat: 'Bireysel' },
  { id: 18, name: 'Eskrim',            cat: 'Dövüş' },
  { id: 19, name: 'Bowling',           cat: 'Bireysel' },
  { id: 20, name: 'Golf',              cat: 'Bireysel' },
  { id: 21, name: 'Binicilik',          cat: 'Bireysel' },
  { id: 22, name: 'Kayak',             cat: 'Kış' },
  { id: 23, name: 'Snowboard',         cat: 'Kış' },
  { id: 24, name: 'Kızak',             cat: 'Kış' },
  { id: 25, name: 'Buz Pateni (Sürat)', cat: 'Kış' },
  { id: 26, name: 'Buz Hokeyi',        cat: 'Kış' },
  { id: 27, name: 'Kürek',             cat: 'Su' },
  { id: 28, name: 'Sörf',              cat: 'Su' },
  { id: 29, name: 'Dalış',             cat: 'Su' },
  { id: 30, name: 'Yelken',            cat: 'Su' },
  { id: 31, name: 'Atletizm',          cat: 'Bireysel' },
  { id: 32, name: 'Hentbol',           cat: 'Takım' },
  { id: 33, name: 'Hokey',             cat: 'Takım' },
  { id: 34, name: 'Kriket',            cat: 'Takım' },
  { id: 35, name: 'Frizbi',            cat: 'Takım' },
  { id: 36, name: 'Ragbi',             cat: 'Takım' },
  { id: 37, name: 'Curling',           cat: 'Kış' },
  { id: 38, name: 'Biatlon',           cat: 'Kış' },
  { id: 39, name: 'Vücut Geliştirme', cat: 'Bireysel' },
  { id: 40, name: 'Serbest Güreş',     cat: 'Dövüş' },
  { id: 41, name: 'Grekoromen Güreş',  cat: 'Dövüş' },
  { id: 42, name: 'Kickboks',          cat: 'Dövüş' },
  { id: 43, name: 'MMA',               cat: 'Dövüş' },
  { id: 44, name: 'Tırmanma',          cat: 'Bireysel' },
  { id: 45, name: 'Dağ Bisikleti',     cat: 'Bireysel' },
  { id: 46, name: 'Kano',              cat: 'Su' },
  { id: 47, name: 'Olta Balıkçılığı',  cat: 'Bireysel' },
  { id: 48, name: 'Açık Su Yüzme',     cat: 'Su' },
  { id: 49, name: 'Ritmik Jimnastik',  cat: 'Bireysel' },
  { id: 50, name: 'Trampolin',         cat: 'Bireysel' },
  { id: 51, name: 'Yürüyüş',           cat: 'Bireysel' },
  { id: 52, name: 'Kros',              cat: 'Bireysel' },
  { id: 53, name: 'Atıcılık',          cat: 'Bireysel' },
  { id: 54, name: 'Köy Oyunları',      cat: 'Geleneksel' },
  { id: 55, name: 'Kılıç Oyunları',    cat: 'Geleneksel' },
  { id: 56, name: 'Gösteri Sporları',  cat: 'Diğer' },
  { id: 57, name: 'E-Spor',            cat: 'Dijital' },
  { id: 58, name: 'Satranç',           cat: 'Zihinsel' },
  { id: 59, name: 'Briç',              cat: 'Zihinsel' },
  { id: 60, name: 'Bilardo',           cat: 'Bireysel' },
  { id: 61, name: 'Dart',              cat: 'Bireysel' },
  { id: 62, name: 'Powerlifting',      cat: 'Bireysel' },
  { id: 63, name: 'Parkur',            cat: 'Bireysel' },
  { id: 64, name: 'Triatlon',          cat: 'Bireysel' },

  // ── 4 Eyl 2026: Bakanlığın resmî listesinde federasyonu OLAN ama
  // katalogda karşılığı bulunmayan 11 dal eklendi. Hepsinin federasyon
  // adresi fedcheck.py ile doğrulandı; uydurma dal yok.
  { id: 65, name: 'Dans Sporları',     cat: 'Bireysel' },
  { id: 66, name: 'Halk Oyunları',     cat: 'Takım' },
  { id: 67, name: 'Hava Sporları',     cat: 'Bireysel' },
  { id: 68, name: 'Kaykay',            cat: 'Bireysel' },
  { id: 69, name: 'Modern Pentatlon',  cat: 'Bireysel' },
  { id: 70, name: 'Muay Thai',         cat: 'Dövüş' },
  { id: 71, name: 'Oryantiring',       cat: 'Bireysel' },
  { id: 72, name: 'Otomobil Sporları', cat: 'Bireysel' },
  { id: 73, name: 'Wushu KungFu',      cat: 'Dövüş' },
  { id: 74, name: 'Geleneksel Güreşler', cat: 'Dövüş' },
  { id: 75, name: 'Geleneksel Atlı Sporlar', cat: 'Bireysel' },
  // 21 Ara 2026: Buz Pateni ikiye ayrıldı — sürat (25, derece) ve artistik (76, hakem puanı).
  { id: 76, name: 'Buz Pateni (Artistik)', cat: 'Kış' },
];

const KARE = (Dimensions.get('window').width - 4) / 3;
const CATS = ['Tümü', 'Takım', 'Bireysel', 'Dövüş', 'Kış', 'Su', 'Geleneksel', 'Dijital', 'Zihinsel', 'Diğer'];
const CAT_COLORS = { Takım: renk.vurgu, Bireysel: renk.basari, Dövüş: renk.hata, Kış: renk.camgobegi, Su: renk.vurgu, Geleneksel: renk.uyari, Dijital: renk.mor, Zihinsel: renk.pembe, Diğer: renk.metinSolgun };

export default function SportsScreen({ navigation }) {
  const [search, setSearch]   = useState('');
  const sonAra = useSonAramalar('brans');
  const [cat,    setCat]      = useState('Tümü');

  const filtered = SPORTS.filter(sp =>
    (cat === 'Tümü' || sp.cat === cat) &&
    sadelestir(sp.name).includes(sadelestir(search.trim()))
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <View style={s.topbar}>
        <Text style={s.title}>Spor Dalları</Text>
        <Text style={s.count}>{filtered.length}/{SPORTS.length}</Text>
      </View>

      <View style={s.searchRow}>
      <TextInput
        style={s.search}
        placeholder="Spor dalı ara..."
        placeholderTextColor={renk.metinSolgun}
        value={search}
        onChangeText={setSearch}
        returnKeyType="search"
        onSubmitEditing={() => sonAra.ekle(search)}
      />
      {!!search && (
        <TouchableOpacity style={s.sil} onPress={() => setSearch('')} accessibilityRole="button" accessibilityLabel="Aramayı temizle">
          <MaterialCommunityIcons name="close-circle" size={22} color={renk.metinSolgun} />
        </TouchableOpacity>
      )}
      </View>
      {!search && <SonAramalar arama={sonAra} onSec={setSearch} />}

      {/* Kategori scroll */}
      <FlatList
        horizontal
        style={{ flexGrow: 0, flexShrink: 0 }}
        data={CATS}
        keyExtractor={i => i}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.catBtn, cat === item && { backgroundColor: renk.metin, borderColor: renk.metin }]}
            onPress={() => setCat(item)}
          >
            <Text style={[s.catText, cat === item && { color: renk.zemin }]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      <FlatList keyboardShouldPersistTaps="handled"
        data={filtered}
        keyExtractor={i => String(i.id)}
        numColumns={3}
        contentContainerStyle={s.grid}
        columnWrapperStyle={{ gap: 2 }}
        ListEmptyComponent={
          <View style={s.bos}>
            <Text style={s.catText}>Bu aramaya uyan spor dalı yok.</Text>
            <TouchableOpacity style={s.catBtn} onPress={() => { setSearch(''); setCat('Tümü'); }} accessibilityRole="button">
              <Text style={s.catText}>Bütün dalları göster</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const color = CAT_COLORS[item.cat] || renk.metinSolgun;
          return (
            <TouchableOpacity
              style={s.card}
              activeOpacity={0.8}
              onPress={() => { sonAra.ekle(search); navigation.navigate('SportDetail', { sport: item }); }}
            >
              <View style={[s.cardIcon, { backgroundColor: color + '22' }]}><MaterialCommunityIcons name={sporIkonu(item.name, item.cat)} size={30} color={color} /></View>
              <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: renk.zemin },
  topbar:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  title:       { color: renk.metin, fontSize: 22, fontWeight: '800' },
  count:       { color: renk.metinSolgun, fontSize: 13, fontWeight: '700' },
  searchRow:   { margin: 16, marginBottom: 8, justifyContent: 'center' },
  sil:         { position: 'absolute', right: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  bos:         { alignItems: 'center', gap: 16, padding: 32 },
  search:      { paddingRight: 48, backgroundColor: renk.yuzey, borderRadius: 12, paddingLeft: 14, paddingVertical: 14, color: renk.metin, fontSize: 14, borderWidth: 1, borderColor: renk.cizgi },
  catList:     { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  catBtn:      { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.cizgi },
  catText:     { color: renk.metin, fontSize: 13, fontWeight: '700' },
  grid:        { paddingBottom: 40 },
  card:        { width: KARE, height: KARE, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center', padding: 8, marginBottom: 2 },
  cardIcon:    { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  cardName:    { color: renk.metin, fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
