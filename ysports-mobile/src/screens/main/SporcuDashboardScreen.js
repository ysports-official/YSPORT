import { auth } from '../../services/FirebaseConfig';
import { olcumeGit } from '../../services/sporcuDali';
import { renk } from '../../theme';
import { sporcuYasi } from '../../services/yasKurallari';
import Ikon from '../../theme/Ikon';
import { Halka, CizgiGrafik } from '../../components/Grafik';
import { gelisimSerileri } from '../../services/grafikVerisi';
import { watchVideos } from '../../services/VideoService';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getFirestore, doc, getDoc, collection, getDocs,
  query, where, limit, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { sgdHesapla, sgdBandi, MIN_TEST } from '../../services/SgdService';

// SgdService olgunluk bantlarının ekrandaki adı
const BANT_ADI = { pre: 'ergenlik öncesi', mid: 'ergenlik dönemi', post: 'ergenlik sonrası' };
const AYLIK_VIDEO = 2;   // sporcu sözleşmesindeki aylık taahhüt
const DB  = () => getFirestore(getApp());
const BG  = renk.zemin;
const CARD = renk.yuzey;
const BDR  = renk.cizgi;

/**
 * Performans kayıtlarından ölçüm haritası çıkarır: her test için EN GÜNCEL değer.
 * Eski ölçüm yeniyi ezmesin diye tarihe göre sıralanır.
 */
function guncelOlcumler(perfDocs) {
  const sirali = [...perfDocs].sort((a, b) => {
    const ta = a.createdAt?.toDate?.() ?? 0;
    const tb = b.createdAt?.toDate?.() ?? 0;
    return ta - tb;                       // eskiden yeniye — sonraki üsttekini ezer
  });
  const out = {};
  for (const d of sirali) {
    for (const [k, v] of Object.entries(d.olcumler || {})) {
      if (typeof v === 'number') out[k] = v;
    }
  }
  return out;
}

// ponytail: simple month filter — works for current month only
const thisMonth = (ts) => {
  if (!ts) return false;
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const n = new Date();
  return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
};

