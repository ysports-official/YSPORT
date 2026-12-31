/**
 * SPORCU KARTI — sponsorun gördüğü tek sayfa (TASARIM_sade_kayit_kart_odeme.md §3)
 *
 * Foto · branş/il/kulüp · 1 tanıtım videosu · sosyal medya hesapları.
 * Sosyal hesap sponsora yalnızca sahipliği doğrulanınca gösterilir; sporcu
 * kendi kartında "doğrulama bekliyor" ve biyografiye yazacağı kodu görür.
 * Video oynatıcı native modül istediği için (OTA ile gelmez) video şimdilik
 * telefonun oynatıcısında açılır.
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, TextInput, TouchableOpacity, StyleSheet, Alert, Share, ActivityIndicator,
} from 'react-native';
import { baglantiAc } from '../../services/destegeYaz';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deleteField, doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { watchVideos } from '../../services/VideoService';
import { fotografSec, fotografYukle } from '../../services/FotografService';
import { SOSYAL_AGLAR, kullaniciAdiTemizle, dogrulamaKodu, kartTamamlanma, sifirlanacakAglar } from '../../services/kartKurallari';
import { kartMesaji } from '../../services/odemeKurallari';
import { MEVKILER, mevkiVar } from '../../services/kesifKurallari';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

export default function SporcuKartScreen({ route, navigation }) {
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const [k, setK] = useState(null);
  const [video, setVideo] = useState(null);
  // Eski hesaplarda ad/il/branş users/ kaydında; kart ikisini birleştirir.
  const [u, setU] = useState({});
  const [duzenle, setDuzenle] = useState(false);
  const [taslak, setTaslak] = useState({});
  const [mesgul, setMesgul] = useState(false);
  const [not, setNot] = useState(null);   // null: kayıttaki not düzenlenmiyor

  useEffect(() => {
    if (!uid) { setK({}); return undefined; }
    const a = onSnapshot(doc(db, 'sporcular', uid), (s) => setK(s.exists() ? s.data() : {}), () => setK({}));
    const c = onSnapshot(doc(db, 'users', uid), (s) => setU(s.exists() ? s.data() : {}), () => {});
    const b = watchVideos(uid, (l) => setVideo(l?.[0] || null), () => setVideo(null));
    return () => { a(); b?.(); c(); };
  }, [uid]);

  if (!k) return <SafeAreaView style={st.kap}><ActivityIndicator color={renk.vurgu} style={{ marginTop: 80 }} /></SafeAreaView>;

  const kk = { ...u, ...Object.fromEntries(Object.entries(k).filter(([, v]) => v !== null && v !== '')) };
  const sosyal = k.sosyal || {};
  const dogru = k.sosyalDogrulama || {};
  const { yuzde, eksik } = kartTamamlanma({ ...kk, videoVar: !!video });
  const ad = [kk.ad, kk.soyad].filter(Boolean).join(' ') || kk.fullName || kk.displayName || 'Sporcu';

  const fotoDegistir = async () => {
    try {
      const sec = await fotografSec();
      if (!sec) return;
      setMesgul(true);
      await fotografYukle(uid, sec);
    } catch (e) { Alert.alert('Fotoğraf yüklenemedi', e.message); }
    setMesgul(false);
  };

  const sosyalKaydet = async () => {
    const yeni = {};
    for (const { ag, ad: agAd } of SOSYAL_AGLAR) {
      const ham = (taslak[ag] ?? sosyal[ag] ?? '').trim();
      if (!ham) { yeni[ag] = ''; continue; }
      const r = kullaniciAdiTemizle(ag, ham);
      if (!r.ok) { Alert.alert(agAd, r.hata); return; }
      yeni[ag] = r.kullanici;
    }
    // Onaylı hesabın adı değişirse onay düşer; kural da bunu zorlar.
    const sifir = sifirlanacakAglar(sosyal, yeni, dogru);
    try {
      await setDoc(doc(db, 'sporcular', uid), { sosyal: yeni, ...(sifir.length && { sosyalDogrulama: Object.fromEntries(sifir.map((ag) => [ag, deleteField()])) }), sosyalVar: Object.values(yeni).some(Boolean), updatedAt: serverTimestamp() }, { merge: true });
      setDuzenle(false); setTaslak({});
    } catch (e) { Alert.alert('Kaydedilemedi', e.message); }
  };

  const notKaydet = async () => {
    try {
      await setDoc(doc(db, 'sporcular', uid), { sporcuNotu: (not || '').trim().slice(0, 1000), updatedAt: serverTimestamp() }, { merge: true });
      setNot(null);
    } catch (e) { Alert.alert('Kaydedilemedi', e.message); }
  };

  const mevkiSec = async (m) => {
    try {
      await setDoc(doc(db, 'sporcular', uid), { mevki: k.mevki === m ? '' : m, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) { Alert.alert('Kaydedilemedi', e.message); }
  };

  const paylas = () => Share.share({ message: kartMesaji(ad) });

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <KlavyeKaydir contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={st.ust}>
          <TouchableOpacity accessibilityLabel="Geri" onPress={() => navigation.goBack()} hitSlop={12}><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
          <Text style={st.baslik}>Sporcu Kartım</Text>
          <TouchableOpacity onPress={paylas} hitSlop={12}><Text style={st.link}>Paylaş</Text></TouchableOpacity>
        </View>

        {yuzde < 100 && (
          <View style={st.bar}>
            <Text style={st.barYazi}>Kartını tamamla · %{yuzde}</Text>
            <View style={st.barZemin}><View style={[st.barDolu, { width: `${yuzde}%` }]} /></View>
            <Text style={st.solgun}>Eksik: {eksik.join(', ')}</Text>
          </View>
        )}

        <TouchableOpacity onPress={fotoDegistir} activeOpacity={0.85}>
          {k.fotoUrl
            ? <Image source={{ uri: k.fotoUrl }} style={st.foto} />
            : <View style={[st.foto, st.fotoBos]}><Ikon ad="kamera" boyut={34} renkli={renk.metin} /><Text style={[st.link, { marginTop: 8 }]}>Kart fotoğrafı ekle</Text></View>}
          {mesgul && <ActivityIndicator style={StyleSheet.absoluteFill} color={renk.metin} />}
        </TouchableOpacity>

        <View style={st.satir}>
          <Text style={[st.ad, { flexShrink: 1 }]}>{ad}</Text>
          <TouchableOpacity hitSlop={12} accessibilityLabel="Ad, şehir, branş ve kulübü düzenle"
            onPress={() => navigation.navigate('ProfileSettings', { uid, role: 'sporcu' })}>
            <Text style={st.link}>Düzenle</Text>
          </TouchableOpacity>
        </View>
        <Text style={st.alt}>{[kk.sporDali, kk.sehir].filter(Boolean).join(' · ') || 'Branş ve il eksik'}</Text>
        <Text style={st.solgun}>{kk.kulup ? `Kulüp: ${kk.kulup}` : 'Kulüp eklenmedi'}</Text>

        <Text style={st.bolum}>Tanıtım videosu</Text>
        {video?.url ? (
          <TouchableOpacity style={st.video} onPress={() => baglantiAc(video.url)}>
            <Ikon ad="oynat" boyut={36} renkli={renk.metin} /><Text style={st.alt}>{video.title || 'Tanıtım videosu'}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[st.video, st.fotoBos]} onPress={() => navigation.navigate('MediaCenter', { uid, role: 'sporcu' })}>
            <Text style={st.link}>+ 1 tanıtım videosu yükle (en fazla 60 sn)</Text>
          </TouchableOpacity>
        )}

        {mevkiVar(kk.sporDali) && <><Text style={st.bolum}>Mevki</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {MEVKILER.map((m) => (
            <TouchableOpacity key={m} onPress={() => mevkiSec(m)}
              style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: renk.vurgu, backgroundColor: k.mevki === m ? renk.vurgu : 'transparent' }}>
              <Text style={{ color: renk.metin }}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View></>}

        <View style={st.satir}>
          <Text style={st.bolum}>Sponsorlara notun</Text>
          <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => (not === null ? setNot(k.sporcuNotu || '') : notKaydet())}>
            <Text style={st.link}>{not === null ? 'Düzenle' : 'Kaydet'}</Text>
          </TouchableOpacity>
        </View>
        {not === null ? (
          <Text style={k.sporcuNotu ? st.alt : st.solgun}>{k.sporcuNotu || 'Hedeflerini, başarılarını, neden sponsor aradığını yaz. Sağlık bilgisi yazma.'}</Text>
        ) : (
          <TextInput style={[st.inp, { minHeight: 90, textAlignVertical: 'top' }]} multiline maxLength={1000}
            placeholder="En fazla 1000 karakter" placeholderTextColor={renk.metinSolgun}
            value={not} onChangeText={setNot} />
        )}

        <View style={st.satir}>
          <Text style={st.bolum}>Sosyal medya</Text>
          <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => (duzenle ? sosyalKaydet() : setDuzenle(true))}>
            <Text style={st.link}>{duzenle ? 'Kaydet' : 'Düzenle'}</Text>
          </TouchableOpacity>
        </View>
        {SOSYAL_AGLAR.map(({ ag, ad: agAd, url }) => (
          <View key={ag} style={st.hesap}>
            <Text style={st.agAd}>{agAd}</Text>
            {duzenle ? (
              <TextInput style={st.inp} autoCapitalize="none" autoCorrect={false}
                placeholder="@kullaniciadi veya link" placeholderTextColor={renk.metinSolgun}
                value={taslak[ag] ?? sosyal[ag] ?? ''} onChangeText={(t) => setTaslak({ ...taslak, [ag]: t })} />
            ) : sosyal[ag] ? (
              <TouchableOpacity style={{ flex: 1 }} onPress={() => baglantiAc(url(sosyal[ag]))}>
                <Text style={st.alt}>@{sosyal[ag]} {dogru[ag] ? <Text style={{ color: renk.basari }}>doğrulandı</Text> : <Text style={st.solgun}>{dogru[ag] === false ? '· kod bulunamadı; kodu ekleyip Düzenle ve Kaydet\'e bas' : '· il temsilcisi onayı bekleniyor'}</Text>}</Text>
              </TouchableOpacity>
            ) : <Text style={st.solgun}>—</Text>}
          </View>
        ))}
        <Text style={[st.solgun, { marginTop: 8 }]}>
          Sponsorlar yalnızca doğrulanmış hesapları görür. Doğrulamak için hesabının biyografisine
          bu kodu yaz: <Text style={{ color: renk.metin, fontWeight: '800' }}>{dogrulamaKodu(uid)}</Text> — il temsilcin kontrol edip onaylar.
        </Text>
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  baslik: { color: renk.metin, fontSize: 18, fontWeight: '800' },
  link: { color: renk.vurgu, fontWeight: '700' },
  bar: { backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, marginBottom: 12 },
  barYazi: { color: renk.metin, fontWeight: '700', marginBottom: 6 },
  barZemin: { height: 8, backgroundColor: renk.yuzey2, borderRadius: 4, marginBottom: 6 },
  barDolu: { height: 8, backgroundColor: renk.basari, borderRadius: 4 },
  foto: { width: '56%', alignSelf: 'center', aspectRatio: 4 / 5, borderRadius: 16, backgroundColor: renk.yuzey },
  fotoBos: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: renk.cizgi, borderStyle: 'dashed' },
  ad: { color: renk.metin, fontSize: 24, fontWeight: '900', marginTop: 12 },
  alt: { color: renk.metinIkinci, fontSize: 15 },
  solgun: { color: renk.metinSolgun, fontSize: 13 },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 20, marginBottom: 8 },
  video: { height: 120, borderRadius: 12, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center' },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  hesap: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  agAd: { color: renk.metin, width: 90, fontWeight: '700' },
  inp: { flex: 1, color: renk.metin, backgroundColor: renk.yuzey, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
});
