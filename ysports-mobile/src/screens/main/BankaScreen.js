/**
 * BANKA KARŞILAŞTIRMASI (yönetici) — dökümü okur, defterle eşleştirir. Hesap: services/banka.js.
 * Bankaya bağlanmaz, para göndermez. Döküm bakiye sağlamasını geçmezse hiç kaydedilmez.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { File } from 'expo-file-system';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { TUR_ADI, adaylar, anlasmaAdaylari, bankaDurumu, dokumOku, metneCevir, otomatikler, satirFisi, turler } from '../../services/banka';
import { olayOlustur } from '../../services/odemeTakip';
import PanelBaslik from '../../components/PanelBaslik';
import { Dugme, Satir, bugun, defterFisi, goster, olayYaz, paketYaz, st, tl, useMuhasebe } from '../../components/MuhasebeParca';

const eslesmeYaz = (s, anahtar) => [doc(db, 'bankaEslesme', encodeURIComponent(s.id)), { satir: s.id, anahtar }];

/** Bir banka satırının yazılacak kayıtları: defter fişi, işaret ve anlaşmaysa ödeme olayı (hepsi ya da hiçbiri). */
function satirKaydi(veri, s, tur, aday) {
  const f = defterFisi(veri, satirFisi(s, tur, veri.defter)), y = [f, eslesmeYaz(s, f[1].anahtar)];
  if (aday) y.push(olayYaz(olayOlustur(aday.a, veri.olaylar, { tur: 'odeme', alici: 'platform', tarih: s.tarih, belgeNo: f[1].belgeNo, kurus: s.kurus, kesintiKurus: 0, kdvKurus: aday.kdvKurus }, bugun()), veri.olaylar));
  return y;
}

/** Kesin hareketleri sırayla kaydeder; her kayıttan sonra yeni veriyle yeniden bakar. Başarısız olan kullanıcıya kalır. */
function useOtomatik(veri) {
  const denenen = useRef(new Set()), mesgul = useRef(false);
  const [sayi, setSayi] = useState(0);
  useEffect(() => {
    if (!veri || mesgul.current) return;
    const o = otomatikler(veri, bugun()).find((x) => !denenen.current.has(x.s.id));
    if (!o) return;
    denenen.current.add(o.s.id);
    mesgul.current = true;
    (async () => {
      let h;
      try { h = await paketYaz(satirKaydi(veri, o.s, o.tur, o.aday)); } catch (e) { h = e.message; }
      mesgul.current = false;
      setSayi((n) => n + (h ? 0 : 1));
      if (h) console.warn('otomatik banka kaydı:', h);
    })();
  }, [veri, sayi]);
  return sayi;
}

function Yukle({ veri, kapat }) {
  const [metin, setMetin] = useState('');
  const [hata, setHata] = useState('');
  const [d, setD] = useState(null);
  const [mesgul, setMesgul] = useState(false);
  const oku = (m) => { try { setD(dokumOku(m, bugun())); setHata(''); } catch (e) { setD(null); setHata(e.message); } };
  const sec = async () => {
    let b;
    try {
      const r = await File.pickFileAsync();
      if (r.canceled) return;
      b = await r.result.bytes();
    } catch { setHata('Dosya açılamadı. Dökümü açıp satırları kopyala ve aşağıya yapıştır.'); return; }
    try { oku(metneCevir(b)); } catch (e) { setD(null); setHata(e.message); }
  };
  const kaydet = async () => {
    const ayni = (x) => x.bas === d.bas && x.son === d.son && x.acilis === d.acilis && x.kapanis === d.kapanis && x.satirlar.length === d.satirlar.length;
    if (veri.dokumler.some(ayni)) { setHata('Bu döküm zaten yüklü.'); return; }
    setMesgul(true);
    const h = await paketYaz([[doc(collection(db, 'bankaDokumleri')), d]]);
    setMesgul(false);
    if (h) setHata(h); else kapat();
  };
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>Döküm yükle</Text>
      <Text style={st.solgun}>Bankandan hesap hareketlerini CSV olarak indir ya da Excel'de satırları kopyala. Tarih, Tutar ve Bakiye başlıkları olmalı.</Text>
      {!d && <View style={st.sira}><Dugme yazi="Dosya seç" onPress={sec} /></View>}
      {!d && <TextInput style={[st.girdi, { height: 120, textAlignVertical: 'top' }]} multiline value={metin} onChangeText={(x) => { setMetin(x); setHata(''); }} placeholder="ya da buraya yapıştır" placeholderTextColor={st.solgun.color} accessibilityLabel="Döküm metni" autoCapitalize="none" autoCorrect={false} />}
      {d && (
        <>
          <Satir ad="Dönem" deger={`${goster(d.bas)} – ${goster(d.son)}`} />
          <Satir ad="Hareket sayısı" deger={String(d.satirlar.length)} />
          <Satir ad="Açılış bakiyesi" deger={tl(d.acilis)} />
          <Satir ad="Kapanış bakiyesi" deger={tl(d.kapanis)} kalin />
          <Text style={st.solgun}>Bakiyeler tek tek tuttu. Kapanış bakiyesini bankandakiyle karşılaştırıp kaydet.</Text>
        </>
      )}
      {!!hata && <Text style={st.uyari}>{hata}</Text>}
      <View style={st.sira}>
        <Dugme ikincil yazi="Vazgeç" pasif={mesgul} onPress={kapat} />
        {d ? <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} pasif={mesgul} onPress={kaydet} /> : <Dugme ikincil={!metin.trim()} pasif={!metin.trim()} yazi="Metni oku" onPress={() => oku(metin)} />}
      </View>
    </View>
  );
}

