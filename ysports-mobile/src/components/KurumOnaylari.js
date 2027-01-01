/**
 * Yönetici: kulüp, federasyon ve il temsilcisi hesaplarının onayı. Bu hesaplar kendini yetkilendiremez (firestore.rules → kurumGunceller).
 * Onay geri alınınca hesap sporcuları o an göremez; kayıtları silinmez.
 */
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { kurumOnayla, kurumOnayiKaldir } from '../services/GeriAlma';
import { onayBekliyorMu } from '../services/kurumKapsami';
import { renk } from '../theme';
import OnayliDugme from './OnayliDugme';

const KOL = { ilTemsilcileri: 'İl Temsilcisi', kulupler: 'Kulüp', federasyonlar: 'Federasyon' };
const gun = (t) => t?.toDate?.().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) || '';
// ponytail: her türden en çok 300 hesap; aşılırsa arama eklenir.
const oku = async (onayli) => (await Promise.all(Object.keys(KOL).map((kol) => getDocs(query(collection(db, kol), where('onayli', '==', onayli), limit(300)))
  .then((s) => s.docs.map((d) => ({ ...d.data(), id: d.id, ref: d.ref, tur: KOL[kol] })))))).flat();

export default function KurumOnaylari({ s, uid }) {
  const [onaysiz, setOnaysiz] = useState(null);
  const [onayli, setOnayli] = useState(null);   // null: liste kapalı
  const [hata, setHata] = useState(false);
  const [islem, setIslem] = useState(null);
  const yukle = useCallback(() => oku(false).then((l) => { setOnaysiz(l); setHata(false); }, () => setHata(true)), []);
  useEffect(() => { yukle(); }, [yukle]);

  const ac = () => (onayli ? setOnayli(null) : oku(true).then(setOnayli, () => Alert.alert('Açılamadı', 'Onaylı kurumlar okunamadı. İnternetini kontrol edip tekrar dene.')));
  const onayla = async (k) => {
    setIslem(k.ref.path);
    try {
      await kurumOnayla(k.ref, uid);
      setOnaysiz((l) => l.filter((x) => x.ref.path !== k.ref.path));
      setOnayli((l) => l && [{ ...k, onayli: true, onayKaldirildi: null }, ...l]);
    } catch (e) { Alert.alert('Onaylanamadı', e.message); }
    finally { setIslem(null); }
  };
  const kaldir = async (k) => {
    await kurumOnayiKaldir(k.ref, uid);
    setOnayli((l) => l && l.filter((x) => x.ref.path !== k.ref.path));
    setOnaysiz((l) => [...(l || []), { ...k, onayli: false, onayKaldirildi: true }]);
  };

  const kart = (k, dugme) => (
    <View key={k.ref.path} style={s.kart}>
      <Text style={s.kartBaslik}>{k.kulupAdi || k.fedAdi || k.fullName || k.ad || k.id}</Text>
      <Text style={s.kartMeta}>{[k.tur, k.fullName, k.il || k.sehir].filter(Boolean).join(', ')}</Text>
      <Text style={s.kartMeta}>{(([ad, deger]) => (deger ? `Göreceği sporcular: ${deger}` : `Eksik: ${ad} girmeden sporcu göremez`))(
        k.tur === 'Kulüp' ? ['kulüp adını', k.kulupAdi] : k.tur === 'Federasyon' ? ['spor dalını', k.sporDali] : ['görev ilini', k.il])}</Text>
      {!!gun(k.gorevBirakti) && <Text style={s.kartMeta}>Görevi bıraktığı gün: {gun(k.gorevBirakti)}</Text>}
      <View style={s.butonlar}>{dugme}</View>
    </View>
  );
  const onayDugmesi = (k, yazi) => (
    <TouchableOpacity style={[s.btn, { borderColor: renk.basari }]} disabled={islem === k.ref.path} onPress={() => onayla(k)}>
      <Text style={[s.btnText, { color: renk.basari }]}>{yazi}</Text>
    </TouchableOpacity>
  );
  const bekleyen = (onaysiz || []).filter(onayBekliyorMu), kaldirilan = (onaysiz || []).filter((k) => k.onayKaldirildi);

  return (
    <>
      <Text style={[s.sectionTitle, { marginTop: 28 }]}>KURUM HESABI ONAYI</Text>
      <Text style={s.sectionSub}>
        İl temsilcisi, kulüp ve federasyon hesapları onaylanmadan sporcu verisi göremez, puan doğrulayamaz. Kimliğini doğruladığın kişiyi onayla.
      </Text>
      {hata ? <TouchableOpacity onPress={yukle}><Text style={s.bos}>Liste okunamadı. Yeniden denemek için dokun.</Text></TouchableOpacity>
        : onaysiz === null ? <ActivityIndicator color={renk.vurgu} />
          : bekleyen.length === 0 ? <Text style={s.bos}>Onay bekleyen kurum hesabı yok.</Text> : bekleyen.map((k) => kart(k, onayDugmesi(k, 'Onayla')))}
      <TouchableOpacity style={s.gezginBtn} onPress={ac}><Text style={s.gezginText}>{onayli ? 'Onaylı kurumları gizle' : 'Onaylı kurumlar, onayı geri al'}</Text></TouchableOpacity>
      {onayli?.length === 0 && <Text style={s.bos}>Onaylı kurum yok.</Text>}
      {(onayli || []).map((k) => kart(k, <OnayliDugme yazi="Onayı geri al" tus="Geri al" baslik="Onay geri alınsın mı?"
        metin="Bu hesap sporcuları hemen göremez olur, puan doğrulayamaz ve duyuru yayınlayamaz. Kayıtları silinmez, istersen yeniden onaylarsın." is={() => kaldir(k)} />))}
      {!!onayli && kaldirilan.length > 0 && <Text style={s.sectionSub}>Onayı geri alınanlar</Text>}
      {!!onayli && kaldirilan.map((k) => kart(k, onayDugmesi(k, 'Yeniden onayla')))}
    </>
  );
}
