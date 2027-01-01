import { renk } from '../../theme';
import Yuklenemedi from '../../components/Baglanti';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  KeyboardAvoidingView,
  View, Text, TextInput,
  TouchableOpacity, ActivityIndicator, StatusBar,
  Modal, Alert, StyleSheet,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import DuyuruSil from '../../components/DuyuruSil';
import OnayliDugme from '../../components/OnayliDugme';
import { lisanslarim, lisansSil } from '../../services/GeriAlma';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getFirestore, doc, getDoc, setDoc, collection,
  addDoc, getDocs, getDocsFromServer, query, where, serverTimestamp, limit,
} from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { auth } from '../../services/FirebaseConfig';
import { hukukBak } from '../../services/HukukServisi';
import PanelBaslik, { OnayBekliyor, onayDusecekSor } from '../../components/PanelBaslik';
import DalListesi from '../../components/DalListesi';
import { federasyonIsleri } from '../../services/kurumAjani';
import { konularim } from '../../services/sporcuYolu';
import { IsListesi } from '../../components/YolParca';
import { TopluHedef, useEgitim } from '../../components/EgitimParca';
import { KAPSAM, kapsamSuzgeci, onayDuser } from '../../services/kurumKapsami';

// ponytail: lazy getter — avoids module-level getApp() before Firebase init
const db = () => getFirestore(getApp());

