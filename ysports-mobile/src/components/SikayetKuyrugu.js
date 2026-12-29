/**
 * ŞİKÂYET KUYRUĞU (yönetici) — bakılmamış şikâyetler. Çocuk güvenliği önce, sonra en eski.
 * Süre sözü SIKAYET_INCELEME_SAAT'ten gelir; sayaç geçerse kırmızı yazar.
 */
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Text, TouchableOpacity, View } from 'react-native';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { SIKAYET_SEBEPLERI, sikayetKarari, sikayetVideosu } from '../services/ModerasyonService';
import { sikayetSirala, sikayetSuresi } from '../services/sikayetKurallari';
import { renk } from '../theme';

export default function SikayetKuyrugu({ s }) {
  const [liste, setListe] = useState(null);   // null: yükleniyor
  const [hata, setHata] = useState(false);
  const [mesgul, setMesgul] = useState(null);

  useEffect(() => onSnapshot(query(collection(db, 'sikayetler'), where('durum', '==', 'pending'), limit(100)),
    (sn) => { setHata(false); setListe(sikayetSirala(sn.docs.map((d) => ({ ...d.data(), id: d.id, ms: d.data().createdAt?.toMillis?.() || Date.now() })))); },
    () => setHata(true)), []);

  const karar = async (x, k) => {
    setMesgul(x.id);
    try { await sikayetKarari(x, k); } catch (e) { Alert.alert('Kaydedilemedi', e.message); }
    setMesgul(null);
  };
  const izle = async (x) => {
    try {
      const url = (await sikayetVideosu(x))?.url;
      if (url) await Linking.openURL(url); else Alert.alert('Video yok', 'Video silinmiş. Şikâyeti kapatabilirsin.');
    } catch { Alert.alert('Açılamadı', 'Bağlantını kontrol edip yeniden dene.'); }
  };
  const Dugme = ({ x, yazi, renkli, onPress }) => (
    <TouchableOpacity style={[s.btn, { borderColor: renkli }]} disabled={mesgul === x.id} onPress={onPress}>
      <Text style={[s.btnText, { color: renkli }]}>{yazi}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Text style={s.sectionTitle}>ŞİKÂYETLER{liste?.length ? ` (${liste.length})` : ''}</Text>
      {hata && <Text style={[s.bos, { color: renk.hata }]}>Şikâyetler okunamadı. Bağlantını kontrol et.</Text>}
      {!hata && liste?.length === 0 && <Text style={s.bos}>Bekleyen şikâyet yok.</Text>}
      {(liste || []).map((x) => {
        const sebep = SIKAYET_SEBEPLERI.find((k) => k.anahtar === x.sebep)?.baslik || 'Diğer';
        const sure = sikayetSuresi(x.ms), video = x.hedefTur === 'video';
        return (
          <View key={x.id} style={[s.kart, (x.sebep === 'cocuk_guvenligi' || sure.gecti) && { borderColor: renk.hata }]}>
            <Text style={s.kartBaslik}>{sebep}</Text>
            <Text style={s.kartMeta}>{[video ? 'Video' : 'Sporcu profili', x.hedefBaslik].filter(Boolean).join(' · ')}</Text>
            {!!x.aciklama && <Text style={s.kartMeta}>{x.aciklama}</Text>}
            <Text style={[s.kartMeta, sure.gecti && { color: renk.hata }]}>{sure.yazi}</Text>
            <View style={s.butonlar}>
              {video && <Dugme x={x} yazi="İzle" renkli={renk.metinIkinci} onPress={() => izle(x)} />}
              <Dugme x={x} yazi="Sorun yok" renkli={renk.basari} onPress={() => karar(x, 'sorunsuz')} />
              <Dugme x={x} yazi={video ? 'Yayından kaldır' : 'İşlem yaptım'} renkli={renk.hata}
                onPress={() => (video ? Alert.alert('Yayından kaldırılsın mı?', 'Video artık Keşfet\'te görünmez. Kayıt silinmez.', [
                  { text: 'Vazgeç', style: 'cancel' }, { text: 'Kaldır', style: 'destructive', onPress: () => karar(x, 'kaldirildi') },
                ]) : karar(x, 'islem_yapildi'))} />
            </View>
          </View>
        );
      })}
    </>
  );
}
