/** Kurumun kendi duyurusunu silme düğmesi. Yetki firestore.rules'ta: yalnız yazan kurum ve yönetici silebilir. */
import { useRef } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { deleteDoc, doc, getFirestore } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { renk } from '../theme';

export default function DuyuruSil({ id, onSilindi }) {
  const mesgul = useRef(false);
  const sil = async () => {
    if (mesgul.current) return;
    mesgul.current = true;
    try { await deleteDoc(doc(getFirestore(getApp()), 'duyurular', id)); onSilindi(id); }
    catch (e) { console.warn('duyuru sil:', e?.message); Alert.alert('Silinemedi', 'Duyuru silinemedi. İnternetini kontrol edip tekrar dene.'); }
    finally { mesgul.current = false; }
  };
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Duyuruyu sil" style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}
      onPress={() => Alert.alert('Duyuru silinsin mi?', 'Duyuru herkesten kalkar. Bu geri alınamaz.', [
        { text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: sil }])}>
      <Text style={{ color: renk.hata, fontSize: 14, fontWeight: '600' }}>Duyuruyu sil</Text>
    </TouchableOpacity>
  );
}
