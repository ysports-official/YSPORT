/** AJANLAR (yönetici) — cevap ajanlarının denetimi, il temsilcilerinin planları, ajana öğretilen cevaplar. */
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import PanelBaslik from '../../components/PanelBaslik';
import OgretForm from '../../components/OgretForm';
import { durumYaz, useAjanlar } from '../../components/AjanParca';
import { Dugme, st } from '../../components/MuhasebeParca';
import { ajanDenetle, soruMetni, yaramayanlar } from '../../services/ajanDenetimi';
import { dalSinavlari } from '../../services/dalAjani';
import { ROLLER, bilgiListesi } from '../../services/cevapAjani';
import { ISLER, neIseYariyor } from '../../services/kocAjani';
import { renk } from '../../theme';

const RENK = { hata: renk.hata, uyari: renk.uyari, bilgi: renk.metinIkinci };
const gunOnce = (t) => { const g = Math.floor((Date.now() - t) / 864e5); return g < 1 ? 'bugün' : `${g} gün önce`; };
const IS_ADI = { aday: 'Aday kararı', veli: 'Veli onayı', dogrula: 'Ölçüm doğrulama', degerlendir: 'Antrenör puanı', sporcu: 'Yeni sporcu', kulup: 'Yeni kulüp', etkinlik: 'Etkinlik', duyuru: 'Duyuru' };

