/** FEDERASYON İLİŞKİLERİ (yönetici) — her dalın federasyonuyla yazışma: kime yaz, ne yaz, gelen yazıya ne cevap ver. Gönderen sensin. */
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc } from 'firebase/firestore';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, paketYaz, st } from '../../components/MuhasebeParca';
import { Bulgular, useFederasyonlar } from '../../components/DestekParca';
import { db } from '../../services/FirebaseConfig';
import { baglantiAc } from '../../services/destegeYaz';
import { sade } from '../../services/cevapAjani';
import { DURUMLAR, FEDERASYONSUZ, KONULAR, SONRAKI, cevapOner, eksikKonular, federasyonDenetle, ilerlet, mesaj, ozet, sirala, takip } from '../../services/federasyonIliskileri';
import { renk } from '../../theme';

const temiz = ({ durum, gecmis, iletisim, cevaplar }) => ({ durum, gecmis, iletisim, cevaplar });
const Hap = ({ yazi, onPress, pasif }) => <TouchableOpacity disabled={pasif} onPress={onPress} accessibilityRole="button" style={{ paddingHorizontal: 12, minHeight: 44, justifyContent: 'center', borderRadius: 10, backgroundColor: renk.yuzey2 }}><Text style={st.metin}>{yazi}</Text></TouchableOpacity>;

/** Tek satırlık bilgi: yaz, kaydet. */
function Yaz({ ad, ilk = '', kaydet, ...p }) {
  const [m, setM] = useState(ilk);
  return <><Alan ad={ad} value={m} onChangeText={setM} {...p} />{m.trim() !== ilk && <View style={st.sira}><Dugme yazi="Kaydet" onPress={() => kaydet(m.trim())} /></View>}</>;
}
/** Gelen yazıyı yapıştır, cevap taslağını al. Yazı kaydedilmez. */
function Cevapla({ gonder }) {
  const [gelen, setGelen] = useState(''), [taslak, setTaslak] = useState(null);
  return <>
    <Alan ad="Federasyonun yazdığını buraya yapıştır (kaydedilmez)" value={gelen} onChangeText={setGelen} multiline maxLength={4000} style={[st.girdi, { minHeight: 90, textAlignVertical: 'top' }]} />
    <View style={st.sira}><Dugme yazi="Cevap öner" ikincil pasif={gelen.trim().length < 5} onPress={() => setTaslak(cevapOner(gelen))} /></View>
    {taslak && <>
      {!!taslak.not && <Text style={st.uyari}>{taslak.not}</Text>}
      <Alan ad="Cevabın (değiştirebilirsin)" value={taslak.metin} onChangeText={(metin) => setTaslak({ ...taslak, metin })} multiline style={[st.girdi, { minHeight: 140, textAlignVertical: 'top' }]} />
      <View style={st.sira}><Dugme yazi="Cevabı paylaş" pasif={!taslak.metin.trim()} onPress={() => gonder(taslak.metin)} /></View>
    </>}
  </>;
}

