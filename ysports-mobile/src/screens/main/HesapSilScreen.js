import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { renk, yazi, bosluk, yaricap, DOKUNMA_MIN } from '../../theme';
import Ikon from '../../theme/Ikon';
import { hesabiSil, SAKLANANLAR } from '../../services/HesapService';
import { DESTEK_EPOSTA } from '../../data/iletisim';

/**
 * HESAP SİLME — Google Play zorunluluğu (uygulama içi yol).
 *
 * TASARIM: geri alınamaz bir işlem için tek dokunuş YETMEZ. Kullanıcı
 * "HESABIMI SİL" yazmak zorunda. Onay kutusu ya da ikinci bir uyarı penceresi
 * refleksle geçilir; metni yazmak dikkat gerektirir.
 *
 * Silinemeyenler EKRANDA yazılı. "Tüm verileriniz silinecek" demek yanlış
 * beyan olurdu: veli onayı kanıtı ve sözleşmeler hukuken saklanıyor.
 */
const ONAY_METNI = 'HESABIMI SİL';

export default function HesapSilScreen({ navigation, route }) {
  const rol = route?.params?.role || 'sporcu';

  const [onay,    setOnay]    = useState('');
  const [islemde, setIslemde] = useState(false);
  const [adim,    setAdim]    = useState('');

  const hazir = onay.trim().toLocaleUpperCase('tr-TR') === ONAY_METNI;

  const sil = () => {
    Alert.alert(
      'Son uyarı',
      'Hesabın ve silinebilir tüm verin kalıcı olarak kaldırılacak. '
      + 'Bu işlem GERİ ALINAMAZ.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: calistir },
      ],
    );
  };

  const calistir = async () => {
    setIslemde(true);
    try {
      await hesabiSil(rol, setAdim);
      // Kimlik silindiği an App.js'teki onAuthStateChanged tetiklenir ve
      // giriş ekranına düşülür — burada navigate etmeye gerek yok, hatta
      // etmek unmount olmuş navigator'a dokunmak olur.
      Alert.alert('Hesabın silindi', 'Y SPORTS\'u kullandığın için teşekkürler.');
    } catch (e) {
      if (e.code === 'yeniden-giris') Alert.alert('Bir adım kaldı', e.message);
      else Alert.alert('Silinemedi', e.message);
    } finally {
      setIslemde(false);
      setAdim('');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />

      <View style={s.ustBar}>
        <TouchableOpacity accessibilityLabel="Geri" onPress={() => navigation.goBack()} style={s.geri} disabled={islemde}>
          <Ikon ad="geriDon" boyut={26} renkli={renk.metin} />
        </TouchableOpacity>
        <Text style={s.baslik}>Hesabımı Sil</Text>
        <View style={{ width: 36 }} />
      </View>

      <KlavyeKaydir contentContainerStyle={s.govde} showsVerticalScrollIndicator={false}>

        <View style={s.uyariKutu}>
          <Ikon ad="uyari" boyut={22} renkli={renk.hata} />
          <Text style={s.uyariYazi}>
            Bu işlem geri alınamaz. Silinen hesap kurtarılamaz, aynı e-posta ile
            yeniden kayıt olsan bile eski verilerin geri gelmez.
          </Text>
        </View>

        <Text style={s.bolum}>Silinecekler</Text>
        <View style={s.kutu}>
          {[
            'Profilin, adın, yaşın, şehrin ve branş bilgin',
            'Yüklediğin tüm videolar (hem kayıtları hem dosyaları)',
            'Performans ölçümlerin ve SGD skorun',
            'Bildirdiğin sosyal medya gönderileri',
            'Gözlemci eşleşmelerin (iki yönü de)',
            'Verdiğin açık rıza kayıtları',
          ].map(x => (
            <View key={x} style={s.madde}>
              <Text style={s.tire}>—</Text>
              <Text style={s.maddeYazi}>{x}</Text>
            </View>
          ))}
        </View>

        <Text style={s.bolum}>Silinemeyecekler ve sebepleri</Text>
        <View style={s.kutu}>
          {SAKLANANLAR.map(x => (
            <View key={x.baslik} style={s.saklanan}>
              <Text style={s.saklananBaslik}>{x.baslik}</Text>
              <Text style={s.saklananSebep}>{x.sebep}</Text>
            </View>
          ))}
          <Text style={s.dipnot}>
            Bu kayıtlar kimliğinden koparılamaz biçimde saklanmak zorunda.
            İtirazın varsa {DESTEK_EPOSTA} adresine yazabilirsin.
          </Text>
        </View>

        <Text style={s.bolum}>Onay</Text>
        <Text style={s.onayAciklama}>
          Devam etmek için aşağıya <Text style={s.onayVurgu}>{ONAY_METNI}</Text> yaz.
        </Text>
        <TextInput
          style={s.girdi}
          value={onay}
          onChangeText={setOnay}
          placeholder={ONAY_METNI}
          placeholderTextColor={renk.metinSolgun}
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!islemde}
        />

        <TouchableOpacity
          style={[s.silDugme, !hazir && s.pasif]}
          onPress={sil}
          disabled={!hazir || islemde}
        >
          {islemde
            ? <ActivityIndicator color={renk.metin} />
            : <Text style={s.silYazi}>Hesabımı kalıcı olarak sil</Text>}
        </TouchableOpacity>

        {!!adim && <Text style={s.adim}>{adim}</Text>}

        <Text style={s.dipnot}>
          Uygulamayı kurmadan da silme talebi gönderebilirsin: {DESTEK_EPOSTA}
        </Text>
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: renk.zemin },
  ustBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: bosluk.l, paddingVertical: bosluk.m, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  geri:   { width: 36, height: 36, justifyContent: 'center' },
  baslik: { ...yazi.altBaslik, color: renk.metin },
  govde:  { padding: bosluk.l, paddingBottom: bosluk.xxl },

  uyariKutu: { flexDirection: 'row', gap: bosluk.m, alignItems: 'flex-start', backgroundColor: renk.hataSis, borderWidth: 1, borderColor: renk.hataSis, borderRadius: yaricap.m, padding: bosluk.m, marginBottom: bosluk.xl },
  uyariYazi: { ...yazi.govde, color: renk.metin, flex: 1 },

  bolum:  { ...yazi.minik, color: renk.metinIkinci, textTransform: 'uppercase', marginBottom: bosluk.s, marginTop: bosluk.s },
  kutu:   { backgroundColor: renk.yuzey, borderRadius: yaricap.m, borderWidth: 1, borderColor: renk.cizgi, padding: bosluk.m, marginBottom: bosluk.l },

  madde:     { flexDirection: 'row', gap: bosluk.s, marginBottom: bosluk.s },
  tire:      { color: renk.metinSolgun, ...yazi.kucuk },
  maddeYazi: { ...yazi.govde, color: renk.metinIkinci, flex: 1 },

  saklanan:       { marginBottom: bosluk.m },
  saklananBaslik: { ...yazi.kucuk, color: renk.uyari },
  saklananSebep:  { ...yazi.govde, color: renk.metinSolgun, marginTop: 2 },

  onayAciklama: { ...yazi.govde, color: renk.metinIkinci, marginBottom: bosluk.s },
  onayVurgu:    { color: renk.hata, fontWeight: '800' },
  girdi:  { ...yazi.altBaslik, color: renk.metin, backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.cizgi, borderRadius: yaricap.m, paddingHorizontal: bosluk.m, minHeight: DOKUNMA_MIN, marginBottom: bosluk.l },

  silDugme: { backgroundColor: renk.hata, borderRadius: yaricap.m, alignItems: 'center', justifyContent: 'center', minHeight: DOKUNMA_MIN + 6 },
  silYazi:  { ...yazi.altBaslik, color: renk.metin },
  pasif:    { opacity: 0.35 },

  adim:   { ...yazi.kucuk, color: renk.metinIkinci, textAlign: 'center', marginTop: bosluk.m },
  dipnot: { ...yazi.govde, color: renk.metinSolgun, marginTop: bosluk.m },
});