export default function AjanlarScreen({ navigation }) {
  const { veri, hata } = useAjanlar();
  const [form, setForm] = useState(null);
  const [mesaj, setMesaj] = useState('');
  const gruplar = useMemo(() => {
    const g = new Map();
    for (const b of veri ? ajanDenetle(veri) : []) g.set(b.kod, { ...b, yerler: [...(g.get(b.kod)?.yerler || []), b.nerede] });
    return [...g.values()];
  }, [veri]);
  const durum = async (b, d) => setMesaj(await durumYaz(b, d));
  /** Hazır cevap beğenilmediyse aynı kimlikle düzeltilmiş hâli öğretilir. */
  const duzelt = (id) => {
    const o = veri.bilgiler.find((b) => b.id === id), r = Object.keys(ROLLER).filter((x) => bilgiListesi(x).some((b) => b.id === id)), h = r.length && bilgiListesi(r[0]).find((b) => b.id === id);
    setForm(o ? { id, soru: o.soru, cevap: o.cevap, roller: o.roller } : { id, soru: h.soru, cevap: h.c || '', roller: r });
  };
  const kapat = (tamam) => { setForm(null); setMesaj(tamam ? 'Ajan bu cevabı öğrendi.' : ''); };
  const kotu = veri ? yaramayanlar(veri.bilgiler, veri.geri) : [];

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Ajanlar" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {hata && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
        {!veri && !hata && <ActivityIndicator color={renk.vurgu} />}
        {!!mesaj && <Text style={st.uyari}>{mesaj}</Text>}
        {form && <View style={st.kart}><Text style={st.bolum}>Cevap öğret</Text><OgretForm key={form.id} ilk={form} bilgiler={veri.bilgiler} kapat={kapat} /></View>}
        {veri && <>
          <View style={st.kart}>
            <Text style={st.bolum}>Denetçi</Text>
            {!gruplar.length && <Text style={st.metin}>Sorun bulunmadı.</Text>}
            {gruplar.map((g) => (
              <View key={g.kod} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: RENK[g.seviye], paddingLeft: 10 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{g.baslik}</Text>
                {g.yerler.slice(0, 10).map((y, i) => <Text key={i} style={st.solgun}>{y}</Text>)}
                {g.yerler.length > 10 && <Text style={st.solgun}>ve {g.yerler.length - 10} tane daha</Text>}
                <Text style={st.metin}>{g.yap}</Text>
              </View>
            ))}
            <Dugme yazi={`Destek soruları (${veri.destek.filter((d) => !d.cevap).length} bekliyor)`} ikincil onPress={() => navigation.navigate('DestekYanit')} />
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Spor dalı ajanları</Text>
            <Text style={st.metin}>{`${dalSinavlari().length} dalın ${dalSinavlari().filter((d) => !d.yanlis.length).length} ajanı sınavı geçti.`}</Text>
            <Text style={st.solgun}>{`${dalSinavlari().filter((d) => !d.belge).length} dalda yaş, seçme ve sıralama kuralları için resmî belge bulunamadı; bu ajanlar "bulamadım" der: ${dalSinavlari().filter((d) => !d.belge).map((d) => d.ad).join(', ')}.`}</Text>
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>İl temsilcileri</Text>
            {!veri.temsilciler.some((t) => t.onayli) && <Text style={st.metin}>Onaylı il temsilcisi yok. Onayladığın temsilcinin haftalık planı burada görünür.</Text>}
            {veri.temsilciler.filter((t) => t.onayli).sort((a, b) => a.il.localeCompare(b.il, 'tr')).map((t) => {
              const k = veri.kocler.find((x) => x.id === t.id);
              return (
                <View key={t.id} style={{ gap: 3 }}>
                  <Text style={[st.metin, { fontWeight: '700' }]}>{t.il || 'İl yok'} · {t.ad}</Text>
                  {!k ? <Text style={st.solgun}>Planını henüz açmadı.</Text> : <>
                    <Text style={st.solgun}>Son bakış {gunOnce(k.atMs)} · {k.sayilar.sporcu} sporcu, {k.sayilar.kulup} kulüp, {k.sayilar.aday} bekleyen aday</Text>
                    {k.hedefler.map((h) => <View key={h.tip} style={st.satir}><Text style={[st.metin, { flex: 1 }]}>{ISLER[h.tip]?.ad(h.hedef)}</Text><Text style={[st.metin, { color: h.biten >= h.hedef ? renk.basari : renk.metinIkinci }]}>{h.biten}/{h.hedef}</Text></View>)}
                  </>}
                </View>
              );
            })}
            {neIseYariyor(veri.kocler).length > 0 && <Text style={[st.metin, { fontWeight: '700' }]}>Koç ne öğrendi?</Text>}
            {neIseYariyor(veri.kocler).map((x) => <View key={x.tip} style={st.satir}><Text style={st.solgun}>{IS_ADI[x.tip]}</Text><Text style={st.solgun}>{x.v} önerinin {x.b} tanesi bitti</Text></View>)}
          </View>

          <View style={st.kart}>
            <Text style={st.bolum}>Öğretilen cevaplar</Text>
            {!veri.bilgiler.length && <Text style={st.metin}>Henüz cevap öğretmedin. Destek sorusunu cevapladıktan sonra "Ajana öğret"e dokunabilirsin.</Text>}
            {[...veri.bilgiler].sort((a, b) => b.atMs - a.atMs).map((b) => {
              const g = veri.geri.filter((x) => x.bilgi === b.id && (b.durum === 'kapali' || x.atMs >= b.atMs));
              return (
                <View key={b.id} style={{ gap: 6 }}>
                  <Text style={[st.metin, { fontWeight: '700' }]}>{b.soru}</Text>
                  <Text style={st.metin}>{b.cevap}</Text>
                  <Text style={[st.solgun, b.durum === 'kapali' && { color: renk.uyari }]}>{b.durum === 'kapali' ? 'Durduruldu' : 'Kullanılıyor'} · {b.roller.map((r) => ROLLER[r]).join(', ')} · {g.filter((x) => x.iyi).length} olumlu, {g.filter((x) => !x.iyi).length} olumsuz</Text>
                  <View style={st.sira}><Dugme yazi="Düzelt" ikincil onPress={() => duzelt(b.id)} />{b.durum === 'acik' && <Dugme yazi="Durdur" ikincil onPress={() => durum(b, 'kapali')} />}</View>
                </View>
              );
            })}
            {kotu.filter((x) => !veri.bilgiler.some((b) => b.id === x.id)).map((x) => <Dugme key={x.id} yazi={`Düzelt: ${soruMetni(x.id, veri.bilgiler)}`} ikincil onPress={() => duzelt(x.id)} />)}
            <Dugme yazi="Yeni cevap öğret" onPress={() => setForm({ id: `y${Date.now()}` })} />
          </View>
        </>}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
