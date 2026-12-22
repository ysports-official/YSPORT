import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { renk } from './index';

/**
 * TEK İKON KAYNAĞI — emoji yerine gerçek ikon seti.
 *
 * NEDEN: Arayüzde ikonlar EMOJİ idi (🏃 🏛️ 🛡️ 🔥 💰). Emoji her Android
 * sürümünde ve her üreticide FARKLI çiziliyor — Samsung'da başka, Pixel'de
 * başka. Boyutu, ağırlığı ve rengi kontrol edilemiyor; tema rengine uymuyor.
 * Kıyaslama araştırmasının bulgusu netti: genç kitle emojiyi kendi
 * içeriğinde sever, ama NAVİGASYON İKONU olarak emoji "ucuzluk sinyali".
 *
 * NEDEN MaterialCommunityIcons: Apache-2.0 (atıf gerektirmez), @expo/vector-icons
 * ile birlikte geliyor, çevrimdışı çalışıyor ve spor dallarına dair geniş
 * kapsamı var. FontAwesome bilerek SEÇİLMEDİ: CC BY 4.0 olduğu için
 * uygulamaya atıf ekranı eklemek gerekirdi.
 *
 * KURAL: ekranlarda doğrudan emoji YAZMA. Yeni bir ikon gerekiyorsa önce
 * buraya isim ekle — böylece aynı kavram her ekranda aynı görünür.
 */

/** Kavram → MaterialCommunityIcons adı. Görünüşe göre değil ROLE göre adlandırıldı. */
export const IKONLAR = {
  // Alt sekmeler
  anasayfa:    'home-variant',
  piyasa:      'chart-line',
  kesfet:      'compass',
  yetenekAvi:  'account-search',
  sporDallari: 'trophy',
  canli:       'access-point',

  // Roller
  sporcu:      'run-fast',
  federasyon:  'bank',
  kulup:       'shield-star',
  duyuru:      'bullhorn',
  temsilci:    'city-variant',
  yonetici:    'cog',

  // Eylemler ve bölümler
  panel:       'view-dashboard',
  ai:          'motion-sensor',
  video:       'video',
  sozlesme:    'file-document',
  ayarlar:     'cog-outline',
  medya:       'folder-multiple-image',
  performans:  'chart-bar',
  bildirim:    'bell',
  kilit:       'lock',
  bekle:       'clock-outline',
  kapat:       'close',
  dogrulanmis: 'check-decagram',
  uyari:       'alert-circle',
  onay:        'check-circle',
  geriDon:     'chevron-left',
  ileri:       'chevron-right',

  // Moderasyon ve hesap
  bayrak:      'flag-outline',      // şikâyet et
  engel:       'account-cancel',    // kullanıcıyı engelle
  engelKaldir: 'account-check',     // engeli geri al
  sil:         'delete-forever',    // hesap silme
  dahaFazla:   'dots-vertical',
  banaOzel:    'account-circle',    // alt sekme: kişisel alan
  cikis:       'logout',
  yardim:      'help-circle-outline',
  guvenlik:    'shield-check',
  liste:       'format-list-bulleted',
  kaydet:      'heart-outline',     // sponsor: sporcuyu kaydet
  kaydedildi:  'heart',     // kart üstü eylem menüsü
  menu:        'menu',
  ekle:        'plus',
  oynat:       'play',
  kamera:      'camera-plus-outline',
  izgara:      'grid',
  ara:         'magnify',
  paylas:      'share-variant',
  // Alt sekmelerin seçili olmayan (çizgi) hâli
  anasayfaBos:   'home-variant-outline',
  sporDallariBos:'trophy-outline',
  banaOzelBos:   'account-circle-outline',
  kesfetBos:     'compass-outline',
};

/**
 * @param ad     IKONLAR içindeki anahtar
 * @param boyut  dp
 * @param renkli tema rengi; verilmezse ikincil metin rengi
 */
export default function Ikon({ ad, boyut = 22, renkli, style }) {
  const isim = IKONLAR[ad];
  if (!isim) {
    // Sessizce boş bırakmak yerine geliştirici uyarılsın: yanlış isim,
    // ekranda görünmeyen bir ikon olarak kaybolmasın.
    if (__DEV__) console.warn(`Ikon: tanınmayan ad "${ad}" — src/theme/Ikon.js'e ekle`);
    return null;
  }
  return (
    <MaterialCommunityIcons
      name={isim}
      size={boyut}
      color={renkli || renk.metinIkinci}
      style={style}
    />
  );
}
