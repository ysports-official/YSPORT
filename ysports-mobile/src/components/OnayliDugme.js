/** Geri alınamayan iş için yazı düğmesi: önce sorar, iki kez basılsa da işi bir kez yapar, olmazsa nedenini söyler. */
import { useRef } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { renk } from '../theme';

export default function OnayliDugme({ yazi, baslik, metin, tus, is, olmadi = 'İnternetini kontrol edip tekrar dene.', yetkisiz, stil }) {
  const mesgul = useRef(false);
  const yap = async () => {
    if (mesgul.current) return;
    mesgul.current = true;
    try { await is(); }
    catch (e) { console.warn(`${yazi}:`, e?.message); Alert.alert('Yapılamadı', e?.code === 'permission-denied' && yetkisiz ? yetkisiz : olmadi); }
    finally { mesgul.current = false; }
  };
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={yazi} style={[{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }, stil]}
      onPress={() => Alert.alert(baslik, metin, [{ text: 'Vazgeç', style: 'cancel' }, { text: tus, style: 'destructive', onPress: yap }])}>
      <Text style={{ color: renk.hata, fontSize: 14, fontWeight: '600' }}>{yazi}</Text>
    </TouchableOpacity>
  );
}
