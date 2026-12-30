/**
 * PROFİL TAMAMLAMA — yaş kapısı
 *
 * NEDEN VAR: Google ile giriş yapan yeni kullanıcının doğum tarihi yoktur.
 * Google bize yaş vermiyor. Yaş bilinmeden `isMinor` da bilinemez, dolayısıyla
 * 18 yaş altı için veli onayı kapısı HİÇ çalışmaz — 14 yaşındaki biri doğrudan
 * uygulamaya giriyordu.
 *
 * Bu ekran App.js'te, veli onayı kapısından ÖNCE gelir ve atlanamaz:
 * yaş bilgisi yazılmadan hesap `isAccountActive` sayılmaz.
 *
 * Kaydı kendisi yazmaz; `hesapProfiliniAc()` çağırır — e-posta ile kayıt
 * yolunun kullandığı fonksiyonun AYNISI. Böylece küçük/veli mantığı tek yerde.
 */
import { ROL_ADI, acilacakRol } from '../services/girisRolu';
import { renk } from '../theme';
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, NativeModules,
  StatusBar, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageFromBirthDate, hesapProfiliniAc, signOut } from '../services/AuthService';
import { SOSYAL_AG_YASI } from '../services/hukukKapisi';
import { veliOnayiGerekli, yasCokKucuk, rizaYasi, ulkeKoduNormalize, MUTLAK_ALT_YAS } from '../services/yasKurallari';

const C = {
  bg: renk.zemin, card: renk.yuzey, bdr: renk.cizgi,
  text: renk.metin, dim: renk.metinSolgun, accent: renk.vurgu, uyari: renk.uyari,
};