function Hareket({ s, durum, veri }) {
  const [acik, setAcik] = useState(false);
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const calis = async (hazirla) => {
    let y;
    try { y = hazirla(); } catch (e) { setHata(e.message); return; }
    setMesgul(true); setHata('');
    const h = await paketYaz(y);
    setMesgul(false);
    if (h) setHata(h);
  };
  const kaydet = (tur) => calis(() => satirKaydi(veri, s, tur));
  const anlasmaKaydet = (aday) => calis(() => satirKaydi(veri, s, 'anlasma', aday));
  const [ilk, ...diger] = turler(s, veri, bugun());
  return (
    <View style={st.kart}>
      <Satir kalin ad={s.aciklama || 'Açıklama yok'} deger={tl(s.kurus)} />
      <Text style={st.solgun}>{goster(s.tarih)}{s.no ? ` · No ${s.no}` : ''}</Text>
      {s.farkli ? (
        <Text style={st.uyari}>Aynı numara defterde başka tutarla kayıtlı. Önce Muhasebe veya Ödeme takibi ekranından o kaydı iptal et.</Text>
      ) : (
        <>
          {adaylar(durum, s).map((f) => <View key={f.anahtar} style={st.sira}><Dugme pasif={mesgul} yazi={`Bununla eşleştir: ${f.aciklama} · ${goster(f.tarih)}`} onPress={() => calis(() => [eslesmeYaz(s, f.anahtar)])} /></View>)}
          {ilk === 'anlasma' && anlasmaAdaylari(s, veri.anlasmalar, veri.olaylar, bugun()).map((x) => <View key={x.a.id} style={st.sira}><Dugme pasif={mesgul} yazi={`Tahsilat: ${x.a.sporcu} – ${x.a.sponsor}`} onPress={() => anlasmaKaydet(x)} /></View>)}
          <View style={st.sira}>
            {ilk && ilk !== 'anlasma' && <Dugme pasif={mesgul} yazi={TUR_ADI[ilk]} onPress={() => kaydet(ilk)} />}
            <Dugme ikincil yazi={acik ? 'Kapat' : ilk ? 'Başka bir şey' : 'Ne olduğunu seç'} onPress={() => setAcik(!acik)} />
          </View>
          {acik && diger.map((t) => <View key={t} style={st.sira}><Dugme ikincil pasif={mesgul} yazi={TUR_ADI[t]} onPress={() => kaydet(t)} /></View>)}
        </>
      )}
      {!!hata && <Text style={st.uyari}>{hata}</Text>}
    </View>
  );
}

export default function BankaScreen({ navigation }) {
  const { veri, hata } = useMuhasebe();
  const [yukle, setYukle] = useState(false);
  const otomatik = useOtomatik(veri);
  const d = veri && bankaDurumu(veri);
  const kilitli = (x) => veri.kapanislar.some((k) => k.durum === 'kapali' && k.ay >= x.bas.slice(0, 7));
  const sil = (x) => Alert.alert('Döküm silinsin mi?', `${goster(x.bas)} – ${goster(x.son)}\n\nMuhasebe kayıtları silinmez. Dökümü bankadan yeniden yükleyebilirsin.`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => deleteDoc(doc(db, 'bankaDokumleri', x.id)).catch(() => Alert.alert('Silinemedi', 'Bağlantını kontrol edip yeniden dene.')) },
  ]);
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Banka karşılaştırması" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {!veri && !hata && <ActivityIndicator />}
        {hata && <Text style={st.uyari}>Kayıtlar açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {veri && (yukle ? <Yukle veri={veri} kapat={() => setYukle(false)} /> : <View style={st.sira}><Dugme yazi="Döküm yükle" onPress={() => setYukle(true)} /></View>)}
        {d && !yukle && (
          <>
            {!d.son && <Text style={st.bolum}>Henüz döküm yok</Text>}
            {!!d.son && (
              <View style={st.kart}>
                <Satir ad="Eşleşen hareket" deger={`${d.satirlar.length - d.eslesmeyen.length} / ${d.satirlar.length}`} kalin />
                <Text style={st.solgun}>{otomatik ? `${otomatik} kesin hareket otomatik kaydedildi. ` : 'Kesin olan hareketler otomatik kaydedilir. '}Yanlışsa Muhasebe ya da Ödeme takibinden iptal et.</Text>
                {d.bosluk.map(([x, y]) => <Text key={x + y} style={st.uyari}>{goster(x)} ile {goster(y)} arasında eksik hareket var. Bu tarihleri kapsayan dökümü yükle.</Text>)}
                {d.bankadaYok.map((f) => <Text key={f.anahtar} style={st.uyari}>Defterde var, bankada yok: {f.aciklama} · No {f.belgeNo} · {goster(f.tarih)}</Text>)}
              </View>
            )}
            {d.eslesmeyen.length > 0 && <Text style={st.bolum}>Bu hareketler ne? ({d.eslesmeyen.length})</Text>}
            {d.eslesmeyen.map((s) => <Hareket key={s.id} s={s} durum={d} veri={veri} />)}
            {veri.dokumler.length > 0 && <Text style={st.bolum}>Yüklenen dökümler</Text>}
            {[...veri.dokumler].sort((a, b) => b.son.localeCompare(a.son)).map((x) => (
              <View key={x.id} style={st.satir}>
                <Text style={[st.solgun, { flex: 1 }]}>{goster(x.bas)} – {goster(x.son)} · {x.satirlar.length} hareket</Text>
                {kilitli(x) ? <Text style={st.solgun}>Ay kapalı</Text> : <TouchableOpacity hitSlop={10} onPress={() => sil(x)}><Text style={st.uyari}>Sil</Text></TouchableOpacity>}
              </View>
            ))}
          </>
        )}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
