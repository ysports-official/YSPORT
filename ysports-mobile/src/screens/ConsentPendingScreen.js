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
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import { doc, onSnapshot, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { signOut, onayJetonunuYenile } from '../services/AuthService';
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
      const yeni = await onayJetonunuYenile(uid);
      setCode(yeni);
      setDurum(null);
      Alert.alert('Yeni anahtar hazır', 'Yeni onay anahtarını velinle paylaş.');
    } catch (e) {
      Alert.alert('Yenilenemedi', e.message);
    } finally {
      setYenileniyor(false);
    }
  };

  const suresiDoldu = durum && !durum.gecerli &&
    (durum.sebep === 'suresi_doldu' || durum.sebep === 'tarih_yok');

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <ScrollView contentContainerStyle={s.scroll}>

        <I name="account-child" size={52} color={renk.metinIkinci} style={s.emoji} />
        <Text style={s.title}>Veli onayı bekleniyor</Text>
        <Text style={s.sub}>
          Merhaba {profileParam.fullName || 'sporcu'}! Hesabın oluşturuldu, ama 18 yaşından
          küçük olduğun için velinin onayı gerekiyor. Bu yasal bir zorunluluk.
        </Text>

        {loading ? (
          <ActivityIndicator color={renk.vurgu} size="large" style={{ marginVertical: 30 }} />
        ) : (
          <View style={[s.codeBox, suresiDoldu && s.codeBoxDead]}>
            <Text style={s.codeLabel}>ONAY ANAHTARI</Text>
            <Text style={[s.code, suresiDoldu && s.codeDead]}>{code || '————————'}</Text>
            {suresiDoldu ? (
              <>
                <Text style={s.expired}>Bu anahtarın süresi doldu.</Text>
                <TouchableOpacity
                  style={s.renewBtn}
                  onPress={jetonYenile}
                  disabled={yenileniyor}
                >
                  {yenileniyor
                    ? <ActivityIndicator color={renk.metin} />
                    : <Text style={s.renewText}>Yeni anahtar oluştur</Text>}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={s.codeHint}>Bu kodu velinle paylaş</Text>
                <Text style={s.codeHint}>
                  {durum?.gecerli
                    ? `Kalan süre: ${kalanSureMetni(durum.kalanMs)}`
                    : `${JETON_GECERLILIK_SAAT} saat geçerlidir`}
                </Text>
              </>
            )}
          </View>
        )}

        <View style={s.steps}>
          <Text style={s.stepsTitle}>Velin ne yapacak?</Text>
          <Step n="1" t="Y SPORTS uygulamasını kendi telefonuna indirsin" />
          <Step n="2" t={'Giriş ekranında "Veliyim, çocuğumun hesabını onaylayacağım" seçsin'} />
          <Step n="3" t={"Senin e-postanı ve yukarıdaki 8 karakterli anahtarı girsin"} />
          <Step n="4" t="İzinleri okuyup onaylasın — bitti" />
          <Text style={s.stepText}>
            Anahtar {JETON_GECERLILIK_SAAT} saat geçerlidir. Süresi dolarsa bu ekrandan
            yenisini oluşturabilirsin. Velin onayını verdikten sonraki {CAYMA_SURESI_SAAT} saat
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

        {parentEmail ? (
          <Text style={s.pe}>Kayıtlı veli e-postası: {parentEmail}</Text>
        ) : null}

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

      </ScrollView>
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
  codeLabel: { color: renk.metinSolgun, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  code:      { color: renk.vurgu, fontSize: 32, fontWeight: '900', letterSpacing: 4, marginVertical: 8 },
  codeHint:  { color: renk.metinSolgun, fontSize: 12 },

  codeBoxDead: { borderColor: renk.hataSis },
  codeDead:    { color: renk.metinSolgun, textDecorationLine: 'line-through' },
  expired:     { color: renk.hata, fontSize: 12.5, fontWeight: '700', marginBottom: 12 },
  renewBtn:    { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 22 },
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

  pe: { color: renk.metinSolgun, fontSize: 12, textAlign: 'center', marginBottom: 20 },

  limits:      { backgroundColor: renk.yuzey, borderRadius: 12, padding: 16, gap: 6, marginBottom: 24 },
  limitsTitle: { color: renk.metin, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  limitsItem:  { color: renk.metinIkinci, fontSize: 12.5, lineHeight: 19 },

  outBtn:  { alignItems: 'center', paddingVertical: 14 },
  outText: { color: renk.metinSolgun, fontSize: 13, fontWeight: '600' },
});