export default function ProfilTamamlaScreen({ uid, profile, email, displayName }) {
  const [gun,  setGun]  = useState('');
  const [ay,   setAy]   = useState('');
  const [yil,  setYil]  = useState('');
  const [veliEposta, setVeliEposta] = useState('');
  const [secilen, setSecilen] = useState(null);
  const rol = acilacakRol(profile, secilen);
  const [busy, setBusy] = useState(false);
  // Ön seçim cihazın yerel ayarından; kullanıcı değiştirebilir ve beyanı esastır.
  const [ulke, setUlke] = useState(() => {
    try {
      const l = (NativeModules.SettingsManager?.settings?.AppleLocale)
        || (NativeModules.I18nManager?.localeIdentifier)
        || '';
      return ulkeKoduNormalize(String(l).split(/[-_]/)[1]) || '';
    } catch (_) { return ''; }
  });

  const birthDate = (yil.length === 4 && ay && gun)
    ? `${yil}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`
    : null;
  const yas = birthDate ? ageFromBirthDate(birthDate) : null;

  // Veli onayı eşiği ÜLKEYE GÖRE değişir; ülke bilinmiyorsa en katı eşik (18).
  // Cihazın yerel ayarı yalnızca ÖN SEÇİM için kullanılır — kullanıcı beyanı
  // esastır, çünkü cihaz dili kullanıcının bulunduğu ülkeyi göstermez.
  const ulkeKodu = ulkeKoduNormalize(ulke);
  const kucuk = veliOnayiGerekli(yas, ulkeKodu);
  const cokKucuk = yasCokKucuk(yas) || (yas !== null && yas < SOSYAL_AG_YASI);

  const gecerli = !!rol && yas !== null && !cokKucuk && !!ulkeKodu
    && (!kucuk || veliEposta.includes('@'));

  const kaydet = async () => {
    if (!gecerli) return;
    setBusy(true);
    try {
      await hesapProfiliniAc({
        uid,
        email: profile?.email || email || null,
        fullName: profile?.fullName || displayName || 'İsimsiz',
        birthDate,
        role: rol,
        parentEmail: kucuk ? veliEposta : null,
        ulke,
      });
      // Yazma bitince App.js'teki profil dinleyicisi tetiklenir ve kapı
      // kendiliğinden bir sonraki adıma geçer; burada navigasyon YOK.
    } catch (e) {
      Alert.alert('Kaydedilemedi', e.message);
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <Text style={s.baslik}>Bir adım kaldı</Text>
          <Text style={s.aciklama}>
            Y SPORTS genç sporcular için çalışıyor. Yasal olarak ülkeni ve
            yaşını bilmemiz gerekiyor: yaş kuralları ülkeden ülkeye değişiyor.
            Rıza yaşının altındaysan hesabın veli onayı gelene kadar kısıtlı açılır.
          </Text>

          {!profile?.role && (
            <>
              <Text style={s.etiket}>Hesap türün * (sonradan değişmez)</Text>
              <View style={[s.satir, { flexWrap: 'wrap' }]}>
                {Object.entries(ROL_ADI).map(([k, ad]) => (
                  <TouchableOpacity key={k} accessibilityRole="radio" accessibilityState={{ checked: rol === k }} onPress={() => setSecilen(k)}
                    style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: rol === k ? C.accent : C.dim }}>
                    <Text style={{ color: rol === k ? C.text : C.dim, fontWeight: '700' }}>{ad}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* ÜLKE — veli onayı eşiği buna göre belirlenir. Zorunlu:
              ülke bilinmeden hangi kuralın uygulanacağı bilinemez. */}
          <Text style={s.etiket}>Ülken *</Text>
          <TextInput
            style={s.inp}
            placeholder="TR, DE, FR, US…"
            placeholderTextColor={C.dim}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={2}
            value={ulke}
            onChangeText={t => setUlke(t.toUpperCase())}
          />
          <Text style={s.ipucu}>
            İki harfli ülke kodu. Yaş kuralları ülkeye göre değişir.
          </Text>

          <Text style={s.etiket}>Doğum tarihin *</Text>
          <View style={s.satir}>
            <TextInput style={[s.inp, { flex: 1 }]} placeholder="Gün" placeholderTextColor={C.dim}
              keyboardType="number-pad" maxLength={2} value={gun} onChangeText={setGun} />
            <TextInput style={[s.inp, { flex: 1 }]} placeholder="Ay" placeholderTextColor={C.dim}
              keyboardType="number-pad" maxLength={2} value={ay} onChangeText={setAy} />
            <TextInput style={[s.inp, { flex: 1.4 }]} placeholder="Yıl" placeholderTextColor={C.dim}
              keyboardType="number-pad" maxLength={4} value={yil} onChangeText={setYil} />
          </View>

          {cokKucuk && (
            <Text style={s.hata}>
              Y SPORTS {MUTLAK_ALT_YAS} yaşından küçükler için uygun değildir.
            </Text>
          )}

          {kucuk && (
            <View style={s.uyariKutu}>
              <Text style={s.uyariBaslik}>{rizaYasi(ulkeKodu)} yaşından küçüksün</Text>
              <Text style={s.uyariMetin}>
                Hesabın hemen açılır ama velin onaylayana kadar içeriğin
                yayınlanmaz ve sponsor eşleşmesi yapılmaz. Onayı velin
                kendi e-postasıyla girerek verir.
              </Text>
              <Text style={s.etiket}>Veli / yasal temsilci e-postası *</Text>
              <TextInput style={s.inp} placeholder="veli@eposta.com" placeholderTextColor={C.dim}
                keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                value={veliEposta} onChangeText={setVeliEposta} />
            </View>
          )}

          <TouchableOpacity
            style={[s.btn, !gecerli && { opacity: 0.4 }]}
            disabled={!gecerli || busy}
            onPress={kaydet}
          >
            {busy ? <ActivityIndicator color={renk.metin} />
                  : <Text style={s.btnText}>Devam et</Text>}
          </TouchableOpacity>

          {/* Kapı atlanamaz; tek çıkış yolu çıkış yapmak. */}
          <TouchableOpacity onPress={() => signOut()} style={s.cikis}>
            <Text style={s.cikisText}>Çıkış yap</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: C.bg },
  scroll:     { padding: 24, paddingTop: 40 },
  baslik:     { color: C.text, fontSize: 22, fontWeight: '800', marginBottom: 8 },
  aciklama:   { color: renk.metinIkinci, fontSize: 13, lineHeight: 19, marginBottom: 24 },
  etiket:     { color: C.dim, fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 10 },
  satir:      { flexDirection: 'row', gap: 8 },
  inp:        { backgroundColor: C.card, borderWidth: 1, borderColor: C.bdr, borderRadius: 10,
                color: C.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  ipucu:      { color: C.dim, fontSize: 12, marginTop: 5 },
  hata:       { color: renk.hata, fontSize: 12, marginTop: 10, fontWeight: '700' },
  uyariKutu:  { backgroundColor: renk.uyariSis, borderWidth: 1, borderColor: renk.uyariSis,
                borderRadius: 12, padding: 14, marginTop: 18 },
  uyariBaslik:{ color: C.uyari, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  uyariMetin: { color: renk.metinIkinci, fontSize: 12, lineHeight: 17 },
  btn:        { backgroundColor: C.accent, borderRadius: 12, paddingVertical: 15,
                alignItems: 'center', marginTop: 26 },
  btnText:    { color: renk.metin, fontSize: 15, fontWeight: '800' },
  cikis:      { alignSelf: 'center', marginTop: 18, padding: 10 },
  cikisText:  { color: C.dim, fontSize: 12, fontWeight: '700' },
});