export default function FederasyonPanelScreen({ navigation, route }) {
  const [uid, setUid]               = useState(route?.params?.uid || null);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);

  // Profil
  const [fedAdi, setFedAdi]         = useState('');
  const [email, setEmail]           = useState('');
  const [telefon, setTelefon]       = useState('');
  const [sporDali, setSporDali]     = useState('');
  const [kayitliDal, setKayitliDal] = useState('');   // onayın geçerli olduğu dal
  const [dalModal, setDalModal]     = useState(false);

  // İstatistikler
  const [stats, setStats]           = useState({ sporcu: null, lisans: 0 });
  const [onayli, setOnayli]         = useState(true);
  const [sporcular, setSporcular]   = useState(null);   // null: okunmadı
  const egitim = useEgitim('federasyonlar', uid);
  const kaydir = useRef(null), yerler = useRef({});
  const [yuklenemedi, setYuklenemedi] = useState(false);

  // Duyurular
  const [duyuruText, setDuyuruText] = useState('');
  const [duyurular, setDuyurular]   = useState([]);
  const [duyuruSaving, setDuyuruSaving] = useState(false);

  // Modals
  const [lisansModal, setLisansModal]   = useState(false);
  const [lisanslar, setLisanslar]       = useState(null);   // null: kapalı
  const [lisansAdi, setLisansAdi]       = useState('');
  const [lisansNo, setLisansNo]         = useState('');
  const [lisansSaving, setLisansSaving] = useState(false);

  // ─── Init ───────────────────────────────────────────────────────
  useEffect(() => {
    let active = true;
    (async () => {
      await auth.authStateReady();
      const resolvedUid = auth.currentUser?.uid || route?.params?.uid;
      if (!resolvedUid) { setLoading(false); return; }
      if (active) setUid(resolvedUid);

      // Ayrı denenir: onaysız hesapta sporcu sayımı reddedilir; eskiden o ret
      // federasyonun KENDİ bilgilerini de boş gösteriyordu.
      try {
        const fedSnap = await getDoc(doc(db(), 'federasyonlar', resolvedUid));
        const d = fedSnap.exists() ? fedSnap.data() : {};
        if (!active) return;
        setFedAdi(d.fedAdi || ''); setEmail(d.email || ''); setTelefon(d.telefon || '');
        setSporDali(d.sporDali || ''); setKayitliDal(d.sporDali || '');
        setOnayli(d.onayli === true);
        setStats(x => ({ ...x, lisans: d.lisansSayisi || 0 }));
        const [suzgec] = kapsamSuzgeci('federasyon', d);
        if (suzgec) {
          const l = (await getDocsFromServer(query(collection(db(), 'sporcular'), where(suzgec[0], '==', suzgec[1]), limit(500)))).docs.map(x => ({ id: x.id, ...x.data() }));
          if (active) { setSporcular(l); setStats(x => ({ ...x, sporcu: l.length })); }
        }
      } catch (e) { console.warn('FederasyonPanel bilgi:', e.message); if (active && e.code !== 'permission-denied') setYuklenemedi(true); }
      try {
        const snap = await getDocs(query(collection(db(), 'duyurular'), where('fedUid', '==', resolvedUid)));
        const l = snap.docs.map(x => ({ id: x.id, ...x.data() }));
        l.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        if (active) setDuyurular(l.slice(0, 10));
      } catch (e) { console.warn('FederasyonPanel duyuru:', e.message); }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => { if (uid && sporcular) egitim.yukle(); }, [uid, sporcular]);
  const eylem = (e) => kaydir.current?.scrollTo({ y: Math.max(0, (yerler.current[e] || 0) - 12), animated: true });
  const yeri = (ad) => ({ onLayout: (o) => { yerler.current[ad] = o.nativeEvent.layout.y; } });

  // ─── Kaydet ─────────────────────────────────────────────────────
  const kaydet = useCallback(async () => {
    if (!uid) return;
    // Bilgiler hiç gelmediyse form boştur; kaydetmek gerçek kaydı silerdi.
    const dusecek = onayDuser('federasyon', { onayli, sporDali: kayitliDal }, { sporDali });
    if (dusecek && !(await onayDusecekSor(KAPSAM.federasyon.ad))) return;
    setSaving(true);
    try {
      await setDoc(doc(db(), 'federasyonlar', uid), {
        fedAdi, email, telefon, sporDali, ...(dusecek && { onayli: false }), updatedAt: serverTimestamp(),
      }, { merge: true });
      setKayitliDal(sporDali);
      if (dusecek) { setOnayli(false); setSporcular(null); setStats(x => ({ ...x, sporcu: null })); }
      Alert.alert('Kaydedildi', 'Federasyon bilgileri güncellendi.');
    } catch (e) {
      console.warn('kaydet error:', e);
      Alert.alert('Hata', 'Kayıt başarısız.');
    } finally {
      setSaving(false);
    }
  }, [uid, fedAdi, email, telefon, sporDali, kayitliDal, onayli]);

  // ─── Lisans ver ─────────────────────────────────────────────────
  const lisansVer = useCallback(async () => {
    if (!lisansAdi.trim() || !lisansNo.trim()) {
      Alert.alert('Eksik Bilgi', 'Sporcu adı ve lisans numarası gerekli.');
      return;
    }
    setLisansSaving(true);
    try {
      hukukBak('lisans', { kurumOnayli: onayli });
      await addDoc(collection(db(), 'lisanslar'), {
        fedUid: uid, sporcuAdi: lisansAdi, lisansNo,
        createdAt: serverTimestamp(),
      });
      await setDoc(doc(db(), 'federasyonlar', uid), {
        lisansSayisi: (stats.lisans || 0) + 1,
      }, { merge: true });
      setStats(s => ({ ...s, lisans: s.lisans + 1 }));
      setLisanslar(null);
      setLisansAdi(''); setLisansNo('');
      setLisansModal(false);
      Alert.alert('Lisans Verildi', `${lisansAdi} adına lisans kaydedildi.`);
    } catch (e) {
      console.warn('lisansVer error:', e);
      Alert.alert('Kaydedilemedi', e?.name === 'HukukEngeli' ? e.message : e?.code === 'permission-denied' ? 'Lisans vermek için hesabının yönetici tarafından onaylanması gerekiyor.' : 'Lisans kaydedilemedi. Tekrar dene.');
    } finally {
      setLisansSaving(false);
    }
  }, [uid, lisansAdi, lisansNo, stats.lisans, onayli]);

  // ─── Duyuru yayınla ─────────────────────────────────────────────
  const duyuruYayinla = useCallback(async () => {
    if (!duyuruText.trim()) { Alert.alert('Duyuru boş', 'Önce duyurunu yaz.'); return; }
    setDuyuruSaving(true);
    try {
      hukukBak('duyuru', { kurumOnayli: onayli, metin: duyuruText });
      const ref = await addDoc(collection(db(), 'duyurular'), {
        fedUid: uid, federasyon: fedAdi, sporDali: kayitliDal, metin: duyuruText, createdAt: serverTimestamp(),
      });
      setDuyurular(prev => [{ id: ref.id, metin: duyuruText, createdAt: Date.now() }, ...prev].slice(0, 10));
      setDuyuruText('');
    } catch (e) {
      console.warn('duyuru error:', e);
      Alert.alert('Yayınlanamadı', e?.name === 'HukukEngeli' ? e.message : e?.code === 'permission-denied' ? 'Duyuru için hesabının yönetici tarafından onaylanması gerekiyor.' : 'Duyuru kaydedilemedi. Tekrar dene.');
    } finally {
      setDuyuruSaving(false);
    }
  }, [uid, duyuruText, onayli, fedAdi, kayitliDal]);

  // ─── Render ─────────────────────────────────────────────────────
  if (yuklenemedi) return <Yuklenemedi baslik="Federasyon Paneli" navigation={navigation} route={route} />;
  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
        <ActivityIndicator color={renk.vurgu} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />

      {/* Lisans Modal */}
      <Modal visible={lisansModal} animationType="slide" transparent>
        <KeyboardAvoidingView style={s.modalOverlay} behavior="padding">
          <View style={s.modalBox}>
            <Text style={s.modalTitle}>Lisans Ver</Text>
            <TextInput
              style={s.input}
              placeholder="Sporcu Adı"
              placeholderTextColor={renk.metinSolgun}
              value={lisansAdi}
              onChangeText={setLisansAdi}
            />
            <TextInput
              style={s.input}
              placeholder="Lisans Numarası"
              placeholderTextColor={renk.metinSolgun}
              value={lisansNo}
              onChangeText={setLisansNo}
            />
            <TouchableOpacity activeOpacity={0.85} style={s.btnPrimary} onPress={lisansVer} disabled={lisansSaving}>
              {lisansSaving
                ? <ActivityIndicator color={renk.metin} />
                : <Text style={s.btnText}>Lisans Kaydet</Text>}
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} style={s.btnClose} onPress={() => setLisansModal(false)}>
              <Text style={s.btnText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={dalModal} animationType="slide" onRequestClose={() => setDalModal(false)}>
        <SafeAreaView style={s.root}>
          <PanelBaslik baslik="Spor dalını seç" />
          <DalListesi secili={sporDali} onSec={(d) => { setSporDali(d); setDalModal(false); }} />
          <TouchableOpacity activeOpacity={0.85} style={s.btnClose} onPress={() => setDalModal(false)}>
            <Text style={s.btnText}>Kapat</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      <PanelBaslik baslik="Federasyon Paneli" navigation={navigation} />
      <KlavyeKaydir ref={kaydir} keyboardShouldPersistTaps="handled" contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {!onayli && <OnayBekliyor />}

        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>{fedAdi || 'Federasyon Adı'}</Text>
        </View>

        {/* İstatistikler */}
        <View style={s.statsRow}>
          <StatCard label="Kayıtlı sporcu" value={stats.sporcu ?? '—'} />
          <StatCard label="Verilen lisans" value={stats.lisans} />
        </View>

        {!!sporcular && !!egitim.d && <>
          <View style={{ marginTop: 16 }}><IsListesi isler={federasyonIsleri({ sporcular, duyurular, durum: egitim.d })} navigation={navigation} onEylem={eylem} /></View>
          <View {...yeri('konu')} style={{ marginTop: 12 }}><TopluHedef egitim={egitim} sporcular={sporcular} rol="federasyon" uid={uid} konular={konularim('federasyon')} baslik="Dalındaki sporculara yönlendirme" /></View>
        </>}

        {/* Sporcu Yönetimi */}
        <SectionTitle>Sporcu Yönetimi</SectionTitle>
        <View style={s.card}>
          <TouchableOpacity activeOpacity={0.85} style={s.btnPrimary} onPress={() => navigation.navigate('SporcuListesi', { role: 'federasyon' })}>
            <Text style={s.btnText}>Sporcu listesi (il ve ilçe)</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={[s.btnPrimary, s.btnIkincil, s.mt8]} onPress={() => setLisansModal(true)}>
            <Text style={s.btnText}>Lisans Ver</Text>
          </TouchableOpacity>
          {(stats.lisans > 0 || !!lisanslar?.length) && <TouchableOpacity activeOpacity={0.85} style={[s.btnPrimary, s.btnIkincil, s.mt8]}
            onPress={() => (lisanslar ? setLisanslar(null) : lisanslarim(uid).then(setLisanslar, () => Alert.alert('Açılamadı', 'Lisanslar okunamadı. İnternetini kontrol edip tekrar dene.')))}>
            <Text style={s.btnText}>{lisanslar ? 'Lisansları gizle' : 'Verilen lisanslar'}</Text>
          </TouchableOpacity>}
          {lisanslar?.length === 0 && <Text style={[s.label, s.mt8]}>Kayıtlı lisans bulunamadı.</Text>}
          {(lisanslar || []).map(l => (
            <View key={l.id} style={s.duyuruItem}>
              <Text style={s.duyuruText}>{l.sporcuAdi}, {l.lisansNo}</Text>
              <OnayliDugme yazi="Lisansı sil" tus="Sil" baslik="Lisans kaydı silinsin mi?" metin={`${l.sporcuAdi} adına girilen ${l.lisansNo} numaralı kayıt silinir. Bu geri alınamaz. Resmî lisans değişmez.`}
                yetkisiz="Lisans silmek için hesabının yönetici tarafından onaylı olması gerekiyor."
                is={async () => { await lisansSil(uid, l.id); setLisanslar(x => x.filter(y => y.id !== l.id)); setStats(x => ({ ...x, lisans: Math.max(0, x.lisans - 1) })); }} />
            </View>
          ))}
        </View>

        {/* Duyurular */}
        <View {...yeri('duyuru')}><SectionTitle>Duyuru Yayınla</SectionTitle></View>
        <View style={s.card}>
          <TextInput
            style={[s.input, s.textArea]}
            placeholder="Duyuru metni..."
            placeholderTextColor={renk.metinSolgun}
            multiline
            numberOfLines={4}
            value={duyuruText}
            onChangeText={setDuyuruText}
          />
          <TouchableOpacity activeOpacity={0.85} style={[s.btnPrimary, s.mt8]} onPress={duyuruYayinla} disabled={duyuruSaving}>
            {duyuruSaving
              ? <ActivityIndicator color={renk.metin} />
              : <Text style={s.btnText}>Yayınla</Text>}
          </TouchableOpacity>
          {duyurular.map(d => (
            <View key={d.id} style={s.duyuruItem}>
              <Text style={s.duyuruText}>{d.metin}</Text>
              <DuyuruSil id={d.id} onSilindi={(id) => setDuyurular((l) => l.filter((x) => x.id !== id))} />
            </View>
          ))}
        </View>

        {/* Ayarlar */}
        <SectionTitle>Ayarlar</SectionTitle>
        <View style={s.card}>
          <Text style={s.label}>Federasyon Adı</Text>
          <TextInput style={s.input} value={fedAdi} onChangeText={setFedAdi}
            placeholder="Federasyon adı" placeholderTextColor={renk.metinSolgun} />
          <Text style={[s.label, s.mt8]}>Spor dalı (yalnız bu dalın sporcularını görürsün)</Text>
          <TouchableOpacity style={s.input} onPress={() => setDalModal(true)} accessibilityRole="button">
            <Text style={{ color: sporDali ? renk.metin : renk.metinSolgun }}>{sporDali || 'Spor dalı seç'}</Text>
          </TouchableOpacity>
          <Text style={[s.label, s.mt8]}>E-posta</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail}
            placeholder="iletisim@federasyon.org" placeholderTextColor={renk.metinSolgun}
            keyboardType="email-address" autoCapitalize="none" />
          <Text style={[s.label, s.mt8]}>Telefon</Text>
          <TextInput style={s.input} value={telefon} onChangeText={setTelefon}
            placeholder="+90 5xx xxx xx xx" placeholderTextColor={renk.metinSolgun}
            keyboardType="phone-pad" />
          <TouchableOpacity activeOpacity={0.85} style={[s.btnPrimary, s.mt8]} onPress={kaydet} disabled={saving}>
            {saving
              ? <ActivityIndicator color={renk.metin} />
              : <Text style={s.btnText}>Kaydet</Text>}
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

function StatCard({ label, value }) {
  return (
    <View style={s.statCard}>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function SectionTitle({ children }) {
  return <Text style={s.sectionTitle}>{children}</Text>;
}

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: renk.zemin },
  scroll:       { padding: 16 },
  header:       { alignItems: 'center', marginBottom: 24 },
  headerTitle:  { fontSize: 22, fontWeight: '800', color: renk.metin, textAlign: 'center' },
  headerSub:    { fontSize: 13, color: renk.metinSolgun, marginTop: 4 },

  statsRow:     { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard:     { flex: 1, backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, alignItems: 'center',
                  borderColor: renk.cizgi, borderWidth: 1 },
  statValue:    { color: renk.metin, fontSize: 24, fontWeight: '800' },
  statLabel:    { fontSize: 12, color: renk.metinSolgun, marginTop: 4 },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: renk.metin, marginBottom: 8 },
  card:         { backgroundColor: renk.yuzey, borderRadius: 16, padding: 16,
                  borderWidth: 1, borderColor: renk.cizgi, marginBottom: 24 },

  label:        { fontSize: 12, color: renk.metinSolgun, marginBottom: 4 },
  input:        { backgroundColor: renk.yuzey2, borderWidth: 1, borderColor: renk.cizgi,
                  borderRadius: 10, padding: 12, color: renk.metin, fontSize: 14 },
  textArea:     { height: 90, textAlignVertical: 'top' },

  btnPrimary:   { backgroundColor: renk.vurgu, borderRadius: 10, padding: 14, alignItems: 'center' },
  btnIkincil:   { backgroundColor: renk.yuzey2 },
  btnClose:     { backgroundColor: renk.yuzey2, borderRadius: 10, padding: 12,
                  alignItems: 'center', marginTop: 8 },
  btnText:      { color: renk.metin, fontWeight: '700', fontSize: 14 },
  mt8:          { marginTop: 8 },

  duyuruItem:   { marginTop: 12, borderTopWidth: 1, borderTopColor: renk.cizgi, paddingTop: 10 },
  duyuruText:   { color: renk.metin, fontSize: 13, lineHeight: 20 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox:     { backgroundColor: renk.yuzey, borderTopLeftRadius: 20, borderTopRightRadius: 20,
                  padding: 20, maxHeight: '75%' },
  modalTitle:   { fontSize: 18, fontWeight: '800', color: renk.metin, marginBottom: 16 },
});
