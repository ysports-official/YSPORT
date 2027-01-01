import { auth } from '../../services/FirebaseConfig';
import { renk } from '../../theme';
import Yuklenemedi from '../../components/Baglanti';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, FlatList, StatusBar, StyleSheet, Alert, Linking,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import KocKarti, { DenetciKarti, useKoc } from '../../components/KocKarti';
import { hukukBak } from '../../services/HukukServisi';
import SosyalOnay from '../../components/SosyalOnay';
import PanelBaslik, { onayDusecekSor } from '../../components/PanelBaslik';
import { KAPSAM, onayDuser } from '../../services/kurumKapsami';
import { ILLER } from '../../services/kartKurallari';
import { listedenBul } from '../../services/aramaGecmisi';
import DuyuruSil from '../../components/DuyuruSil';
import OnayliDugme from '../../components/OnayliDugme';
import { gorevBirak } from '../../services/GeriAlma';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFirestore, doc, getDoc, setDoc, collection, addDoc, getDocs, getDocsFromServer,
  query, where, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { ilceBul, ilcelereBol } from '../../services/ilceListesi';
import { adayBekliyor } from '../../services/bugunKurallari';
import { puanlanabilir } from '../../services/puanDurumu';
import { sgdDogrula, kocPuaniKaydet } from '../../services/SgdSync';
import { piyasaDegeri, bantMetni } from '../../services/piyasaDegeri';
import { KIM, dagilim, yol } from '../../services/sporcuYolu';
import { yollariOku } from '../../services/YolServisi';

// ponytail: lazy getter — avoids module-level getApp() before Firebase init
const db = () => getFirestore(getApp());

const C = {
  bg: renk.zemin, card: renk.yuzey, border: renk.cizgi,
  primary: renk.vurgu, purple: renk.mor, gold: renk.uyari,
  green: renk.basari, red: renk.hata, muted: renk.metinSolgun, white: renk.metin,
};

