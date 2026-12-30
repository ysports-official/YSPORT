import React, { useState, useEffect, useCallback } from 'react';
import { renk } from '../../theme';
import Yuklenemedi from '../../components/Baglanti';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { baglantiAc } from '../../services/destegeYaz';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  collectionGroup, collection, query, where, getDocs, limit,
  doc, updateDoc, getDoc, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { yatirimBekleyenler, yatirimGeldi } from '../../services/SponsorlukService';
import DepartmanDugmeleri from '../../components/DepartmanDugmeleri';
import SikayetKuyrugu from '../../components/SikayetKuyrugu';
import { gezginAcikMi } from './PanelGezginiScreen';

/**
 * YÖNETİCİ PANELİ — KM'deki desen:
 * yetki koda gömülmez, `admins/{auth.uid}` belgesi varsa yöneticidir.
 * Firestore kuralları da aynı şarta bakar; ekranı açan biri yetkisizse
 * sunucu zaten yazmasına izin vermez.
 *
 * İlk iş VİDEO ONAYI: Keşfet'e düşen videolar denetlenmeden yayında kalmasın.
 */

const C = {
  bg: renk.zemin, card: renk.yuzey, bdr: renk.cizgi,
  text: renk.metin, text2: renk.metinIkinci, dim: renk.metinSolgun,
  ok: renk.basari, red: renk.hata, accent: renk.vurgu,
};

const fmtDate = ts => {
  const d = ts?.toDate?.();
  return d ? d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
};