export default function SporcuDashboardScreen({ navigation }) {
  const [loading,   setLoading]   = useState(true);
  const [profile,   setProfile]   = useState(null);
  const [videoCount,setVideoCount] = useState(0);
  const [seciliSeri,setSeciliSeri] = useState(null);
  const [perfDocs,  setPerfDocs]  = useState([]);   // SGD hesabı için ham performans kayıtları
  const [contracts, setContracts] = useState([]);
  const [matches,   setMatches]   = useState([]);
  const [uid,       setUid]       = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await auth.authStateReady();
        const u = auth.currentUser;
        if (!u || cancelled) { setLoading(false); return; }
        setUid(u.uid);
        const db = DB();

        // Biri yüklenemezse ölçümler yine görünsün.
        const bos = (e) => { console.warn('SporcuDashboard:', e.message); return { docs: [] }; };
        const [profileSnap, perfSnap, contractSnap, matchSnap] = await Promise.all([
          getDoc(doc(db, 'users', u.uid)),
          getDocs(collection(db, 'sporcular', u.uid, 'performans')),
          getDocs(query(
            collection(db, 'sozlesmeler'),
            where('athleteId', '==', u.uid),
            limit(3),
          )).catch(bos),
          getDocs(query(
            collection(db, 'matches'),
            where('athleteId', '==', u.uid),
            where('status', '==', 'pending'),
            limit(50),
          )).catch(bos),
        ]);

        if (cancelled) return;

        if (profileSnap.exists()) setProfile(profileSnap.data());

        const perf = perfSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        setPerfDocs(perf);

        setContracts(contractSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setMatches(matchSnap.docs.map(d => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.matchedAt?.seconds || 0) - (a.matchedAt?.seconds || 0)).slice(0, 5));
      } catch (e) {
        console.warn('SporcuDashboard load error:', e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Aylık sayaç GERÇEK video kayıtlarını sayar (eskiden ölçüm kayıtlarını sayıyordu).
  useEffect(() => {
    if (!uid) return undefined;
    return watchVideos(uid, (l) => setVideoCount(l.filter((v) => thisMonth(v.createdAt)).length), () => {});
  }, [uid]);

  const handleMatchAction = useCallback(async (matchId, status) => {
    try {
      await updateDoc(doc(DB(), 'matches', matchId), {
        status,
        ...(status === 'accepted' ? { acceptedAt: serverTimestamp() } : {}),
      });
      setMatches(prev => prev.filter(m => m.id !== matchId));
    } catch (e) {
      Alert.alert('Hata', e.message);
    }
  }, []);

  // DİKKAT: TÜM HOOK'LAR ERKEN return'DEN ÖNCE ÇAĞRILMALI.
  // Bu blok eskiden `if (loading) return ...` satırının ALTINDAydı: ilk
  // render'da (loading=true) erken çıkıldığı için 10 hook, yükleme bitince
  // 11 hook çağrılıyordu. React bunu
  //   "Rendered more hooks than during the previous render"
  // hatasıyla reddediyor — yani Sporcu Paneli veri gelir gelmez ÇÖKÜYORDU.
  const seriler = useMemo(() => gelisimSerileri(perfDocs), [perfDocs]);
  const seri = seriler.find((x) => x.id === seciliSeri) || seriler[0] || null;

  // SGD artık profildeki (hiç yazılmayan) sgdScore alanından değil, gerçek
  // ölçümlerden hesaplanıyor. Yeterli ölçüm yoksa puan ÜRETİLMİYOR.
  const sonuc  = sgdHesapla(guncelOlcumler(perfDocs), {
    yas: sporcuYasi(profile) || 0,
    cinsiyet: profile?.cinsiyet,          // SgdService normalize ediyor
    boyCm: Number(profile?.boyCm) || 0,
    tahminiEriskinBoyCm: Number(profile?.tahminiEriskinBoyCm) || 0,
  });
  const bant   = sgdBandi(sonuc.sgd);

  // Puanı herkese açık kayda artık SPORCU yazmıyor — il temsilcisi doğrular
  // (SgdSync.sgdDogrula). Burada gösterilen, cihazda hesaplanan ön izlemedir.

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}><ActivityIndicator color={renk.vurgu} size="large" /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <View style={s.topbar}>
        {navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri">
            <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
          </TouchableOpacity>
        )}
        <Text style={s.baslik}>Panelim</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* SGD: puan varsa puan, yoksa puana kaç ölçüm kaldığı */}
        <View style={[s.card, s.commitRow]}>
          <Halka oran={sonuc.sgd === null ? sonuc.testSayisi / MIN_TEST : sonuc.sgd / 100} boyut={96} kalinlik={8}>
            <Text style={s.halkaSayi}>{sonuc.sgd === null ? `${sonuc.testSayisi}/${MIN_TEST}` : String(sonuc.sgd).replace('.', ',')}</Text>
            <Text style={s.cardSub}>{sonuc.sgd === null ? 'ölçüm' : 'SGD'}</Text>
          </Halka>
          <View style={{ flex: 1 }}>
            <Text style={s.cardTitle}>{bant.etiket}</Text>
            <Text style={s.cardSub}>
              {sonuc.sgd === null ? sonuc.uyari : `${sonuc.testSayisi} ölçüm · ${BANT_ADI[sonuc.bant] || 'olgunluk bandı bilinmiyor'}`}
            </Text>
            {sonuc.sgd !== null && (
              <Text style={[s.cardSub, { color: renk.uyari }]}>Ön izleme · il temsilcin doğrulayınca piyasada yayınlanır</Text>
            )}
            <TouchableOpacity hitSlop={10} style={{ marginTop: 8, alignSelf: 'flex-start' }}
              onPress={() => Alert.alert(
              'SGD Nedir?',
              'SGD bir YETENEK TAHMİNİ DEĞİLDİR. Yaptığın ölçümlerin, aynı yaş ve '
              + 'olgunluk seviyesindeki sporculara göre yüzdelik özetidir.\n\n'
              + '"65" demek: yaşıtlarının yaklaşık %65\'i senin ölçümlerinin altında.\n\n'
              + 'Karşılaştırma kronolojik yaşa değil biyolojik olgunluğa göre yapılır — '
              + 'geç gelişen sporcular haksız yere geride görünmesin diye.\n\n'
              + `Puan için en az ${MIN_TEST} ölçüm gerekir; eksik veri tahminle doldurulmaz.\n\n`
              + `Referans: ${sonuc.kaynak}. Türk gençleri için yayınlanmış norm tablosu `
              + 'henüz yok; kendi verimiz biriktikçe güncellenecek.',
            )}
            >
              <Text style={s.link}>SGD nedir?</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Gelişim çizgisi — sporcu yalnız kendi geçmişiyle karşılaştırılır */}
        <Text style={s.sectionTitle}>Gelişimin</Text>
        <View style={s.card}>
          {seri ? (
            <>
              {seriler.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
                  {seriler.map((x) => (
                    <TouchableOpacity key={x.id} style={[s.cip, x.id === seri.id && s.cipSecili]} onPress={() => setSeciliSeri(x.id)}>
                      <Text style={[s.cipYazi, x.id === seri.id && { color: renk.zemin }]}>{x.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
              {seriler.length === 1 && <Text style={[s.cardTitle, { marginBottom: 8 }]}>{seri.label}</Text>}
              <CizgiGrafik key={seri.id} seri={seri} />
            </>
          ) : (
            <Text style={s.emptyText}>Henüz ölçümün yok. İlk ölçümünü gir, gelişim çizgin burada başlasın.</Text>
          )}
          <TouchableOpacity style={[s.solidBtn, { marginTop: 16 }]} onPress={() => olcumeGit(navigation, uid)}>
            <Text style={s.solidBtnText}>Ölçüm gir</Text>
          </TouchableOpacity>
        </View>

        {/* Aylık video taahhüdü */}
        <Text style={s.sectionTitle}>Bu ayki videoların</Text>
        <TouchableOpacity style={[s.card, s.commitRow]} onPress={() => navigation.navigate('MediaCenter', { uid })} activeOpacity={0.8}>
          <Halka oran={videoCount / AYLIK_VIDEO} boyut={64} renkli={videoCount >= AYLIK_VIDEO ? renk.basari : renk.vurgu}>
            <Text style={s.ringPct}>{videoCount}/{AYLIK_VIDEO}</Text>
          </Halka>
          <View style={{ flex: 1 }}>
            <Text style={s.cardTitle}>{videoCount >= AYLIK_VIDEO ? 'Bu ay tamamlandı' : `${AYLIK_VIDEO - videoCount} video daha yükle`}</Text>
            <Text style={s.cardSub}>Aylık en az {AYLIK_VIDEO} video</Text>
          </View>
          <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
        </TouchableOpacity>

        {/* Aktif Sözleşmeler */}
        <Text style={s.sectionTitle}>Sözleşmelerin</Text>
        {contracts.length === 0 ? (
          <View style={s.emptyCard}>
            <Text style={s.emptyText}>Henüz sözleşme yok</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('SporcuKart', { uid })}
              style={[s.outlineBtn, { borderColor: renk.cizgi, marginTop: 12 }]}
            >
              <Text style={[s.outlineBtnText, { color: renk.metin }]}>Kartını sponsorlara hazırla</Text>
            </TouchableOpacity>
          </View>
        ) : (
          contracts.map(c => (
            <View key={c.id} style={s.listCard}>
              <View style={{ flex: 1 }}>
                <Text style={s.cardTitle}>{c.sponsorAd || c.sponsorId || 'Sponsor'}</Text>
                <Text style={s.cardSub}>{c.sure || ''}{c.deger ? ` · ${c.deger}` : ''}</Text>
              </View>
              {c.durum ? (
                <View style={[s.badge, {
                  backgroundColor: c.durum === 'aktif' ? renk.basariSis : renk.vurguSis,
                  borderColor: c.durum === 'aktif' ? renk.basari : renk.vurgu,
                }]}>
                  <Text style={[s.badgeText, { color: c.durum === 'aktif' ? renk.basari : renk.vurgu }]}>
                    {c.durum}
                  </Text>
                </View>
              ) : null}
            </View>
          ))
        )}
        {contracts.length > 0 && (
          <TouchableOpacity
            style={[s.outlineBtn, { borderColor: BDR, marginBottom: 16 }]}
            onPress={() => navigation.navigate('ContractView', { uid })}
          >
            <Text style={[s.outlineBtnText, { color: renk.metinSolgun }]}>Tüm sözleşmeler</Text>
          </TouchableOpacity>
        )}

        {/* Scout Match Bildirimleri */}
        {matches.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Seninle ilgilenenler</Text>
            {matches.map(m => (
              <View key={m.id} style={s.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{m.scoutAd || 'Gözlemci'}</Text>
                  <Text style={s.cardSub}>{m.matchedAt?.toDate?.()?.toLocaleDateString('tr-TR') || ''}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }}
                    style={[s.badge, { backgroundColor: renk.basariSis, borderColor: renk.basari }]}
                    onPress={() => handleMatchAction(m.id, 'accepted')}
                  >
                    <Text style={[s.badgeText, { color: renk.basari }]}>Kabul</Text>
                  </TouchableOpacity>
                  <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }}
                    style={[s.badge, { backgroundColor: renk.hataSis, borderColor: renk.hata }]}
                    onPress={() => handleMatchAction(m.id, 'rejected')}
                  >
                    <Text style={[s.badgeText, { color: renk.hata }]}>Reddet</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: BG },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll:        { padding: 16, paddingBottom: 40 },

  topbar:        { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  baslik:        { color: renk.metin, fontSize: 22, fontWeight: '800' },
  link:          { color: renk.vurgu, fontSize: 14, fontWeight: '700' },
  halkaSayi:     { color: renk.metin, fontSize: 24, fontWeight: '800' },
  cip:           { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: renk.yuzey2 },
  cipSecili:     { backgroundColor: renk.metin },
  cipYazi:       { color: renk.metin, fontSize: 13, fontWeight: '600' },

  card:          { backgroundColor: CARD, borderRadius: 14, padding: 16, marginBottom: 12 },
  listCard:      { backgroundColor: CARD, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: BDR, flexDirection: 'row', alignItems: 'center', gap: 8 },
  emptyCard:     { backgroundColor: CARD, borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center' },
  emptyText:     { color: renk.metinSolgun, fontSize: 13 },


  cardTitle:     { color: renk.metin, fontSize: 16, fontWeight: '700' },
  cardSub:       { color: renk.metinIkinci, fontSize: 13, lineHeight: 18, marginTop: 2 },

  commitRow:     { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ringPct:       { color: renk.metin, fontSize: 13, fontWeight: '900' },

  badge:         { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1 },
  badgeText:     { fontSize: 11, fontWeight: '700' },

  solidBtn:      { backgroundColor: renk.vurgu, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  solidBtnText:  { color: renk.metin, fontWeight: '700', fontSize: 15 },
  outlineBtn:    { borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center', borderWidth: 1 },
  outlineBtnText:{ fontWeight: '700', fontSize: 14 },

  sectionTitle:  { color: renk.metin, fontSize: 16, fontWeight: '800', marginBottom: 10, marginTop: 12 },
});
