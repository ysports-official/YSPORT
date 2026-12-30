import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  SafeAreaView, KeyboardAvoidingView, ScrollView,
  ActivityIndicator, Alert, StatusBar, Modal,
} from 'react-native';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import Ikon from '../theme/Ikon';
import { SOSYAL_AG_YASI as EN_AZ_YAS } from '../services/hukukKapisi';
import { ROL_ADI, acilacakRol } from '../services/girisRolu';
import { onayAlanlari } from '../services/ConsentService';
import { signUp, ageFromBirthDate, authErrorMessage } from '../services/AuthService';
import { fotografSec, fotografYukle } from '../services/FotografService';
import { ILLER } from '../services/kartKurallari';
import { kulupAdiniEsle } from '../services/kulupAdi';
import { SPORTS_CATALOG } from '../data/sportsCatalog';
import { BELGELER, SOZLESMELER } from '../data/legalTexts';
import { guncelleniyor } from '../services/metinDurumu';
import MetinNotu from '../components/MetinNotu';
import MarkdownMetin from '../components/MarkdownMetin';

// Sade kayıt (TASARIM_sade_kayit_kart_odeme.md §2): 3 adım.
// TC, telefon, boy, gelir beklentisi gibi alanlar kayıttan çıkarıldı —
// ödeme kimliği (TCKN/IBAN) ödeme sağlayıcısında, sosyal medya ve video
// kayıttan SONRA "Sporcu Kartım" ekranında istenir.
const BRANSLAR = SPORTS_CATALOG.map((s) => s.name);
const STEPS = ['1 · Ben', '2 · Spor', '3 · Kart'];