export default function AdminPanelScreen({ navigation, route }) {
  const [yetkili, setYetkili] = useState(null);   // null = kontrol ediliyor
  const [videolar, setVideolar] = useState([]);
  const [gonderiler, setGonderiler] = useState([]);
  const [loading, setLoading] = useState(true);
  const [yuklenemedi, setYuklenemedi] = useState(false);
  // KURUM ONAYI — kulüp/federasyon/il temsilcisi hesapları kendini yetkilendiremez.
  const [kurumlar, setKurumlar] = useState([]);
  const [yatirimlar, setYatirimlar] = useState([]);
  const [islem, setIslem] = useState(null);

  const uid = auth.currentUser?.uid;

  useEffect(() => {
    (async () => {
      if (!uid) { setYetkili(false); setLoading(false); return; }
      try {
        const snap = await getDoc(doc(db, 'admins', uid));
        setYetkili(snap.exists());
        if (!snap.exists()) setLoading(false);
      } catch (e) {
        console.warn('AdminPanel yetki:', e.message);
        setYuklenemedi(true);
      }
    })();
  }, [uid]);

  // Bekleyen kayıtları koleksiyon grubundan çeker (videolar / sosyalGonderiler).
  const bekleyenleriCek = async (grup) => {
    const snap = await getDocs(query(
      collectionGroup(db, grup),
      where('reviewStatus', '==', 'pending'),
      limit(50),
    ));
    return snap.docs
      .map(d => ({ id: d.id, sporcuUid: d.ref.parent.parent?.id, ref: d.ref, ...d.data() }))
      .sort((a, b) => (a.createdAt?.toDate?.() ?? 0) - (b.createdAt?.toDate?.() ?? 0));
  };

  const yukle = useCallback(async () => {
    setLoading(true);
    // Biri patlarsa diğeri yine de gelsin — allSettled bilerek seçildi.
    const [v, g] = await Promise.allSettled([
      bekleyenleriCek('videolar'),
      bekleyenleriCek('sosyalGonderiler'),
    ]);
    yatirimBekleyenler().then(setYatirimlar).catch(e => console.warn('yatırımlar:', e.message));
    const KURUM_KOL = { ilTemsilcileri: 'İl Temsilcisi', kulupler: 'Kulüp', federasyonlar: 'Federasyon' };
    const k = await Promise.allSettled(Object.keys(KURUM_KOL).map(kol =>
      getDocs(query(collection(db, kol), where('onayli', '==', false), limit(50)))
        .then(sn => sn.docs.map(d => ({ id: d.id, ref: d.ref, tur: KURUM_KOL[kol], ...d.data() })))));
    setKurumlar(k.filter(r => r.status === 'fulfilled').flatMap(r => r.value));
    if (v.status === 'fulfilled') setVideolar(v.value);
    if (g.status === 'fulfilled') setGonderiler(g.value);

    const hata = [v, g].find(r => r.status === 'rejected');
    if (hata) Alert.alert('Liste eksik yüklendi', hata.reason?.message ?? 'Bilinmeyen hata');
    setLoading(false);
  }, []);

  useEffect(() => { if (yetkili) yukle(); }, [yetkili, yukle]);

  const karar = async (v, durum, listeyiGuncelle = setVideolar) => {
    setIslem(v.id);
    try {
      await updateDoc(v.ref, {
        reviewStatus: durum,
        reviewedBy: uid,
        reviewedAt: new Date().toISOString(),
        // Reddedilen video akıştan ve sporcu sayfasından kalkar.
        ...(durum === 'rejected' && v.visibility === 'public' ? { visibility: 'restricted' } : {}),
      });
      listeyiGuncelle(prev => prev.filter(x => x.id !== v.id));
    } catch (e) {
      Alert.alert('İşlem başarısız', e.message);
    } finally {
      setIslem(null);
    }
  };

  if (yuklenemedi) return <Yuklenemedi baslik="Yönetim paneli" navigation={navigation} route={route} />;
  if (yetkili === null) {
    return <SafeAreaView style={s.safe}><View style={s.center}><ActivityIndicator color={C.accent} size="large" /></View></SafeAreaView>;
  }

  if (!yetkili) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <I name="lock" size={40} color={renk.hata} style={s.redIcon} />
          <Text style={s.errTitle}>Yönetici yetkisi yok</Text>
          <Text style={s.errText}>
            Bu hesap yönetici olarak tanımlı değil. Yetki Firestore'daki
            {'\n'}admins kaydından gelir; uygulamadan verilemez.
          </Text>
          <TouchableOpacity style={s.retry} onPress={() => navigation.goBack()}>
            <Text style={s.retryText}>Geri dön</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={s.topbar}>
        <Text style={s.header}><I name="wrench" size={18} color={renk.metin} /> Yönetici Paneli</Text>
        <Text style={s.sub}>{videolar.length + gonderiler.length} inceleme bekliyor</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll}>
        {/* Test hızlandırıcı — yalnızca test kanalında görünür */}
        {gezginAcikMi() && (
          <TouchableOpacity style={s.gezginBtn} onPress={() => navigation.navigate('PanelGezgini')}>
            <Text style={s.gezginText}><I name="compass-outline" size={14} color={renk.metinIkinci} /> Panel Gezgini — tüm panellere tek ekrandan</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={s.gezginBtn} onPress={() => navigation.navigate('DestekYanit')}>
          <Text style={s.gezginText}><I name="help-circle-outline" size={14} color={renk.metinIkinci} /> Destek soruları — oku, cevapla</Text>
        </TouchableOpacity>
        <DepartmanDugmeleri navigation={navigation} stil={s.gezginBtn} yaziStil={s.gezginText} />
        <TouchableOpacity style={s.gezginBtn} onPress={() => navigation.navigate('AjanOnay')}>
          <Text style={s.gezginText}><I name="robot-outline" size={14} color={renk.metinIkinci} /> Ajan önerileri — onayla / reddet</Text>
        </TouchableOpacity>

        <SikayetKuyrugu s={s} />

        <Text style={[s.sectionTitle, { marginTop: 28 }]}>KURUM HESABI ONAYI</Text>
        <Text style={s.sectionSub}>
          İl temsilcisi, kulüp ve federasyon hesapları onaylanmadan sporcu verisi
          göremez, puan doğrulayamaz. Kimliğini doğruladığın kişiyi onayla.
        </Text>
        {kurumlar.length === 0 ? (
          <Text style={s.bos}>Onay bekleyen kurum hesabı yok.</Text>
        ) : kurumlar.map(k => (
          <View key={k.ref.path} style={s.kart}>
            <Text style={s.kartBaslik}>{k.kulupAdi || k.fedAdi || k.fullName || k.ad || k.id}</Text>
            <Text style={s.kartMeta}>{[k.tur, k.fullName, k.il || k.sehir].filter(Boolean).join(', ')}</Text>
            <Text style={s.kartMeta}>{(([ad, deger]) => (deger ? `Göreceği sporcular: ${deger}` : `Eksik: ${ad} girmeden sporcu göremez`))(
              k.tur === 'Kulüp' ? ['kulüp adını', k.kulupAdi] : k.tur === 'Federasyon' ? ['spor dalını', k.sporDali] : ['görev ilini', k.il])}</Text>
            <View style={s.butonlar}>
              <TouchableOpacity
                style={[s.btn, { borderColor: renk.basari }]}
                disabled={islem === k.id}
                onPress={async () => {
                  setIslem(k.id);
                  try {
                    await updateDoc(k.ref, { onayli: true, onaylayan: uid, onayTarihi: serverTimestamp() });
                    setKurumlar(l => l.filter(x => x.ref.path !== k.ref.path));
                  } catch (e) { Alert.alert('Onaylanamadı', e.message); }
                  finally { setIslem(null); }
                }}
              >
                <Text style={[s.btnText, { color: renk.basari }]}>Onayla</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <Text style={[s.sectionTitle, { marginTop: 28 }]}>SPONSOR YATIRIMI</Text>
        <Text style={s.sectionSub}>
          Sporcunun kabul ettiği teklifler. Paranın geldiğini belgeden kontrol etmeden onaylama;
          sporcu izin verdiyse tüm kullanıcılara duyurulur (tutar yazılmaz).
        </Text>
        {yatirimlar.length === 0 ? (
          <Text style={s.bos}>Yatırım bekleyen teklif yok.</Text>
        ) : yatirimlar.map(t => (
          <View key={t.id} style={s.kart}>
            <Text style={s.kartBaslik}>{t.sporcuAdi || t.athleteId} · {t.sponsorAdi}</Text>
            <Text style={s.kartMeta}>{[t.miktar, t.kulup, t.duyuruIzni ? 'duyurulacak' : 'sporcu duyuru istemedi'].filter(Boolean).join(' · ')}</Text>
            <View style={s.butonlar}>
              <TouchableOpacity style={[s.btn, { borderColor: C.ok }]} disabled={islem === t.id}
                onPress={() => Alert.alert('Yatırım geldi mi?', t.duyuruIzni ? 'Onaylarsan tüm kullanıcılara duyurulur.' : 'Yalnız sporcuya bildirilir.', [
                  { text: 'Vazgeç', style: 'cancel' },
                  { text: 'Geldi, onayla', onPress: async () => {
                    setIslem(t.id);
                    try { await yatirimGeldi(t); setYatirimlar(l => l.filter(x => x.id !== t.id)); }
                    catch (e) { Alert.alert('Onaylanamadı', e.message); }
                    finally { setIslem(null); }
                  } },
                ])}>
                <Text style={[s.btnText, { color: C.ok }]}>Yatırım geldi</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <Text style={[s.sectionTitle, { marginTop: 28 }]}>VİDEO ONAYI</Text>
        <Text style={s.sectionSub}>
          Onaylanan videolar Keşfet'te "ONAYLANDI" rozetiyle görünür.
          Reddedilenler yayından kalkar; sporcunun kaydı silinmez.
        </Text>

        {loading ? (
          <ActivityIndicator color={C.accent} style={{ marginTop: 24 }} />
        ) : videolar.length === 0 ? (
          <Text style={s.bos}>İnceleme bekleyen video yok.</Text>
        ) : videolar.map(v => (
          <View key={v.id} style={s.kart}>
            <Text style={s.kartBaslik}>{v.title || 'Performans videosu'}</Text>
            <Text style={s.kartMeta}>
              {fmtDate(v.createdAt)}
              {v.durationSec != null ? ` · ${v.durationSec} sn` : ''}
              {` · ${v.visibility === 'public' ? 'herkese açık' : 'gizli (18 yaş altı)'}`}
            </Text>

            {v.url ? (
              <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => baglantiAc(v.url)}>
                <Text style={s.izle}>▶ Videoyu izle</Text>
              </TouchableOpacity>
            ) : null}

            <View style={s.butonlar}>
              <TouchableOpacity
                style={[s.btn, { borderColor: C.ok }]}
                disabled={islem === v.id}
                onPress={() => karar(v, 'approved')}
              >
                <Text style={[s.btnText, { color: C.ok }]}>Onayla</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btn, { borderColor: C.red }]}
                disabled={islem === v.id}
                onPress={() => Alert.alert('Reddet', 'Video onaylanmayacak. Emin misin?', [
                  { text: 'Vazgeç', style: 'cancel' },
                  { text: 'Reddet', style: 'destructive', onPress: () => karar(v, 'rejected') },
                ])}
              >
                <Text style={[s.btnText, { color: C.red }]}>Reddet</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* ── Sosyal medya gönderileri ──────────────────────────────── */}
        <Text style={[s.sectionTitle, { marginTop: 28 }]}>SOSYAL MEDYA GÖNDERİLERİ</Text>
        <Text style={s.sectionSub}>
          Bağlantıyı açıp gönderide <Text style={{ fontWeight: '800' }}>@ysports</Text> etiketinin
          gerçekten olduğunu GÖZLE doğrulayın. Otomatik tarama yok: Instagram ve TikTok
          gönderi içeriğini uygulamalara vermiyor.
        </Text>

        {loading ? null : gonderiler.length === 0 ? (
          <Text style={s.bos}>İnceleme bekleyen gönderi yok.</Text>
        ) : gonderiler.map(g => (
          <View key={g.id} style={s.kart}>
            <Text style={s.kartBaslik}>{g.platform === 'tiktok' ? 'TikTok' : 'Instagram'}</Text>
            <Text style={s.kartMeta}>{fmtDate(g.createdAt)}</Text>

            <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => baglantiAc(g.url)}>
              <Text style={s.izle} numberOfLines={2}><I name="link-variant" size={12} color={renk.metinIkinci} /> {g.url}</Text>
            </TouchableOpacity>

            <View style={s.butonlar}>
              <TouchableOpacity
                style={[s.btn, { borderColor: C.ok }]}
                disabled={islem === g.id}
                onPress={() => karar(g, 'approved', setGonderiler)}
              >
                <Text style={[s.btnText, { color: C.ok }]}>Etiket var</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btn, { borderColor: C.red }]}
                disabled={islem === g.id}
                onPress={() => karar(g, 'rejected', setGonderiler)}
              >
                <Text style={[s.btnText, { color: C.red }]}>Etiket yok</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity style={s.yenile} onPress={yukle}>
          <Text style={s.yenileText}>Listeyi yenile</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: C.bg },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  topbar:      { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bdr },
  header:      { color: C.text, fontSize: 18, fontWeight: '800' },
  sub:         { color: C.dim, fontSize: 12 },
  scroll:      { padding: 16, paddingBottom: 40 },
  gezginBtn:   { backgroundColor: renk.yuzey2, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 16 },
  gezginText:  { color: renk.metinIkinci, fontSize: 12, fontWeight: '700' },
  sectionTitle:{ color: C.dim, fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 6 },
  sectionSub:  { color: C.text2, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  bos:         { color: C.dim, fontSize: 12, textAlign: 'center', marginVertical: 24 },

  kart:        { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.bdr, padding: 14, marginBottom: 12 },
  kartBaslik:  { color: C.text, fontSize: 13, fontWeight: '700' },
  kartMeta:    { color: C.dim, fontSize: 12, marginTop: 4 },
  izle:        { color: C.accent, fontSize: 12, fontWeight: '700', marginTop: 10 },
  butonlar:    { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn:         { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  btnText:     { fontSize: 12, fontWeight: '800' },

  redIcon:     { marginBottom: 12 },
  errTitle:    { color: C.text, fontSize: 15, fontWeight: '800', marginBottom: 8 },
  errText:     { color: C.dim, fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 16 },
  retry:       { borderWidth: 1, borderColor: C.accent, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 9 },
  retryText:   { color: C.accent, fontSize: 12, fontWeight: '700' },
  yenile:      { alignSelf: 'center', marginTop: 8, paddingVertical: 10, paddingHorizontal: 18 },
  yenileText:  { color: C.dim, fontSize: 12, fontWeight: '700' },
});
