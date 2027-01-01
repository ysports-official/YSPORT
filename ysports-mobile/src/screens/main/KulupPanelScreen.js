import { renk } from '../../theme';
import Yuklenemedi from '../../components/Baglanti';
import { auth } from '../../services/FirebaseConfig';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  Modal, Alert, ActivityIndicator, KeyboardAvoidingView,
  StyleSheet, StatusBar, Share, Linking,
} from 'react-native';
import DuyuruSil from '../../components/DuyuruSil';
import OnayliDugme from '../../components/OnayliDugme';
import { kulupTeklifleri, satirTeklifi, teklifGeriCek } from '../../services/GeriAlma';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getFirestore, doc, getDoc, setDoc, collection,
  addDoc, getDocs, getDocsFromServer, query, where,
  serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { hukukBak } from '../../services/HukukServisi';
import PanelBaslik, { OnayBekliyor, onayDusecekSor } from '../../components/PanelBaslik';
import { KAPSAM, onayDuser } from '../../services/kurumKapsami';
import { ILLER } from '../../services/kartKurallari';
import { listedenBul } from '../../services/aramaGecmisi';
import { ilceBul, ilcelereBol } from '../../services/ilceListesi';
import { adayBekliyor } from '../../services/bugunKurallari';
import { KAYIT_DAVETI, kulupIsleri } from '../../services/kurumAjani';
import { CALISMA, konularim, yol } from '../../services/sporcuYolu';
import { IsListesi } from '../../components/YolParca';
import { TopluHedef, Yoklama, useEgitim } from '../../components/EgitimParca';

// ponytail: lazy getter — avoids module-level getApp() before Firebase init
const db = () => getFirestore(getApp());

const C = {
  bg: renk.zemin, card: renk.yuzey, border: renk.cizgi,
  primary: renk.vurgu, purple: renk.mor, gold: renk.uyari,
  green: renk.basari, red: renk.hata, sec: renk.metinSolgun, white: renk.metin, ikincil: renk.yuzey2,
};

const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

