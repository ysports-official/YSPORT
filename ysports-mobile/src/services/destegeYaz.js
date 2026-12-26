/**
 * Destek adresine yazma. E-posta hesabı kurulu olmayan telefonda mailto, e-posta
 * uygulamasının KURULUM ekranını açıyordu ya da hiçbir şey yapmıyordu (Huawei'de
 * görüldü). Kullanıcıya iki yol sunulur: e-posta ya da Paylaş menüsü.
 */
import { Alert, Linking, Share } from 'react-native';
import { DESTEK_EPOSTA } from '../data/iletisim';

export const destegeYaz = (konu, govde = '') => {
  const paylas = () => Share.share({ message: `${DESTEK_EPOSTA}\n${konu}\n\n${govde}` }).catch(() => {});
  Alert.alert(konu, `Adres: ${DESTEK_EPOSTA}`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Başka uygulama', onPress: paylas },
    { text: 'E-posta', onPress: () => Linking.openURL(`mailto:${DESTEK_EPOSTA}?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(govde)}`).catch(paylas) },
  ], { cancelable: true });
};

/** Bağlantıyı açar; açacak uygulama yoksa düğme sessiz kalmaz. */
export const baglantiAc = (url) => Linking.openURL(url)
  .catch(() => Alert.alert('Açılamadı', 'Bu bağlantıyı açacak bir uygulama bulunamadı.'));
