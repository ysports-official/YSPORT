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
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageFromBirthDate, MIN_AGE, hesapProfiliniAc, signOut } from '../services/AuthService';

const C = {
  bg: '#090b11', card: '#161d2e', bdr: '#1e2d4a',
  text: '#fff', dim: '#4a6fa5', accent: '#1a4fff', uyari: '#c9a227',
};

export default function ProfilTamamlaScreen({ uid, profile, email, displayName }) {
  const [gun,  setGun]  = useState('');
  const [ay,   setAy]   = useState('');
  const [yil,  setYil]  = useState('');
  const [veliEposta, setVeliEposta] = useState('');
  const [busy, setBusy] = useState(false);

  const birthDate = (yil.length === 4 && ay && gun)
    ? `${yil}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`
    : null;
  const yas = birthDate ? ageFromBirthDate(birthDate) : null;
  const kucuk = yas !== null && yas < 18;

  const gecerli = yas !== null && yas >= MIN_AGE && (!kucuk || veliEposta.includes('@'));

  const kaydet = async () => {
    if (!gecerli) return;
    setBusy(true);
    try {
      await hesapProfiliniAc({
        uid,
        email: profile?.email || email || null,
        fullName: profile?.fullName || displayName || 'İsimsiz',
        birthDate,
        role: profile?.role || 'sporcu',
        parentEmail: kucuk ? veliEposta : null,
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
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <Text style={s.baslik}>Bir adım kaldı</Text>
          <Text style={s.aciklama}>
            Y SPORTS genç sporcular için çalışıyor. Yasal olarak yaşını bilmemiz
            gerekiyor: 18 yaşından küçüksen hesabın veli onayı gelene kadar
            kısıtlı açılır.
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

          {yas !== null && yas < MIN_AGE && (
            <Text style={s.hata}>
              Y SPORTS {MIN_AGE} yaşından küçükler için uygun değildir.
            </Text>
          )}

          {kucuk && (
            <View style={s.uyariKutu}>
              <Text style={s.uyariBaslik}>18 yaşından küçüksün</Text>
              <Text style={s.uyariMetin}>
                Hesabın hemen açılır ama velin onaylayana kadar içeriğin
                yayınlanmaz ve sponsor eşleşmesi yapılmaz. Onay anahtarını
                bir sonraki ekranda göreceksin.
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
            {busy ? <ActivityIndicator color="#fff" />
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
  aciklama:   { color: '#8ba8d4', fontSize: 13, lineHeight: 19, marginBottom: 24 },
  etiket:     { color: C.dim, fontSize: 11, fontWeight: '700', marginBottom: 6, marginTop: 10 },
  satir:      { flexDirection: 'row', gap: 8 },
  inp:        { backgroundColor: C.card, borderWidth: 1, borderColor: C.bdr, borderRadius: 10,
                color: C.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  hata:       { color: '#e84545', fontSize: 12, marginTop: 10, fontWeight: '700' },
  uyariKutu:  { backgroundColor: '#1a1508', borderWidth: 1, borderColor: '#c9a22744',
                borderRadius: 12, padding: 14, marginTop: 18 },
  uyariBaslik:{ color: C.uyari, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  uyariMetin: { color: '#c9b98a', fontSize: 12, lineHeight: 17 },
  btn:        { backgroundColor: C.accent, borderRadius: 12, paddingVertical: 15,
                alignItems: 'center', marginTop: 26 },
  btnText:    { color: '#fff', fontSize: 15, fontWeight: '800' },
  cikis:      { alignSelf: 'center', marginTop: 18, padding: 10 },
  cikisText:  { color: C.dim, fontSize: 12, fontWeight: '700' },
});
