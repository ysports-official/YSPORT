import React from 'react';
import { Alert, View, Text, TouchableOpacity } from 'react-native';
import Ikon from '../theme/Ikon';
import { renk } from '../theme';

/** Kurum panellerinin ortak üst satırı: geri + başlık. */
export default function PanelBaslik({ baslik, navigation }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi }}>
      {navigation?.canGoBack?.() && (
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={26} renkli={renk.metin} />
        </TouchableOpacity>
      )}
      <Text style={{ color: renk.metin, fontSize: 20, fontWeight: '800' }}>{baslik}</Text>
    </View>
  );
}

/** Ad, il veya dal değişince onay düşer; kullanıcı kaydetmeden önce bilsin. */
export const onayDusecekSor = (neyi) => new Promise((r) => Alert.alert('Yeniden onay gerekecek',
  `${neyi[0].toLocaleUpperCase('tr-TR')}${neyi.slice(1)} değiştiriyorsun. Kaydedersen yönetici yeniden onaylayana kadar sporcu listesi kapanır.`,
  [{ text: 'Vazgeç', style: 'cancel', onPress: () => r(false) }, { text: 'Kaydet', onPress: () => r(true) }],
  { cancelable: true, onDismiss: () => r(false) }));

export function OnayBekliyor() {
  return (
    <View style={{ backgroundColor: renk.yuzey, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: renk.uyari }}>
      <Text style={{ color: renk.metin, fontSize: 14, fontWeight: '700' }}>Hesabın yönetici onayı bekliyor</Text>
      <Text style={{ color: renk.metinIkinci, fontSize: 13, lineHeight: 18, marginTop: 4 }}>
        Onaylanana kadar sporcu listesi, duyuru ve kayıt işlemleri kapalı. Kendi bilgilerini düzenleyebilirsin.
      </Text>
    </View>
  );
}
