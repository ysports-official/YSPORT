import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Switch, Alert, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { auth } from '../../services/FirebaseConfig';
import { rizalariOku, rizaDegistir } from '../../services/ConsentService';
import { RIZALAR, SOZLESMELER } from '../../data/legalTexts';
import { engellenenleriOku, engelKaldir } from '../../services/ModerasyonService';
import { fotografSec, fotografYukle, fotografKaldir } from '../../services/FotografService';
import { renk } from '../../theme';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';

export default function ProfileSettingsScreen({ navigation, route }) {
  const kaydir = useRef(null);
  const uid  = route?.params?.uid  || '';
  const role = route?.params?.role || 'sporcu';

  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [notifs,   setNotifs]   = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [wearable, setWearable] = useState(true);
  const [devMode,  setDevMode]  = useState(false);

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

  const [ad,      setAd]      = useState('');
  const [soyad,   setSoyad]   = useState('');
  const [yas,     setYas]     = useState('');
  const [sehir,   setSehir]   = useState('');
  const [branch,  setBranch]  = useState('');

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
          setYas(String(d.yas || ''));
          setSehir(d.sehir || '');
          setBranch(d.sporDali || '');
        }
        setRizalar(await rizalariOku(u.uid));
        setEngelliler(await engellenenleriOku());

        // Fotoğraf `sporcular/{uid}` altında durur — storage.rules görünürlüğü
        // oradan okuyor, VideoService de aynı kaydı kullanıyor. `users` ile
        // ikiye bölünürse biri güncellenip diğeri unutulur.
        try {
          const sp = await getDoc(doc(getFirestore(getApp()), 'sporcular', u.uid));
          if (sp.exists()) setFotoUrl(sp.data().fotoUrl || null);
        } catch (e) {
          console.warn('foto oku:', e.message);
        }
      } catch (e) {
        console.warn('ProfileSettings load:', e.message);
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
    setSaving(true);
    try {
      const u = auth.currentUser;
      if (!u) throw new Error('Oturum yok');
      await setDoc(doc(getFirestore(getApp()), 'users', u.uid), {
        ad, soyad,
        displayName: `${ad} ${soyad}`.trim(),
        yas: Number(yas) || 0,
        sehir, sporDali: branch,
        updatedAt: new Date(),
      }, { merge: true });
      Alert.alert('Kaydedildi', 'Profiliniz güncellendi.');
    } catch (e) {
      Alert.alert('Hata', e.message);
    } finally {
      setSaving(false);
    }
  };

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
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.title}>Ayarlar</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView ref={kaydir} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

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
            <TouchableOpacity onPress={fotografiKaldir} style={{ marginTop: 6 }}>
              <Text style={{ color: renk.hata, fontSize: 12, fontWeight: '600' }}>Resmi kaldır</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hesap Ayarları */}
        <Text style={s.sectionHeader}>Hesap & Güvenlik</Text>
        <View style={s.group}>
          <Field label="Ad"    value={ad}     onChangeText={setAd} />
          <Field label="Soyad" value={soyad}  onChangeText={setSoyad} />
          <Field label="Yaş"   value={yas}    onChangeText={setYas}    keyboardType="numeric" />
          <Field label="Şehir" value={sehir}  onChangeText={setSehir} />
          <Field label="Branş" value={branch} onChangeText={setBranch} last />
          <TouchableOpacity style={s.saveBtn} onPress={save} disabled={saving}>
            {saving
              ? <ActivityIndicator color={renk.metin} />
              : <Text style={s.saveBtnText}>Kaydet ve Güncelle</Text>}
          </TouchableOpacity>
        </View>

        {/* Uygulama Tercihleri */}
        <Text style={s.sectionHeader}>Uygulama Tercihleri</Text>
        <View style={s.group}>
          <PrefRow
            title="Karanlık Mod (Dark Mode)"
            desc="Göz yormayan siyah arayüz"
            value={darkMode}
            onValueChange={setDarkMode}
          />
          <PrefRow
            title="Push Bildirimleri"
            desc="Sponsorluk tekliflerini anında al"
            value={notifs}
            onValueChange={setNotifs}
          />
          <PrefRow
            title="Giyilebilir Cihaz Senkronu"
            desc="Apple Watch, WHOOP arka plan veri aktarımı"
            value={wearable}
            onValueChange={setWearable}
            last
          />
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
            DİKKAT — İSİM GÖSTERİLEMİYOR: güvenlik kuralları başkasının `users`
            kaydını okumaya izin vermiyor (bilerek — e-posta ile kullanıcı
            arama yolu açılmasın diye). Elimizde yalnızca uid var. İsim
            gerekirse engelleme anında adı da kaydetmek gerekir. */}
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
                <Text style={s.contractTitle}>Kullanıcı {eu.slice(0, 6)}…</Text>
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

        {/* Geliştirici Modu */}
        <Text style={s.sectionHeader}>Geliştirici & Sistem</Text>
        <View style={s.group}>
          <PrefRow
            title="Kaldırım Mühendisi Modu"
            desc="Hata ayıklama ve derin analiz telemetrisi"
            value={devMode}
            onValueChange={(v) => {
              setDevMode(v);
              if (v) Alert.alert('KM Modu Aktif!', 'Debug telemetrisi açıldı.');
            }}
            titleColor={renk.uyari}
            last
          />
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

      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChangeText, keyboardType, last }) {
  return (
    <View style={[styles.field, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        placeholderTextColor={renk.metinSolgun}
      />
    </View>
  );
}

function PrefRow({ title, desc, value, onValueChange, titleColor, last }) {
  return (
    <View style={[styles.prefRow, last && { borderBottomWidth: 0 }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.prefTitle, titleColor && { color: titleColor }]}>{title}</Text>
        <Text style={styles.prefDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: renk.cizgi, true: renk.vurgu }}
        thumbColor={value ? renk.metin : renk.metinSolgun}
      />
    </View>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: renk.zemin },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topbar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  backBtn:       { width: 36, height: 36, justifyContent: 'center' },
  backText:      { color: renk.metin, fontSize: 28, lineHeight: 32 },
  title:         { color: renk.metin, fontSize: 16, fontWeight: '800' },
  scroll:        { padding: 16, paddingBottom: 40 },

  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatar:        { width: 70, height: 70, borderRadius: 35, backgroundColor: renk.vurguSis, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: renk.vurguSis, marginBottom: 8, overflow: 'hidden' },
  avatarFoto:    { width: '100%', height: '100%' },
  fotoOrtu:      { ...StyleSheet.absoluteFillObject, backgroundColor: renk.perde, justifyContent: 'center', alignItems: 'center' },
  fotoYuzdeYazi: { color: renk.metin, fontWeight: '800', fontSize: 13 },
  changePhotoBtn:{ paddingHorizontal: 14, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: renk.cizgi },
  changePhotoText:{ color: renk.metinIkinci, fontSize: 11 },

  sectionHeader: { color: renk.metin, fontSize: 16, fontWeight: '800', marginBottom: 8, marginTop: 4 },
  group:         { backgroundColor: renk.yuzey, borderRadius: 14, marginBottom: 20, borderWidth: 1, borderColor: renk.cizgi, overflow: 'hidden' },
  saveBtn:       { backgroundColor: renk.vurgu, margin: 12, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  saveBtnText:   { color: renk.metin, fontSize: 14, fontWeight: '800' },

  contractRow:   { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  contractRowBorder:{ borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  contractIcon:  { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  contractTitle: { color: renk.metin, fontSize: 13, fontWeight: '700' },
  rizaSatir:   { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14 },
  rizaSonuc:   { color: renk.metinSolgun, fontSize: 10, lineHeight: 14, marginTop: 5, fontStyle: 'italic' },
  rizaDipnot:  { color: renk.metinSolgun, fontSize: 10, lineHeight: 15, paddingHorizontal: 16, marginTop: 8 },
  contractSub:   { color: renk.metinIkinci, fontSize: 10, marginTop: 1 },
  rowArrow:      { color: renk.metinSolgun, fontSize: 18 },

  logoutBtn:     { borderWidth: 1, borderColor: renk.hataSis, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  logoutText:    { color: renk.hata, fontSize: 14, fontWeight: '700' },

  // Yeni eklenen bölümler tema tokenlarını kullanıyor. Dosyanın geri kalanı
  // hâlâ çıplak hex; `tema.test.mjs` cırcırı yeni hex EKLENMESİNİ engelliyor,
  // eski satırlar kademeli taşınacak.
  bosDurum:        { color: renk.metinIkinci, fontSize: 11, lineHeight: 16, padding: 14 },
  engelKaldirBtn:  { borderWidth: 1, borderColor: renk.cizgi, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  engelKaldirText: { color: renk.metinIkinci, fontSize: 11, fontWeight: '700' },

  hesapSilBtn:   { backgroundColor: renk.hataSis, borderWidth: 1, borderColor: renk.hataSis, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  hesapSilText:  { color: renk.hata, fontSize: 14, fontWeight: '800' },
  hesapSilAlt:   { color: renk.metinSolgun, fontSize: 10, marginTop: 2 },
});

const styles = StyleSheet.create({
  field:       { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 14, paddingVertical: 12 },
  fieldLabel:  { color: renk.metinIkinci, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  fieldInput:  { color: renk.metin, fontSize: 15, fontWeight: '600' },
  prefRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  prefTitle:   { color: renk.metin, fontSize: 13, fontWeight: '600', marginBottom: 2 },
  prefDesc:    { color: renk.metinIkinci, fontSize: 10 },
});
