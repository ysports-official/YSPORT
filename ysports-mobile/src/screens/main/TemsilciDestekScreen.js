/** İL TEMSİLCİSİ DESTEĞİ (yönetici) — her temsilci için hazır mesaj: moral, destek, hata uyarısı. Okuyup gönderirsin, temsilci panelinde görür. */
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc } from 'firebase/firestore';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, paketYaz, st } from '../../components/MuhasebeParca';
import { Bulgular, useTemsilciDestek } from '../../components/DestekParca';
import { db } from '../../services/FirebaseConfig';
import { HALLER, TURLER, bosIller, destekDenetle, destekListesi, gonder } from '../../services/temsilciDestek';
import { renk } from '../../theme';

const RENK = { zorlaniyor: renk.uyari, sessiz: renk.uyari, hata: renk.hata, basarili: renk.basari };

function Kisi({ x, acik, ac }) {
  const [metin, setMetin] = useState(x.metin), [mesgul, setMesgul] = useState(false);
  const yolla = async () => {
    let v;
    try { v = gonder(x, metin, bugun()); } catch (e) { Alert.alert('Kontrol et', e.message); return; }
    setMesgul(true);
    const m = await paketYaz([[doc(db, 'temsilciDestek', x.t.id), v]]);
    setMesgul(false);
    Alert.alert(m ? 'Gönderilemedi' : 'Gönderildi', m || `${x.t.ad} mesajı panelini açınca görecek.`);
  };
  const s = x.k?.sayilar, son = x.k?.gecmis?.at(-1);
  return (
    <View style={{ gap: 8 }}>
      <TouchableOpacity style={[st.satir, { minHeight: 48 }]} onPress={ac} accessibilityRole="button" accessibilityState={{ expanded: acik }}>
        <View style={{ flex: 1 }}><Text style={[st.metin, { fontWeight: '700' }]}>{x.t.il} · {x.t.ad}</Text><Text style={st.solgun}>{x.sonGun ? `Son mesaj ${goster(x.sonGun)}` : 'Henüz yazılmadı'}</Text></View>
        <Text style={{ color: RENK[x.hal] || renk.metinIkinci, fontWeight: '700' }}>{HALLER[x.hal][1]}</Text>
      </TouchableOpacity>
      {acik && <>
        {s && <Text style={st.solgun}>{s.sporcu || 0} sporcu, {s.kulup || 0} kulüp, {s.aday || 0} bekleyen aday{son ? `. Geçen hafta ${son.verilen} işten ${son.biten} tanesi bitti` : ''}.</Text>}
        <Alan ad={`${TURLER[x.tur]} mesajı (değiştirebilirsin)`} value={metin} onChangeText={setMetin} multiline maxLength={1500} style={[st.girdi, { minHeight: 150, textAlignVertical: 'top' }]} />
        <View style={st.sira}><Dugme yazi={mesgul ? 'Gönderiliyor…' : 'Uygulamadan gönder'} pasif={mesgul} onPress={yolla} /></View>
      </>}
    </View>
  );
}

export default function TemsilciDestekScreen({ navigation }) {
  const { veri, hata } = useTemsilciDestek();
  const [acik, setAcik] = useState('');
  const h = useMemo(() => {
    if (!veri) return null;
    const l = destekListesi(veri.temsilciler, veri.kocler, veri.kayitlar, Date.now());
    return { bugun: l.filter((x) => x.bugun), oteki: l.filter((x) => !x.bugun), hepsi: l, bos: bosIller(veri.sporcular, veri.temsilciler), denetim: destekDenetle(veri) };
  }, [veri]);
  const kisi = (x) => <Kisi key={`${x.t.id}${x.gecmis.length}${x.hal}`} x={x} acik={acik === x.t.id} ac={() => setAcik(acik === x.t.id ? '' : x.t.id)} />;
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="İl temsilcisi desteği" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {hata && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
        {!h && !hata && <ActivityIndicator color={renk.vurgu} />}
        {h && <>
          <View style={st.kart}>
            <Text style={st.bolum}>Bugün ilgilen</Text>
            <Text style={st.solgun}>Mesajı ajan, temsilcinin kendi sayılarına bakıp hazırlar. Kimse başkasıyla kıyaslanmaz.</Text>
            {!h.hepsi.length && <Text style={st.metin}>Onaylı il temsilcisi yok. Yönetici panelinden onayladığın temsilci burada görünür.</Text>}
            {h.hepsi.length > 0 && !h.bugun.length && <Text style={st.metin}>Bugün yazılması gereken kimse yok.</Text>}
            {h.bugun.map(kisi)}
          </View>
          {h.oteki.length > 0 && <View style={st.kart}><Text style={st.bolum}>Yakında konuştukların</Text>{h.oteki.map(kisi)}</View>}
          {h.bos.length > 0 && <View style={st.kart}>
            <Text style={st.bolum}>Temsilci bekleyen iller</Text>
            {h.bos.slice(0, 10).map((x) => <Satir key={x.il} ad={x.il} deger={`${x.n} sporcu`} />)}
          </View>}
          <Bulgular liste={h.denetim} />
        </>}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
