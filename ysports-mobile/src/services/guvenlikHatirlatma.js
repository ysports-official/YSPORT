import { Alert } from 'react-native';

/** Galeri açılmadan önce güvenlik hatırlatması (Google Play aile politikası). true = devam. */
export const guvenlikHatirlat = (ne) => new Promise((cevap) => Alert.alert('Seçmeden önce bak',
  `Bu ${ne} başkaları görebilir. İçinde şunlar olmasın:\n\n• Ev ya da okul adresin, okul adın\n• Telefon numaran\n• İzni olmayan başka çocuklar\n\n18 yaşından küçüksen önce velinle birlikte bak.`,
  [{ text: 'Vazgeç', style: 'cancel', onPress: () => cevap(false) }, { text: 'Anladım, seç', onPress: () => cevap(true) }],
  { cancelable: true, onDismiss: () => cevap(false) }));