export default function IlTemsilcisiPanelScreen({ navigation, route }) {
  const [uid, setUid]           = useState(route?.params?.uid || '');
  const [profile, setProfile]   = useState({ ad: '', soyad: '', email: '', telefon: '', il: '' });
  const [temsilci, setTemsilci] = useState({ il: '', ilce: [] });
  const [kayitliIl, setKayitliIl] = useState('');   // onayın geçerli olduğu il
  const [stats, setStats]       = useState({ sporcu: 0, kulup: 0, yeniKayit: 0 });
  const [pending, setPending]   = useState([]);
  // KOÇ GÖREVİ: ilimdeki sporcular — ölçüm doğrulama + 1–5 değerlendirme
  const [sporcularim, setSporcularim] = useState([]);
  const [islem, setIslem] = useState('');
  const [yollar, setYollar] = useState({});       // sporcunun telefonunun yazdığı özet: ölçüm, imza, teklif
  const [kulupler, setKulupler] = useState([]);
  const [acikIlce, setAcikIlce] = useState({});   // dokunulan ilçe başlıkları
  const [duyurular, setDuyurular] = useState([]);
  const duyuruMesgul = useRef(false);
  const [duyuruText, setDuyuruText] = useState('');
  const [ilceInput, setIlceInput]   = useState('');
  const [loading, setLoading]       = useState(true);
  const [yuklenemedi, setYuklenemedi] = useState(false);
  const [gorevler, setGorevler]     = useState([]);   // yöneticinin onayladığı ajan görevleri
  const [saving, setSaving]         = useState(false);
  const [saved, setSaved]           = useState(false);
  const scrollRef = useRef(null);
  const koc = useKoc(uid);
  // Panele her dönüşte koç kayıtları yeniden sayar.
  useEffect(() => { if (!uid) return undefined; koc.yukle(); return navigation.addListener?.('focus', koc.yukle); }, [uid]);

  // ── init ──
  useEffect(() => {
    (async () => {
      await auth.authStateReady();
      const currentUid = auth.currentUser?.uid;
      if (currentUid) setUid(currentUid);
      const resolvedUid = currentUid || uid;
      if (!resolvedUid) { setLoading(false); return; }

      try {
        const [userSnap, temsilciSnap] = await Promise.all([
          getDoc(doc(db(), 'users', resolvedUid)),
          getDoc(doc(db(), 'ilTemsilcileri', resolvedUid)),
        ]);
        if (userSnap.exists()) setProfile(p => ({ ...p, ...userSnap.data() }));
        if (temsilciSnap.exists()) setTemsilci(t => ({ ...t, ...temsilciSnap.data() }));

        const il = temsilciSnap.data()?.il || '';
        setKayitliIl(il);
        // Temsilci ajanı: yönetici onaylayınca görevler buraya yazılır (functions → ajanOnayIsle)
        getDocs(query(collection(db(), 'ilTemsilcileri', resolvedUid, 'gorevler'), where('bitti', '==', false), limit(20)))
          .then((g) => setGorevler(g.docs.map((d) => ({ id: d.id, ...d.data() })))).catch(() => {});
        await Promise.all([
          fetchStats(il),
          fetchPending(il),
          fetchDuyurular(il),
          fetchSporcularim(il),
        ]);
      } catch (e) { console.warn('IlTemsilcisi init:', e); setYuklenemedi(true); }
      finally { setLoading(false); }
    })();
  }, []);

  // Bağlantı yokken getDocs boş liste döndürür: "sporcu yok" yazmak yanlış olurdu. Onaysız hesabın reddi beklenen durumdur.
  const okunamadi = (e) => { if (e.code !== 'permission-denied') setYuklenemedi(true); };

  const fetchStats = async (il) => {
    if (!il) return;
    try {
      // ponytail: count queries via getDocs length — good enough for now, upgrade to count() aggregation if >10k docs
      const kSnap = await getDocs(query(collection(db(), 'kulupler'),  where('sehir', '==', il), limit(500)));
      setKulupler(kSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((k) => k.onayli === true));
      setStats((x) => ({ ...x, kulup: kSnap.size }));
    } catch (e) { console.warn('fetchStats:', e); }
  };

  const fetchSporcularim = async (il) => {
    if (!il) return;
    try {
      // Kayıtlarda il bilgisi 'il' veya 'sehir' alanında olabiliyor; ikisi birleştirilir.
      const [a, b] = await Promise.all([
        getDocsFromServer(query(collection(db(), 'sporcular'), where('il', '==', il), limit(500))),
        getDocsFromServer(query(collection(db(), 'sporcular'), where('sehir', '==', il), limit(500))),
      ]);
      const m = new Map();
      [...a.docs, ...b.docs].forEach(d => m.set(d.id, { id: d.id, ...d.data() }));
      const l = [...m.values()];
      setSporcularim(l);
      const ayBasi = new Date(); ayBasi.setDate(1); ayBasi.setHours(0, 0, 0, 0);
      setStats((x) => ({ ...x, sporcu: l.length, yeniKayit: l.filter((s) => s.createdAt?.toDate?.() >= ayBasi).length }));
      yollariOku(l).then(setYollar);
    } catch (e) { console.warn('fetchSporcularim:', e); okunamadi(e); }
  };

  const handleDogrula = async (a) => {
    setIslem(a.id);
    try {
      const r = await sgdDogrula(a.id, uid);
      setSporcularim(l => l.map(x => x.id === a.id ? { ...x, sgdScore: r.sgd, sgdDogrulayan: r.girilenSayisi ? uid : null } : x));
      Alert.alert(r.girilenSayisi && (r.sgd != null || !puanlanabilir(a.sporDali)) ? 'Doğrulandı' : 'Doğrulanamadı', r.sgd == null ? (!r.girilenSayisi ? 'Sporcunun girdiği ölçüm yok.' : !puanlanabilir(a.sporDali) ? 'Sonuçları doğrulandı. Bu dalda genel puan hesaplanmaz.' : r.uyari || 'Yeterli ölçüm yok.') : `SGD ${r.sgd} yayınlandı.`);
    } catch (e) { Alert.alert('Hata', 'Doğrulama yapılamadı: ' + e.message); }
    finally { setIslem(''); }
  };

  const handleKocPuani = async (a, puan) => {
    try {
      await kocPuaniKaydet(a.id, puan, uid);
      setSporcularim(l => l.map(x => x.id === a.id ? { ...x, kocPuani: puan } : x));
    } catch (e) { Alert.alert('Hata', 'Değerlendirme kaydedilemedi: ' + e.message); }
  };

  const fetchPending = async (il) => {
    if (!il) return;
    try {
      const snap = await getDocsFromServer(query(
        collection(db(), 'pendingAthletes'),
        where('il', '==', il),
        orderBy('createdAt', 'desc'),
        limit(300),   // karar verilenler de sayılır: 20'de eski bekleyen aday görünmüyordu
      ));
      setPending(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(adayBekliyor));
    } catch (e) { console.warn('fetchPending:', e); okunamadi(e); }
  };

  const fetchDuyurular = async (il) => {
    if (!il) return;
    try {
      const snap = await getDocs(query(
        collection(db(), 'duyurular'),
        where('il', '==', il),
        orderBy('createdAt', 'desc'),
        limit(5),
      ));
      setDuyurular(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.warn('fetchDuyurular:', e); }
  };

  const handleApprove = async (athlete) => {
    try {
      // Aday belgesinin kimliği sporcunun uid'i DEĞİL: eskiden sporcular/{adayId}'ye
      // yazılıyor, kural hep reddediyordu. Karar adayın kendi kaydına yazılır.
      await setDoc(doc(db(), 'pendingAthletes', athlete.id), {
        durum: 'onaylandi', kararVeren: uid, kararTarihi: serverTimestamp(),
      }, { merge: true });
      setPending(p => p.filter(a => a.id !== athlete.id));
    } catch (e) { console.warn('approve:', e); Alert.alert('Hata', 'Onaylama başarısız.'); }
  };

  const handleReject = async (athlete) => {
    try {
      await setDoc(doc(db(), 'pendingAthletes', athlete.id), {
        durum: 'reddedildi', kararVeren: uid, kararTarihi: serverTimestamp(),
      }, { merge: true });
      setPending(p => p.filter(a => a.id !== athlete.id));
    } catch (e) { console.warn('reject:', e); Alert.alert('Hata', 'Reddetme başarısız.'); }
  };

  const handleDuyuru = async () => {
    if (duyuruMesgul.current) return;
    if (!duyuruText.trim()) { Alert.alert('Duyuru boş', 'Önce duyurunu yaz.'); return; }
    duyuruMesgul.current = true;   // çift dokunuş aynı duyuruyu iki kez yayınlardı
    try {
      hukukBak('duyuru', { kurumOnayli: temsilci.onayli, metin: duyuruText });
      await addDoc(collection(db(), 'duyurular'), {
        text: duyuruText.trim(), scope: 'il', il: temsilci.il,
        createdBy: uid, createdAt: serverTimestamp(),
      });
      setDuyuruText('');
      await fetchDuyurular(temsilci.il);
    } catch (e) { console.warn('duyuru:', e); Alert.alert('Gönderilemedi', e.name === 'HukukEngeli' ? e.message : 'Duyuru gönderilemedi. Tekrar dene.'); }
    finally { duyuruMesgul.current = false; }
  };

  const handleIlceEkle = async () => {
    if (!ilceInput.trim()) { Alert.alert('İlçe boş', 'Önce ilçenin adını yaz.'); return; }
    const yeni = ilceBul(kayitliIl, ilceInput);
    if (!yeni) { Alert.alert('İlçe bulunamadı', kayitliIl ? `${kayitliIl} ilinde böyle bir ilçe yok. Adını kontrol et.` : 'Önce görev ilini kaydet.'); return; }
    try {
      // Panel `ilce` dizisini okur; alt koleksiyona yazılan ilçe yeniden açınca kayboluyordu.
      const ilce = [...new Set([...(temsilci.ilce || []), yeni])];
      await setDoc(doc(db(), 'ilTemsilcileri', uid), { ilce }, { merge: true });
      setTemsilci(t => ({ ...t, ilce }));
      setIlceInput('');
    } catch (e) { console.warn('ilce:', e); Alert.alert('Kaydedilemedi', 'İlçe eklenemedi. Tekrar dene.'); }
  };

  const handleSaveProfile = async () => {
    // Sporcu ilini listeden seçer; "samsun" yazılırsa hiçbir sporcu eşleşmezdi.
    const il = listedenBul(ILLER, temsilci.il);
    if (temsilci.il?.trim() && !il) { Alert.alert('İl bulunamadı', 'İl adını kontrol et. Örnek: Samsun'); return; }
    const dusecek = onayDuser('temsilci', { onayli: temsilci.onayli, il: kayitliIl }, { il });
    if (dusecek && !(await onayDusecekSor(KAPSAM.temsilci.ad))) return;
    setSaving(true); setSaved(false);
    try {
      await setDoc(doc(db(), 'ilTemsilcileri', uid), { ...profile, il, ...(dusecek && { onayli: false }) }, { merge: true });
      setKayitliIl(il);
      setTemsilci(t => ({ ...t, il, ...(dusecek && { onayli: false }) }));
      if (dusecek) { setSporcularim([]); setPending([]); }
      await setDoc(doc(db(), 'users', uid), profile, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) { console.warn('saveProfile:', e); Alert.alert('Hata', 'Kaydedilemedi.'); }
    finally { setSaving(false); }
  };

  const ilceler = ilcelereBol(sporcularim, kulupler);
  const acik = (g) => acikIlce[g.baslik] ?? sporcularim.length <= 30;   // kalabalık ilde kartlar dokununca çizilir

  if (yuklenemedi) return <Yuklenemedi baslik="İl Temsilcisi Paneli" navigation={navigation} route={route} />;
  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <ActivityIndicator color={C.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <PanelBaslik baslik="İl Temsilcisi Paneli" navigation={navigation} />
      <KlavyeKaydir ref={scrollRef} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={s.header}>
          <View>
            <Text style={s.ilAdi}>{temsilci.il || 'İl Belirlenmedi'}</Text>
            <Text style={s.temsilciAdi}>{profile.ad} {profile.soyad}</Text>
            <View style={s.badge}>
              <Text style={s.badgeText}><I name="map-marker" size={13} color={renk.metin} /> İl Temsilcisi</Text>
            </View>
          </View>
          <TouchableOpacity style={s.editBtn} onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}>
            <Text style={s.editBtnText}>Düzenle</Text>
          </TouchableOpacity>
        </View>

        <KocKarti koc={koc} uid={uid} />
        <DenetciKarti koc={koc} navigation={navigation} />
        <TouchableOpacity style={[s.approveBtn, { marginTop: 10, alignItems: 'center' }]} onPress={() => navigation.navigate('Destek', { uid, role: 'temsilci' })}>
          <Text style={s.approveTxt}>Koçuna soru sor</Text>
        </TouchableOpacity>

        {/* ── İstatistikler ── */}
        <Text style={s.sectionTitle}>İl İstatistikleri</Text>
        <View style={s.statsRow}>
          {[
            { label: 'Sporcu', val: stats.sporcu },
            { label: 'Kulüp', val: stats.kulup },
            { label: 'Bu Ay', val: stats.yeniKayit },
          ].map(({ label, val }) => (
            <View key={label} style={s.statCard}>
              <Text style={s.statVal}>{val}</Text>
              <Text style={s.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* ── Bölge / İlçeler ── */}
        <Text style={s.sectionTitle}>Bölge — {temsilci.il || '?'}</Text>
        <View style={s.card}>
          <Text style={s.ilBig}>{temsilci.il || '—'}</Text>
          {(temsilci.ilce || []).length > 0 && (
            <Text style={s.ilceler}>{(temsilci.ilce || []).join('  •  ')}</Text>
          )}
          <View style={s.row}>
            <TextInput
              style={[s.input, { flex: 1, marginBottom: 0, marginRight: 8 }]}
              placeholder="İlçe adı..."
              placeholderTextColor={C.muted}
              value={ilceInput}
              onChangeText={setIlceInput}
            />
            <TouchableOpacity style={s.smallBtn} onPress={handleIlceEkle}>
              <Text style={s.smallBtnText}>+ Kaydet</Text>
            </TouchableOpacity>
          </View>
        </View>

        {temsilci.onayli !== true && (
          <View style={[s.card, { borderColor: renk.uyari }]}>
            <Text style={s.white}>Hesabın yönetici onayı bekliyor</Text>
            <Text style={s.muted}>Onaylanana kadar sporcu verilerini göremez ve puan doğrulayamazsın.</Text>
          </View>
        )}

        {gorevler.length > 0 && <Text style={s.sectionTitle}>Görevlerin ({gorevler.reduce((n, g) => n + (g.gorevler || []).length, 0)})</Text>}
        {gorevler.map((g) => (
          <View key={g.id} style={s.card}>
            {(g.gorevler || []).map((x) => <Text key={x.sporcu + x.is} style={s.muted}>• {x.is}</Text>)}
            {!!g.not && <Text style={s.muted}>Not: {g.not}</Text>}
            <TouchableOpacity style={[s.approveBtn, { alignSelf: 'flex-start', marginTop: 8 }]}
              onPress={() => setDoc(doc(db(), 'ilTemsilcileri', uid, 'gorevler', g.id), { bitti: true }, { merge: true }).then(() => setGorevler((l) => l.filter((y) => y.id !== g.id))).catch(() => {})}>
              <Text style={s.approveTxt}>Tamamlandı</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* ── Sporcularım (koç görevi) ── */}
        <Text style={s.sectionTitle}>Sporcularım ({sporcularim.length})</Text>
        {sporcularim.length > 0 && (
          <View style={[s.card, { marginBottom: 10 }]}>
            {dagilim(sporcularim, yollar).map((d) => (
              <View key={d.kod} style={[s.row, { justifyContent: 'space-between', minHeight: 28 }]}>
                <Text style={[s.white, { flex: 1 }]}>{d.ad}</Text>
                <Text style={s.muted}>{d.n} sporcu · sıra: {KIM[d.kim]}</Text>
              </View>
            ))}
          </View>
        )}
        {temsilci.onayli === true && sporcularim.length > 0 && (
          <TouchableOpacity style={[s.approveBtn, { alignSelf: 'flex-start', marginBottom: 10 }]}
            onPress={() => navigation.navigate('HizliKayit', { onayTur: 'temsilci', sporcular: sporcularim.map((sp) => ({ id: sp.id, ad: sp.fullName || [sp.ad, sp.soyad].filter(Boolean).join(' ') || 'İsimsiz' })) })}>
            <Text style={s.approveTxt}>Test sonuçlarını gir</Text>
          </TouchableOpacity>
        )}
        {sporcularim.length === 0
          ? <View style={s.card}><Text style={s.muted}>Bu ilde kayıtlı sporcu yok.</Text></View>
          : ilceler.map((g) => (
            <React.Fragment key={g.baslik}>
            <TouchableOpacity style={s.ilceBaslik} accessibilityRole="button" accessibilityState={{ expanded: acik(g) }} onPress={() => setAcikIlce((x) => ({ ...x, [g.baslik]: !acik(g) }))}>
              <Text style={[s.white, { flex: 1 }]}>{g.baslik} ({g.data.length})</Text>
              <I name={acik(g) ? 'chevron-up' : 'chevron-down'} size={22} color={C.muted} />
            </TouchableOpacity>
            {acik(g) && g.data.map(a => {
            const y = yol({ sporcu: a, ...yollar[a.id] });
            const deger = piyasaDegeri({ sgd: a.sgdScore, gelisim: a.sgdGelisim, kocPuani: a.kocPuani });
            return (
              <View key={a.id} style={s.card}>
                <TouchableOpacity style={[s.row, { minHeight: 44 }]} accessibilityRole="button" onPress={() => navigation.navigate('SporcuYolu', { sporcuUid: a.id, rol: 'temsilci' })}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.white}>{a.fullName || [a.ad, a.soyad].filter(Boolean).join(' ') || 'İsimsiz'}</Text>
                    <Text style={[s.muted, { color: C.primary }]}>Sıradaki: {y.siradaki.ad} · {y.biten}/{y.toplam}</Text>
                  </View>
                  <I name="chevron-right" size={22} color={C.muted} />
                </TouchableOpacity>
                <Text style={s.muted}>{a.sporDali || '—'} · SGD {typeof a.sgdScore === 'number' ? a.sgdScore : '—'} · {bantMetni(deger)}</Text>
                <View style={[s.row, { marginTop: 8, flexWrap: 'wrap' }]}>
                  <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} style={s.approveBtn} disabled={islem === a.id} onPress={() => handleDogrula(a)}>
                    <Text style={s.approveTxt}>{islem === a.id ? '...' : 'Ölçümleri doğrula'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.smallBtn, { marginLeft: 6 }]}
                    onPress={() => navigation.navigate('MacAnalizi', { uid: a.id, sporcuAdi: a.fullName || [a.ad, a.soyad].filter(Boolean).join(' ') || 'İsimsiz', onayTur: 'temsilci' })}>
                    <Text style={s.smallBtnText}>Maç analizi</Text>
                  </TouchableOpacity>
                  <View style={s.yildizlar}>
                    <Text style={s.muted}>Antrenör puanı</Text>
                    {[1, 2, 3, 4, 5].map(p => (
                      <TouchableOpacity key={p} hitSlop={{ top: 8, bottom: 8 }} accessibilityRole="button" accessibilityLabel={`${p} yıldız ver`}
                        onPress={() => handleKocPuani(a, p)}>
                        <I name={p <= (a.kocPuani || 0) ? 'star' : 'star-outline'} size={28} color={p <= (a.kocPuani || 0) ? renk.uyari : renk.metinSolgun} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            );
            })}
            </React.Fragment>
          ))}

        {temsilci.onayli === true && <SosyalOnay sporcular={sporcularim}
          onDegis={(id, ag, deger) => setSporcularim((l) => l.map((x) => (x.id === id ? { ...x, sosyalDogrulama: { ...x.sosyalDogrulama, [ag]: deger } } : x)))} />}

        {/* ── Kulüplerim: sporcunun işini kulübüyle birlikte yürütür ── */}
        <Text style={s.sectionTitle}>Kulüplerim ({kulupler.length})</Text>
        {kulupler.length === 0
          ? <View style={s.card}><Text style={s.muted}>İlinde onaylı kulüp yok.</Text></View>
          : [...kulupler].sort((x, z) => (x.ilce || 'zz').localeCompare(z.ilce || 'zz', 'tr')).map((k) => {
            const l = sporcularim.filter((x) => x.kulup === k.kulupAdi), d = [...dagilim(l, yollar)].sort((x, z) => z.n - x.n)[0];
            return (
              <View key={k.id} style={[s.card, s.row]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.white}>{k.kulupAdi}</Text>
                  <Text style={s.muted}>{k.ilce || 'İlçesi yazılmamış'} · {l.length} sporcu{d ? ` · en çok bekleyen adım: ${d.ad}` : ''}</Text>
                </View>
                {!!k.telefon && <TouchableOpacity style={s.smallBtn} onPress={() => Linking.openURL(`tel:${String(k.telefon).replace(/[^\d+]/g, '')}`).catch(() => {})}><Text style={s.smallBtnText}>Ara</Text></TouchableOpacity>}
              </View>
            );
          })}

        {/* ── Sporcu Onay Kuyruğu ── */}
        <Text style={s.sectionTitle}>Onay Kuyruğu ({pending.length})</Text>
        {pending.length === 0
          ? <View style={s.card}><Text style={s.muted}>Bekleyen sporcu yok.</Text></View>
          : pending.map(a => (
            <View key={a.id} style={s.pendingCard}>
              <View style={{ flex: 1 }}>
                <Text style={s.white}>{a.fullName || [a.ad, a.soyad].filter(Boolean).join(' ') || a.name || 'İsimsiz'}</Text>
                <Text style={s.muted}>{[a.sporDali || a.spor || a.sport, a.kulup, a.dogumYili].filter(Boolean).join(' · ')}</Text>
              </View>
              <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} style={s.approveBtn} onPress={() => handleApprove(a)}>
                <Text style={s.approveTxt}>Onayla</Text>
              </TouchableOpacity>
              <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} style={s.rejectBtn} onPress={() => handleReject(a)}>
                <Text style={s.rejectTxt}>Reddet</Text>
              </TouchableOpacity>
            </View>
          ))
        }

        {/* ── Duyuru ── */}
        <Text style={s.sectionTitle}>Duyuru Yayınla</Text>
        <View style={s.card}>
          <TextInput
            style={[s.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="Duyuru metni..."
            placeholderTextColor={C.muted}
            value={duyuruText}
            onChangeText={setDuyuruText}
            multiline
          />
          <TouchableOpacity style={s.primaryBtn} onPress={handleDuyuru}>
            <Text style={s.primaryBtnText}>İle Yayınla</Text>
          </TouchableOpacity>
          {duyurular.map(d => (
            <View key={d.id} style={s.duyuruItem}>
              <Text style={s.white}>{d.text}</Text>
              {d.createdBy === uid && <DuyuruSil id={d.id} onSilindi={(id) => setDuyurular((l) => l.filter((x) => x.id !== id))} />}
            </View>
          ))}
        </View>

        {/* ── Profil Ayarları ── */}
        <Text style={s.sectionTitle}>Profil Ayarları</Text>
        <View style={s.card}>
          {[
            ['Ad', 'ad'], ['Soyad', 'soyad'], ['E-posta', 'email'], ['Telefon', 'telefon'],
          ].map(([label, key]) => (
            <TextInput
              key={key}
              style={s.input}
              placeholder={label}
              placeholderTextColor={C.muted}
              value={profile[key] || ''}
              onChangeText={v => setProfile(p => ({ ...p, [key]: v }))}
              autoCapitalize="none"
            />
          ))}
          <TextInput
            style={s.input}
            placeholder="İl"
            placeholderTextColor={C.muted}
            value={temsilci.il || ''}
            onChangeText={v => setTemsilci(t => ({ ...t, il: v }))}
          />
          <TouchableOpacity style={s.primaryBtn} onPress={handleSaveProfile} disabled={saving}>
            {saving
              ? <ActivityIndicator color={C.white} />
              : <Text style={s.primaryBtnText}>{saved ? 'Kaydedildi' : 'Kaydet'}</Text>
            }
          </TouchableOpacity>
          {saved && <Text style={s.savedMsg}>Kaydedildi</Text>}
          {!!kayitliIl && <OnayliDugme yazi="Temsilcilik görevini bırak" tus="Bırak" baslik="Görevi bırakıyor musun?"
            metin={`${kayitliIl} sporcularını hemen göremez olursun${pending.length ? `; karar bekleyen ${pending.length} aday yeni temsilciye kalır` : ''}. Hesabın açık kalır. Geri dönmek için ilini yeniden yazman ve yönetici onayı gerekir.`}
            is={async () => {
              await gorevBirak(uid);
              setKayitliIl(''); koc.yukle(); setTemsilci(t => ({ ...t, il: '', onayli: false })); setSporcularim([]); setPending([]); setGorevler([]); setKulupler([]); setStats({ sporcu: 0, kulup: 0, yeniKayit: 0 });
              Alert.alert('Görev bırakıldı', 'Artık ilindeki sporcuları görmüyorsun. Emeğin için teşekkürler.');
            }} />}
        </View>

        <View style={{ height: 40 }} />
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: C.bg },
  scroll:       { padding: 16 },
  yildizlar:    { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', marginTop: 6 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  ilAdi:        { fontSize: 22, fontWeight: '800', color: C.white },
  temsilciAdi:  { fontSize: 14, color: C.muted, marginTop: 2 },
  badge:        { backgroundColor: C.primary, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 6 },
  badgeText:    { color: C.white, fontSize: 11, fontWeight: '700' },
  editBtn:      { borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  editBtnText:  { color: C.muted, fontSize: 13 },
  sectionTitle: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  statsRow:     { flexDirection: 'row', gap: 8 },
  statCard:     { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 10, alignItems: 'center', paddingVertical: 12 },
  statVal:      { color: C.white, fontSize: 20, fontWeight: '800' },
  statLabel:    { color: C.muted, fontSize: 12, marginTop: 2 },
  card:         { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 14, marginBottom: 4 },
  ilBig:        { color: C.white, fontSize: 24, fontWeight: '800', marginBottom: 6 },
  ilceler:      { color: C.muted, fontSize: 12, marginBottom: 10 },
  ilceBaslik:   { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 4 },
  row:          { flexDirection: 'row', alignItems: 'center' },
  input:        { backgroundColor: renk.zemin, borderWidth: 1, borderColor: C.border, borderRadius: 8, color: C.white, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10, fontSize: 14 },
  smallBtn:     { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 },
  smallBtnText: { color: C.white, fontWeight: '700', fontSize: 13 },
  primaryBtn:   { backgroundColor: C.primary, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  primaryBtnText: { color: C.white, fontWeight: '700', fontSize: 15 },
  pendingCard:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, marginBottom: 8, gap: 8 },
  approveBtn:   { backgroundColor: C.green + '22', borderWidth: 1, borderColor: C.green, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  approveTxt:   { color: C.green, fontWeight: '700', fontSize: 12 },
  rejectBtn:    { backgroundColor: C.red + '22', borderWidth: 1, borderColor: C.red, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  rejectTxt:    { color: C.red, fontWeight: '700', fontSize: 12 },
  duyuruItem:   { borderTopWidth: 1, borderColor: C.border, paddingTop: 10, marginTop: 10 },
  savedMsg:     { color: C.green, textAlign: 'center', marginTop: 8, fontWeight: '700' },
  white:        { color: C.white, fontWeight: '600' },
  muted:        { color: C.muted, fontSize: 12 },
});
