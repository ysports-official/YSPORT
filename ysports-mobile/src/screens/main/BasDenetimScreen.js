/** BAŞ DENETÇİ (yönetici) — bütün bölümler tek sayfada: nerede sorun var, ne yapılmalı? */
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import PanelBaslik from '../../components/PanelBaslik';
import { useBasDenetim } from '../../components/BasDenetim';
import { bolumSonucu } from '../../components/DepartmanDugmeleri';
import { Dugme, st } from '../../components/MuhasebeParca';
import { renk } from '../../theme';

const RENK = { hata: renk.hata, uyari: renk.uyari, bilgi: renk.metinIkinci, bekle: renk.metinIkinci, iyi: renk.basari };
const Bulgu = ({ b, bolum }) => (
  <View style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: RENK[b.seviye], paddingLeft: 10 }}>
    <Text style={[st.metin, { fontWeight: '700' }]}>{b.baslik}</Text>
    {bolum && <Text style={st.solgun}>{bolum}</Text>}
    {(b.yerler || [b.nerede]).slice(0, 8).map((y, i) => <Text key={i} style={st.solgun}>{y}</Text>)}
    {b.yerler?.length > 8 && <Text style={st.solgun}>ve {b.yerler.length - 8} tane daha</Text>}
    <Text style={st.metin}>{b.yap}</Text>
  </View>
);

export default function BasDenetimScreen({ navigation }) {
  const d = useBasDenetim();
  const [acik, setAcik] = useState('');
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Baş denetçi" navigation={navigation} />
      <ScrollView contentContainerStyle={st.ic}>
        <View style={st.kart}>
          <Text style={{ color: RENK[d.seviye], fontSize: 20, fontWeight: '800' }}>{d.durum}</Text>
          <Text style={st.solgun}>Denetçiler bu sayfa ve yönetici paneli açılınca çalışır; hiçbir kaydı kendileri değiştirmez.</Text>
        </View>
        {d.isler.length > 0 && <View style={st.kart}>
          <Text style={st.bolum}>Önce bunları çöz</Text>
          {d.isler.slice(0, 20).map((b, i) => <Bulgu key={i} b={b} bolum={b.bolumAdi} />)}
          {d.isler.length > 20 && <Text style={st.solgun}>ve {d.isler.length - 20} tane daha</Text>}
        </View>}
        <View style={st.kart}>
          <Text style={st.bolum}>Bölümler</Text>
          {d.bolumler.map((b) => {
            const [yazi, r] = bolumSonucu(b);
            return (
              <View key={b.ad} style={{ gap: 8 }}>
                <TouchableOpacity style={[st.satir, { minHeight: 44 }]} onPress={() => setAcik(acik === b.ad ? '' : b.ad)} accessibilityState={{ expanded: acik === b.ad }}>
                  <Text style={[st.metin, { flexShrink: 1 }]}><I name={b.ikon} size={16} color={renk.metinIkinci} />  {b.ad}</Text>
                  <Text style={{ color: r, fontSize: 14, fontWeight: '600' }}>{yazi}</Text>
                </TouchableOpacity>
                {acik === b.ad && <>
                  {b.okunamadi && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
                  {b.bulgular && !b.bulgular.length && <Text style={st.solgun}>Kontrol edildi, sorun bulunmadı.</Text>}
                  {(b.bulgular || []).slice(0, 20).map((x, i) => <Bulgu key={i} b={x} />)}
                  {b.ekran && <View style={st.sira}><Dugme yazi={`${b.ad} ekranını aç`} ikincil onPress={() => navigation.navigate(b.ekran)} /></View>}
                </>}
              </View>
            );
          })}
        </View>
        <View style={st.kart}>
          <Text style={st.bolum}>Denetçilerin sınavı</Text>
          <Text style={st.solgun}>Her denetçi önce bilinen hatalarla sınanır. Birini kaçırırsa burada görünür.</Text>
          {d.sinavlar.map((s) => <View key={s.ad} style={st.satir}><Text style={st.metin}>{s.ad}</Text><Text style={{ color: s.yanlis.length ? renk.hata : renk.basari, fontSize: 14 }}>{s.soru - s.yanlis.length} / {s.soru} geçti</Text></View>)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