export default function FederasyonIliskiScreen({ navigation }) {
  const { veri, hata } = useFederasyonlar();
  const [acik, setAcik] = useState(''), [ara, setAra] = useState(''), [hepsi, setHepsi] = useState(false), [mesgul, setMesgul] = useState(false);
  const kay = useRef(null), listeY = useRef(0);
  const gun = bugun();
  const h = useMemo(() => veri && { is: takip(veri.kayitlar, veri.sporcular, gun), liste: sirala(veri.kayitlar, veri.sporcular), ozet: ozet(veri.kayitlar), denetim: federasyonDenetle({ ...veri, gun }) }, [veri, gun]);
  const yaz = async (f, k, ek) => {
    setMesgul(true);
    const m = await paketYaz([[doc(db, 'federasyonIliskileri', f.id), { ...temiz(k), ...ek }]]);
    setMesgul(false);
    if (m) Alert.alert('Kaydedilemedi', m);
  };
  const gec = (f, k, d) => { try { return yaz(f, k, ilerlet(k, d, gun)); } catch (e) { return Alert.alert('Kontrol et', e.message); } };
  const sor = (f, k, d) => Alert.alert(f.ad, d === 'istemiyor' ? 'Yazılmasını istemiyor diye işaretlenecek. Bu geri alınamaz; federasyona bir daha yazılmaz.' : `"${DURUMLAR[d]}" diye işaretlensin mi?`, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'İşaretle', onPress: () => gec(f, k, d) }]);
  const paylas = async (f, k, metin, d) => {
    await Share.share({ message: metin }).catch(() => {});
    Alert.alert('Gönderdin mi?', 'Gönderdiysen işaretleyelim; takip buna göre yapılır.', [{ text: 'Göndermedim', style: 'cancel' }, { text: 'Gönderdim', onPress: () => gec(f, k, d) }]);
  };
  const bul = sade(ara), liste = h ? h.liste.filter((x) => !bul.trim() || sade(`${x.f.ad} ${x.f.dallar.join(' ')}`).includes(bul.trim())) : [];

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Federasyon ilişkileri" navigation={navigation} />
      <KlavyeKaydir ref={kay} contentContainerStyle={st.ic}>
        {hata && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
        {!h && !hata && <ActivityIndicator color={renk.vurgu} />}
        {h && <>
          <View style={st.kart}>
            <Text style={st.bolum}>Bugün yapılacaklar</Text>
            <Text style={st.solgun}>Yazıyı ajan hazırlar, sen okuyup gönderirsin.</Text>
            {!h.is.length && <Text style={st.metin}>Bugün bekleyen yazışma yok.</Text>}
            {h.is.slice(0, 5).map((x) => (
              <View key={x.f.id} style={{ gap: 6 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{x.f.ad}</Text>
                <Text style={st.solgun}>{x.is}</Text>
                <View style={st.sira}>{x.mesaj ? <Dugme yazi="Yazıyı hazırla" pasif={mesgul} onPress={() => paylas(x.f, x.k, mesaj(x.f, x.k, x.mesaj), x.d)} /> : <Dugme yazi="Aç" ikincil onPress={() => { setAra(x.f.ad); setAcik(x.f.id); kay.current?.scrollTo({ y: listeY.current, animated: true }); }} />}</View>
              </View>
            ))}
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Genel durum</Text>
            <Satir ad="Yazılan federasyon" deger={`${h.ozet.yazilan}/${h.ozet.toplam}`} />
            <Satir ad="Birlikte çalıştığımız" deger={h.ozet.isbirligi} />
            <Satir ad="Öğrenilen kural" deger={`${h.ozet.cevap}/${h.ozet.soru}`} />
          </View>

          <View style={st.kart} onLayout={(e) => { listeY.current = e.nativeEvent.layout.y; }}>
            <Text style={st.bolum}>Federasyonlar</Text>
            <Alan ad="Spor dalı ya da federasyon ara" value={ara} onChangeText={setAra} />
            {!liste.length && <Text style={st.metin}>Bulunamadı.</Text>}
            {liste.slice(0, hepsi || bul.trim() ? undefined : 12).map(({ f, k, n }) => (
              <View key={f.id} style={{ gap: 8 }}>
                <TouchableOpacity style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => setAcik(acik === f.id ? '' : f.id)} accessibilityRole="button" accessibilityState={{ expanded: acik === f.id }}>
                  <Text style={st.metin}>{f.ad}</Text>
                  <Text style={st.solgun}>{DURUMLAR[k.durum]}{n ? ` · ${n} sporcu` : ''}{k.gecmis.length ? ` · ${goster(k.gecmis.at(-1).gun)}` : ''}</Text>
                </TouchableOpacity>
                {acik === f.id && <>
                  <Text style={st.solgun}>Dallar: {f.dallar.join(', ')}</Text>
                  {!!f.web && <Hap yazi={`Sitesini aç: ${f.web}`} onPress={() => baglantiAc(`https://${f.web}`)} />}
                  {k.durum !== 'istemiyor' && <Yaz key={`i${k.iletisim}`} ad="Kurumsal e-posta ya da telefon (kişisel numara yazma)" ilk={k.iletisim} maxLength={120} autoCapitalize="none" kaydet={(iletisim) => yaz(f, k, { iletisim })} />}
                  {k.durum === 'cevapladi' && <Cevapla gonder={(m) => paylas(f, k, m, 'cevaplandi')} />}
                  {!!k.iletisim && SONRAKI[k.durum].includes('yazildi') && <View style={st.sira}><Dugme yazi={k.durum === 'yazilmadi' ? 'İlk yazıyı hazırla' : 'Yeniden yaz'} pasif={mesgul} onPress={() => paylas(f, k, mesaj(f, k, k.durum === 'yazilmadi' ? 'ilk' : 'bilgi'), 'yazildi')} /></View>}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {SONRAKI[k.durum].filter((d) => d !== 'yazildi').map((d) => <Hap key={d} yazi={DURUMLAR[d]} pasif={mesgul} onPress={() => sor(f, k, d)} />)}
                  </View>
                  <Text style={[st.metin, { fontWeight: '700' }]}>Öğrendiklerimiz ({Object.keys(KONULAR).length - eksikKonular(k).length}/{Object.keys(KONULAR).length})</Text>
                  {Object.entries(KONULAR).map(([id, [ad]]) => <Yaz key={`${id}${k.cevaplar[id] || ''}`} ad={ad} ilk={k.cevaplar[id] || ''} maxLength={500} multiline kaydet={(m) => yaz(f, k, { cevaplar: { ...k.cevaplar, [id]: m } })} />)}
                </>}
              </View>
            ))}
            {!hepsi && !bul.trim() && <View style={st.sira}><Dugme yazi={`Hepsini göster (${h.liste.length})`} ikincil onPress={() => setHepsi(true)} /></View>}
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Federasyonu bulunamayan dallar</Text>
            {FEDERASYONSUZ.map((x) => <Text key={x.dal} style={st.metin}>{x.dal}: <Text style={st.solgun}>{x.not}</Text></Text>)}
          </View>
          <Bulgular liste={h.denetim} />
        </>}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
