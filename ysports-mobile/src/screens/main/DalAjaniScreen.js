/** SPOR DALI AJANI ekranı. Sohbet kaydedilmez; soru, kişi "Yöneticiye sor"a dokunmadıkça telefondan çıkmaz (services/dalAjani.js). */
import React, { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PanelBaslik from '../../components/PanelBaslik';
import { sporBul } from '../../data/sportsCatalog';
import { dalKonu, ornekSorular } from '../../services/dalAjani';
import { dalSor, dalSorusu } from '../../services/anindaOgrenme';
import useAnindaOgrenme, { soruGonder } from '../../components/useAnindaOgrenme';
import { renk } from '../../theme';

const ILK = 40;   // daha uzun listenin kalanı düğmeyle açılır

export default function DalAjaniScreen({ route, navigation }) {
  const { sporId, role } = route.params || {};
  const s = sporBul(sporId);
  const { ogrenilen, secimler, secti } = useAnindaOgrenme();
  const [sohbet, setSohbet] = useState([]);
  const [soru, setSoru] = useState('');
  const [hepsi, setHepsi] = useState(false);
  const kaydir = useRef(null), sonY = useRef(0);
  const ekle = (metin, c) => setSohbet((l) => [...l, { no: l.length, soru: metin, c }]);
  const sor = () => { const m = soru.trim().slice(0, 500); if (m) { ekle(m, dalSor(sporId, m, role, ogrenilen, secimler)); setSoru(''); } };
  const degis = (no, ek) => setSohbet((l) => l.map((x) => (x.no === no ? { ...x, ...ek } : x)));
  const yoneticiye = async (x) => {
    degis(x.no, { gonderildi: 'gidiyor' });
    try { await soruGonder(dalSorusu(sporId, x.soru), role); degis(x.no, { gonderildi: 'tamam' }); }
    catch { degis(x.no, { gonderildi: null }); Alert.alert('Gönderilemedi', 'Bağlantını kontrol edip yeniden dene.'); }
  };
  const Secenek = ({ l, asil, oneri }) => l.map((o) => (
    <TouchableOpacity key={o.id} style={[st.ornek, o.id === oneri && { backgroundColor: renk.vurgu }]} onPress={() => { if (asil) secti(`dal:${sporId}`, asil, o.id); ekle(o.soru, dalKonu(sporId, o.id)); }}><Text style={st.metin}>{o.soru}</Text></TouchableOpacity>
  ));
  const konular = s ? ornekSorular(sporId) : [];
  if (!s) return <SafeAreaView style={st.kap} edges={['top']}><PanelBaslik baslik="Dal ajanı" navigation={navigation} /><Text style={[st.solgun, { padding: 16 }]}>Bu spor dalı bulunamadı.</Text></SafeAreaView>;
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik={`${s.name} ajanı`} navigation={navigation} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView ref={kaydir} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 12 }}>
          {!sohbet.length && <View style={{ gap: 8 }}><Text style={st.baslik}>Ne öğrenmek istiyorsun?</Text><Secenek l={hepsi ? konular : konular.slice(0, ILK)} />{!hepsi && konular.length > ILK && <TouchableOpacity style={st.btn} onPress={() => setHepsi(true)}><Text style={st.btnYazi}>{`Bütün konular (${konular.length})`}</Text></TouchableOpacity>}</View>}
          {sohbet.map((x) => (
            <View key={x.no} style={{ gap: 8 }} onLayout={(e) => { const { y } = e.nativeEvent.layout; if (x.no === sohbet.length - 1 && y !== sonY.current) { sonY.current = y; kaydir.current?.scrollTo({ y: y - 12, animated: true }); } }}>
              <View style={st.benim}><Text style={st.metin}>{x.soru}</Text></View>
              <View style={[st.kart, x.c.tur === 'acil' && { borderColor: renk.hata }]}>
                <Text style={st.cevap}>{x.c.metin}</Text>
                {!!x.c.kaynak && <Text style={st.solgun}>{`Kaynak: ${x.c.kaynak}, ${x.c.tarih.split('-').reverse().join('.')} tarihinde okundu. Kurallar her sezon değişebilir.`}</Text>}
                {!!x.c.secenek && <Secenek l={x.c.secenek} asil={x.c.genel ? null : x.soru} oneri={x.c.oneri} />}
                {x.c.tur === 'bilmiyor' && role !== 'admin' && (x.gonderildi === 'tamam' ? <Text style={st.solgun}>Yöneticiye gitti. Cevabı Yardımcın sayfasında, Soruların bölümünde görürsün.</Text>
                  : <TouchableOpacity style={st.btn} disabled={!!x.gonderildi} onPress={() => yoneticiye(x)}><Text style={st.btnYazi}>{x.gonderildi ? 'Gönderiliyor…' : 'Yöneticiye sor'}</Text></TouchableOpacity>)}
                {!!x.c.ilgili && <><Text style={st.solgun}>Bunu mu arıyordun?</Text><Secenek l={x.c.ilgili} /></>}
                {!!x.c.git && role !== 'sponsor' && <TouchableOpacity style={st.btn} onPress={() => navigation.navigate(x.c.git.ekran, x.c.git.params)}><Text style={st.btnYazi}>{x.c.git.yazi}</Text></TouchableOpacity>}
                {!!x.c.dal && <TouchableOpacity style={st.btn} onPress={() => navigation.push('DalAjani', { sporId: x.c.dal, role })}><Text style={st.btnYazi}>{`${sporBul(x.c.dal).name} ajanını aç`}</Text></TouchableOpacity>}
                {x.c.tur === 'cevap' && x.no === sohbet.length - 1 && <TouchableOpacity hitSlop={8} onPress={() => ekle('Bunu sormadım', { tur: 'secenek', genel: true, metin: 'Hangisini soruyorsun?', secenek: ornekSorular(sporId).filter((o) => o.id !== x.c.id) })}><Text style={[st.solgun, { textDecorationLine: 'underline' }]}>Bunu sormadım</Text></TouchableOpacity>}
                {(x.c.tur === 'acil' || x.c.tur === 'yonetici') && <TouchableOpacity style={st.btn} onPress={() => navigation.navigate('Destek', { role })}><Text style={st.btnYazi}>Yardımcını aç</Text></TouchableOpacity>}
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={st.alt}>
          <TextInput style={st.inp} multiline autoCorrect={false} maxLength={500} value={soru} onChangeText={setSoru} accessibilityLabel="Sorun" placeholder="Sorunu yaz" placeholderTextColor={renk.metinSolgun} />
          <TouchableOpacity style={[st.gonder, !soru.trim() && { opacity: 0.5 }]} disabled={!soru.trim()} onPress={sor}><Text style={st.btnYazi}>Sor</Text></TouchableOpacity>
        </View>
        <Text style={st.dip}>Cevaplar otomatiktir, sohbet kaydedilmez. Seçtiğin konular yalnız bu telefonda hatırlanır. Sağlık bilgisi yazma.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  baslik: { color: renk.metin, fontSize: 17, fontWeight: '700' },
  metin: { color: renk.metin, fontSize: 15, lineHeight: 21 },
  solgun: { color: renk.metinIkinci, fontSize: 13, flexShrink: 1 },
  cevap: { color: renk.metin, fontSize: 16, lineHeight: 23 },
  benim: { alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: renk.vurguSis, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  kart: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: renk.cizgi, gap: 10 },
  ornek: { backgroundColor: renk.yuzey2, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  btn: { backgroundColor: renk.vurgu, borderRadius: 10, padding: 12, alignItems: 'center' },
  btnYazi: { color: renk.metin, fontWeight: '700', fontSize: 15 },
  alt: { flexDirection: 'row', gap: 8, alignItems: 'flex-end', paddingHorizontal: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: renk.cizgi },
  inp: { flex: 1, minHeight: 46, maxHeight: 120, borderWidth: 1, borderColor: renk.cizgi, borderRadius: 12, color: renk.metin, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, backgroundColor: renk.yuzey },
  gonder: { height: 46, paddingHorizontal: 20, borderRadius: 12, backgroundColor: renk.vurgu, alignItems: 'center', justifyContent: 'center' },
  dip: { color: renk.metinIkinci, fontSize: 12, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 8 },
});
