/**
 * "Bugün" — kurumun ana ekranındaki yapılacaklar. Yalnız gerçek kayıtlardan hesaplanır.
 * Okunamayan sayı `null` gelir ve satırı hiç yazılmaz ("0 bekleyen" demek yanlış olurdu).
 * Öğe: { id, ikon, baslik, alt, onem: 'uyari'|'bilgi', hedef: { ekran, params, sekme? } }
 */
import { imzaliMi } from './imzaKurallari.js';
export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const PANEL = { kulup: 'KulupPanel', federasyon: 'FederasyonPanel', temsilci: 'IlTemsilcisiPanel' };

/** Adayın hâlâ karar bekleyip beklemediği (eski kayıtlarda `durum` yok). */
export const adayBekliyor = (a) => !a.durum || a.durum === 'bekliyor';

/** 18 yaş altı (yaşı bilinmeyen dahil) ve veli onayı yok. */
export const veliBekliyor = (s) => s.isMinor !== false && s.consentStatus !== 'approved';

export function bugunIsleri({ role, kurum = {}, user = {}, belgeler = [], bekleyen = null, puansiz = null, veli = null, antrenman = '', yeniHafta = false }) {
  const panel = PANEL[role];
  if (!panel) return [];
  const l = [];
  const ekle = (id, ikon, baslik, alt, onem, hedef) => l.push({ id, ikon, baslik, alt, onem, hedef });

  if (kurum.onayli !== true) {
    ekle('onay', 'bekle', 'Kurum hesabın onay bekliyor', 'Yönetici onaylayınca sporcu listesi açılır', 'uyari', null);
  }
  const eksik = role === 'kulup' ? (!kurum.kulupAdi && 'Kulüp adını') || (!kurum.sehir && 'Kulübün ilini')
    : role === 'federasyon' ? (!kurum.fedAdi && 'Federasyon adını') || (!kurum.sporDali && 'Federasyonun spor dalını')
      : !kurum.il && 'Görev ilini';
  if (eksik) ekle('bilgi', 'panel', `${eksik} gir`, 'Sporcuların buna göre listelenir', 'uyari', { ekran: panel });

  const imzasiz = belgeler.filter((b) => !imzaliMi(user.imzalar?.[b.anahtar], b));
  if (imzasiz.length) {
    ekle('imza', 'sozlesme', imzasiz.length === 1 ? `${imzasiz[0].baslik} imzanı bekliyor` : `${imzasiz.length} belge imzanı bekliyor`,
      'Oku ve imzala', 'uyari', { sekme: 'BanaOzel', ekran: 'SozlesmeImza', params: { anahtar: imzasiz[0].anahtar } });
  }
  if (bekleyen > 0) {
    if (role === 'federasyon') ekle('bekleyen', 'sporcu', `${bekleyen} sporcu onayını bekliyor`, 'Listeyi aç', 'uyari', { ekran: 'SporcuListesi', params: { filtre: 'bekliyor' } });
    if (role === 'temsilci') ekle('bekleyen', 'sporcu', `${bekleyen} aday onayını bekliyor`, 'Kulüplerin eklediği sporcular', 'uyari', { ekran: panel });
  }
  if (role === 'temsilci' && yeniHafta) ekle('koc', 'liste', 'Yeni haftalık planın hazır', 'Koçunun önerilerine bak', 'uyari', { ekran: 'Destek' });
  if (role === 'temsilci' && puansiz > 0) {
    ekle('puansiz', 'performans', `${puansiz} sporcunun puanı doğrulanmadı`, 'Ölçümlerine bak, doğrula', 'bilgi', { ekran: panel });
  }
  if (role === 'kulup' && veli > 0) ekle('veli', 'kilit', `${veli} sporcunun veli onayı bekliyor`, 'Veliye hatırlatma mesajı paylaş', 'uyari', { ekran: 'SporcuListesi', params: { filtre: 'veli' } });
  if (role === 'kulup' && antrenman) ekle('antrenman', 'bekle', `Bugün antrenman ${antrenman}`, 'Haftalık takvimi aç', 'bilgi', { ekran: panel });

  return l.sort((a, b) => (a.onem === 'uyari' ? 0 : 1) - (b.onem === 'uyari' ? 0 : 1));
}
