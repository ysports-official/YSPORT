/**
 * SPORCU LİSTESİ — federasyon, il temsilcisi, kulüp ve yönetici için (21 Ara 2026).
 *
 * Eskiden federasyon panelindeki "Sporcu Listesi Gör" bir pencerede yalnız
 * `ad || displayName || id` gösteriyordu; kayıtlarda ad çoğu zaman `fullName`
 * alanında olduğu için liste çoğunlukla belge kimlikleriyle doluydu, arama ve
 * süzme yoktu, yetki hatası sessizce yutuluyordu.
 *
 * Yetki: onaylı kurum yalnız KENDİ sporcularını görür (kulüp adı, spor dalı, il;
 * bkz. kurumKapsami.js ve firestore.rules → kapsamda). Diğer herkes yalnız herkese
 * açık profilleri görür ve nedeni ekranda yazılır.
 */
import React, { useCallback, useEffect, useState } from 'react';
import SonAramalar, { useSonAramalar } from '../../components/SonAramalar';
import { sadelestir } from '../../services/aramaGecmisi';
import { Share, View, Text, TextInput, SectionList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, query, where, limit, getDocsFromServer } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { KAPSAM, kapsamSuzgeci } from '../../services/kurumKapsami';
import { ilcelereBol } from '../../services/ilceListesi';
import { ilKulupleri } from '../../services/ilKulupleri';
import { SUZGEC } from '../../services/kurumAjani';
import { VELI_MESAJI } from '../../services/buyumeAjani';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const adOf = (v) => v.fullName || [v.ad, v.soyad].filter(Boolean).join(' ') || v.displayName || '';
const kucuk = (t) => sadelestir(t);
const AZAMI = 500;

