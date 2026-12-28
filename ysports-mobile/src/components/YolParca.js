/** Sporcunun yolu: adım listesi, hedefler ve hedef gönderme. Sporcu ile kurumlar aynı parçaları görür. */
import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { KIM, KONULAR, VEREN, YAS_NOTU, konularim } from '../services/sporcuYolu';
import { gonderimMetni, hedefGonder } from '../services/YolServisi';
import { bugun, st } from './MuhasebeParca';
import { renk } from '../theme';

const ISARET = { bitti: ['check-circle', renk.basari], simdi: ['arrow-right-circle', renk.vurgu], sonra: ['circle-outline', renk.metinSolgun], kapali: ['lock-outline', renk.metinSolgun], bilinmiyor: ['help-circle-outline', renk.metinSolgun] };
const DURUM = { bitti: 'Tamam', simdi: 'Şimdi', sonra: '', kapali: 'Kapalı', bilinmiyor: 'Sporcu görür' };

export function AdimListesi({ y, kurum }) {
  return (
    <View style={st.kart}>
      <View style={st.satir}><Text style={st.bolum}>{kurum ? 'Sporcunun yolu' : 'Yolun'}</Text><Text style={st.solgun}>{y.biten}/{y.toplam} adım tamam</Text></View>
      {y.adimlar.map((a) => {
        const [ikon, r] = ISARET[a.durum], simdi = a.durum === 'simdi';
        return (
          <View key={a.kod} style={{ flexDirection: 'row', gap: 10 }} accessible accessibilityLabel={`${a.ad}: ${DURUM[a.durum] || 'sırada'}`}>
            <I name={ikon} size={22} color={r} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={st.satir}>
                <Text style={[st.metin, { flex: 1, fontWeight: simdi ? '700' : '400', color: ['sonra', 'kapali'].includes(a.durum) ? renk.metinIkinci : renk.metin }]}>{a.ad}</Text>
                <Text style={[st.solgun, { color: r }]}>{DURUM[a.durum]}</Text>
              </View>
              {simdi && <Text style={st.solgun}>{kurum ? `Sıra: ${KIM[a.kim]}. ${a.kurum}` : a.sen}</Text>}
            </View>
          </View>
        );
      })}
      {!y.yetiskin && <Text style={st.solgun}>{YAS_NOTU}</Text>}
    </View>
  );
}

const gunu = (t) => (t?.toDate ? t.toDate().toLocaleDateString('tr-TR') : '');
/** hedefler: null yükleniyor. onYapildi yalnız sporcunun kendi ekranında verilir. */
export function Hedefler({ hedefler, onYapildi }) {
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>{onYapildi ? 'Hedeflerin' : 'Verilen hedefler'}</Text>
      {!hedefler && <Text style={st.solgun}>Yükleniyor…</Text>}
      {hedefler?.length === 0 && <Text style={st.metin}>{onYapildi ? 'Kulübün, il temsilcin ya da federasyonun hedef verince burada görünür.' : 'Henüz hedef verilmedi.'}</Text>}
      {hedefler?.map((h) => (
        <View key={h.id} style={[st.satir, { minHeight: 44 }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.metin}>{KONULAR[h.konu]?.[0] || 'Hedef'}</Text>
            <Text style={st.solgun}>{[onYapildi ? VEREN[h.kimden] : { kulup: 'Kulüp', temsilci: 'İl temsilcisi', federasyon: 'Federasyon' }[h.kimden], gunu(h.at)].filter(Boolean).join(' · ')}</Text>
          </View>
          {h.durum === 'yapildi' ? <Text style={[st.metin, { color: renk.basari }]}>Yapıldı</Text>
            : onYapildi ? <TouchableOpacity style={[st.dugme, st.ikincil, { flex: 0, paddingHorizontal: 16 }]} onPress={() => onYapildi(h)}><Text style={st.dugmeYazi}>Yaptım</Text></TouchableOpacity>
              : <Text style={st.solgun}>Bekliyor</Text>}
        </View>
      ))}
    </View>
  );
}

/** Kurumun seçtiği hedefi bir ya da birçok sporcuya yollar. Serbest yazı yoktur. */
export function HedefGonder({ rol, veren, uidler, konular = konularim(rol), baslik, onBitti }) {
  const [mesgul, setMesgul] = useState('');
  const gonder = (k) => Alert.alert(k.ad, uidler.length > 1 ? `${uidler.length} sporcuya gönderilsin mi?` : 'Sporcuya gönderilsin mi?', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Gönder', onPress: async () => {
    setMesgul(k.kod);
    const s = await hedefGonder(uidler, k.kod, rol, veren, bugun());
    setMesgul('');
    Alert.alert(s.hata ? 'Tamamlanamadı' : 'Hedef', gonderimMetni(s));
    if (s.giden || s.once) onBitti?.(k.kod);
  } }]);
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>{baslik || 'Hedef ver'}</Text>
      <Text style={st.solgun}>Dokunduğun hedef sporcunun ana ekranına düşer. Yapınca burada işaretli görürsün.</Text>
      {!konular.length && <Text style={st.metin}>Veli onayı gelmeden hedef verilemez.</Text>}
      {konular.map((k) => (
        <TouchableOpacity key={k.kod} style={[st.satir, { minHeight: 48 }]} disabled={!!mesgul} onPress={() => gonder(k)} accessibilityRole="button">
          <Text style={[st.metin, { flex: 1 }]}>{k.ad}</Text>
          <Text style={{ color: renk.vurgu, fontWeight: '700' }}>{mesgul === k.kod ? 'Gönderiliyor…' : 'Gönder'}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/** Kulüp ya da federasyon asistanının iş listesi. onEylem: panelin kendi düğmeleri. */
export function IsListesi({ isler, navigation, onEylem }) {
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>Sıradaki işlerin</Text>
      {!isler.length && <Text style={st.metin}>Bekleyen işin yok.</Text>}
      {isler.slice(0, 5).map((i, n) => (
        <TouchableOpacity key={i.kod} style={[st.satir, { minHeight: 56 }]} accessibilityRole="button" onPress={() => (i.git.eylem ? onEylem(i.git.eylem) : navigation.navigate(i.git.ekran, i.git.params))}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[st.metin, { fontWeight: n ? '400' : '700' }]}>{i.baslik}</Text>
            <Text style={st.solgun}>{i.nasil}</Text>
          </View>
          <I name="chevron-right" size={22} color={renk.metinSolgun} />
        </TouchableOpacity>
      ))}
    </View>
  );
}
