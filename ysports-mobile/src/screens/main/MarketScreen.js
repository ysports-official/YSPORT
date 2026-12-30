import React, { useState, useEffect, useCallback } from 'react';
import { renk } from '../../theme';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Alert, ActivityIndicator, RefreshControl, Image, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { tercihineUygun, tercihVar } from '../../services/ajanKurallari';
import { auth, db } from '../../services/FirebaseConfig';
import { piyasaDegeri, bantMetni } from '../../services/piyasaDegeri';
import { sponsoraGorunurMu, sponsorProfili } from '../../services/sponsorGorunum';
import { kaydedilenler, kaydetDegistir } from '../../services/sponsorKaydet';
import Ikon from '../../theme/Ikon';

/**
 * 2 Ağu 2026 — SUPABASE KALDIRILDI.
 * Supabase projesi (ubdsrjeewmzcpxrcqbif.supabase.co) SİLİNMİŞ; alan adı artık
 * çözümlenmiyor (Non-existent domain). Ücretsiz katmanda proje 1 hafta hareketsizlikte
 * duraklar, 90 gün sonra silinir. Bu ekran o günden beri kalıcı olarak sahte veri
 * gösteriyordu — köşedeki 9 puntoluk "Demo" rozeti bunu yeterince belli etmiyordu.
 *
 * Sporcu listesi artık Firestore `sporcular` koleksiyonundan geliyor.
 * Veri yoksa UYDURMA SPORCU GÖSTERİLMEZ — dürüst boş durum gösterilir.
 * Gerekçe: bir kuruma/sponsora uydurma sporcu ve uydurma skor göstermek,
 * o toplantıda kaybedilecek en pahalı şeydir.
 */

// Sponsorluk paketleri platformun KENDİ fiyat listesidir — uydurma veri değildir,
// bu yüzden sabit kalabilir. Fiyat değişiminde burası güncellenir.
import { PAKETLER, tl } from '../../services/sponsorPaketleri';

const PACKAGES = PAKETLER.map((k, i) => ({
  id: k.id, name: k.ad, price: `${tl(k.taban[0])}+ / ${k.birim}`,
  features: [`Sponsor verir: ${k.sponsor}`, `Sporcu verir: ${k.sporcu}`, k.cocuk ? '18 yaş altı: veli onayıyla' : 'Yalnız 18 yaş ve üstü',
    'Fiyat her sporcu için ayrı hesaplanır (sporcunun sayfasında)'],
  sort_order: i, active: true,
}));

export default function MarketScreen({ navigation, route }) {
  const role = route?.params?.role || 'sporcu';
  if (role === 'sponsor') return <SponsorPiyasa navigation={navigation} route={route} />;
  return <GenelPiyasa navigation={navigation} role={role} />;
}

/** Sponsorun Bana Özel → "Sponsorluk paketleri" satırı: yalnız paket listesi. */
export function PaketlerScreen({ navigation }) {
  return <GenelPiyasa navigation={navigation} role="sponsor" ilkSekme="sponsorluk" />;
}

/**
 * SPONSOR PİYASASI (21 Ara 2026) — kart ızgarası.
 * Kartta yalnız foto, ad, branş, il, yaş grubu. Puan, sıra ve değer bandı YOK:
 * sponsora ölçüm verisi gitmez (Sponsor Aracılık Sözleşmesi m.8.2) ve sıralama
 * bir yetenek tahmini gibi okunur. Veri sponsorGorunum.js süzgecinden geçer.
 */
