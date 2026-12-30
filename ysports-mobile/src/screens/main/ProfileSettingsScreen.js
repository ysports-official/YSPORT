import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Switch, Alert, ActivityIndicator, Image,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { auth } from '../../services/FirebaseConfig';
import { ILLER } from '../../services/kartKurallari';
import { listedenBul } from '../../services/aramaGecmisi';
import { SPORTS_CATALOG } from '../../data/sportsCatalog';
import { kulupAdiniEsle } from '../../services/kulupAdi';
import { rizalariOku, rizaDegistir } from '../../services/ConsentService';
import { RIZALAR, SOZLESMELER } from '../../data/legalTexts';
import { engellenenleriOku, engelKaldir } from '../../services/ModerasyonService';
import { fotografSec, fotografYukle, fotografKaldir } from '../../services/FotografService';
import { renk } from '../../theme';
import Yuklenemedi from '../../components/Baglanti';
import Ikon from '../../theme/Ikon';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';

export default function ProfileSettingsScreen({ navigation, route }) {
  const kaydir = useRef(null);
  const uid  = route?.params?.uid  || '';
  const role = route?.params?.role || 'sporcu';

  const [loading,  setLoading]  = useState(true);
  const [yuklenemedi, setYuklenemedi] = useState(false);
  const [saving,   setSaving]   = useState(false);

  // Açık rıza kalemleri — KVKK'da rıza HER ZAMAN geri alınabilir olmalı.
  // Onay kapısında "istediğin zaman ayarlardan değiştirebilirsin" yazıyor;
  // o söz burada karşılanıyor.
  const [rizalar,   setRizalar]   = useState({});
  const [rizaIslem, setRizaIslem] = useState(null);   // işlenen kalemin anahtarı

  // Profil fotoğrafı. fotoYuzde null = işlem yok; sayı = yükleme sürüyor.
  const [fotoUrl,   setFotoUrl]   = useState(null);
  const [fotoYuzde, setFotoYuzde] = useState(null);

  // Engellediklerim — Play politikası engellemenin GERİ ALINABİLİR olmasını da
  // istiyor. Tek yönlü engelleme, kullanıcıyı kendi kararına hapsederdi.
  const [engelliler, setEngelliler] = useState([]);
  const [engelAdlari, setEngelAdlari] = useState({});

  const [ad,      setAd]      = useState('');
  const [soyad,   setSoyad]   = useState('');
  const [sehir,   setSehir]   = useState('');
  const [branch,  setBranch]  = useState('');
  const [kulup,   setKulup]   = useState(null);   // null: sporcu kaydı okunamadı → kaydederken dokunma

  useEffect(() => {
    (async () => {
      try {
        await auth.authStateReady();
        const u = auth.currentUser;
        if (!u) { setLoading(false); return; }
        const snap = await getDoc(doc(getFirestore(getApp()), 'users', u.uid));
        if (snap.exists()) {
          const d = snap.data();
          const parts = (d.displayName || '').split(' ');
          setAd(d.ad || parts[0] || '');
          setSoyad(d.soyad || parts.slice(1).join(' ') || '');
          setSehir(d.sehir || '');
          setBranch(d.sporDali || '');
        }
        setRizalar(await rizalariOku(u.uid));
        const engelli = await engellenenleriOku();
        setEngelliler(engelli);
        // Ad yalnız herkese açık sporcu kartından okunur; açık değilse kısa kod kalır.
        engelli.forEach((e) => getDoc(doc(getFirestore(getApp()), 'sporcular', e))
          .then((x) => { const y = x.data(), a = [y?.ad, y?.soyad].filter(Boolean).join(' ') || y?.fullName; if (a) setEngelAdlari((o) => ({ ...o, [e]: a })); })
          .catch(() => {}));

        // Fotoğraf `sporcular/{uid}` altında durur — storage.rules görünürlüğü
        // oradan okuyor, VideoService de aynı kaydı kullanıyor. `users` ile
        // ikiye bölünürse biri güncellenip diğeri unutulur.
        try {
          const sp = await getDoc(doc(getFirestore(getApp()), 'sporcular', u.uid));
          const k = sp.exists() ? sp.data() : {};
          setFotoUrl(k.fotoUrl || null);
          setKulup(k.kulup || '');
          // Kayıt formu şehir ve branşı yalnız sporcu kaydına yazıyor; burada boş görünüyordu.
          setSehir((x) => x || k.sehir || '');
          setBranch((x) => x || k.sporDali || '');
        } catch (e) {
          console.warn('foto oku:', e.message);
        }
      } catch (e) {
        console.warn('ProfileSettings load:', e.message);
        setYuklenemedi(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  /** Galeriden fotoğraf seç, yükle, ekranı güncelle. */
  const fotografiDegistir = async () => {
    try {
      const secim = await fotografSec();
      if (!secim) return;                       // kullanıcı vazgeçti
      const u = auth.currentUser;
      if (!u) { Alert.alert('Oturum bulunamadı.'); return; }

      setFotoYuzde(0);
      const { url } = await fotografYukle(u.uid, secim, setFotoYuzde);
      setFotoUrl(url);
    } catch (e) {
      // Kullanıcıya sebebi söylenir: "bir şeyler ters gitti" hata ayıklanamaz.
      Alert.alert('Fotoğraf yüklenemedi', e.message);
    } finally {
      setFotoYuzde(null);
    }
  };

  const fotografiKaldir = () => {
    Alert.alert('Resmi kaldır', 'Profil fotoğrafın silinsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Kaldır',
        style: 'destructive',
        onPress: async () => {
          try {
            await fotografKaldir(auth.currentUser?.uid);
            setFotoUrl(null);
          } catch (e) {
            Alert.alert('Kaldırılamadı', e.message);
          }
        },
      },
    ]);
  };

  /**
   * Tek bir rızayı açar/kapatır. Kaydet düğmesine BAĞLI DEĞİL: rıza geri alma
   * anında geçerli olmalı, "kaydet"e basmayı beklememeli.
   * Sunucu yazımı başarısız olursa arayüz eski haline döner — kullanıcı
   * kapattığını sanıp açık kalmasın.
   */
  const rizayiDegistir = async (anahtar, yeniDeger) => {
    const eski = rizalar[anahtar] === true;
    setRizalar(p => ({ ...p, [anahtar]: yeniDeger }));
    setRizaIslem(anahtar);
    try {
      await rizaDegistir(auth.currentUser?.uid, anahtar, yeniDeger);
    } catch (e) {
      setRizalar(p => ({ ...p, [anahtar]: eski }));
      Alert.alert('Değiştirilemedi', e.message);
    } finally {
      setRizaIslem(null);
    }
  };

  const save = async () => {
    // Temsilci ve federasyon sporcuyu bu yazımla arar; "samsun" yazılırsa listelerine düşmezdi.
    const il = listedenBul(ILLER, sehir) || (role === 'sporcu' ? '' : sehir.trim());
    const dal = listedenBul(SPORTS_CATALOG.map((x) => x.name), branch) || (role === 'sporcu' ? '' : branch.trim());
    if (sehir.trim() && !il) { Alert.alert('İl bulunamadı', 'Şehir alanına ilinin adını yaz. Örnek: Samsun'); return; }
    if (branch.trim() && !dal) { Alert.alert('Branş bulunamadı', 'Branşının adını kontrol et. Örnek: Güreş'); return; }
    setSaving(true);
    try {
      const u = auth.currentUser;
      if (!u) throw new Error('Oturum yok');
      await setDoc(doc(getFirestore(getApp()), 'users', u.uid), {
        ad, soyad,
        displayName: `${ad} ${soyad}`.trim(),
        sehir: il, sporDali: dal,
        updatedAt: new Date(),
      }, { merge: true });
      // Kulüp, sponsor ve il temsilcisi sporcuyu `sporcular` kaydından görür; eşitlenmezse
      // burada değişen şehir/branş onlara eski hâliyle görünür.
      if (role === 'sporcu') await setDoc(doc(getFirestore(getApp()), 'sporcular', u.uid), {
        ...(ad.trim() && { ad: ad.trim(), soyad: soyad.trim(), fullName: `${ad} ${soyad}`.trim() }),
        ...(il && { sehir: il }),
        ...(dal && { sporDali: dal }),
        ...(kulup !== null && { kulup: (await kulupAdiniEsle(kulup)) || null }),
        updatedAt: new Date(),
      }, { merge: true });
      Alert.alert('Kaydedildi', 'Profilin güncellendi.');
    } catch (e) {
      Alert.alert('Hata', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (yuklenemedi) return <Yuklenemedi baslik="Ayarlar" navigation={navigation} route={route} />;
  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}><ActivityIndicator color={renk.vurgu} size="large" /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />

      {/* Header */}
      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
        <Text style={s.title}>Ayarlar</Text>
        <View style={{ width: 36 }} />
      </View>

      <KlavyeKaydir ref={kaydir} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Profil fotoğrafı — 3 Eyl 2026'ya kadar "Resim Değiştir" butonu
            hiçbir şeye bağlı DEĞİLDİ; basınca hiçbir şey olmuyordu. */}
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            {fotoUrl
              ? <Image source={{ uri: fotoUrl }} style={s.avatarFoto} />
              : <I name="account" size={36} color={renk.metinIkinci} />}
            {fotoYuzde !== null && (
              <View style={s.fotoOrtu}><Text style={s.fotoYuzdeYazi}>%{fotoYuzde}</Text></View>
            )}
          </View>

          <TouchableOpacity
            style={s.changePhotoBtn}
            disabled={fotoYuzde !== null}
            onPress={fotografiDegistir}
          >
            <Text style={s.changePhotoText}>
              {fotoYuzde !== null ? 'Yükleniyor…' : (fotoUrl ? 'Resmi Değiştir' : 'Resim Ekle')}
            </Text>
          </TouchableOpacity>

          {fotoUrl && fotoYuzde === null && (
            <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={fotografiKaldir} style={{ marginTop: 6 }}>
              <Text style={{ color: renk.hata, fontSize: 12, fontWeight: '600' }}>Resmi kaldır</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hesap Ayarları */}
        <Text style={s.sectionHeader}>Hesap & Güvenlik</Text>
        <View style={s.group}>
          <Field label="Ad"    value={ad}     onChangeText={setAd} />
          <Field label="Soyad" value={soyad}  onChangeText={setSoyad} />
          <Field label="Şehir" placeholder="Örn. İstanbul" value={sehir}  onChangeText={setSehir} />
          <Field label="Branş" placeholder="Örn. Futbol" value={branch} onChangeText={setBranch} last={role !== 'sporcu'} />
          {role === 'sporcu' && <Field label="Kulüp" placeholder="Kulübün yoksa boş bırak" value={kulup || ''} onChangeText={setKulup} last />}
          <TouchableOpacity style={s.saveBtn} onPress={save} disabled={saving}>
            {saving
              ? <ActivityIndicator color={renk.metin} />
              : <Text style={s.saveBtnText}>Kaydet ve Güncelle</Text>}
          </TouchableOpacity>
        </View>

        {/* Hukuk & Sözleşmeler */}
        <Text style={s.sectionHeader}>Hukuk & Resmi Sözleşmeler</Text>
        <View style={s.group}>
          {/* Kullanıcıya YALNIZCA kendi rolünün sözleşmesi gösterilir.
              Eskiden role bakılmaksızın üç sabit satır vardı ve biri
              ('sponsor') hiç var olmayan bir metne gidiyordu; sporcu da
              kendisini ilgilendirmeyen "Kulüp İzleme Lisansı"nı görüyordu. */}
          {[
            SOZLESMELER[role]
              ? { icon: 'file-document-outline', title: SOZLESMELER[role].baslik,
                  sub: `sürüm ${SOZLESMELER[role].surum} · onayladığın metin`,
                  type: role, color: renk.vurgu }
              : { icon: 'file-document-outline', title: 'Sözleşme yok',
                  sub: 'Bu rol için sözleşme metni tanımlı değil',
                  type: role, color: renk.metinSolgun },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.type}
              style={[s.contractRow, i < arr.length - 1 && s.contractRowBorder]}
              onPress={() => navigation.navigate('ContractView', { uid, role, contractType: item.type })}
            >
              <View style={[s.contractIcon, { backgroundColor: item.color + '22' }]}>
                <I name={item.icon} size={18} color={item.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.contractTitle}>{item.title}</Text>
                <Text style={s.contractSub}>{item.sub}</Text>
              </View>
              <Text style={s.rowArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── AÇIK RIZA İZİNLERİ ────────────────────────────────────────
            KVKK'da açık rıza HER ZAMAN geri alınabilir; süreye bağlanamaz.
            Onay kapısında kullanıcıya "istediğin zaman ayarlardan
            değiştirebilirsin" sözü veriliyor — burası o sözün karşılığı.
            Değişiklik ANINDA yazılır, "Kaydet" düğmesini beklemez. */}
        <Text style={s.sectionHeader}
          // Menü → "Gizlilik ve veri izinleri" doğrudan bu bölüme gelir
          onLayout={(e) => { if (route?.params?.bolum === 'izinler') kaydir.current?.scrollTo({ y: e.nativeEvent.layout.y - 12, animated: false }); }}>Veri İzinlerim</Text>
        <View style={s.group}>
          {RIZALAR.map((r, i, arr) => (
            <View
              key={r.anahtar}
              style={[s.rizaSatir, i < arr.length - 1 && s.contractRowBorder]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={s.contractTitle}>{r.baslik}</Text>
                <Text style={s.contractSub}>{r.aciklama}</Text>
                <Text style={s.rizaSonuc}>{r.sonucu}</Text>
              </View>
              {rizaIslem === r.anahtar
                ? <ActivityIndicator color={renk.vurgu} />
                : (
                  <Switch
                    value={rizalar[r.anahtar] === true}
                    onValueChange={v => rizayiDegistir(r.anahtar, v)}
                    trackColor={{ false: renk.cizgi, true: renk.basari }}
                    thumbColor={rizalar[r.anahtar] ? renk.basari : renk.metinSolgun}
                  />
                )}
            </View>
          ))}
        </View>
        <Text style={s.rizaDipnot}>
          İzinlerini istediğin zaman kapatabilirsin. Geri alman, o güne kadar
          yapılmış işlemleri etkilemez.
        </Text>

        {/* ── ENGELLEDİKLERİM ───────────────────────────────────────────
            Engelleme geri alınabilir olmak zorunda.
            Ad herkese açık sporcu kartından gelir; `users` kaydı kurallarla kapalı. */}
        <Text style={s.sectionHeader}>Engellediklerim</Text>
        <View style={s.group}>
          {engelliler.length === 0 ? (
            <Text style={s.bosDurum}>
              Kimseyi engellemedin. Keşfet veya Yetenek Avı akışında bir içeriğin
              yanındaki menüden birini engelleyebilirsin.
            </Text>
          ) : engelliler.map((eu, i, arr) => (
            <View key={eu} style={[s.rizaSatir, i < arr.length - 1 && s.contractRowBorder]}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={s.contractTitle}>{engelAdlari[eu] || `Kullanıcı ${eu.slice(0, 6)}…`}</Text>
                <Text style={s.contractSub}>İçeriği sana gösterilmiyor</Text>
              </View>
              <TouchableOpacity
                style={s.engelKaldirBtn}
                onPress={async () => {
                  try {
                    await engelKaldir(eu);
                    setEngelliler(p => p.filter(x => x !== eu));
                  } catch (e) { Alert.alert('Kaldırılamadı', e.message); }
                }}
              >
                <Text style={s.engelKaldirText}>Engeli kaldır</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Çıkış */}
        <TouchableOpacity
          style={s.logoutBtn}
          onPress={() => Alert.alert('Çıkış', 'Hesabınızdan çıkmak istiyor musunuz?', [
            { text: 'İptal', style: 'cancel' },
            { text: 'Çıkış Yap', style: 'destructive', onPress: () => auth.signOut() },
          ])}
        >
          <Text style={s.logoutText}>Hesaptan Çıkış Yap</Text>
        </TouchableOpacity>

        {/* ── HESAP SİLME ───────────────────────────────────────────────
            Google Play, hesap açtıran her uygulamadan uygulama İÇİNDE silme
            yolu istiyor; KVKK m.7 ve GDPR m.17 de aynı hakkı veriyor.
            Ayrı ekrana götürülüyor: geri alınamaz işlem, çıkış düğmesinin
            hemen yanında tek dokunuşluk olmamalı. */}
        <TouchableOpacity
          style={s.hesapSilBtn}
          onPress={() => navigation.navigate('HesapSil', { uid, role })}
        >
          <Text style={s.hesapSilText}>Hesabımı Sil</Text>
          <Text style={s.hesapSilAlt}>Verilerin kalıcı olarak kaldırılır</Text>
        </TouchableOpacity>

      </KlavyeKaydir>
    </SafeAreaView>
  );
}

function Field({ label, value, onChangeText, keyboardType, placeholder, last }) {
  return (
    <View style={[styles.field, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        placeholder={placeholder}
        placeholderTextColor={renk.metinSolgun}
      />
    </View>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: renk.zemin },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topbar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  backBtn:       { width: 36, height: 36, justifyContent: 'center' },
  title:         { color: renk.metin, fontSize: 16, fontWeight: '800' },
  scroll:        { padding: 16, paddingBottom: 40 },

  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatar:        { width: 70, height: 70, borderRadius: 35, backgroundColor: renk.vurguSis, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: renk.vurguSis, marginBottom: 8, overflow: 'hidden' },
  avatarFoto:    { width: '100%', height: '100%' },
  fotoOrtu:      { ...StyleSheet.absoluteFillObject, backgroundColor: renk.perde, justifyContent: 'center', alignItems: 'center' },
  fotoYuzdeYazi: { color: renk.metin, fontWeight: '800', fontSize: 13 },
  changePhotoBtn:{ paddingHorizontal: 14, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: renk.cizgi },
  changePhotoText:{ color: renk.metinIkinci, fontSize: 12.5 },

  sectionHeader: { color: renk.metin, fontSize: 16, fontWeight: '800', marginBottom: 8, marginTop: 4 },
  group:         { backgroundColor: renk.yuzey, borderRadius: 14, marginBottom: 20, borderWidth: 1, borderColor: renk.cizgi, overflow: 'hidden' },
  saveBtn:       { backgroundColor: renk.vurgu, margin: 12, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  saveBtnText:   { color: renk.metin, fontSize: 14, fontWeight: '800' },

  contractRow:   { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  contractRowBorder:{ borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  contractIcon:  { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  contractTitle: { color: renk.metin, fontSize: 13, fontWeight: '700' },
  rizaSatir:   { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14 },
  rizaSonuc:   { color: renk.metinSolgun, fontSize: 12.5, lineHeight: 18, marginTop: 5, fontStyle: 'italic' },
  rizaDipnot:  { color: renk.metinSolgun, fontSize: 12.5, lineHeight: 18, paddingHorizontal: 16, marginTop: 8, marginBottom: 20 },
  contractSub:   { color: renk.metinIkinci, fontSize: 12.5, marginTop: 1 },
  rowArrow:      { color: renk.metinSolgun, fontSize: 18 },

  logoutBtn:     { borderWidth: 1, borderColor: renk.hataSis, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  logoutText:    { color: renk.hata, fontSize: 14, fontWeight: '700' },

  // Yeni eklenen bölümler tema tokenlarını kullanıyor. Dosyanın geri kalanı
  // hâlâ çıplak hex; `tema.test.mjs` cırcırı yeni hex EKLENMESİNİ engelliyor,
  // eski satırlar kademeli taşınacak.
  bosDurum:        { color: renk.metinIkinci, fontSize: 12.5, lineHeight: 18, padding: 14 },
  engelKaldirBtn:  { borderWidth: 1, borderColor: renk.cizgi, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  engelKaldirText: { color: renk.metinIkinci, fontSize: 12.5, fontWeight: '700' },

  hesapSilBtn:   { backgroundColor: renk.hataSis, borderWidth: 1, borderColor: renk.hataSis, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  hesapSilText:  { color: renk.hata, fontSize: 14, fontWeight: '800' },
  hesapSilAlt:   { color: renk.metinSolgun, fontSize: 12.5, marginTop: 2 },
});

const styles = StyleSheet.create({
  field:       { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 14, paddingVertical: 12 },
  fieldLabel:  { color: renk.metinIkinci, fontSize: 12.5, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  fieldInput:  { color: renk.metin, fontSize: 15, fontWeight: '600' },
});
