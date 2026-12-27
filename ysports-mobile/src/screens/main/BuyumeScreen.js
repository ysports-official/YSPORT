/** BÜYÜME (yönetici) — deneme hedefi, kayıtta takılan adımlar, sponsor eşleşmeleri. Yalnız gösterir; mesaj ya da teklif göndermez. */
import React, { useMemo } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PanelBaslik from '../../components/PanelBaslik';
import { useBuyume } from '../../components/BuyumeParca';
import { st } from '../../components/MuhasebeParca';
import { HEDEF, buyumeDenetle, esles, oncelik, say, tahmin } from '../../services/buyumeAjani';
import { renk } from '../../theme';

const Satir = ({ ad, deger, r = renk.metin }) => <View style={st.satir}><Text style={[st.metin, { flex: 1 }]}>{ad}</Text><Text style={[st.metin, { color: r, fontWeight: '700' }]}>{deger}</Text></View>;
function Hedef({ ad, n, hedef }) {
  return (
    <View style={{ gap: 6 }}>
      <Satir ad={ad} deger={`${n}/${hedef}`} r={n >= hedef ? renk.basari : renk.metin} />
      <View style={{ height: 6, borderRadius: 3, backgroundColor: renk.yuzey2 }}><View style={{ height: 6, borderRadius: 3, width: `${Math.min(100, (n / hedef) * 100)}%`, backgroundColor: n >= hedef ? renk.basari : renk.vurgu }} /></View>
    </View>
  );
}

export default function BuyumeScreen({ navigation }) {
  const { veri, hata } = useBuyume();
  const h = useMemo(() => {
    if (!veri) return null;
    const g = new Map(), s = say(veri);
    for (const b of buyumeDenetle(veri)) g.set(b.kod, { ...b, yerler: [...(g.get(b.kod)?.yerler || []), b.nerede] });
    return { s, gruplar: [...g.values()], es: esles(veri), tahmin: tahmin(veri.haftalar, s, veri.hafta) };
  }, [veri]);

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Büyüme" navigation={navigation} />
      <ScrollView contentContainerStyle={st.ic}>
        {hata && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
        {!h && !hata && <ActivityIndicator color={renk.vurgu} />}
        {h && <>
          <View style={st.kart}>
            <Text style={st.bolum}>Deneme hedefi</Text>
            <Hedef ad="Sponsora hazır sporcu" n={h.s.hazir} hedef={HEDEF.sporcu} />
            <Hedef ad="Sponsor" n={h.s.sponsor} hedef={HEDEF.sponsor} />
            <Text style={[st.metin, { fontWeight: '700' }]}>{oncelik(h.s)}</Text>
            {!!h.tahmin && <Text style={st.solgun}>{h.tahmin}</Text>}
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Kayıt adımları</Text>
            <Satir ad="Kayıtlı sporcu" deger={h.s.sporcu} />
            <Satir ad="Veli onayı bekleyen" deger={h.s.veli} r={h.s.veli ? renk.uyari : renk.metin} />
            <Satir ad="Profili görünen" deger={h.s.gorunur} />
            <Satir ad="Branşı ve ili yazılı" deger={h.s.hazir} />
            <Text style={st.solgun}>Onay bekleyen çocukların adı burada gösterilmez, yalnız sayılır.</Text>
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Takılan yerler</Text>
            {!h.gruplar.length && <Text style={st.metin}>Sorun bulunmadı.</Text>}
            {h.gruplar.map((g) => (
              <View key={g.kod} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: renk.uyari, paddingLeft: 10 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{g.baslik}</Text>
                {g.yerler.slice(0, 10).map((y, i) => <Text key={i} style={st.solgun}>{y}</Text>)}
                {g.yerler.length > 10 && <Text style={st.solgun}>ve {g.yerler.length - 10} tane daha</Text>}
                <Text style={st.metin}>{g.yap}</Text>
              </View>
            ))}
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Sponsor eşleşmeleri</Text>
            {!h.es.length && <Text style={st.metin}>Tercihini yazan sponsor yok.</Text>}
            {h.es.map((e) => (
              <View key={e.id} style={{ gap: 3 }}>
                <Satir ad={e.firma} deger={`${e.uyan} sporcu`} r={e.uyan ? renk.basari : renk.uyari} />
                <Text style={st.solgun}>{e.istek}</Text>
              </View>
            ))}
            <Text style={st.solgun}>Sponsor uyan sporcuları kendi Sporcular sayfasında görür. Teklif ve sözleşme kendiliğinden başlamaz.</Text>
          </View>
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}
