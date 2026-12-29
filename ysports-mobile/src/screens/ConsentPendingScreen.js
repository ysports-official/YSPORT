/**
 * ConsentPendingScreen — 18 yaş altı sporcunun veli onayı bekleme ekranı
 *
 * Bu ekran bir "duvar"dır: TMK m.16 uyarınca küçüğün yasal temsilci onayı olmadan
 * kurduğu sözleşme askıda hükümsüzdür. Onay gelene kadar sporcu içerik yayınlayamaz,
 * sponsor eşleşmesi alamaz, ödeme yapılamaz.
 *
 * Kapı App.js seviyesindedir — navigasyonla atlanamaz.
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, StatusBar, TextInput,
} from 'react-native';
import KlavyeKaydir from '../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import { doc, onSnapshot, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { signOut, onayJetonunuYenile, authErrorMessage } from '../services/AuthService';
import {
  jetonDurumu, kalanSureMetni, JETON_GECERLILIK_SAAT, CAYMA_SURESI_SAAT,
} from '../services/consentRules';

export default function ConsentPendingScreen({ route, navigation }) {
  const uid          = route?.params?.uid;
  const profileParam = route?.params?.profile || {};
  const tokenParam   = route?.params?.consentToken || profileParam.consentToken || null;

  const [code, setCode]       = useState(tokenParam);
  const [parentEmail, setPE]  = useState(profileParam.parentEmail || '');
  const [loading, setLoading] = useState(!tokenParam);
  const [durum, setDurum]     = useState(null);   // jetonDurumu sonucu
  const [yenileniyor, setYenileniyor] = useState(false);
  const [yeniAdres, setYeniAdres] = useState(null);   // null = düzenleme kapalı

  // Onay kodu kayıt anında üretiliyor; ekrana parametreyle gelmediyse Firestore'dan oku
  useEffect(() => {
    if (!uid || code) return;
    let alive = true;
    (async () => {
      try {
        // Anahtar users kaydında tutuluyor. parentalConsents artık ANAHTARLA
        // adreslendiği için uid ile okunamaz (3 Ağu 2026 tasarım değişikliği).
        const snap = await getDoc(doc(db, 'users', uid));
        if (alive && snap.exists()) {
          setCode(snap.data().consentToken || null);
          setPE(snap.data().parentEmail || '');
        }
      } catch (e) { console.warn('consent code:', e.message); }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [uid, code]);

  // Veli onayladığı anda ekran kendiliğinden geçsin — kullanıcı uygulamayı
  // kapatıp açmak zorunda kalmasın
  // Veli, onayı `parentalConsents/{anahtar}` dokümanına yazar. Sıkı kurallarda
  // veli BAŞKASININ users kaydını güncelleyemez; bu yüzden onayı görüp kendi
  // kaydını ÇOCUĞUN uygulaması günceller. App.js zaten users'ı dinlediği için
  // kapı o güncellemeyle kendiliğinden açılır.
  useEffect(() => {
    if (!uid || !code) return;
    const unsub = onSnapshot(
      doc(db, 'parentalConsents', code),
      async (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        setDurum(jetonDurumu(d));

        // Veli 24 saatlik pencerede caymışsa kapı GERİ KAPANMALI.
        const yeniDurum =
          d.status === 'approved' ? 'approved' :
          d.status === 'revoked'  ? 'revoked'  : null;
        if (!yeniDurum) return;

        try {
          await setDoc(doc(db, 'users', uid), {
            consentStatus: yeniDurum,
            ...(yeniDurum === 'revoked' ? { visibility: 'restricted' } : {}),
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } catch (e) { console.warn('consent self-update:', e.message); }
      },
      (e) => console.warn('consent watch:', e.message),
    );
    return unsub;
  }, [uid, code]);

  const jetonYenile = async () => {
    setYenileniyor(true);
    try {
      const adres = (yeniAdres ?? parentEmail).trim().toLowerCase();
      setCode(await onayJetonunuYenile(uid, adres));
      setPE(adres); setYeniAdres(null); setDurum(null);
      Alert.alert('İstek yenilendi', `Velin ${adres} adresiyle giriş yapıp onaylayabilir.`);
    } catch (e) {
      Alert.alert('Yenilenemedi', authErrorMessage(e));
    } finally {
      setYenileniyor(false);
    }
  };

  const suresiDoldu = durum && !durum.gecerli &&
    (durum.sebep === 'suresi_doldu' || durum.sebep === 'tarih_yok');
  // Geri alınan istek yeniden onaylanamaz; veli fikrini değiştirirse yeni istek gerekir.
  const geriAlindi = durum?.sebep === 'geri_alindi';
  const istekOlu = suresiDoldu || geriAlindi;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <KlavyeKaydir contentContainerStyle={s.scroll}>

        <I name="account-child" size={52} color={renk.metinIkinci} style={s.emoji} />
        <Text style={s.title}>Veli onayı bekleniyor</Text>
        <Text style={s.sub}>
          Merhaba {profileParam.fullName || 'sporcu'}! Hesabın oluşturuldu, ama 18 yaşından
          küçük olduğun için velinin onayı gerekiyor. Bu yasal bir zorunluluk.
        </Text>

        {loading ? (
          <ActivityIndicator color={renk.vurgu} size="large" style={{ marginVertical: 30 }} />
        ) : (
          <View style={[s.codeBox, istekOlu && s.codeBoxDead]}>
            <Text style={s.codeHint}>Onayı verecek e-posta</Text>
            {yeniAdres === null
              ? <Text style={s.adres}>{parentEmail || 'Kayıtlı adres yok'}</Text>
              : <TextInput style={s.adresInp} value={yeniAdres} onChangeText={setYeniAdres} autoFocus
                  placeholder="veli@eposta.com" placeholderTextColor={renk.metinSolgun}
                  keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />}
            {istekOlu
              ? <Text style={s.expired}>{geriAlindi ? 'Velin onayını geri aldı. Velinle konuştuktan sonra yeni istek gönderebilirsin.' : 'Bu isteğin süresi doldu.'}</Text>
              : <Text style={s.codeHint}>{durum?.gecerli
                  ? `Kalan süre: ${kalanSureMetni(durum.kalanMs)}`
                  : `İstek ${JETON_GECERLILIK_SAAT} saat geçerlidir`}</Text>}
            {(istekOlu || yeniAdres !== null) && (
              <TouchableOpacity style={s.renewBtn} onPress={jetonYenile} disabled={yenileniyor}>
                {yenileniyor
                  ? <ActivityIndicator color={renk.metin} />
                  : <Text style={s.renewText}>{yeniAdres !== null ? 'Adresi kaydet' : 'İsteği yenile'}</Text>}
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setYeniAdres(yeniAdres === null ? parentEmail : null)} disabled={yenileniyor} hitSlop={10}>
              <Text style={s.duzelt}>{yeniAdres === null ? 'Adres yanlış, düzelt' : 'Vazgeç'}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={s.steps}>
          <Text style={s.stepsTitle}>Velin ne yapacak?</Text>
          <Step n="1" t="Y SPORTS uygulamasını kendi telefonuna indirsin" />
          <Step n="2" t={'Giriş ekranında "Veliyim, çocuğumun hesabını onaylayacağım" seçsin'} />
          <Step n="3" t={"Yukarıdaki e-posta adresiyle giriş yapsın"} />
          <Step n="4" t="İzinleri okuyup onaylasın — bitti" />
          <Text style={s.stepText}>
            İstek {JETON_GECERLILIK_SAAT} saat geçerlidir. Süresi dolarsa bu ekrandan
            yenileyebilirsin. Velin onayını verdikten sonraki {CAYMA_SURESI_SAAT} saat
            içinde hiçbir gerekçe göstermeden geri alabilir.
          </Text>
        </View>

        <View style={s.note}>
          <Text style={s.noteTitle}>Neden velinin kendi telefonu?</Text>
          <Text style={s.noteText}>
            Onayın gerçekten veliden geldiğinden emin olmamız gerekiyor. Senin telefonundan
            verilen onay geçerli sayılmaz.
          </Text>
        </View>

        <View style={s.limits}>
          <Text style={s.limitsTitle}>Onay gelene kadar</Text>
          <Text style={s.limitsItem}>• Profilini oluşturabilirsin</Text>
          <Text style={s.limitsItem}>• Video yayınlayamazsın</Text>
          <Text style={s.limitsItem}>• Sponsor eşleşmesi alamazsın</Text>
          <Text style={s.limitsItem}>• Ödeme yapılamaz</Text>
        </View>

        <TouchableOpacity
          style={s.outBtn}
          onPress={() => {
            Alert.alert('Çıkış', 'Hesabından çıkmak istiyor musun?', [
              { text: 'Vazgeç', style: 'cancel' },
              { text: 'Çıkış yap', style: 'destructive', onPress: () => signOut().catch(() => {}) },
            ]);
          }}
        >
          <Text style={s.outText}>Çıkış yap</Text>
        </TouchableOpacity>

      </KlavyeKaydir>
    </SafeAreaView>
  );
}

function Step({ n, t }) {
  return (
    <View style={s.stepRow}>
      <View style={s.stepNum}><Text style={s.stepNumText}>{n}</Text></View>
      <Text style={s.stepText}>{t}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: renk.zemin },
  scroll: { padding: 24, paddingBottom: 48 },

  emoji: { alignSelf: 'center', marginTop: 20, marginBottom: 12 },
  title: { color: renk.metin, fontSize: 24, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  sub:   { color: renk.metinIkinci, fontSize: 14, textAlign: 'center', lineHeight: 21, marginBottom: 24 },

  codeBox:   { backgroundColor: renk.yuzey, borderRadius: 16, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: renk.vurguSis, marginBottom: 24 },
  adres:     { color: renk.metin, fontSize: 18, fontWeight: '800', textAlign: 'center', marginVertical: 8 },
  adresInp:  { alignSelf: 'stretch', backgroundColor: renk.zemin, color: renk.metin, borderRadius: 12, borderWidth: 1, borderColor: renk.cizgi, padding: 14, fontSize: 16, marginVertical: 10 },
  duzelt:    { color: renk.vurgu, fontSize: 14, fontWeight: '700', marginTop: 14 },
  codeHint:  { color: renk.metinSolgun, fontSize: 12 },

  codeBoxDead: { borderColor: renk.hataSis },
  expired:     { color: renk.hata, fontSize: 12.5, fontWeight: '700', marginBottom: 12 },
  renewBtn:    { marginTop: 12, backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 22 },
  renewText:   { color: renk.metin, fontSize: 13, fontWeight: '800' },

  steps:      { gap: 12, marginBottom: 24 },
  stepsTitle: { color: renk.metin, fontSize: 15, fontWeight: '800', marginBottom: 4 },
  stepRow:    { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepNum:    { width: 24, height: 24, borderRadius: 12, backgroundColor: renk.vurguSis, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: renk.vurguSis },
  stepNumText:{ color: renk.vurgu, fontSize: 12, fontWeight: '800' },
  stepText:   { color: renk.metinIkinci, fontSize: 13, flex: 1, lineHeight: 19 },

  note:      { backgroundColor: renk.uyariSis, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: renk.uyariSis, marginBottom: 20 },
  noteTitle: { color: renk.uyari, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  noteText:  { color: renk.metinIkinci, fontSize: 12, lineHeight: 18 },

  limits:      { backgroundColor: renk.yuzey, borderRadius: 12, padding: 16, gap: 6, marginBottom: 24 },
  limitsTitle: { color: renk.metin, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  limitsItem:  { color: renk.metinIkinci, fontSize: 12.5, lineHeight: 19 },

  outBtn:  { alignItems: 'center', paddingVertical: 14 },
  outText: { color: renk.metinSolgun, fontSize: 13, fontWeight: '600' },
});