export default function SporcuListesiScreen({ navigation, route }) {
  const sadeceBekleyen = route?.params?.filtre === 'bekliyor';
  const filtre = route?.params?.filtre, veliSuz = filtre === 'veli', suz = SUZGEC[filtre];
  const role = route?.params?.role;
  const [liste, setListe] = useState(null);
  const [kulupler, setKulupler] = useState([]);   // ilçe başlıkları kulübün ilçesinden gelir
  const [tasti, setTasti] = useState(false);
  const [kisitli, setKisitli] = useState('');
  const [hata, setHata] = useState('');
  const [ara, setAra] = useState('');
  const sonAra = useSonAramalar('sporcu');
  const [yenile, setYenile] = useState(false);

  const yukle = useCallback(async () => {
    setHata('');
    const tabloyaCevir = (docs) => [...new Map(docs.map((d) => [d.id, d])).values()].map((d) => ({ id: d.id, ...d.data() }))
      .filter((v) => !suz || suz[1](v))
      .map((v) => ({
        id: v.id, ad: adOf(v), sporDali: v.sporDali || '', sehir: v.sehir || v.il || '', kulup: v.kulup || '',
        cocuk: v.isMinor !== false, onay: v.consentStatus, onayDurumu: v.onayDurumu, lisansNo: v.lisansNo || '',
        acik: v.visibility === 'public',
      }))
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    const sporcular = collection(db, 'sporcular');
    try {
      const k = KAPSAM[role];
      const kurum = k ? (await getDoc(doc(db, k.kol, auth.currentUser.uid))).data() || {} : {};
      const suzgec = kapsamSuzgeci(role, kurum);
      if (suzgec.length) {
        const s = await Promise.all(suzgec.map(([alan, deger]) => getDocsFromServer(query(sporcular, where(alan, '==', deger),
          ...(sadeceBekleyen ? [where('onayDurumu', '==', 'bekliyor')] : []), limit(AZAMI)))));
        setKulupler(role === 'kulup' ? [kurum] : await ilKulupleri(s.flatMap((x) => x.docs.map((d) => d.data()))).catch(() => []));   // okunamazsa liste yine açılır
        setTasti(s.some((x) => x.size === AZAMI));
        setListe(tabloyaCevir(s.flatMap((x) => x.docs)));
        setKisitli('');
      } else {
        setKisitli(!k ? 'Burada yalnız herkese açık profiller görünür.'
          : kurum.onayli === true ? `Kendi sporcularını görmek için panelinden ${k.ad} gir. Şimdilik yalnız herkese açık profiller görünür.`
            : 'Hesabın henüz yönetici onayı almadı. Onaylanana kadar yalnız herkese açık profilleri görürsün; 18 yaş altı sporcular bu listede yer almaz.');
        setListe(sadeceBekleyen ? [] : tabloyaCevir((await getDocsFromServer(query(sporcular, where('visibility', '==', 'public'), limit(100)))).docs));
      }
    } catch {
      setHata('Liste yüklenemedi. İnternet bağlantını kontrol et.');
      setListe([]);
    }
    setYenile(false);
  }, [sadeceBekleyen, suz, role]);

  useEffect(() => { yukle(); }, [yukle]);

  const a = kucuk(ara.trim());
  const kurumsal = !!KAPSAM[role] && !kisitli;
  const bolumler = (kurumsal ? ilcelereBol(liste || [], kulupler) : [{ baslik: '', data: liste || [] }])
    .map((g) => ({ ...g, data: g.data.filter((s) => !a || [s.ad, s.sporDali, s.sehir, s.kulup, kurumsal ? g.ilce : ''].some((x) => kucuk(x).includes(a))) }))
    .filter((g) => g.data.length);

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={{ width: 36 }} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        <Text style={st.baslik}>{sadeceBekleyen ? 'Onay bekleyen sporcular' : suz ? suz[0] : 'Sporcu listesi'}</Text>
        <Text style={st.sayi}>{liste ? bolumler.reduce((n, g) => n + g.data.length, 0) : ''}</Text>
      </View>
      <TextInput style={st.ara} value={ara} onChangeText={setAra} placeholder={kurumsal ? 'Ad, branş, il, ilçe veya kulüp ara' : 'Ad, branş, il veya kulüp ara'}
        placeholderTextColor={renk.metinSolgun} autoCorrect={false}
        returnKeyType="search" onSubmitEditing={() => sonAra.ekle(ara)} />
      {!ara && <SonAramalar arama={sonAra} onSec={setAra} />}
      {veliSuz && (
        <TouchableOpacity style={st.paylas} onPress={() => Share.share({ message: VELI_MESAJI }).catch(() => {})}>
          <Text style={st.paylasYazi}>Veliye hatırlatma mesajı paylaş</Text>
        </TouchableOpacity>
      )}
      {!!kisitli && <Text style={st.uyari}>{kisitli}</Text>}
      {tasti && <Text style={st.uyari}>Liste çok uzun: yalnız ilk {AZAMI} sporcu görünüyor.</Text>}
      {liste === null ? <ActivityIndicator color={renk.vurgu} style={{ marginTop: 40 }} /> : (
        <SectionList keyboardShouldPersistTaps="handled"
          sections={bolumler}
          renderSectionHeader={({ section: g }) => (g.baslik ? <Text style={st.ilce} accessibilityRole="header">{g.baslik} ({g.data.length})</Text> : null)}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={yenile} onRefresh={() => { setYenile(true); yukle(); }} tintColor={renk.vurgu} />}
          ListEmptyComponent={<Text style={st.bos}>{hata || (ara ? 'Aramana uyan sporcu yok.' : 'Kayıtlı sporcu yok.')}</Text>}
          renderItem={({ item: s }) => (
            <TouchableOpacity style={st.satir} disabled={!kurumsal} accessibilityRole="button" accessibilityLabel={`${s.ad || 'Sporcu'}, yolunu aç`}
              onPress={() => navigation.navigate('SporcuYolu', { sporcuUid: s.id, rol: role })}>
              <View style={st.harfKutu}><Text style={st.harf}>{(s.ad || '?')[0]}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={st.ad} numberOfLines={1}>{s.ad || 'Adı girilmemiş'}</Text>
                <Text style={st.alt} numberOfLines={1}>{[s.sporDali, s.sehir, s.kulup].filter(Boolean).join(' · ') || 'Branş/il eksik'}</Text>
                <View style={st.etiketler}>
                  <Text style={[st.etiket, s.cocuk && st.etiketUyari]}>{s.cocuk ? '18 yaş altı' : '18+'}</Text>
                  {s.cocuk && <Text style={st.etiket}>{s.onay === 'approved' ? 'veli onaylı' : 'veli onayı bekliyor'}</Text>}
                  {s.lisansNo ? <Text style={st.etiket}>lisans {s.lisansNo}</Text> : null}
                  {s.onayDurumu === 'bekliyor' && <Text style={[st.etiket, st.etiketUyari]}>onay bekliyor</Text>}
                  {!s.acik && <Text style={st.etiket}>kısıtlı profil</Text>}
                </View>
              </View>
              {kurumsal && <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />}
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  baslik: { flex: 1, color: renk.metin, fontSize: 18, fontWeight: '800' },
  sayi: { color: renk.metinIkinci, fontWeight: '700' },
  ara: { marginHorizontal: 16, marginBottom: 8, backgroundColor: renk.yuzey, color: renk.metin, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  uyari: { marginHorizontal: 16, marginBottom: 8, color: renk.uyari, fontSize: 12.5, lineHeight: 18 },
  paylas: { marginHorizontal: 16, marginBottom: 8, backgroundColor: renk.vurgu, borderRadius: 12, padding: 14, alignItems: 'center' },
  paylasYazi: { color: renk.metin, fontWeight: '700' },
  ilce: { color: renk.metin, backgroundColor: renk.zemin, fontSize: 15, fontWeight: '800', paddingTop: 16, paddingBottom: 6 },
  bos: { color: renk.metinSolgun, textAlign: 'center', marginTop: 40 },
  satir: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  harfKutu: { width: 40, height: 40, borderRadius: 20, backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center' },
  harf: { color: renk.metin, fontWeight: '900', fontSize: 16 },
  ad: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  etiketler: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  etiket: { color: renk.metinIkinci, fontSize: 12, backgroundColor: renk.yuzey, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' },
  etiketUyari: { color: renk.uyari, backgroundColor: renk.uyariSis },
});