export default function RegisterScreen({ navigation, route }) {
  // Hangi kapıdan gelindiyse hesap o rolle açılır; rol sonradan değiştirilemez.
  const rol = acilacakRol(null, route?.params?.role) || 'sporcu';
  const sporcu = rol === 'sporcu';   // branş, kulüp, cinsiyet ve fotoğraf yalnız sporcuya sorulur
  const sozlesme = SOZLESMELER[rol];
  const adimlar = sporcu ? STEPS : ['1 · Ben', '2 · Onay'];
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [dogumYili, setDogumYili] = useState('');
  // Yaş kapısı için tam doğum tarihi gerekiyor (17/18 sınırı, TMK m.16).
  const [dogumAy, setDogumAy] = useState('');
  const [dogumGun, setDogumGun] = useState('');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [sifreGoster, setSifreGoster] = useState(false);
  const [veliEposta, setVeliEposta] = useState('');
  const [cinsiyet, setCinsiyet] = useState('Erkek');   // SGD normu için

  const [sporDali, setSporDali] = useState('');
  const [sehir, setSehir] = useState('');
  const [kulup, setKulup] = useState('');
  const [kulupYok, setKulupYok] = useState(false);

  const [foto, setFoto] = useState(null);
  const [belge, setBelge] = useState(null);   // uygulama içinde okunan metin
  const [kvkkOnay, setKvkkOnay] = useState(false);
  const kosulKapali = !sozlesme || guncelleniyor(sozlesme);   // oranı güncellenen sözleşme kabul ettirilmez
  const [kosullarOnay, setKosullarOnay] = useState(kosulKapali);

  const birthDate = (dogumYili.length === 4 && dogumAy && dogumGun)
    ? `${dogumYili}-${String(dogumAy).padStart(2, '0')}-${String(dogumGun).padStart(2, '0')}`
    : null;
  const yas   = birthDate ? ageFromBirthDate(birthDate) : null;
  const kucuk = yas !== null && yas < 18;

  const canNext1 =
    ad.trim() && soyad.trim() &&
    birthDate && yas !== null && yas >= EN_AZ_YAS &&
    email.includes('@') && sifre.length >= 6 &&
    (!kucuk || veliEposta.includes('@'));
  const canNext2 = BRANSLAR.includes(sporDali) && ILLER.includes(sehir) && (kulupYok || kulup.trim());

  const fotoSec = async () => {
    try { const s = await fotografSec(); if (s) setFoto(s); }
    catch (e) { Alert.alert('Fotoğraf', e.message); }
  };

  const handleComplete = async () => {
    if (!kvkkOnay || !kosullarOnay) {
      Alert.alert('Uyarı', 'Devam etmek için KVKK ve Kullanım Koşullarını onaylayın.');
      return;
    }
    setSaving(true);
    try {
      const { uid, minor } = await signUp({
        email, password: sifre, fullName: `${ad} ${soyad}`,
        birthDate, role: rol, belgeOnayi: onayAlanlari(rol),   // iki kutu da yukarıda denetlendi
        parentEmail: kucuk ? veliEposta : undefined,
      });

      // Kurum, sponsor ve izleyicinin kaydı signUp içinde tamamlanır; sporcu kartı açılmaz.
      if (!sporcu) return;

      const db = getFirestore(getApp());
      await setDoc(doc(db, 'sporcular', uid), {
        // Yetişkinin kartı herkese açıktır: tam doğum tarihi yazılmaz, yıl yeter.
        uid, ad, soyad, dogumYili, ...(minor ? { birthDate } : {}), cinsiyet, sehir,
        sporDali, kulup: kulupYok ? null : await kulupAdiniEsle(kulup),
        updatedAt: serverTimestamp(), createdAt: serverTimestamp(),
      }, { merge: true });

      // SGD normu cinsiyete göre değişir ve panel profili users/ dokümanından okur.
      // Hesap artık açıldı: bu yazma reddedilirse kaydı "başarısız" gösterme
      // (tekrar denemek 'e-posta kullanımda' hatası verir).
      try { await setDoc(doc(db, 'users', uid), {
        cinsiyet: cinsiyet === 'Kadın' ? 'k' : 'e',
        updatedAt: serverTimestamp(),
      }, { merge: true }); } catch (_) { /* cinsiyet profilden düzeltilebilir */ }

      // Kart fotoğrafı isteğe bağlı: yüklenemezse kayıt bozulmaz, karttan eklenir.
      if (foto) {
        try { await fotografYukle(uid, foto); }
        catch (_) { Alert.alert('Fotoğraf sonra eklenecek', `Hesabın açıldı. ${minor ? 'Velin onay verince fotoğrafını' : 'Fotoğrafını'} "Sporcu Kartım" ekranından ekleyebilirsin.`); }
      }

      // Sonraki sayfayı App.js açar: çocukta veli onayı beklenir, yetişkinde ana sayfa gelir.
    } catch (e) {
      setSaving(false);
      Alert.alert('Kayıt yapılamadı', authErrorMessage(e));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.topRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => step > 1 ? setStep(sporcu ? step - 1 : 1) : navigation.goBack()} accessibilityLabel="Geri">
              <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
            </TouchableOpacity>
            <Text style={styles.title}>{ROL_ADI[rol]} Kaydı</Text>
            <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>{Math.min(step, adimlar.length)}/{adimlar.length}</Text></View>
          </View>

          <View style={styles.tabs}>
            {adimlar.map((s, i) => (
              <View key={s} style={[styles.tab, i + 1 === Math.min(step, adimlar.length) && styles.tabOn, i + 1 < Math.min(step, adimlar.length) && styles.tabDone]}>
                <Text style={[styles.tabText, i + 1 === Math.min(step, adimlar.length) && styles.tabTextOn]}>{s}</Text>
              </View>
            ))}
          </View>

          {step === 1 && (
            <View style={styles.section}>
              <View style={styles.row2}>
                <Field style={{ flex: 1 }} label="Ad *"><TextInput style={styles.inp} placeholder="Adın" placeholderTextColor={renk.metinSolgun} value={ad} onChangeText={setAd} /></Field>
                <Field style={{ flex: 1 }} label="Soyad *"><TextInput style={styles.inp} placeholder="Soyadın" placeholderTextColor={renk.metinSolgun} value={soyad} onChangeText={setSoyad} /></Field>
              </View>
              <Field label="Doğum tarihi * (gün / ay / yıl)">
                <View style={styles.row2}>
                  <TextInput style={[styles.inp, { flex: 1 }]} placeholder="Gün" placeholderTextColor={renk.metinSolgun} keyboardType="number-pad" maxLength={2} value={dogumGun} onChangeText={setDogumGun} />
                  <TextInput style={[styles.inp, { flex: 1 }]} placeholder="Ay" placeholderTextColor={renk.metinSolgun} keyboardType="number-pad" maxLength={2} value={dogumAy} onChangeText={setDogumAy} />
                  <TextInput style={[styles.inp, { flex: 1.5 }]} placeholder="Yıl" placeholderTextColor={renk.metinSolgun} keyboardType="number-pad" maxLength={4} value={dogumYili} onChangeText={setDogumYili} />
                </View>
              </Field>
              {yas !== null && yas < EN_AZ_YAS && (
                <Text style={styles.warnBox}><I name="alert" size={14} color={renk.hata} /> {EN_AZ_YAS} yaşından küçükler için şimdilik hesap açamıyoruz.</Text>
              )}
              {kucuk && yas >= EN_AZ_YAS && (
                <View style={styles.minorBox}>
                  <Text style={styles.minorTitle}><I name="account-child" size={14} color={renk.metinIkinci} />  {yas} yaşındasın — veli onayı gerekiyor</Text>
                  <Text style={styles.minorText}>
                    {sporcu ? 'Hesabın hemen açılır; velin onaylayana kadar kartın sponsorlara görünmez. Sponsor parası velinin hesabına yatar.'
                      : 'Hesabın hemen açılır; velin onaylayana kadar kısıtlı kalır.'}
                  </Text>
                  <Field label="Veli e-postası *">
                    <TextInput style={styles.inp} placeholder="veli@eposta.com" placeholderTextColor={renk.metinSolgun}
                      keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                      value={veliEposta} onChangeText={setVeliEposta} />
                  </Field>
                </View>
              )}
              {sporcu && <Field label="Cinsiyet"><ChipSelect options={['Erkek', 'Kadın']} value={cinsiyet} onChange={setCinsiyet} /></Field>}
              <Field label="E-posta *">
                <TextInput style={styles.inp} placeholder="ornek@eposta.com" placeholderTextColor={renk.metinSolgun}
                  keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                  value={email} onChangeText={setEmail} />
              </Field>
              <Field label="Şifre * (en az 6 karakter)">
                <View style={styles.row2}>
                  <TextInput style={[styles.inp, { flex: 1 }]} placeholder="En az 6 karakter" placeholderTextColor={renk.metinSolgun}
                    secureTextEntry={!sifreGoster} autoCapitalize="none" value={sifre} onChangeText={setSifre} />
                  <TouchableOpacity style={[styles.chip, { justifyContent: 'center' }]} onPress={() => setSifreGoster(!sifreGoster)}>
                    <Text style={styles.chipText}>{sifreGoster ? 'Gizle' : 'Göster'}</Text>
                  </TouchableOpacity>
                </View>
              </Field>
              <TouchableOpacity style={[styles.btn, { opacity: canNext1 ? 1 : 0.4 }]} disabled={!canNext1} onPress={() => setStep(sporcu ? 2 : 3)}>
                <Text style={styles.btnText}>Devam Et →</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 2 && (
            <View style={styles.section}>
              <Field label="Branşın *"><AraSec liste={BRANSLAR} value={sporDali} onChange={setSporDali} ipucu="Branş ara: yüzme, güreş…" /></Field>
              <Field label="İlin *"><AraSec liste={ILLER} value={sehir} onChange={setSehir} ipucu="İl ara: Samsun, İzmir…" /></Field>
              <Field label="Kulübün">
                {!kulupYok && (
                  <TextInput style={styles.inp} placeholder="Kulüp adı" placeholderTextColor={renk.metinSolgun} value={kulup} onChangeText={setKulup} />
                )}
                <TouchableOpacity style={styles.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: kulupYok }} onPress={() => setKulupYok(!kulupYok)}>
                  <View style={[styles.checkbox, kulupYok && styles.checkboxOn]}>{kulupYok && <I name="check" size={13} color={renk.metin} />}</View>
                  <Text style={styles.checkLabel}>Kulübüm yok</Text>
                </TouchableOpacity>
              </Field>
              <TouchableOpacity style={[styles.btn, { opacity: canNext2 ? 1 : 0.4 }]} disabled={!canNext2} onPress={() => setStep(3)}>
                <Text style={styles.btnText}>Devam Et →</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 3 && (
            <View style={styles.section}>
              {sporcu ? <>
              <Text style={styles.stepTitle}>Kart fotoğrafın</Text>
              <TouchableOpacity onPress={fotoSec} style={styles.fotoKutu} activeOpacity={0.85}>
                {foto?.uri
                  ? <Image source={{ uri: foto.uri }} style={styles.fotoKutu} />
                  : <Text style={styles.label}>+ Fotoğraf seç (sonra da ekleyebilirsin)</Text>}
              </TouchableOpacity>
              <Text style={styles.minorText}>Sosyal medya hesaplarını ve tanıtım videonu kayıttan sonra "Sporcu Kartım" ekranından eklersin.</Text>
              </> : ['kulup', 'federasyon', 'temsilci'].includes(rol) && (
                <Text style={styles.minorText}>Kayıttan sonra panelinden {rol === 'kulup' ? 'kulüp adını' : rol === 'federasyon' ? 'spor dalını' : 'görev ilini'} gir. Yönetici kimliğini doğrulayıp onaylayınca sporcuları görürsün.</Text>
              )}
              <TouchableOpacity style={styles.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: kvkkOnay }} onPress={() => setKvkkOnay(!kvkkOnay)}>
                <View style={[styles.checkbox, kvkkOnay && styles.checkboxOn]}>{kvkkOnay && <I name="check" size={13} color={renk.metin} />}</View>
                <Text style={styles.checkLabel}><Text style={styles.belgeLink} onPress={() => setBelge(BELGELER.aydinlatma)}>KVKK Aydınlatma Metni</Text>'ni okudum, kabul ediyorum.</Text>
              </TouchableOpacity>
              {!kosulKapali && <TouchableOpacity style={styles.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: kosullarOnay }} onPress={() => setKosullarOnay(!kosullarOnay)}>
                <View style={[styles.checkbox, kosullarOnay && styles.checkboxOn]}>{kosullarOnay && <I name="check" size={13} color={renk.metin} />}</View>
                <Text style={styles.checkLabel}><Text style={styles.belgeLink} onPress={() => setBelge(sozlesme)}>{sozlesme?.baslik}</Text>'ni kabul ediyorum.</Text>
              </TouchableOpacity>}
              {saving ? (
                <View style={styles.centerBox}><ActivityIndicator color={renk.uyari} size="large" /><Text style={styles.loadMsg}>Kaydediliyor...</Text></View>
              ) : (
                <TouchableOpacity style={[styles.btn, { opacity: kvkkOnay && kosullarOnay ? 1 : 0.4 }]} disabled={!kvkkOnay || !kosullarOnay} onPress={handleComplete}>
                  <Text style={styles.btnText}>Kaydı Tamamla</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={!!belge} animationType="slide" onRequestClose={() => setBelge(null)}>
        <SafeAreaView style={styles.container}>
          <View style={styles.topRow}>
            <Text style={styles.title}>{belge?.baslik}</Text>
            <TouchableOpacity style={styles.backBtn} onPress={() => setBelge(null)}><Text style={styles.backArrow}>×</Text></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.scroll}><MetinNotu belge={belge} />{belge && <MarkdownMetin metin={belge.metin} />}</ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// Uzun listeden (76 branş, 81 il) ara-seç: yazdıkça en fazla 8 öneri.
function AraSec({ liste, value, onChange, ipucu }) {
  const [q, setQ] = useState('');
  const kucult = (s) => s.toLocaleLowerCase('tr-TR');
  const sonuc = q ? liste.filter((x) => kucult(x).includes(kucult(q))).slice(0, 8) : [];
  if (value) {
    return (
      <TouchableOpacity style={[styles.chip, styles.chipOn, { alignSelf: 'flex-start' }]} onPress={() => { onChange(''); setQ(''); }}>
        <Text style={[styles.chipText, styles.chipTextOn]}>{value}  ×</Text>
      </TouchableOpacity>
    );
  }
  return (
    <View style={{ gap: 8 }}>
      <TextInput style={styles.inp} placeholder={ipucu} placeholderTextColor={renk.metinSolgun} value={q} onChangeText={setQ} />
      <View style={styles.chipRow}>
        {sonuc.map((x) => (
          <TouchableOpacity key={x} style={styles.chip} onPress={() => onChange(x)}>
            <Text style={styles.chipText}>{x}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function Field({ label, children, style }) {
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function ChipSelect({ options, labels, value, onChange, vertical }) {
  return (
    <View style={vertical ? styles.chipCol : styles.chipRow}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt}
          style={[styles.chip, value === opt && styles.chipOn, vertical && styles.chipFull]}
          onPress={() => onChange(opt)}
        >
          <Text style={[styles.chipText, value === opt && styles.chipTextOn]}>{labels?.[opt] || opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  warnBox:    { color: renk.hata, fontSize: 13, backgroundColor: renk.hataSis, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: renk.hataSis },
  minorBox:   { backgroundColor: renk.vurguSis, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: renk.vurguSis, gap: 8 },
  minorTitle: { color: renk.vurgu, fontSize: 13, fontWeight: '800' },
  minorText:  { color: renk.metinIkinci, fontSize: 12, lineHeight: 18 },
  container: { flex: 1, backgroundColor: renk.zemin },
  scroll:    { flexGrow: 1, padding: 20 },
  topRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backBtn:   { width: 40, height: 40, justifyContent: 'center' },
  backArrow: { color: renk.metin, fontSize: 32, fontWeight: '300' },
  title:     { flex: 1, color: renk.metin, fontSize: 17, fontWeight: '800', textAlign: 'center', marginRight: 40 },
  stepBadge: { backgroundColor: renk.vurguSis, borderWidth: 1, borderColor: renk.vurguSis, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  stepBadgeText: { color: renk.mor, fontSize: 12, fontWeight: '700' },
  tabs: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  tab:  { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: renk.yuzey, alignItems: 'center' },
  tabOn: { backgroundColor: renk.vurgu },
  tabDone: { backgroundColor: renk.vurguSis },
  tabText: { color: renk.metinSolgun, fontSize: 12, fontWeight: '700' },
  tabTextOn: { color: renk.metin },
  section: { gap: 12 },
  row2: { flexDirection: 'row', gap: 10 },
  label: { color: renk.metinIkinci, fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  inp: { backgroundColor: renk.yuzey, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: renk.metin, fontSize: 15, borderWidth: 1, borderColor: renk.cizgi },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipCol: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.cizgi },
  chipFull: { alignSelf: 'stretch' },
  chipOn: { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  chipText: { color: renk.metinIkinci, fontSize: 13, fontWeight: '600' },
  chipTextOn: { color: renk.metin },
  btn: { backgroundColor: renk.vurgu, borderRadius: 14, paddingVertical: 17, alignItems: 'center', marginTop: 8 },
  btnText: { color: renk.metin, fontSize: 16, fontWeight: '800' },
  stepIcon: { fontSize: 36, textAlign: 'center', marginBottom: 8 },
  stepTitle: { color: renk.metin, fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  kvkkBox: { backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.vurguSis, borderRadius: 12, padding: 12, marginBottom: 12 },
  kvkkText: { color: renk.mor, fontSize: 13, lineHeight: 19 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, minHeight: 44 },
  belgeLink: { color: renk.uyari, textDecorationLine: 'underline' },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1, borderColor: renk.metinSolgun, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  checkboxOn: { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  checkMark: { color: renk.metin, fontSize: 13, fontWeight: '900' },
  checkLabel: { flex: 1, color: renk.metinIkinci, fontSize: 13, lineHeight: 20 },
  centerBox: { alignItems: 'center', gap: 12, paddingTop: 20 },
  loadMsg: { color: renk.metin, fontSize: 14 },
  fotoKutu: { width: 160, height: 200, borderRadius: 14, backgroundColor: renk.yuzey, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
