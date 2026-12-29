import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {
  collection, doc, setDoc, addDoc, getDocs, query, where,
  deleteDoc, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { sporIkonu } from '../../theme/sporIkonu';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

/**
 * PANEL GEZGİNİ — test hızlandırıcı.
 *
 * Her paneli görmek için çıkış → rol seç → giriş → onay kapısı turu atmak
 * gerekiyordu. Burası tek ekrandan hepsine atlıyor.
 *
 * İKİ KORUMA (ikisi birden sağlanmazsa ekran yok):
 *   1. Yalnızca yönetici (AdminPanel zaten admins/{uid} kontrolü yapıyor)
 *   2. Yalnızca 'preview' kanalı — üretim derlemesinde açılmaz
 *
 * DÜRÜSTLÜK NOTU: bu gezgin ARAYÜZ testini hızlandırır, İZİN testini DEĞİL.
 * Kulüp panelini yöneticiyle açarsan veri gelmez — Firestore kuralları uid'e
 * bakar. "Boş mu, yetkisiz mi" ayırt etmek için gerçek test hesabı gerekir.
 */

const KANAL = Constants.expoConfig?.updates?.requestHeaders?.['expo-channel-name']
  || Constants.expoConfig?.extra?.channel
  || 'preview';

export const gezginAcikMi = () => KANAL !== 'production';

const PANELLER = [
  { ad: 'Sporcu Paneli',        ekran: 'SporcuDashboard',  ikon: 'medal' },
  { ad: 'Medya Merkezi',        ekran: 'MediaCenter',      ikon: 'movie-open' },
  { ad: 'Kulüp Paneli',         ekran: 'KulupPanel',       ikon: 'shield-half-full' },
  { ad: 'Federasyon Paneli',    ekran: 'FederasyonPanel',  ikon: 'bank' },
  { ad: 'İl Temsilcisi Paneli', ekran: 'IlTemsilcisiPanel',ikon: 'city' },
  { ad: 'Eşleşme Listesi',        ekran: 'ScoutList',        ikon: 'magnify' },
  { ad: 'Sözleşme',             ekran: 'ContractView',     ikon: 'file-document-outline' },
  { ad: 'Profil Ayarları',      ekran: 'ProfileSettings',  ikon: 'cog' },
  { ad: 'Ölçüm Girişi (Futbol)',ekran: 'PerformansGiris',  ikon: 'chart-bar', params: { sporId: 1 } },
  { ad: 'Ölçüm Girişi (Yüzme)', ekran: 'PerformansGiris',  ikon: sporIkonu('Yüzme'), params: { sporId: 7 } },
];

// Örnek veri — hepsi test:true, tek düğmeyle silinebilsin
const ORNEK_OLCUMLER = [
  { dikey_sicrama: 42, sinav_60sn: 28, karin_mekik_30sn: 24, otur_uzan: 22 },
  { dikey_sicrama: 35, sinav_60sn: 20, karin_mekik_30sn: 19, otur_uzan: 18 },
];

export default function PanelGezginiScreen({ navigation }) {
  const [islem, setIslem] = useState(null);
  const uid = auth.currentUser?.uid;

  if (!gezginAcikMi()) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <I name="lock" size={40} color={renk.metinIkinci} style={s.kapaliIkon} />
          <Text style={s.kapaliText}>
            Panel Gezgini üretim sürümünde kapalıdır.{'\n'}
            Yalnızca test kanalında açılır.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const veriOlustur = async () => {
    if (!uid) return;
    setIslem('olustur');
    try {
      // Kendi hesabımıza ölçüm yazıyoruz — başkasının kaydına yazamayız,
      // kurallar da izin vermez. Test verisi kendi profilinde birikir.
      for (const olcumler of ORNEK_OLCUMLER) {
        await addDoc(collection(db, 'sporcular', uid, 'performans'), {
          sporId: 1, sporAdi: 'Futbol', aile: 'takim', guven: 'dusuk',
          olcumler, dogrulama: 'beyan', test: true,
          createdAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'sporcular', uid), {
        sporDali: 'Futbol', visibility: 'public', test: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      Alert.alert('Oluşturuldu',
        `${ORNEK_OLCUMLER.length} test ölçümü yazıldı. Sporcu Paneli'nde SGD puanı çıkmalı.`);
    } catch (e) {
      Alert.alert('Yazılamadı', e.message);
    } finally {
      setIslem(null);
    }
  };

  const veriSil = async () => {
    if (!uid) return;
    setIslem('sil');
    try {
      const snap = await getDocs(query(
        collection(db, 'sporcular', uid, 'performans'), where('test', '==', true)));
      for (const d of snap.docs) await deleteDoc(d.ref);
      Alert.alert('Silindi', `${snap.size} test kaydı silindi.`);
    } catch (e) {
      Alert.alert('Silinemedi', e.message);
    } finally {
      setIslem(null);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <View style={s.topbar}>
        <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => navigation.goBack()} style={{ width: 40 }} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
        <Text style={s.baslik}><I name="compass-outline" size={18} color={renk.metin} /> Panel Gezgini</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.uyariKutu}>
          <Text style={s.uyariText}>
            Bu gezgin ARAYÜZ testi içindir. Kurum panellerini yöneticiyle açarsan
            veri gelmez — Firestore kuralları uid'e bakar, rol taklidi işe yaramaz.
            İzin testi için gerçek test hesabı gerekir.
          </Text>
        </View>

        <Text style={s.bolum}>PANELLER</Text>
        {PANELLER.map(p => (
          <TouchableOpacity
            key={p.ad}
            style={s.satir}
            onPress={() => navigation.navigate(p.ekran, { uid, role: 'admin', ...(p.params || {}) })}
            activeOpacity={0.8}
          >
            <I name={p.ikon} size={20} color={renk.metinIkinci} style={s.ikon} />
            <Text style={s.satirText}>{p.ad}</Text>
            <Text style={s.ok}>›</Text>
          </TouchableOpacity>
        ))}

        <Text style={s.bolum}>TEST VERİSİ</Text>
        <Text style={s.bolumAlt}>
          Boş ekranı test etmek bir şey söylemez. Bu düğme KENDİ hesabına örnek
          ölçüm yazar; hepsi deneme diye işaretli, tek düğmeyle silinir.
        </Text>

        <TouchableOpacity style={[s.btn, { borderColor: renk.basari }]}
          disabled={!!islem} onPress={veriOlustur}>
          {islem === 'olustur'
            ? <ActivityIndicator color={renk.basari} />
            : <Text style={[s.btnText, { color: renk.basari }]}>Örnek ölçüm oluştur</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={[s.btn, { borderColor: renk.hata }]}
          disabled={!!islem} onPress={veriSil}>
          {islem === 'sil'
            ? <ActivityIndicator color={renk.hata} />
            : <Text style={[s.btnText, { color: renk.hata }]}>Test verisini sil</Text>}
        </TouchableOpacity>

        <Text style={s.dipnot}>Kanal: {KANAL}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: renk.zemin },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  topbar:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  baslik:    { color: renk.metin, fontSize: 16, fontWeight: '800' },
  scroll:    { padding: 16, paddingBottom: 40 },
  uyariKutu: { backgroundColor: 'rgba(201,162,39,0.08)', borderWidth: 1, borderColor: 'rgba(201,162,39,0.3)', borderRadius: 10, padding: 12, marginBottom: 18 },
  uyariText: { color: renk.uyari, fontSize: 13, lineHeight: 19 },
  bolum:     { color: renk.metinSolgun, fontSize: 12, fontWeight: '700', letterSpacing: 2, marginTop: 10, marginBottom: 8 },
  bolumAlt:  { color: renk.metinIkinci, fontSize: 13, lineHeight: 19, marginBottom: 10 },
  satir:     { flexDirection: 'row', alignItems: 'center', backgroundColor: renk.yuzey, borderRadius: 10, borderWidth: 1, borderColor: renk.cizgi, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 8 },
  ikon:      { marginRight: 12 },
  satirText: { color: renk.metin, fontSize: 13, fontWeight: '600', flex: 1 },
  ok:        { color: renk.metinSolgun, fontSize: 22 },
  btn:       { borderWidth: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginBottom: 10 },
  btnText:   { fontSize: 12, fontWeight: '800' },
  kapaliIkon:{ marginBottom: 12 },
  kapaliText:{ color: renk.metinIkinci, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  dipnot:    { color: renk.metinSolgun, fontSize: 12, textAlign: 'center', marginTop: 12 },
});
