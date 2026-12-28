/** SPONSOR BULMA (yönetici) — beş ajanın işi: nerede ara, kimi seç, ne yaz, ne zaman hatırlat, hata var mı. Mesajı gönderen sensin. */
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc } from 'firebase/firestore';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, paketYaz, st } from '../../components/MuhasebeParca';
import { useSponsorEkibi } from '../../components/SponsorEkibiParca';
import { db } from '../../services/FirebaseConfig';
import { baglantiAc } from '../../services/destegeYaz';
import { ILLER } from '../../services/kartKurallari';
import { listedenBul } from '../../services/aramaGecmisi';
import { DURUMLAR, GORUSME, HAFTALIK, SEKTORLER, SONRAKI, adayOlustur, arastir, ekipDenetle, ele, hafta, hazirlar, ilerlet, kaynaklar, mesaj, takip } from '../../services/sponsorEkibi';
import { TICARI_NO } from '../../data/iletisim';
import { renk } from '../../theme';

const BOS = { ad: '', sektor: 'spor', il: '', iletisim: '' };
const temiz = ({ ad, sektor, il, iletisim, durum, gecmis }) => ({ ad, sektor, il, iletisim, durum, gecmis });

export default function SponsorEkibiScreen({ navigation }) {
  const { veri, hata } = useSponsorEkibi();
  const [form, setForm] = useState(null);
  const [acik, setAcik] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const gun = bugun();
  const h = useMemo(() => veri && { hazir: hazirlar(veri.sporcular), ara: arastir(veri.sporcular, veri.adaylar), is: takip(veri.adaylar, veri.sporcular, gun), hafta: hafta(veri.adaylar, gun), denetim: ekipDenetle({ ...veri, gun }) }, [veri, gun]);
  const yaz = async (id, v) => {
    setMesgul(true);
    const m = await paketYaz([[id ? doc(db, 'sponsorAdaylari', id) : doc(collection(db, 'sponsorAdaylari')), v]]);
    setMesgul(false);
    if (m) Alert.alert('Kaydedilemedi', m);
    return !m;
  };
  const dene = async (is) => { try { return await is(); } catch (e) { Alert.alert('Kontrol et', e.message); return false; } };
  const ekle = () => dene(async () => { if (await yaz('', adayOlustur({ ...form, il: listedenBul(ILLER, form.il) }, veri.adaylar, gun))) setForm(null); });
  const gec = (a, d) => dene(() => yaz(a.id, { ...temiz(a), ...ilerlet(a, d, gun) }));
  const sor = (a, d) => Alert.alert(a.ad, d === 'istemiyor' ? 'Firma yazılmasını istemiyor diye işaretlenecek. Bu geri alınamaz; firmaya bir daha yazılmaz.' : `"${DURUMLAR[d]}" diye işaretlensin mi?`, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'İşaretle', onPress: () => gec(a, d) }]);
  /** İleti Yönetmeliği m.6: firmaya ilk yazıdan önce İYS kaydı ve ret kontrolü. */
  const hazirla = (a, tur, d) => (['ilk', 'hatirlatma'].includes(tur)
    ? Alert.alert('Göndermeden önce', `Firmanın adresini İleti Yönetim Sistemi'ne (İYS) kaydettin mi, ret vermediğine baktın mı?${TICARI_NO ? '' : ' Mesajın sonuna MERSİS numaranı, esnafsan vergi numaranı ekle.'}`, [{ text: 'Henüz değil', style: 'cancel' }, { text: 'Evet, baktım', onPress: () => paylas(a, tur, d) }])
    : paylas(a, tur, d));
  const paylas = async (a, tur, d) => {
    await Share.share({ message: mesaj(a, veri.sporcular, tur) }).catch(() => {});
    Alert.alert('Mesajı gönderdin mi?', 'Gönderdiysen işaretleyelim; takip buna göre yapılır.', [{ text: 'Göndermedim', style: 'cancel' }, { text: 'Gönderdim', onPress: () => gec(a, d) }]);
  };
  const Baslik = ({ ad, ne }) => <View style={{ gap: 2 }}><Text style={st.bolum}>{ad}</Text><Text style={st.solgun}>{ne}</Text></View>;

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Sponsor bulma" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {hata && <Text style={st.uyari}>Bilgiler okunamadı. İnternetini kontrol edip sayfayı yeniden aç.</Text>}
        {!h && !hata && <ActivityIndicator color={renk.vurgu} />}
        {h && <>
          <View style={st.kart}>
            <Baslik ad="Bugün yapılacaklar" ne="Takipçi ajan listeler, Yazar ajan mesajı hazırlar. Mesajı sen gönderirsin." />
            {!h.is.length && <Text style={st.metin}>Bekleyen iş yok. Aşağıdan yeni firma ara.</Text>}
            {h.is.slice(0, 5).map((x) => (
              <View key={x.a.id} style={{ gap: 6 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{x.a.ad} · {x.a.il}</Text>
                <Text style={st.solgun}>{x.is}</Text>
                {!!x.mesaj && <View style={st.sira}><Dugme yazi={{ ilk: 'Mesajı hazırla', hatirlatma: 'Hatırlatmayı hazırla', rapor: 'Raporu hazırla', yenileme: 'Mesajı hazırla' }[x.mesaj]} pasif={mesgul} onPress={() => hazirla(x.a, x.mesaj, x.d)} /></View>}
              </View>
            ))}
          </View>

          <View style={st.kart}>
            <Baslik ad="Bu haftanın hedefi" ne="Sayılar kayıtlardan çıkar." />
            <Satir ad="Yeni firma" deger={`${h.hafta.yeni}/${HAFTALIK.yeni}`} />
            <Satir ad="Yazılan firma" deger={`${h.hafta.yazilan}/${HAFTALIK.yazilan}`} />
            <Satir ad="Süren görüşme" deger={h.hafta.gorusme} />
            <Satir ad="Sponsor olan" deger={h.hafta.sponsor} />
          </View>

          <View style={st.kart}>
            <Baslik ad="Nerede aramalı?" ne={h.hazir.length ? `Araştırmacı ajan, sponsora hazır sporcuların iline baktı: ${h.hazir.slice(0, 3).map((x) => `${x.il} ${x.dal} (${x.n})`).join(', ')}.` : 'Sponsora hazır sporcu yok. Önce Büyüme ekranındaki adımları tamamla; aranacak il o zaman belli olur.'} />
            {h.ara.map((x) => (
              <TouchableOpacity key={x.soz} style={[st.satir, { minHeight: 48 }]} accessibilityRole="link" onPress={() => baglantiAc(x.adres)}>
                <Text style={[st.metin, { flex: 1 }]}>{x.soz}</Text><Text style={{ color: renk.vurgu, fontWeight: '700' }}>Haritada ara</Text>
              </TouchableOpacity>
            ))}
            {kaynaklar(veri.sporcular).map((x) => (
              <TouchableOpacity key={x.ad} style={[st.satir, { minHeight: 48 }]} accessibilityRole="link" onPress={() => baglantiAc(x.adres)}>
                <Text style={[st.metin, { flex: 1 }]}>{x.ad}</Text><Text style={{ color: renk.vurgu, fontWeight: '700' }}>İnternette ara</Text>
              </TouchableOpacity>
            ))}
            {form ? <>
              <Alan ad="Firmanın adı" value={form.ad} onChangeText={(ad) => setForm({ ...form, ad })} maxLength={80} />
              <Alan ad="İli" value={form.il} onChangeText={(il) => setForm({ ...form, il })} />
              <Alan ad="Firmanın telefonu ya da e-postası (kişisel numara yazma)" value={form.iletisim} onChangeText={(iletisim) => setForm({ ...form, iletisim })} maxLength={120} autoCapitalize="none" />
              <Text style={st.solgun}>Ne iş yapıyor?</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {Object.entries(SEKTORLER).map(([k, ad]) => <TouchableOpacity key={k} accessibilityRole="radio" accessibilityState={{ selected: form.sektor === k }} onPress={() => setForm({ ...form, sektor: k })} style={{ paddingHorizontal: 12, minHeight: 40, justifyContent: 'center', borderRadius: 20, backgroundColor: form.sektor === k ? renk.vurgu : renk.yuzey2 }}><Text style={st.metin}>{ad}</Text></TouchableOpacity>)}
              </View>
              <View style={st.sira}><Dugme yazi="Vazgeç" ikincil onPress={() => setForm(null)} /><Dugme yazi="Firmayı ekle" pasif={mesgul} onPress={ekle} /></View>
            </> : <View style={st.sira}><Dugme yazi="Bulduğum firmayı ekle" onPress={() => setForm({ ...BOS, il: h.hazir[0]?.il || '' })} /></View>}
          </View>

          <View style={st.kart}>
            <Baslik ad={`Firmalar (${veri.adaylar.length})`} ne="Eleyici ajan uygunluğu 100 üzerinden hesaplar. Dokununca nedeni ve sonraki adımlar açılır." />
            {[...veri.adaylar].map((a) => ({ a, u: ele(a, veri.sporcular) })).sort((x, y) => y.u.puan - x.u.puan).map(({ a, u }) => (
              <View key={a.id} style={{ gap: 8 }}>
                <TouchableOpacity style={[st.satir, { minHeight: 48 }]} onPress={() => setAcik(acik === a.id ? '' : a.id)} accessibilityRole="button">
                  <View style={{ flex: 1 }}><Text style={st.metin}>{a.ad}</Text><Text style={st.solgun}>{a.il} · {SEKTORLER[a.sektor]} · {DURUMLAR[a.durum]}</Text></View>
                  <Text style={[st.metin, { fontWeight: '700' }]}>{u.puan}</Text>
                </TouchableOpacity>
                {acik === a.id && <>
                  <Text style={st.solgun}>{u.neden.join(', ')}. Son işlem: {goster(a.gecmis.at(-1).gun)}.{a.iletisim ? ` İletişim: ${a.iletisim}` : ''}</Text>
                  {!a.iletisim && a.durum === 'yeni' && <Iletisim onKaydet={(iletisim) => yaz(a.id, { ...temiz(a), iletisim })} />}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {SONRAKI[a.durum].filter((d) => !(d === 'yazildi' && !a.iletisim)).map((d) => <TouchableOpacity key={d} disabled={mesgul} onPress={() => sor(a, d)} style={{ paddingHorizontal: 12, minHeight: 40, justifyContent: 'center', borderRadius: 10, backgroundColor: renk.yuzey2 }}><Text style={st.metin}>{DURUMLAR[d]}</Text></TouchableOpacity>)}
                  </View>
                </>}
              </View>
            ))}
          </View>

          <View style={st.kart}>
            <TouchableOpacity style={[st.satir, { minHeight: 44 }]} onPress={() => setAcik(acik === 'gorusme' ? '' : 'gorusme')} accessibilityRole="button" accessibilityState={{ expanded: acik === 'gorusme' }}>
              <Text style={st.bolum}>Görüşmeye hazırlan</Text><Text style={{ color: renk.vurgu, fontWeight: '700' }}>{acik === 'gorusme' ? 'Kapat' : 'Aç'}</Text>
            </TouchableOpacity>
            {acik === 'gorusme' && Object.entries(GORUSME).map(([ad, l]) => <View key={ad} style={{ gap: 6 }}><Text style={[st.metin, { fontWeight: '700' }]}>{ad}</Text>{l.map((x) => <Text key={x} style={st.metin}>• {x}</Text>)}</View>)}
          </View>

          <View style={st.kart}>
            <Baslik ad="Denetçi" ne="Ekibin işini her açılışta kontrol eder." />
            {!h.denetim.length && <Text style={st.metin}>Sorun bulunmadı.</Text>}
            {h.denetim.map((b, i) => (
              <View key={i} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: b.seviye === 'hata' ? renk.hata : renk.uyari, paddingLeft: 10 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{b.baslik}</Text><Text style={st.metin}>{b.nerede}</Text><Text style={st.solgun}>{b.yap}</Text>
              </View>
            ))}
          </View>
        </>}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

function Iletisim({ onKaydet }) {
  const [m, setM] = useState('');
  return <><Alan ad="Firmanın telefonu ya da e-postası" value={m} onChangeText={setM} maxLength={120} autoCapitalize="none" /><View style={st.sira}><Dugme yazi="Kaydet" pasif={!m.trim()} onPress={() => onKaydet(m.trim())} /></View></>;
}