// ─── Small helpers ───────────────────────────────────────────────
function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}
function SectionTitle({ title }) {
  return <Text style={s.sectionTitle}>{title}</Text>;
}
function Btn({ label, onPress, color = C.primary, style, disabled }) {
  return (
    <TouchableOpacity style={[s.btn, { backgroundColor: color }, disabled && { opacity: 0.5 }, style]} onPress={onPress} disabled={disabled}>
      <Text style={s.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}
function Input({ style, ...props }) {
  return <TextInput style={[s.input, style]} placeholderTextColor={C.sec} {...props} />;
}
function Empty({ msg }) {
  return <Text style={s.empty}>{msg}</Text>;
}

// ─── Main Screen ─────────────────────────────────────────────────
export default function KulupPanelScreen({ navigation, route }) {
  const role = route?.params?.role || 'kulup';

  // ponytail: uid as state — authStateReady() in loadAll resolves it safely
  const [uid,      setUid]      = useState(route?.params?.uid || auth.currentUser?.uid || '');
  const [loading,  setLoading]  = useState(true);
  const [yuklenemedi, setYuklenemedi] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [onayli,   setOnayli]   = useState(true);
  const [editMode, setEditMode] = useState(false);

  // Kulüp bilgileri
  const [kulup, setKulup] = useState({
    kulupAdi: '', sehir: '', ilce: '', kurulisYili: '', email: '', telefon: '',
  });
  const [editKulup, setEditKulup] = useState({ ...kulup });

  // Veriler
  const [sporcular,      setSporcular]      = useState([]);
  const [adaylar,        setAdaylar]        = useState([]);
  const [tumAdaylar,     setTumAdaylar]     = useState([]);
  const [temsilci,       setTemsilci]       = useState(null);   // null: okunmadı, false: yok
  const egitim = useEgitim('kulupler', uid);
  const kaydir = useRef(null), yerler = useRef({});
  const [eksikVeri,      setEksikVeri]      = useState(false);
  const [sponsorlar,     setSponsorlar]     = useState([]);
  const [haberler,       setHaberler]       = useState([]);
  const [takvim,         setTakvim]         = useState({});

  // Modallar / formlar
  const [sporcuModal,  setSporcuModal]  = useState(false);
  const [sponsorModal, setSponsorModal] = useState(false);
  const [haberModal,   setHaberModal]   = useState(false);

  const [yeniSporcu,  setYeniSporcu]  = useState({ ad: '', soyad: '', sporDali: '', dogumYili: '' });
  const [yeniSponsor, setYeniSponsor] = useState({ sponsorAdi: '', miktar: '', sporDali: '' });
  const [yeniHaber,   setYeniHaber]   = useState({ baslik: '', icerik: '' });

  // ── Yükle ──
  // Her bölüm AYRI denenir: onaysız kulüpte kurallar sporcu listesini reddeder;
  // eskiden tek ret bütün yüklemeyi düşürüyor, panel sonsuza kadar dönüyordu.
  const loadAll = useCallback(async () => {
    let hatali = false;
    const dene = async (ad, is) => { try { await is(); } catch (e) { hatali = true; console.warn('KulupPanel', ad, e.message); } };
    await auth.authStateReady();
    const resolvedUid = auth.currentUser?.uid || uid;
    if (resolvedUid && resolvedUid !== uid) setUid(resolvedUid);
    if (!resolvedUid) { setLoading(false); return; }
    let data = {};
    try {
      const snap = await getDoc(doc(db(), 'kulupler', resolvedUid));
      data = snap.exists() ? snap.data() : {};
    } catch (e) {
      // Boş form gösterilirse kullanıcı kaydedip gerçek bilgisinin üstüne yazabilir.
      console.warn('KulupPanel bilgi', e.message);
      setYuklenemedi(true);
      return;
    }
    setOnayli(data.onayli === true);
    const base = {
      kulupAdi: data.kulupAdi || '',
      sehir: data.sehir || '',
      ilce: data.ilce || '',
      kurulisYili: data.kurulisYili || '',
      email: data.email || '',
      telefon: data.telefon || '',
    };
    setKulup(base);
    setEditKulup(base);

    const kulupAdi = base.kulupAdi;

    // Sporcular
    if (kulupAdi && data.onayli === true) await dene('sporcular', async () => {
      const ss = await getDocsFromServer(query(collection(db(), 'sporcular'), where('kulup', '==', kulupAdi)));
      setSporcular(ss.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Temsilcinin kararını bekleyen adaylar: eklenen sporcu listede görünmeyince yeniden ekleniyordu.
    await dene('adaylar', async () => {
      const as = await getDocsFromServer(query(collection(db(), 'pendingAthletes'), where('ekleyenKulup', '==', resolvedUid)));
      const l = as.docs.map(d => ({ id: d.id, ...d.data() }));
      setTumAdaylar(l);
      setAdaylar(l.filter(adayBekliyor));
    });

    // Sporcunun işini birlikte yürüttüğü il temsilcisi (yalnız onaylı kurum görebilir).
    if (data.onayli === true && base.sehir) await dene('temsilci', async () => {
      const ts = await getDocs(query(collection(db(), 'ilTemsilcileri'), where('il', '==', base.sehir)));
      setTemsilci(ts.docs.map(d => d.data()).find(t => t.onayli === true) || false);
    });
    if (data.onayli === true) egitim.yukle();

    // Sponsorlar
    await dene('sponsorlar', async () => {
      const [sponsorSnap, teklifler] = await Promise.all([getDocs(collection(db(), 'kulupler', resolvedUid, 'sponsorlar')), kulupTeklifleri(resolvedUid)]);
      setSponsorlar(sponsorSnap.docs.map(d => { const sp = { id: d.id, ...d.data() }; return { ...sp, teklif: satirTeklifi(sp, teklifler) }; }));
    });

    // Duyurular (son 10). `haberler` yalnız konsoldan yazılır (kural); kulübün
    // yayını, onaylı kuruma açık olan `duyurular`a gider. Sıralama cihazda: dizin istemez.
    await dene('duyurular', async () => {
      const hs = await getDocs(query(collection(db(), 'duyurular'), where('kulupUid', '==', resolvedUid)));
      setHaberler(hs.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 10));
    });

    // Takvim
    await dene('takvim', async () => {
      const takSnap = await getDocs(collection(db(), 'kulupler', resolvedUid, 'takvim'));
      const tak = {};
      takSnap.docs.forEach(d => { tak[d.id] = d.data().saat || ''; });
      setTakvim(tak);
    });

    setEksikVeri(hatali);
    setLoading(false);
  }, [uid]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ── Kulüp bilgisi kaydet ──
  const saveKulup = async () => {
    if (!editKulup.kulupAdi.trim()) { Alert.alert('Hata', 'Kulüp adı zorunlu'); return; }
    // Aday sporcu bu ile göre temsilciye düşer; "samsun" yazılırsa kimseye ulaşmazdı.
    const sehir = listedenBul(ILLER, editKulup.sehir);
    if (editKulup.sehir.trim() && !sehir) { Alert.alert('İl bulunamadı', 'Şehir alanına ilinin adını yaz. Örnek: Samsun'); return; }
    // İl temsilcisi ve federasyon sporcuları bu ilçenin altında görür.
    const ilce = ilceBul(sehir, editKulup.ilce);
    if (editKulup.ilce.trim() && !ilce) { Alert.alert('İlçe bulunamadı', sehir ? `${sehir} ilinde böyle bir ilçe yok. Adını kontrol et.` : 'Önce şehrini yaz.'); return; }
    const yeni = { ...editKulup, kulupAdi: editKulup.kulupAdi.trim(), sehir, ilce };
    const dusecek = onayDuser('kulup', { ...kulup, onayli }, yeni);
    if (dusecek && !(await onayDusecekSor(KAPSAM.kulup.ad))) return;
    setSaving(true);
    try {
      await setDoc(doc(db(), 'kulupler', uid), { ...yeni, ...(dusecek && { onayli: false }) }, { merge: true });
    } catch (e) {
      setSaving(false);
      Alert.alert('Kaydedilemedi', 'Bilgiler kaydedilemedi. İnternetini kontrol edip tekrar dene.');
      return;
    }
    setKulup(yeni);
    setEditKulup(yeni);
    if (dusecek) { setOnayli(false); setSporcular([]); }
    setEditMode(false);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    loadAll();
  };

  // ── Sporcu ekle ──
  const addSporcu = async () => {
    const { ad, soyad, sporDali, dogumYili } = yeniSporcu;
    if (!ad.trim() || !soyad.trim() || !sporDali.trim()) {
      Alert.alert('Hata', 'Ad, Soyad ve Spor Dalı zorunlu'); return;
    }
    if (!listedenBul(ILLER, kulup.sehir)) { Alert.alert('Önce ilini kaydet', 'Sporcu, ilinin temsilcisine gider. Kulüp Ayarları\'ndan şehri seçip kaydet.'); return; }
    // Kulüp başkası adına sporcu HESABI açamaz (kural: sporcular/{uid} yalnız
    // sahibi). Bunun yerine il temsilcisinin onay kuyruğuna aday düşer;
    // sporcu kendi hesabını açınca eşleşir. Eskiden bu çağrı sessizce reddediliyordu.
    try {
      const haberVar = await new Promise((r) => Alert.alert('İzin alındı mı?', 'Sporcunun, 18 yaşından küçükse velisinin haberi ve izni var mı? İzin yoksa adını ekleyemezsin.', [
        { text: 'Hayır', style: 'cancel', onPress: () => r(false) }, { text: 'Evet, izin var', onPress: () => r(true) }], { cancelable: false }));
      hukukBak('aday', { kurumOnayli: onayli, haberVar });
      await addDoc(collection(db(), 'pendingAthletes'), {
        ad, soyad, sporDali, dogumYili,
        kulup: kulup.kulupAdi, il: listedenBul(ILLER, kulup.sehir), ekleyenKulup: uid,
        durum: 'bekliyor', createdAt: serverTimestamp(),
      });
      Alert.alert('Gönderildi', 'Sporcu il temsilcisinin onayına gönderildi. Sporcu kendi hesabını açınca kartı oluşur.');
    } catch (e) {
      reddedildi(e); return;
    }
    setYeniSporcu({ ad: '', soyad: '', sporDali: '', dogumYili: '' });
    setSporcuModal(false);
    loadAll();
  };

  const reddedildi = (e) => Alert.alert('Kaydedilemedi', e?.name === 'HukukEngeli' ? e.message : e?.code === 'permission-denied'
    ? 'Bu işlem için hesabının yönetici tarafından onaylanması gerekiyor.'
    : 'İnternetini kontrol edip tekrar dene.');

  // ── Sponsor teklifi ──
  const addSponsor = async () => {
    const { sponsorAdi, miktar, sporDali, athleteId } = yeniSponsor;
    if (!sponsorAdi.trim()) { Alert.alert('Hata', 'Sponsor adı zorunlu'); return; }
    try {
    const hedef = athleteId && sporcular.find((x) => x.id === athleteId);
    hukukBak(athleteId ? 'teklifSporcu' : 'teklif', { kurumOnayli: onayli, sponsor: sponsorAdi, tutar: miktar, kucuk: hedef ? hedef.isMinor : undefined });
    // İki kayıt birlikte yazılır: yarım kalırsa yeniden deneme sporcuya ikinci teklifi yollardı.
    const b = writeBatch(db());
    const teklif = doc(collection(db(), 'sponsorTeklifleri'));
    b.set(teklif, {
      sponsorAdi: sponsorAdi.trim(), miktar, sporDali,
      ...(athleteId ? { athleteId } : {}),   // sporcunun bildirimlerine düşer
      kulup: kulup.kulupAdi,
      kulupUid: uid,
      createdAt: serverTimestamp(),
    });
    // ponytail: ayrıca kulüp sponsorlar subcollection'ına da yaz (liste görünümü için); kimlik aynı ki geri çekilebilsin
    b.set(doc(db(), 'kulupler', uid, 'sponsorlar', teklif.id), {
      sponsorAdi: sponsorAdi.trim(), miktar, sporDali, createdAt: serverTimestamp(),
    });
    await b.commit();
    } catch (e) { reddedildi(e); return; }
    setYeniSponsor({ sponsorAdi: '', miktar: '', sporDali: '' });
    setSponsorModal(false);
    loadAll();
  };

  // ── Haber yayınla ──
  const addHaber = async () => {
    const { baslik, icerik } = yeniHaber;
    if (!baslik.trim() || !icerik.trim()) { Alert.alert('Hata', 'Başlık ve içerik zorunlu'); return; }
    try {
      hukukBak('duyuru', { kurumOnayli: onayli, metin: `${baslik} ${icerik}` });
      await addDoc(collection(db(), 'duyurular'), {
        baslik, metin: icerik, kulup: kulup.kulupAdi, kulupUid: uid,
        createdAt: serverTimestamp(),
      });
    } catch (e) { reddedildi(e); return; }
    setYeniHaber({ baslik: '', icerik: '' });
    setHaberModal(false);
    loadAll();
  };

  // ── Takvim kaydet ──
  const saveTakvim = async () => {
    setSaving(true);
    try {
      await Promise.all(
        // Yüklenmemiş günü yazma: takvim okunamadıysa kayıtlı saatler boşalırdı.
        DAYS.filter(gun => takvim[gun] !== undefined).map(gun =>
          setDoc(doc(db(), 'kulupler', uid, 'takvim', gun), { saat: takvim[gun] || '' }, { merge: true })
        )
      );
      Alert.alert('Kaydedildi', 'Takvim kaydedildi');
    } catch (e) { reddedildi(e); }
    setSaving(false);
  };

  const eylem = (e) => {
    if (e === 'ekle') setSporcuModal(true);
    else if (e === 'davet') Share.share({ message: KAYIT_DAVETI }).catch(() => {});
    else kaydir.current?.scrollTo({ y: Math.max(0, (yerler.current[e] || 0) - 12), animated: true });
  };
  const yeri = (ad) => ({ onLayout: (o) => { yerler.current[ad] = o.nativeEvent.layout.y; } });

  if (yuklenemedi) return <Yuklenemedi baslik="Kulüp Paneli" navigation={navigation} route={route} />;
  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator color={C.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <PanelBaslik baslik="Kulüp Paneli" navigation={navigation} />
      <ScrollView ref={kaydir} contentContainerStyle={s.scroll}>
        {!onayli && <OnayBekliyor />}
        {eksikVeri && (
          <TouchableOpacity onPress={loadAll} style={s.eksik} accessibilityRole="button">
            <Text style={s.eksikYazi}>Bazı bilgiler yüklenemedi. Yeniden denemek için dokun.</Text>
          </TouchableOpacity>
        )}

        {/* ── 1. Header ── */}
        <Card style={s.headerCard}>
          <I name="stadium" size={56} color={C.sec} style={s.logo} />
          {editMode ? (
            <>
              <Input
                value={editKulup.kulupAdi}
                onChangeText={v => setEditKulup(p => ({ ...p, kulupAdi: v }))}
                placeholder="Kulüp Adı"
                style={s.headerInput}
              />
              <View style={s.row}>
                <Btn label={saving ? '...' : 'Kaydet'} onPress={saveKulup} disabled={saving} style={{ flex: 1, marginRight: 6 }} />
                <Btn label="İptal" onPress={() => { setEditMode(false); setEditKulup(kulup); }} color={C.ikincil} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <>
              <Text style={s.kulupAdi}>{kulup.kulupAdi || 'Kulüp Adı Yok'}</Text>
              <Text style={s.kulupMeta}>{[kulup.ilce, kulup.sehir].filter(Boolean).join(', ')}{kulup.sehir && kulup.kurulisYili ? ' · ' : ''}{kulup.kurulisYili ? `Kuruluş ${kulup.kurulisYili}` : ''}</Text>
              <Btn label="Düzenle" onPress={() => setEditMode(true)} color={C.ikincil} style={s.editBtn} />
            </>
          )}
          {saved && <Text style={s.savedMsg}><I name="check" size={14} color={C.green} /> Kaydedildi</Text>}
        </Card>

        {onayli && !!egitim.d && !eksikVeri && <View style={{ marginBottom: 16 }}>
          <IsListesi isler={kulupIsleri({ kulup, sporcular, adaylar: tumAdaylar, takvim, durum: egitim.d })} navigation={navigation} onEylem={eylem} />
        </View>}
        {onayli && temsilci !== null && (
          <Card>
            <Text style={s.fieldLabel}>İl temsilcin</Text>
            <Text style={s.listName}>{temsilci ? [temsilci.ad, temsilci.soyad].filter(Boolean).join(' ') || 'Adını henüz yazmamış' : 'İlinde henüz temsilci yok. Y SPORTS yöneticisine Destek\'ten yazabilirsin.'}</Text>
            {!!temsilci && <Text style={s.listSub}>Sporcularını onaylar, ölçümlerini doğrular, sponsor bulunana kadar seninle birlikte takip eder.</Text>}
            {!!temsilci?.telefon && <Btn label="Temsilciyi ara" color={C.ikincil} style={{ marginTop: 10 }} onPress={() => Linking.openURL(`tel:${String(temsilci.telefon).replace(/[^\d+]/g, '')}`).catch(() => {})} />}
          </Card>
        )}

        {/* ── 2. Özet İstatistikler ── */}
        <SectionTitle title="Özet" />
        <View style={s.statsRow}>
          <StatBox label="Sporcu"         value={sporcular.length} />
          <StatBox label="Sponsor"        value={sponsorlar.length} />
          <StatBox label="Duyuru"         value={haberler.length} />
        </View>

        {/* ── 3. Kadro ── */}
        <SectionTitle title="Sporcu Kadrosu" />
        <Card>
          {sporcular.length === 0
            ? (adaylar.length === 0 && <Empty msg="Henüz sporcu yok" />)
            : ilcelereBol(sporcular, [{ ...kulup, onayli }]).map((g) => (
              <React.Fragment key={g.baslik}>
              <Text style={s.fieldLabel}>{g.baslik} ({g.data.length})</Text>
              {g.data.map(sp => (
              <TouchableOpacity key={sp.id} style={s.listRow} accessibilityLabel={`${sp.fullName || sp.ad || 'Sporcu'}, yolunu aç`}
                onPress={() => navigation.navigate('SporcuYolu', { sporcuUid: sp.id, rol: 'kulup' })}>
                <Text style={s.listName}>{sp.fullName || [sp.ad, sp.soyad].filter(Boolean).join(' ') || 'İsimsiz'}</Text>
                <Text style={[s.listSub, { color: C.primary }]}>Sıradaki: {yol({ sporcu: sp }).siradaki.ad}</Text>
              </TouchableOpacity>
              ))}
              </React.Fragment>
            ))
          }
          {adaylar.map(a => (
            <View key={a.id} style={s.listRow}>
              <Text style={s.listName}>{[a.ad, a.soyad].filter(Boolean).join(' ') || 'İsimsiz'}</Text>
              <Text style={[s.listSub, { color: C.gold }]}>Temsilci onayı bekliyor</Text>
            </View>
          ))}
          {sporcular.length > 0 && <Btn label="Takım sonuçlarını gir" style={{ marginTop: 10 }}
            onPress={() => navigation.navigate('HizliKayit', { onayTur: 'kulup', sporcular: sporcular.map((sp) => ({ id: sp.id, ad: sp.fullName || [sp.ad, sp.soyad].filter(Boolean).join(' ') || 'İsimsiz' })) })} />}
          <Btn label="+ Sporcu Ekle" onPress={() => setSporcuModal(true)} color={C.ikincil} style={{ marginTop: 10 }} />
          <Btn label="Sporcu ara (keşif)" onPress={() => navigation.navigate('SporcuAra')} color={C.ikincil} style={{ marginTop: 10 }} />
        </Card>

        {/* ── Eğitim: yoklama ve haftanın çalışma konusu ── */}
        {onayli && <>
          <View {...yeri('yoklama')}><SectionTitle title="Eğitim" /><Yoklama egitim={egitim} sporcular={sporcular} /></View>
          <View {...yeri('konu')} style={{ marginTop: 12, marginBottom: 16 }}><TopluHedef egitim={egitim} sporcular={sporcular} rol="kulup" uid={uid} konular={konularim('kulup').filter((k) => CALISMA.includes(k.kod))} baslik="Haftanın çalışma konusu" /></View>
        </>}

        {/* ── 4. Antrenman Takvimi ── */}
        <View {...yeri('takvim')}><SectionTitle title="Antrenman Takvimi" /></View>
        <Card>
          {DAYS.map(gun => (
            <View key={gun} style={s.takvimRow}>
              <Text style={s.takvimGun}>{gun}</Text>
              <Input
                value={takvim[gun] || ''}
                onChangeText={v => setTakvim(p => ({ ...p, [gun]: v }))}
                placeholder="saat (örn: 18:00)"
                style={s.takvimInput}
              />
            </View>
          ))}
          <Btn label={saving ? 'Kaydediliyor...' : 'Takvimi Kaydet'} onPress={saveTakvim} disabled={saving} color={C.ikincil} style={{ marginTop: 10 }} />
        </Card>

        {/* ── 5. Sponsorluk ── */}
        <SectionTitle title="Sponsorluk" />
        <Card>
          {sponsorlar.length === 0
            ? <Empty msg="Henüz sponsor yok" />
            : sponsorlar.map(sp => (
              <View key={sp.id} style={s.listRow}>
                <Text style={s.listName}>{sp.sponsorAdi}</Text>
                <Text style={s.listSub}>{sp.miktar ? `₺${sp.miktar}` : ''}{sp.sporDali ? ` · ${sp.sporDali}` : ''}</Text>
                {!!sp.teklif?.athleteId && <Text style={s.listSub}>{{ kabul: 'Sporcu kabul etti', red: 'Sporcu reddetti' }[sp.teklif.durum] || 'Sporcunun yanıtı bekleniyor'}</Text>}
                {sp.teklif?.durum !== 'kabul' && <OnayliDugme yazi={sp.teklif && !sp.teklif.durum ? 'Teklifi geri çek' : 'Listeden kaldır'} tus="Kaldır"
                  baslik={sp.teklif && !sp.teklif.durum ? 'Teklif geri çekilsin mi?' : 'Kayıt kaldırılsın mı?'} metin={`${sp.sponsorAdi} kaydı senden${sp.teklif?.athleteId ? ' ve sporcudan' : ''} kalkar. Bu geri alınamaz.`}
                  yetkisiz="Sporcu bu arada teklifi kabul etmiş olabilir. Sayfayı yenileyip yeniden bak."
                  is={async () => { await teklifGeriCek(uid, sp, sp.teklif); setSponsorlar((l) => l.filter((x) => x.id !== sp.id)); }} />}
              </View>
            ))
          }
          <Btn label="+ Yeni Sponsor Teklifi" onPress={() => setSponsorModal(true)} color={C.ikincil} style={{ marginTop: 10 }} />
        </Card>

        {/* ── 6. Haberler ── */}
        <SectionTitle title="Duyurular" />
        <Card>
          {haberler.length === 0
            ? <Empty msg="Henüz duyuru yok" />
            : haberler.map(h => (
              <View key={h.id} style={s.haberRow}>
                <Text style={s.haberBaslik}>{h.baslik}</Text>
                <Text style={s.haberIcerik} numberOfLines={2}>{h.metin}</Text>
                <DuyuruSil id={h.id} onSilindi={(id) => setHaberler((l) => l.filter((x) => x.id !== id))} />
              </View>
            ))
          }
          <Btn label="+ Duyuru Yayınla" onPress={() => setHaberModal(true)} color={C.ikincil} style={{ marginTop: 10 }} />
        </Card>

        {/* ── 7. Kulüp Ayarları ── */}
        <View {...yeri('ayar')}><SectionTitle title="Kulüp Ayarları" /></View>
        <Card style={{ marginBottom: 32 }}>
          {[
            ['kulupAdi', 'Kulüp Adı'],
            ['sehir', 'Şehir'],
            ['ilce', 'İlçe'],
            ['kurulisYili', 'Kuruluş Yılı'],
            ['email', 'İletişim e-postası'],
            ['telefon', 'Telefon'],
          ].map(([field, label]) => (
            <View key={field} style={{ marginBottom: 10 }}>
              <Text style={s.fieldLabel}>{label}</Text>
              <Input
                value={editKulup[field]}
                onChangeText={v => setEditKulup(p => ({ ...p, [field]: v }))}
                placeholder={label}
                keyboardType={field === 'email' ? 'email-address' : field === 'telefon' ? 'phone-pad' : 'default'}
              />
            </View>
          ))}
          <Btn
            label={saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
            onPress={saveKulup}
            disabled={saving}
            style={{ marginTop: 4 }}
          />
          {saved && <Text style={s.savedMsg}><I name="check" size={14} color={C.green} /> Kaydedildi</Text>}
        </Card>
      </ScrollView>

      {/* ── Sporcu Modal ── */}
      <FormModal
        visible={sporcuModal}
        title="Sporcu Ekle"
        onClose={() => setSporcuModal(false)}
        onSave={addSporcu}
      >
        <Input value={yeniSporcu.ad}        onChangeText={v => setYeniSporcu(p=>({...p,ad:v}))}        placeholder="Ad"          style={s.mInput} />
        <Input value={yeniSporcu.soyad}     onChangeText={v => setYeniSporcu(p=>({...p,soyad:v}))}     placeholder="Soyad"       style={s.mInput} />
        <Input value={yeniSporcu.sporDali}  onChangeText={v => setYeniSporcu(p=>({...p,sporDali:v}))}  placeholder="Spor Dalı"   style={s.mInput} />
        <Input value={yeniSporcu.dogumYili} onChangeText={v => setYeniSporcu(p=>({...p,dogumYili:v}))} placeholder="Doğum Yılı"  style={s.mInput} keyboardType="numeric" />
      </FormModal>

      {/* ── Sponsor Modal ── */}
      <FormModal
        visible={sponsorModal}
        title="Sponsor Teklifi"
        onClose={() => setSponsorModal(false)}
        onSave={addSponsor}
      >
        <Input value={yeniSponsor.sponsorAdi} onChangeText={v => setYeniSponsor(p=>({...p,sponsorAdi:v}))} placeholder="Sponsor Adı"     style={s.mInput} />
        <Input value={yeniSponsor.miktar}     onChangeText={v => setYeniSponsor(p=>({...p,miktar:v}))}     placeholder="Teklif Miktarı ₺" style={s.mInput} keyboardType="numeric" />
        <Input value={yeniSponsor.sporDali}   onChangeText={v => setYeniSponsor(p=>({...p,sporDali:v}))}   placeholder="Spor Dalı"        style={s.mInput} />
        <Text style={{ color: C.sec, fontSize: 13, marginBottom: 6 }}>Kimin için? Seçtiğin sporcuya bildirim gider, yanıtı kendisi verir.</Text>
        <ScrollView style={{ maxHeight: 170, marginBottom: 10 }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {[{ id: undefined, fullName: 'Kulübün geneli' }, ...sporcular].map(sp => {
            const secili = yeniSponsor.athleteId === sp.id;
            return (
              <TouchableOpacity key={sp.id || 'kulup'} style={{ paddingVertical: 11 }} accessibilityRole="radio" accessibilityState={{ selected: secili }}
                onPress={() => setYeniSponsor(p => ({ ...p, athleteId: sp.id }))}>
                <Text style={{ color: secili ? C.primary : C.white, fontSize: 15, fontWeight: secili ? '700' : '400' }}>
                  {secili ? '● ' : '○ '}{sp.fullName || [sp.ad, sp.soyad].filter(Boolean).join(' ') || 'İsimsiz'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </FormModal>

      {/* ── Haber Modal ── */}
      <FormModal
        visible={haberModal}
        title="Duyuru Yayınla"
        onClose={() => setHaberModal(false)}
        onSave={addHaber}
      >
        <Input value={yeniHaber.baslik} onChangeText={v => setYeniHaber(p=>({...p,baslik:v}))} placeholder="Başlık" style={s.mInput} />
        <Input
          value={yeniHaber.icerik}
          onChangeText={v => setYeniHaber(p=>({...p,icerik:v}))}
          placeholder="İçerik"
          style={[s.mInput, { height: 80, textAlignVertical: 'top' }]}
          multiline
        />
      </FormModal>
    </SafeAreaView>
  );
}

// ── Reusable modal wrapper ──────────────────────────────────────
function FormModal({ visible, title, onClose, onSave, children }) {
  // ref: iki hızlı dokunuş arasında state henüz yenilenmez, kayıt iki kez giderdi.
  const mesgul = useRef(false);
  const [bekle, setBekle] = useState(false);
  const kaydet = async () => {
    if (mesgul.current) return;
    mesgul.current = true; setBekle(true);
    try { await onSave(); } finally { mesgul.current = false; setBekle(false); }
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={s.modalOverlay} behavior="padding">
        <View style={s.modalBox}>
          <Text style={s.modalTitle}>{title}</Text>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
          <View style={s.row}>
            <Btn label="İptal"  onPress={onClose} color={C.ikincil}   style={{ flex: 1, marginRight: 6 }} />
            <Btn label={bekle ? 'Kaydediliyor...' : 'Kaydet'} onPress={kaydet} disabled={bekle} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function StatBox({ label, value }) {
  return (
    <View style={s.statBox}>
      <Text style={s.statVal}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: C.bg },
  scroll:      { padding: 16 },
  card:        { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 14, marginBottom: 12 },
  headerCard:  { alignItems: 'center', marginBottom: 16 },
  logo:        { marginBottom: 8 },
  kulupAdi:    { fontSize: 22, fontWeight: '800', color: C.white, textAlign: 'center' },
  kulupMeta:   { fontSize: 13, color: C.sec, marginTop: 4, marginBottom: 10 },
  editBtn:     { paddingHorizontal: 24, paddingVertical: 6 },
  headerInput: { textAlign: 'center', fontSize: 18, fontWeight: '700', marginBottom: 10, width: '100%' },
  savedMsg:    { color: C.green, marginTop: 8, fontWeight: '700' },
  sectionTitle:{ color: C.white, fontSize: 16, fontWeight: '800', marginBottom: 8, marginTop: 8 },
  statsRow:    { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statBox:     { flex: 1, backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 12, alignItems: 'center' },
  statVal:     { color: C.white, fontSize: 24, fontWeight: '800' },
  statLabel:   { color: C.sec, fontSize: 12, marginTop: 2 },
  eksik:       { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.gold, padding: 14, marginBottom: 12 },
  eksikYazi:   { color: C.white, fontSize: 14 },
  listRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  listName:    { color: C.white, fontWeight: '600', fontSize: 14, flex: 1, marginRight: 10 },
  listSub:     { color: C.sec, fontSize: 12 },
  takvimRow:   { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  takvimGun:   { color: C.white, width: 90, fontSize: 13 },
  takvimInput: { flex: 1, paddingVertical: 6 },
  haberRow:    { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  haberBaslik: { color: C.white, fontWeight: '700', marginBottom: 2 },
  haberIcerik: { color: C.sec, fontSize: 12 },
  fieldLabel:  { color: C.sec, fontSize: 12, marginBottom: 4, fontWeight: '600' },
  input:       { backgroundColor: renk.yuzey2, borderWidth: 1, borderColor: C.border, borderRadius: 8, color: C.white, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  btn:         { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  btnText:     { color: C.white, fontWeight: '700', fontSize: 14 },
  empty:       { color: C.sec, textAlign: 'center', paddingVertical: 12, fontSize: 13 },
  row:         { flexDirection: 'row' },
  modalOverlay:{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox:    { maxHeight: '100%', backgroundColor: C.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, borderTopWidth: 1, borderColor: C.border },
  modalTitle:  { color: C.white, fontSize: 17, fontWeight: '800', marginBottom: 14 },
  mInput:      { marginBottom: 10 },
});
