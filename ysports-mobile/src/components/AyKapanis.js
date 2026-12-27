/** Muhasebe ekranındaki ay kapatma kartı. Kurallar: services/ayKapanis.js; kilit firestore.rules'ta da var. */
import React, { useState } from 'react';
import { Alert, Share, Text, View } from 'react-native';
import { doc } from 'firebase/firestore';
import { auth, db } from '../services/FirebaseConfig';
import { kanitliBakiye, kapanisKontrol, kapat, musavirMetni, sonKapali, yenidenAc } from '../services/ayKapanis';
import { kurusOku } from '../services/muhasebe';
import { Alan, Dugme, Satir, bugun, goster, paketYaz, st, tl } from './MuhasebeParca';

const eksili = (m) => { const t = m.trim(), k = kurusOku(t.replace(/^-\s*/, '')); return k !== null && t.startsWith('-') ? 0 - k : k; };

export default function AyKapanis({ ay, ad, veri }) {
  const [acik, setAcik] = useState(false);
  const [metin, setMetin] = useState('');
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const k = veri.kapanislar.find((x) => x.ay === ay), kapali = k?.durum === 'kapali';
  const uid = auth.currentUser?.uid;
  const yaz = async (hazirla) => {
    let y;
    try { y = hazirla(); } catch (e) { setHata(e.message); return; }
    setMesgul(true);
    const h = await paketYaz([[doc(db, 'ayKapanis', ay), y]]);
    setMesgul(false);
    if (h) setHata(h); else { setAcik(false); setMetin(''); setHata(''); }
  };
  const vazgec = () => { setAcik(false); setMetin(''); setHata(''); };
  const Hata = !!hata && <Text style={st.uyari}>{hata}</Text>;

  if (kapali) {
    const paylas = () => Share.share({ message: musavirMetni(veri.defter, ay, k) }).catch(() => setHata('Paylaşım açılamadı. Yeniden dene.'));
    return (
      <View style={st.kart}>
        <Text style={st.bolum}>{ad} kapalı</Text>
        <Satir ad="Ay sonu banka bakiyesi" deger={tl(k.bankaKurus)} />
        <Text style={st.solgun}>{goster(k.gecmis[k.gecmis.length - 1].gun)} tarihinde kapatıldı. Bu aya kayıt eklenemez.</Text>
        {acik && <Alan ad="Neden yeniden açıyorsun?" maxLength={200} value={metin} onChangeText={(x) => { setMetin(x); setHata(''); }} />}
        {Hata}
        {acik
          ? <View style={st.sira}><Dugme ikincil yazi="Vazgeç" pasif={mesgul} onPress={vazgec} /><Dugme yazi="Ayı aç" pasif={mesgul} onPress={() => yaz(() => yenidenAc(veri, ay, metin, bugun(), uid))} /></View>
          : <View style={st.sira}><Dugme yazi="Müşavire gönder" onPress={paylas} />{sonKapali(veri.kapanislar) === ay && <Dugme ikincil yazi="Yeniden aç" onPress={() => setAcik(true)} />}</View>}
      </View>
    );
  }
  if (ay >= bugun().slice(0, 7)) return null;
  if (!acik) return <View style={st.sira}><Dugme ikincil yazi={`${ad} ayını kapat`} onPress={() => setAcik(true)} /></View>;

  const kanit = kanitliBakiye(ay, veri.dokumler), banka = kanit ?? eksili(metin), { engeller, uyarilar } = kapanisKontrol(veri, ay, banka, bugun());
  const onayla = () => Alert.alert(`${ad} kapatılsın mı?`, `${uyarilar.length ? `Kontrol edilecek ${uyarilar.length} uyarı var. ` : ''}Kapatınca bu aya kayıt eklenemez. Bu işlem beyanname vermez.`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Kapat', onPress: () => yaz(() => kapat(veri, ay, banka, bugun(), uid)) },
  ]);
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>{ad} ayını kapat</Text>
      {kanit !== null ? <Satir ad="Ay sonu bakiyesi (dökümden)" deger={tl(kanit)} /> : <><Alan ad="Bankadaki ay sonu bakiyesi (TL)" placeholder="1.250,50" keyboardType="numbers-and-punctuation" maxLength={18} value={metin} onChangeText={(x) => { setMetin(x); setHata(''); }} />
      <Text style={st.solgun}>Ayın son günündeki bakiyeyi banka uygulamandan bak. Banka hesabın yoksa 0 yaz.</Text></>}
      {engeller.length > 0 && <Text style={st.metin}>Kapatmak için:</Text>}
      {engeller.map((x) => <Text key={x} style={st.uyari}>• {x}</Text>)}
      {uyarilar.length > 0 && <Text style={st.metin}>Kapatmadan önce kontrol et:</Text>}
      {uyarilar.map((x, i) => <Text key={x.kod + i} style={st.solgun}>• {x.baslik}: {x.nerede}</Text>)}
      {Hata}
      <View style={st.sira}><Dugme ikincil yazi="Vazgeç" pasif={mesgul} onPress={vazgec} /><Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Ayı kapat'} pasif={mesgul || engeller.length > 0} onPress={onayla} /></View>
    </View>
  );
}
