/**
 * ParentConsentScreen — veli, KENDİ cihazından çocuğunun hesabını onaylar
 *
 * Sözleşme (EK-1 Veli Muvafakatnamesi) gereği:
 * - Onay veliye ait ayrı bir cihazdan alınır; çocuğun telefonundan verilen onay geçersizdir.
 * - İzinler AYRI AYRI verilir; zorunlu olmayanların verilmemesi hizmeti engellemez.
 * - Veli onayını her zaman geri alabilir.
 *
 * Bu ekran giriş gerektirmez — veli hesabı olmadan da onay verebilir.
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import { submitParentalConsent, withdrawParentalConsent } from '../services/AuthService';
import { CAYMA_SURESI_SAAT, kalanSureMetni } from '../services/consentRules';
import { DESTEK_EPOSTA } from '../data/iletisim';

export default function ParentConsentScreen({ navigation }) {
  const [athleteEmail, setAthleteEmail] = useState('');
  const [token, setToken]               = useState('');
  const [parentName, setParentName]     = useState('');
  const [parentTc, setParentTc]         = useState('');
  const [busy, setBusy]                 = useState(false);
  const [err, setErr]                   = useState('');

  // Zorunlu izinler — bunlar olmadan hesap çalışmaz
  const [pKatilim, setPKatilim] = useState(false);
  const [pSozlesme, setPSozlesme] = useState(false);
  // İsteğe bağlı — verilmemesi hizmeti engellemez
  const [pVideo, setPVideo]     = useState(false);
  const [pAI, setPAI]           = useState(false);
  const [pAcik, setPAcik]       = useState(false);
  const [pSponsor, setPSponsor] = useState(false);

  const zorunluTamam = pKatilim && pSozlesme;
  const canSubmit =
    athleteEmail.includes('@') && token.trim().length === 8 &&
    parentName.trim().length > 2 && zorunluTamam && !busy;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true); setErr('');
    try {
      const { already, cayma } = await submitParentalConsent({
        consentToken: token, athleteEmail, parentName, parentTc,
        permissions: {
          katilim: pKatilim,
          sozlesmeOkundu: pSozlesme,
          videoYukleme: pVideo,
          aiAnaliz: pAI,
          acikGorunurluk: pAcik,   // varsayılan KAPALI — kısıtlı görünürlük korunur
          sponsorluk: pSponsor,
        },
      });
      const caymaAcik = !!cayma?.acik;
      const dugmeler = [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ];
      if (caymaAcik) {
        dugmeler.unshift({ text: 'Onayımı geri al', style: 'destructive', onPress: geriAl });
      }

      Alert.alert(
        already ? 'Zaten onaylanmış' : 'Onay tamamlandı',
        already
          ? (caymaAcik
              ? `Bu hesap daha önce onaylanmış. Geri alma süreniz sürüyor `
                + `(kalan: ${kalanSureMetni(cayma.kalanMs)}).`
              : 'Bu hesap daha önce onaylanmış.')
          : `Çocuğunuzun hesabı aktifleşti.\n\nBu onayı önümüzdeki ${CAYMA_SURESI_SAAT} saat `
            + 'içinde bu ekrandan hiçbir gerekçe göstermeden geri alabilirsiniz. Sonrasında '
            + `geri alma talebiniz ${DESTEK_EPOSTA} üzerinden karşılanır.`,
        dugmeler,
      );
      setBusy(false);
    } catch (e) {
      setErr(e.message || 'Onay tamamlanamadı.');
      setBusy(false);
    }
  };

  /** 24 saatlik cayma — veli aynı anahtar + e-posta ile onayını geri alır. */
  const geriAl = () => {
    Alert.alert(
      'Onayı geri al',
      'Onayınızı geri alırsanız çocuğunuzun hesabı yeniden kısıtlanır ve içerik '
      + 'paylaşamaz. Emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Evet, geri al',
          style: 'destructive',
          onPress: async () => {
            setBusy(true); setErr('');
            try {
              await withdrawParentalConsent({ consentToken: token, athleteEmail });
              Alert.alert('Onay geri alındı', 'Çocuğunuzun hesabı yeniden kısıtlandı.',
                [{ text: 'Tamam', onPress: () => navigation.goBack() }]);
            } catch (e) {
              setErr(e.message || 'Geri alınamadı.');
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backArrow}>‹</Text>
          </TouchableOpacity>

          <Text style={s.title}>Veli Onayı</Text>
          <Text style={s.sub}>
            18 yaşından küçük sporcuların Y SPORTS'u kullanabilmesi için yasal temsilcisinin
            onayı gerekir. Bu onayı istediğiniz zaman geri alabilirsiniz.
          </Text>

          {/* ── Kimlik ── */}
          <Text style={s.section}>ÇOCUĞUNUZUN HESABI</Text>
          <Field label="Sporcunun e-posta adresi *">
            <TextInput style={s.inp} placeholder="cocuk@eposta.com" placeholderTextColor={renk.metinSolgun}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
              value={athleteEmail} onChangeText={(t) => { setAthleteEmail(t); setErr(''); }} editable={!busy} />
          </Field>
          <Field label="8 karakterli onay anahtarı *">
            <TextInput style={[s.inp, s.codeInp]} placeholder="ABCD2345" placeholderTextColor={renk.cizgi}
              autoCapitalize="characters" autoCorrect={false} maxLength={8}
              value={token}
              onChangeText={(t) => { setToken(t.toUpperCase().replace(/[^A-Z0-9]/g, '')); setErr(''); }}
              editable={!busy} />
          </Field>
          <Text style={s.hint}>Anahtar, çocuğunuzun uygulamasındaki bekleme ekranında yazıyor.</Text>

          <Text style={s.section}>SİZİN BİLGİLERİNİZ</Text>
          <Field label="Ad Soyad *">
            <TextInput style={s.inp} placeholder="Adınız Soyadınız" placeholderTextColor={renk.metinSolgun}
              value={parentName} onChangeText={setParentName} editable={!busy} />
          </Field>
          <Field label="T.C. Kimlik No (isteğe bağlı)">
            <TextInput style={s.inp} placeholder="12345678901" placeholderTextColor={renk.metinSolgun}
              keyboardType="number-pad" maxLength={11}
              value={parentTc} onChangeText={setParentTc} editable={!busy} />
          </Field>

          {/* ── İzinler ── */}
          <Text style={s.section}>VERDİĞİNİZ İZİNLER</Text>
          <Text style={s.hint}>
            İzinler ayrı ayrı verilir. İşaretlemediğiniz izin verilmemiş sayılır. Zorunlu
            olanlar dışındakileri vermemeniz çocuğunuzun uygulamayı kullanmasını engellemez.
          </Text>

          <Check on={pKatilim} set={setPKatilim} required
            t="Çocuğumun Y SPORTS'a üye olmasına ve profil oluşturmasına izin veriyorum." />
          <Check on={pSozlesme} set={setPSozlesme} required
            t="Sporcu Sözleşmesi'ni ve KVKK Aydınlatma Metni'ni okudum, anladım ve onaylıyorum." />

          <Check on={pVideo} set={setPVideo}
            t="Çocuğumun performans videosu yüklemesine izin veriyorum." />
          <Check on={pAI} set={setPAI}
            t="Videoların yapay zekâ ile ölçülmesine izin veriyorum (sıçrama yüksekliği vb.)." />
          <Check on={pSponsor} set={setPSponsor}
            t="Sponsor markalarla eşleşmesine izin veriyorum. Her kampanya için ayrıca bilgilendirileceğim." />

          <View style={s.warnBox}>
            <Check on={pAcik} set={setPAcik}
              t="Videolarının HERKESE AÇIK keşif akışında gösterilmesine izin veriyorum." />
            <Text style={s.warnText}>
              <I name="alert" size={13} color={renk.uyari} /> Bu izni vermezseniz çocuğunuzun içerikleri yalnızca doğrulanmış kulüp ve
              akademi hesaplarına görünür. Önerimiz: kapalı bırakın.
            </Text>
          </View>

          <View style={s.promise}>
            <Text style={s.promiseTitle}>Y SPORTS taahhüt eder</Text>
            <Text style={s.promiseItem}>• Çocuğunuzdan hiçbir ad altında ücret istenmez.</Text>
            <Text style={s.promiseItem}>• Yetişkinler çocuğunuza özel mesaj gönderemez.</Text>
            <Text style={s.promiseItem}>• Tam konum, ev ve okul adresi asla yayınlanmaz.</Text>
            <Text style={s.promiseItem}>• Yurt dışı kulüp/menajer teması platformdan yapılmaz.</Text>
            <Text style={s.promiseItem}>• Çocuğunuza cezai şart uygulanmaz.</Text>
          </View>

          {err ? <Text style={s.err}>{err}</Text> : null}

          <TouchableOpacity
            style={[s.btn, { opacity: canSubmit ? 1 : 0.4 }]}
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            {busy ? <ActivityIndicator color={renk.metin} /> : <Text style={s.btnText}>Onayı Tamamla</Text>}
          </TouchableOpacity>

          {!zorunluTamam && (
            <Text style={s.hint}>Devam etmek için ilk iki izin zorunludur.</Text>
          )}

          <Text style={s.hint}>
            Onayınızı verdikten sonraki {CAYMA_SURESI_SAAT} saat içinde, hiçbir gerekçe
            göstermeden aşağıdaki bağlantıdan geri alabilirsiniz.
          </Text>
          <TouchableOpacity
            onPress={geriAl}
            disabled={busy || token.trim().length !== 8 || !athleteEmail.includes('@')}
            style={{ paddingVertical: 14, alignItems: 'center' }}
          >
            <Text style={s.geriAlText}>Daha önce verdiğim onayı geri almak istiyorum</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children }) {
  return <View style={{ gap: 6, marginBottom: 12 }}><Text style={s.label}>{label}</Text>{children}</View>;
}

function Check({ on, set, t, required }) {
  return (
    <TouchableOpacity style={s.checkRow} onPress={() => set(v => !v)} activeOpacity={0.7}>
      <View style={[s.box, on && s.boxOn]}>{on ? <I name="check" size={14} color={renk.metin} /> : null}</View>
      <Text style={s.checkText}>
        {t}{required ? <Text style={{ color: renk.hata }}> *</Text> : null}
      </Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: renk.zemin },
  scroll: { padding: 20, paddingBottom: 48 },

  backBtn:   { width: 40, height: 40, justifyContent: 'center', marginBottom: 10 },
  backArrow: { color: renk.metin, fontSize: 32, fontWeight: '300' },

  title: { color: renk.metin, fontSize: 26, fontWeight: '900', marginBottom: 8 },
  sub:   { color: renk.metinIkinci, fontSize: 13, lineHeight: 20, marginBottom: 22 },

  section: { color: renk.metinSolgun, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 20, marginBottom: 10 },
  label:   { color: renk.metinIkinci, fontSize: 12, fontWeight: '600' },
  inp:     { backgroundColor: renk.yuzey, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: renk.metin, fontSize: 15, borderWidth: 1, borderColor: renk.cizgi },
  codeInp: { fontSize: 24, fontWeight: '900', letterSpacing: 4, textAlign: 'center', color: renk.vurgu },
  hint:    { color: renk.metinSolgun, fontSize: 11.5, lineHeight: 17, marginBottom: 8 },

  checkRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10 },
  box:       { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: renk.cizgi, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn:     { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  tick:      { color: renk.metin, fontSize: 14, fontWeight: '900' },
  checkText: { color: renk.metinIkinci, fontSize: 13, flex: 1, lineHeight: 19 },

  warnBox:  { backgroundColor: renk.uyariSis, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: renk.uyariSis, marginTop: 8 },
  warnText: { color: renk.uyari, fontSize: 11.5, lineHeight: 17, marginTop: 4 },

  promise:      { backgroundColor: renk.basariSis, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: renk.basariSis, gap: 5, marginTop: 20 },
  promiseTitle: { color: renk.basari, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  promiseItem:  { color: renk.metinIkinci, fontSize: 12, lineHeight: 18 },

  err: { color: renk.hata, fontSize: 13, marginTop: 16 },
  geriAlText: { color: renk.hata, fontSize: 12.5, fontWeight: '700', textDecorationLine: 'underline' },

  btn:     { backgroundColor: renk.vurgu, borderRadius: 14, paddingVertical: 17, alignItems: 'center', marginTop: 22 },
  btnText: { color: renk.metin, fontSize: 16, fontWeight: '800' },
});
