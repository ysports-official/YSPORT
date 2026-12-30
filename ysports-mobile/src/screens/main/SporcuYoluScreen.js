/**
 * SPORCUNUN YOLU — kayıttan ödemeye ve sonrasına kadar her adım.
 * Sporcu kendi yolunu açar; kulüp, federasyon ve il temsilcisi `sporcuUid` ve `rol` ile kendi sporcusununkini açıp hedef verir.
 */
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, st } from '../../components/MuhasebeParca';
import { AdimListesi, HedefGonder, Hedefler } from '../../components/YolParca';
import { auth, db } from '../../services/FirebaseConfig';
import { hukukBak } from '../../services/HukukServisi';
import { konuUygun, konularim, yol } from '../../services/sporcuYolu';
import { hedefYapildi, hedefleriOku, yolumuOku, yolunuOku } from '../../services/YolServisi';
import { sgdDogrula } from '../../services/SgdSync';
import { renk } from '../../theme';

const adi = (s) => s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') || 'Sporcu';

export default function SporcuYoluScreen({ navigation, route }) {
  const ben = auth.currentUser?.uid, { sporcuUid, rol } = route?.params || {};
  const kurum = !!sporcuUid && sporcuUid !== ben, uid = kurum ? sporcuUid : ben;
  const [v, setV] = useState(null);
  const [hedefler, setHedefler] = useState(null);
  const [hata, setHata] = useState(false);
  const [lisans, setLisans] = useState('');
  const [mesgul, setMesgul] = useState(false);

  const yukle = useCallback(() => {
    setHata(false);
    (kurum ? yolunuOku : yolumuOku)(uid).then((x) => { setV(x); setLisans(x.sporcu.lisansNo || ''); }, () => setHata(true));
    hedefleriOku(uid).then(setHedefler, () => setHedefler([]));
  }, [uid, kurum]);
  useFocusEffect(yukle);

  const y = v && yol(v), sira = y?.siradaki;
  const calistir = async (is) => {
    setMesgul(true);
    try { await is(); yukle(); } catch (e) { Alert.alert('Kaydedilemedi', e.name === 'HukukEngeli' ? e.message : 'İnternetini kontrol edip tekrar dene.'); }
    setMesgul(false);
  };
  const dogrula = () => calistir(async () => { const r = await sgdDogrula(uid, ben); Alert.alert('Ölçümler', r.sgd == null ? (r.uyari || 'Yeterli ölçüm yok.') : `Doğrulandı. SGD ${r.sgd} yayınlandı.`); });
  const lisansYaz = () => calistir(async () => { hukukBak('lisans', { kurumOnayli: true }); await setDoc(doc(db, 'sporcular', uid), { lisansNo: lisans.trim(), updatedAt: serverTimestamp() }, { merge: true }); });

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik={kurum ? (v ? adi(v.sporcu) : 'Sporcunun yolu') : 'Yolum'} navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {hata && <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={yukle}><Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol et, yeniden denemek için dokun.</Text></TouchableOpacity>}
        {!v && !hata && <ActivityIndicator color={renk.vurgu} />}
        {v && <>
          <View style={[st.kart, { borderColor: renk.vurgu }]}>
            <Text style={st.solgun}>Sıradaki adım</Text>
            <Text style={st.bolum}>{sira.ad}</Text>
            <Text style={[st.metin, { lineHeight: 21 }]}>{kurum ? sira.kurum : sira.sen}</Text>
            {!kurum && <View style={st.sira}><Dugme yazi={sira.dugme} onPress={() => navigation.navigate(sira.ekran, { uid, role: 'sporcu', ...(sira.kod === 'sozlesme' && { anahtar: 'sporcu' }) })} /></View>}
            {kurum && rol === 'temsilci' && ['olcum', 'dogrulama'].includes(sira.kod) && <View style={st.sira}><Dugme yazi={mesgul ? 'Bakılıyor…' : 'Ölçümleri doğrula'} pasif={mesgul} onPress={dogrula} /></View>}
          </View>
          <Hedefler hedefler={hedefler} onYapildi={kurum ? undefined : (h) => calistir(() => hedefYapildi(uid, h.id))} />
          <AdimListesi y={y} kurum={kurum} />
          {kurum && <View style={st.kart}>
            <Text style={st.bolum}>Kısa bilgi</Text>
            <Satir ad="Dal" deger={v.sporcu.sporDali || 'Yazılmamış'} />
            <Satir ad="İl" deger={v.sporcu.sehir || v.sporcu.il || 'Yazılmamış'} />
            <Satir ad="Kulüp" deger={v.sporcu.kulup || 'Yok'} />
            <Satir ad="Ölçüm" deger={v.olcum === null ? 'Sporcu uygulamayı açınca görünür' : `${v.olcum} test`} />
            <Satir ad="Puan (SGD)" deger={typeof v.sporcu.sgdScore === 'number' ? String(v.sporcu.sgdScore) : 'Yok'} />
            {['kulup', 'temsilci'].includes(rol) && <View style={st.sira}><Dugme yazi="Maç analizi" ikincil onPress={() => navigation.navigate('MacAnalizi', { uid, sporcuAdi: adi(v.sporcu), onayTur: rol })} /></View>}
            <Text style={st.solgun}>Teklif tutarı ve sponsorun adı yalnız sporcuya, teklifi yazan kulübe ve Y SPORTS yöneticisine açıktır.</Text>
          </View>}
          {kurum && rol === 'federasyon' && <View style={st.kart}>
            <Text style={st.bolum}>Lisans</Text>
            <Alan ad="Lisans numarası" value={lisans} onChangeText={setLisans} maxLength={30} />
            <View style={st.sira}><Dugme yazi="Lisans numarasını kaydet" pasif={mesgul || !lisans.trim() || lisans.trim() === v.sporcu.lisansNo} onPress={lisansYaz} /></View>
          </View>}
          {kurum && !!rol && <HedefGonder rol={rol} veren={ben} uidler={[uid]} konular={konularim(rol).filter((k) => konuUygun(k.kod, v.sporcu))} onBitti={yukle} />}
        </>}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
