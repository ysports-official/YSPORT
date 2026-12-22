/**
 * LoginScreen — GERÇEK giriş (e-posta + şifre)
 *
 * 2 Ağu 2026 öncesi bu ekran sahteydi: sabit TEST_PHONE/TEST_CODE kabul ediyor ve
 * signInAnonymously() çağırıyordu; "Google ile Giriş" düğmesi de Google'a hiç gitmiyordu.
 * Artık Firebase e-posta/şifre kimlik doğrulaması kullanılıyor.
 *
 * Telefon ve Google girişi native derleme gerektirdiği için ikinci aşamada
 * (bkz. AuthService.js dosya başı notu).
 */
import Ikon from '../theme/Ikon';
import { renk } from '../theme';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import * as Updates from 'expo-updates';
import { signIn, resetPassword, authErrorMessage, isAccountActive } from '../services/AuthService';
import { googleIleGiris, hazirMi as googleHazirMi, neden as googleNeden } from '../services/GoogleAuth';

/**
 * OTA damgası — hangi paketin çalıştığını çıplak gözle görebilmek için.
 * Gömülü paket "yerleşik", OTA ile inen paket güncelleme kimliğinin ilk 8 hanesini gösterir.
 * KM'de bu damga olmadığı için "OTA indi mi?" sorusunu saatlerce tahminle aradık.
 */
function otaStamp() {
  try {
    if (Updates.isEmbeddedLaunch) return 'yerleşik';
    const id = Updates.updateId;
    return id ? id.slice(0, 8) : 'bilinmiyor';
  } catch (_) { return 'yerleşik'; }
}

const ROLE_META = {
  sporcu:     { icon: 'run-fast',  color: renk.vurgu },
  izleyici:   { icon: 'eye',  color: renk.hata },
  federasyon: { icon: 'bank', color: renk.mor },
  kulup:      { icon: 'shield-half-full', color: renk.uyari },
  temsilci:   { icon: 'city', color: renk.basari },
};