const UYGUN = 'Sana uygun';
function SponsorPiyasa({ navigation, route }) {
  const [liste, setListe] = useState(null);
  const [err, setErr] = useState('');
  const [kayitli, setKayitli] = useState([]);
  const [tercih, setTercih] = useState(null);   // null: henüz okunmadı
  const [secilen, setFiltre] = useState(route?.params?.filtre || '');
  const uygunVar = tercihVar(tercih);
  const filtre = secilen || (uygunVar ? UYGUN : 'Tümü');
  // Bana Özel → "Takip ettiğim sporcular" bu sekmeyi Kaydedilenler filtresiyle açar
  useEffect(() => { if (route?.params?.filtre) setFiltre(route.params.filtre); }, [route?.params?.filtre]);
  const [yenile, setYenile] = useState(false);

  const yukle = useCallback(async () => {
    setErr('');
    try {
      const snap = await getDocs(query(collection(db, 'sponsorKartlari'), limit(100)));
      setListe(snap.docs
        .filter((d) => sponsoraGorunurMu(d.data()))
        .map((d) => ({ p: sponsorProfili(d.id, d.data()), ms: d.data().updatedAt?.toMillis?.() || 0 }))
        .filter((x) => x.p.ad)
        .sort((a, b) => b.ms - a.ms)            // en son güncellenen önce — puan sırası yok
        .map((x) => x.p));
    } catch (e) {
      console.warn('SponsorPiyasa:', e.message);
      setListe([]);
      setErr('Sporcular yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.');
    }
    setYenile(false);
  }, []);

  const tercihOku = useCallback(() => {
    getDoc(doc(db, 'users', auth.currentUser?.uid || '-')).then((d) => setTercih(d.data()?.sponsorTercih || {})).catch(() => {});
  }, []);
  useEffect(() => { yukle(); tercihOku(); kaydedilenler().then(setKayitli); }, [yukle, tercihOku]);
  // Detayda kaydedip geri dönünce kalp güncel olsun
  useEffect(() => navigation.addListener('focus', () => { kaydedilenler().then(setKayitli); tercihOku(); }), [navigation, tercihOku]);

  const branslar = [...(uygunVar ? [UYGUN] : []), 'Tümü', 'Kaydedilenler', ...[...new Set((liste || []).map((p) => p.sporDali).filter(Boolean))].sort()];
  const gorunen = (liste || []).filter((p) =>
    filtre === 'Tümü' ? true : filtre === UYGUN ? tercihineUygun(tercih, p) : filtre === 'Kaydedilenler' ? kayitli.includes(p.id) : p.sporDali === filtre);

  const kalp = async (id) => setKayitli(await kaydetDegistir(id));

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <View style={s.topbar}>
        <Text style={s.title}>Sporcular</Text>
        {liste && <Text style={s.liveText}>{gorunen.length} sporcu</Text>}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={s.cipSatir}>
        {branslar.map((b) => (
          <TouchableOpacity key={b} style={[s.cip, filtre === b && s.cipAktif]} onPress={() => setFiltre(b)}>
            <Text style={[s.cipYazi, filtre === b && { color: renk.zemin }]}>{b}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {tercih && !uygunVar && (
        <TouchableOpacity style={s.tercihSatir} onPress={() => navigation.navigate('SponsorTercih')}>
          <Text style={s.tercihYazi}>Branş ve ilini yaz, sana uygun sporcuları ayıralım.</Text>
          <Ikon ad="ileri" boyut={20} renkli={renk.metinIkinci} />
        </TouchableOpacity>
      )}
      {liste === null ? (
        <ActivityIndicator color={renk.vurgu} size="large" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={gorunen}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={yenile} onRefresh={() => { setYenile(true); yukle(); }} tintColor={renk.vurgu} />}
          ListEmptyComponent={(
            <View style={s.emptyBox}>
              <Text style={err ? s.errText : s.emptyText}>
                {err || (filtre === 'Kaydedilenler' ? 'Henüz sporcu kaydetmedin.' : filtre === UYGUN ? 'Tercihine uyan sporcu henüz yok. Kaydolunca burada çıkar; "Tümü"nden diğerlerine bakabilirsin.' : 'Şu an gösterilecek sporcu yok.')}
              </Text>
            </View>
          )}
          renderItem={({ item: p }) => (
            <TouchableOpacity style={s.gKart} activeOpacity={0.85}
              onPress={() => navigation.navigate('SporcuDetay', { id: p.id })}>
              {p.fotoUrl
                ? <Image source={{ uri: p.fotoUrl }} style={s.gFoto} />
                : <View style={[s.gFoto, s.gFotoBos]}><Text style={s.gHarf}>{p.ad[0]}</Text></View>}
              <TouchableOpacity accessibilityLabel={kayitli.includes(p.id) ? 'Kaydı kaldır' : 'Kaydet'} style={s.gKalp} hitSlop={10} onPress={() => kalp(p.id)}>
                <Ikon ad={kayitli.includes(p.id) ? 'kaydedildi' : 'kaydet'} boyut={18}
                  renkli={kayitli.includes(p.id) ? renk.hata : renk.metin} />
              </TouchableOpacity>
              <View style={{ padding: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={[s.athleteName, { flexShrink: 1 }]} numberOfLines={1}>{p.ad}</Text>
                  {p.dogrulanmis && <Ikon ad="dogrulanmis" boyut={16} renkli={renk.vurgu} />}
                </View>
                <Text style={s.athleteSport} numberOfLines={1}>{[p.sporDali, p.sehir].filter(Boolean).join(' · ')}</Text>
                {p.dogrulanmis && (
                  <View style={s.gRozet}><Ikon ad="onay" boyut={12} renkli={renk.basari} /><Text style={s.gRozetYazi}>Doğrulanmış hesap</Text></View>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function GenelPiyasa({ navigation, role, ilkSekme }) {
  const [tab, setTab]           = useState(ilkSekme || 'piyasa');
  const [athletes,  setAthletes]  = useState([]);
  const [packages,  setPackages]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [err,       setErr]       = useState('');

  const SPORT_COLORS = [renk.vurgu, renk.mor, renk.basari, renk.uyari, renk.hata];

  const fetchData = useCallback(async (silent = false) => {
    // Yalnız paket ekranı: sporcu verisi (puan, değer) hiç çekilmez.
    if (ilkSekme) { setPackages(PACKAGES); setLoading(false); setRefreshing(false); return; }
    if (!silent) setLoading(true);
    setErr('');
    try {
      // Yalnızca profili herkese açık olan sporcular listelenir.
      // 18 yaş altı hesaplar varsayılan 'restricted' olduğu için buraya DÜŞMEZ —
      // veli onayı ve açık görünürlük izni verilmedikçe piyasada görünmezler.
      const q = query(
        collection(db, 'sporcular'),
        where('visibility', '==', 'public'),
        limit(50),
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d, i) => {
        const v = d.data();
        return {
          id: d.id,
          name: v.fullName || [v.ad, v.soyad].filter(Boolean).join(' ') || 'İsimsiz sporcu',
          sport: v.sporDali || '—',
          city: v.sehir || '—',
          // Ölçüm yoksa skor UYDURULMAZ; null kalır ve arayüzde "—" gösterilir
          sgd_score: typeof v.sgdScore === 'number' ? v.sgdScore : null,
          trend: v.trend || null,
          deger: piyasaDegeri({ sgd: v.sgdScore, gelisim: v.sgdGelisim, kocPuani: v.kocPuani }),
          color: SPORT_COLORS[i % SPORT_COLORS.length],
        };
      });
      // Piyasada YALNIZCA puanı il temsilcisince doğrulanmış sporcular yer alır;
      // isimsiz/ölçümsüz "?" kartları sponsora gösterilmez. Değere göre sıralı.
      setAthletes(rows.filter(r => r.deger && r.name !== 'İsimsiz sporcu')
        .sort((a, b) => b.deger.puan - a.deger.puan));
      setPackages(PACKAGES);
    } catch (e) {
      console.warn('MarketScreen fetch:', e.message);
      // Hata durumunda SAHTE VERİ GÖSTERİLMEZ — hata dürüstçe söylenir.
      setAthletes([]);
      setPackages(PACKAGES);
      setErr('Sporcu listesi yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ilkSekme]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(true); };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
        <View style={s.topbar}>
          <Text style={s.title}>Piyasa</Text>
        </View>
        <View style={s.center}>
          <ActivityIndicator color={renk.vurgu} size="large" />
          <Text style={s.loadingText}>Piyasa verileri yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <View style={s.topbar}>
        {ilkSekme ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri">
              <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
            </TouchableOpacity>
            <Text style={s.title}>Sponsorluk paketleri</Text>
          </View>
        ) : (
          <>
            <Text style={s.title}>Piyasa</Text>
            <View style={s.liveIndicator}>
              <View style={s.liveDot} />
              <Text style={s.liveText}>{athletes.length} sporcu</Text>
            </View>
          </>
        )}
      </View>

      {/* Sub Tabs — paket ekranı (ilkSekme) tek sekmeli */}
      {!ilkSekme && <View style={s.tabRow}>
        {[['piyasa', 'Sporcu Piyasası'], ['sponsorluk', 'Sponsorluk Paketleri']].map(([key, label]) => (
          <TouchableOpacity key={key} style={[s.tab, tab === key && s.tabActive]} onPress={() => setTab(key)}>
            <Text style={[s.tabText, tab === key && s.tabTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>}

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={renk.vurgu} />}
      >
        {tab === 'piyasa' ? (
          <>
            <Text style={s.sectionTitle}>Güncel SGD puanları</Text>
            {err ? (
              <View style={s.emptyBox}>
                <Text style={s.errText}>{err}</Text>
              </View>
            ) : athletes.length === 0 ? (
              <View style={s.emptyBox}>
                <Text style={s.emptyText}>Henüz doğrulanmış sporcu yok.</Text>
                <Text style={s.emptyHint}>
                  Piyasa değeri, il temsilcisi sporcunun ölçümlerini doğrulayınca oluşur.
                  18 yaşından küçük sporcular veli onayı olmadan görünmez.
                </Text>
              </View>
            ) : (
              athletes.map((a, i) => (
                <View key={a.id || i} style={s.athleteCard}>
                  <View style={[s.rank, { backgroundColor: i < 3 ? renk.uyariSis : renk.yuzey2 }]}>
                    <Text style={[s.rankText, { color: i < 3 ? renk.uyari : renk.metinSolgun }]}>#{i + 1}</Text>
                  </View>
                  <View style={[s.avatar, { backgroundColor: (a.color || renk.vurgu) + '22', borderColor: (a.color || renk.vurgu) + '55' }]}>
                    <Text style={[s.avatarText, { color: a.color || renk.vurgu }]}>{(a.name || '?')[0]}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.athleteName}>{a.name}</Text>
                    <Text style={s.athleteSport}>{a.sport} · {a.city}</Text>
                    <Text style={[s.athleteSport, { color: renk.uyari, marginTop: 2 }]}>{bantMetni(a.deger)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    {/* Ölçüm yoksa uydurma skor gösterilmez */}
                    <Text style={[s.sgdScore, { color: a.sgd_score == null ? renk.metinSolgun : (a.color || renk.vurgu) }]}>
                      {a.sgd_score == null ? '—' : a.sgd_score}
                    </Text>
                    {a.trend ? (
                      <Text style={[s.trend, { color: a.trend.startsWith('+') ? renk.basari : renk.hata }]}>
                        {a.trend}
                      </Text>
                    ) : <Text style={[s.trend, { color: renk.metinSolgun }]}>SGD</Text>}
                  </View>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            {ilkSekme ? <View style={{ height: 16 }} /> : <Text style={s.sectionTitle}>Sponsorluk paketleri</Text>}
            {packages.length === 0 ? (
              <View style={s.emptyBox}>
                <Text style={s.emptyText}>Paket bilgisi yükleniyor...</Text>
              </View>
            ) : (
              packages.map(pkg => {
                let features = [];
                try { features = Array.isArray(pkg.features) ? pkg.features : JSON.parse(pkg.features || '[]'); } catch { features = []; }
                return (
                  <View key={pkg.id} style={[s.pkgCard, { borderColor: (pkg.color || renk.vurgu) + '44' }]}>
                    <View style={s.pkgHeader}>
                      <Text style={[s.pkgName, { color: renk.metin }]}>{pkg.name}</Text>
                      <Text style={s.pkgPrice}>{pkg.price}</Text>
                    </View>
                    {features.map((f, i) => (
                      <View key={i} style={s.featureRow}>
                        <Ikon ad="onay" boyut={16} renkli={renk.vurgu} />
                        <Text style={s.featureText}>{f}</Text>
                      </View>
                    ))}
                    <TouchableOpacity
                      style={[s.pkgBtn, { backgroundColor: pkg.color || renk.vurgu }]}
                      onPress={() => Alert.alert(
                        `${pkg.name} Paketi`,
                        // 4 Eyl 2026: burada elle yazılmış bir "info@" adresi
                        // vardı ve O ADRES ÇALIŞMIYORDU — kurumsal alan adının
                        // MX kaydı yok, yani e-posta ALAMIYOR. Sponsor
                        // "başvurdum" sanıp cevap bekliyordu. Ağustos'ta aynı
                        // hata destek adresinde bulunup `data/iletisim.js` tek
                        // kaynağı açılmıştı; bu ekran onu kullanmamış.
                        // (Adresler burada YAZILMIYOR: iletisim.test.mjs kodda
                        //  geçen çalışmayan adresi yakalıyor, yorum da koddur.)
                        `Başlangıç: ${pkg.price} (tahmini)\n\nSporcuya özel fiyat, Piyasa'da sporcunun sayfasında görünür. Oradan pakete dokunarak talep gönderebilirsin.`,
                        [{ text: 'Tamam' }]
                      )}
                    >
                      <Text style={s.pkgBtnText}>Nasıl başvurulur?</Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </>
        )}

        {/* Scout Feed Banner — sadece kurum/admin */}
        {role !== 'sporcu' && role !== 'sponsor' && <TouchableOpacity
          style={s.scoutBanner}
          onPress={() => navigation.navigate('Scout')}
          activeOpacity={0.85}
        >
          <Ikon ad="yetenekAvi" boyut={26} renkli={renk.mor} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={s.scoutBannerTitle}>Yetenek Avı</Text>
            <Text style={s.scoutBannerSub}>Sporcuları kaydır, beğen, eşleş</Text>
          </View>
          <Text style={s.scoutBannerArrow}>›</Text>
        </TouchableOpacity>}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  emptyHint: { color: renk.metinSolgun, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 8 },
  errText:   { color: renk.hata, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  safe:          { flex: 1, backgroundColor: renk.zemin },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText:   { color: renk.metinSolgun, fontSize: 13, marginTop: 8 },
  topbar:        { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title:         { color: renk.metin, fontSize: 22, fontWeight: '800' },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: renk.basariSis, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  liveDot:       { width: 7, height: 7, borderRadius: 4, backgroundColor: renk.basari },
  liveText:      { color: renk.basari, fontSize: 12, fontWeight: '700' },
  demoBadge:     { backgroundColor: renk.uyariSis, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  demoText:      { color: renk.uyari, fontSize: 12, fontWeight: '700' },
  tabRow:        { flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  tab:           { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive:     { borderBottomColor: renk.metin },
  tabText:       { color: renk.metinSolgun, fontSize: 14, fontWeight: '700' },
  tabTextActive: { color: renk.metin },
  scroll:        { paddingHorizontal: 16, paddingBottom: 40 },
  sectionTitle:  { color: renk.metin, fontSize: 16, fontWeight: '800', marginBottom: 12 },
  emptyBox:      { backgroundColor: renk.yuzey, borderRadius: 14, padding: 24, alignItems: 'center' },
  emptyText:     { color: renk.metinSolgun, fontSize: 13 },
  athleteCard:   { backgroundColor: renk.yuzey, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: renk.cizgi },
  rank:          { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  rankText:      { fontSize: 12, fontWeight: '900' },
  avatar:        { width: 44, height: 44, borderRadius: 22, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  avatarText:    { fontSize: 18, fontWeight: '900' },
  athleteName:   { color: renk.metin, fontSize: 14, fontWeight: '700' },
  athleteSport:  { color: renk.metinSolgun, fontSize: 12, marginTop: 2 },
  sgdScore:      { fontSize: 20, fontWeight: '900' },
  trend:         { fontSize: 12, fontWeight: '700' },
  pkgCard:       { backgroundColor: renk.yuzey, borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1 },
  pkgHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', columnGap: 12, marginBottom: 14 },
  pkgName:       { fontSize: 18, fontWeight: '900' },
  pkgPrice:      { color: renk.metin, fontSize: 14, fontWeight: '700' },
  featureRow:    { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  featureDot:    { fontSize: 14, fontWeight: '900' },
  featureText:   { color: renk.metinIkinci, fontSize: 13, flex: 1 },
  pkgBtn:        { marginTop: 14, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  pkgBtnText:    { color: renk.metin, fontSize: 14, fontWeight: '900' },
  scoutBanner:      { backgroundColor: renk.yuzey, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', marginTop: 8, borderWidth: 1.5, borderColor: renk.morSis, shadowColor: renk.mor, shadowRadius: 10, shadowOpacity: 0.25, elevation: 6 },
  scoutBannerTitle: { color: renk.metin, fontSize: 15, fontWeight: '800' },
  scoutBannerSub:   { color: renk.mor, fontSize: 12, marginTop: 2 },
  scoutBannerArrow: { color: renk.mor, fontSize: 28, fontWeight: '700' },
  cipSatir:   { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  cip:        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.cizgi },
  cipAktif:   { backgroundColor: renk.metin, borderColor: renk.metin },
  cipYazi:    { color: renk.metinIkinci, fontSize: 12, fontWeight: '700' },
  gKart:      { flex: 1, maxWidth: '48%', backgroundColor: renk.yuzey, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: renk.cizgi },
  gFoto:      { width: '100%', aspectRatio: 4 / 5, backgroundColor: renk.cizgi },
  gHarf:      { color: renk.metinIkinci, fontSize: 44, fontWeight: '800' },
  gFotoBos:   { alignItems: 'center', justifyContent: 'center' },
  gKalp:      { position: 'absolute', top: 8, right: 8, backgroundColor: renk.perde, borderRadius: 14, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  gRozet:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  tercihSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 8, padding: 14, borderRadius: 12, backgroundColor: renk.yuzey2 },
  tercihYazi: { flex: 1, color: renk.metin, fontSize: 14 },
  gRozetYazi: { color: renk.basari, fontSize: 12, fontWeight: '700' },
});