export default function LoginScreen({ navigation, route }) {
  const role      = route?.params?.role      || 'sporcu';
  const roleLabel = route?.params?.roleLabel || 'Sporcu Girişi';
  const roleColor = route?.params?.roleColor || renk.vurgu;
  const meta      = ROLE_META[role] || ROLE_META.sporcu;

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy]         = useState(false);
  const [err, setErr]           = useState('');

  // Google düğmesi yalnızca yapılandırma tamamsa çizilir. Çalışmayan düğme
  // göstermek, hiç göstermemekten kötü: kullanıcı basar, hata alır, güveni gider.
  const googleHazir = googleHazirMi();

  const canSubmit = email.includes('@') && password.length >= 6 && !busy;

  const handleLogin = async () => {
    if (!canSubmit) return;
    setBusy(true); setErr('');
    try {
      const { uid, profile } = await signIn({ email, password });

      // 18 yaş altı ve veli onayı yoksa: kısıtlı ekrana yönlendir
      if (profile && !isAccountActive(profile)) {
        setBusy(false);
        navigation.replace('ConsentPending', { uid, profile });
        return;
      }

      navigation.replace('Main', { role: profile?.role || role, uid });
    } catch (e) {
      setErr(authErrorMessage(e));
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setBusy(true); setErr('');
    try {
      const { uid } = await googleIleGiris(role);
      // Rol ve veli kapısı App seviyesinde zaten kontrol ediliyor;
      // burada yalnızca Main'e geçiyoruz.
      navigation.replace('Main', { role, uid });
    } catch (e) {
      // Kullanıcı iptal ettiyse hata gösterme — hata değil, tercih.
      const iptal = /cancel|SIGN_IN_CANCELLED|12501/i.test(e?.code || e?.message || '');
      if (!iptal) setErr(e?.message || 'Google ile giriş yapılamadı.');
      setBusy(false);
    }
  };

  const handleReset = () => {
    if (!email.includes('@')) {
      Alert.alert('E-posta gerekli', 'Şifre sıfırlama bağlantısı için önce e-posta adresinizi yazın.');
      return;
    }
    Alert.alert(
      'Şifre sıfırlama',
      `${email} adresine sıfırlama bağlantısı gönderilsin mi?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Gönder',
          onPress: async () => {
            try {
              await resetPassword(email);
              Alert.alert('Gönderildi', 'E-postanı kontrol et. Bağlantı gelmediyse spam klasörüne bak.');
            } catch (e) {
              Alert.alert('Hata', authErrorMessage(e));
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backArrow}>‹</Text>
          </TouchableOpacity>

          <View style={[s.badge, { borderColor: roleColor + '60', backgroundColor: roleColor + '18' }]}>
            {ROLE_META[role]
              ? <I name={meta.icon} size={18} color={roleColor} />
              : <Ikon ad="piyasa" boyut={16} renkli={roleColor} />}
            <Text style={[s.badgeLabel, { color: roleColor }]}>{roleLabel}</Text>
          </View>

          <Text style={s.title}>Giriş Yap</Text>
          <Text style={s.sub}>Y SPORTS hesabına güvenli erişim</Text>

          <View style={s.section}>
            <Text style={s.label}>E-POSTA</Text>
            <TextInput
              style={s.input}
              placeholder="ornek@eposta.com"
              placeholderTextColor={renk.cizgi}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(t) => { setEmail(t); setErr(''); }}
              editable={!busy}
            />

            <Text style={s.label}>ŞİFRE</Text>
            <View style={s.passRow}>
              <TextInput
                style={[s.input, { flex: 1, marginBottom: 0 }]}
                placeholder="••••••"
                placeholderTextColor={renk.cizgi}
                secureTextEntry={!showPass}
                autoCapitalize="none"
                value={password}
                onChangeText={(t) => { setPassword(t); setErr(''); }}
                editable={!busy}
              />
              <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPass(v => !v)}>
                <Text style={s.eyeText}>{showPass ? 'Gizle' : 'Göster'}</Text>
              </TouchableOpacity>
            </View>

            {err ? <Text style={s.err}>{err}</Text> : null}

            <TouchableOpacity
              style={[s.btn, { backgroundColor: roleColor, opacity: canSubmit ? 1 : 0.4 }]}
              onPress={handleLogin}
              disabled={!canSubmit}
            >
              {busy
                ? <ActivityIndicator color={renk.metin} />
                : <Text style={s.btnText}>Giriş Yap</Text>}
            </TouchableOpacity>

            {/* Google ile giriş — YALNIZCA yapılandırma tamamsa görünür.
                google-services.json'da web istemcisi yoksa hazirMi() false döner
                ve düğme hiç çizilmez; çalışmayan düğme göstermek yerine gizliyoruz. */}
            {googleHazir && (
              <TouchableOpacity
                style={s.googleBtn}
                onPress={handleGoogle}
                disabled={busy}
                activeOpacity={0.85}
              >
                <Text style={s.googleIcon}>G</Text>
                <Text style={s.googleText}>Google ile devam et</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={s.linkRow} onPress={handleReset} disabled={busy}>
              <Text style={s.linkText}>Şifremi unuttum</Text>
            </TouchableOpacity>

            <View style={s.divider} />

            <TouchableOpacity
              style={s.registerRow}
              onPress={() => navigation.navigate('Register', { role, roleLabel, roleColor })}
              disabled={busy}
            >
              <Text style={s.registerText}>
                Hesabın yok mu? <Text style={{ color: roleColor, fontWeight: '800' }}>Kayıt ol</Text>
              </Text>
            </TouchableOpacity>

            {/* Veli onayı YALNIZCA sporcu girişinde. Federasyon/kulüp/il temsilcisi
                girişlerine yetkili kurum personeli giriyor; veli oraya düşmez. */}
            {role === 'sporcu' && (
              <TouchableOpacity
                style={s.parentRow}
                onPress={() => navigation.navigate('ParentConsent')}
                disabled={busy}
              >
                <Text style={s.parentText}><I name="account-child" size={14} color={renk.metinIkinci} />  Veliyim, çocuğumun hesabını onaylayacağım</Text>
              </TouchableOpacity>
            )}

            <Text style={s.stamp}>Y SPORTS v1.0.0 · paket: {otaStamp()}</Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  stamp: { color: renk.metinSolgun, fontSize: 10, textAlign: 'center', marginTop: 18 },
  container: { flex: 1, backgroundColor: renk.zemin },
  scroll:    { flexGrow: 1, padding: 20 },
  backBtn:   { marginBottom: 20, width: 40, height: 40, justifyContent: 'center' },
  backArrow: { color: renk.metin, fontSize: 32, fontWeight: '300' },

  badge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 20 },
  badgeLabel: { fontSize: 13, fontWeight: '700' },

  title: { color: renk.metin, fontSize: 26, fontWeight: '900', marginBottom: 6 },
  sub:   { color: renk.metinSolgun, fontSize: 12, marginBottom: 28 },

  section: { gap: 10 },
  label:   { color: renk.metinIkinci, fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginTop: 6 },
  input:   { backgroundColor: renk.yuzey, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 15, color: renk.metin, fontSize: 15, borderWidth: 1, borderColor: renk.cizgi },

  passRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn:  { paddingHorizontal: 14, paddingVertical: 15, backgroundColor: renk.yuzey, borderRadius: 12, borderWidth: 1, borderColor: renk.cizgi },
  eyeText: { color: renk.metinSolgun, fontSize: 12, fontWeight: '700' },

  err: { color: renk.hata, fontSize: 13, marginTop: 4 },

  btn:     { borderRadius: 14, paddingVertical: 17, alignItems: 'center', marginTop: 10 },
  btnText: { color: renk.metin, fontSize: 16, fontWeight: '800' },

  googleBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
                 backgroundColor: renk.metin, borderRadius: 12, paddingVertical: 13, marginTop: 10 },
  googleIcon:  { color: '#4285F4', fontSize: 18, fontWeight: '900' },
  googleText:  { color: '#1f2937', fontSize: 14, fontWeight: '700' },
  linkRow:  { alignItems: 'center', paddingVertical: 10 },
  linkText: { color: renk.metinSolgun, fontSize: 13 },

  divider: { height: 1, backgroundColor: renk.yuzey2, marginVertical: 10 },

  registerRow:  { alignItems: 'center', paddingVertical: 10 },
  registerText: { color: renk.metinIkinci, fontSize: 13 },

  parentRow:  { alignItems: 'center', paddingVertical: 14, marginTop: 4, backgroundColor: renk.yuzey, borderRadius: 12, borderWidth: 1, borderColor: renk.cizgi },
  parentText: { color: renk.metinIkinci, fontSize: 12, fontWeight: '600' },
});
