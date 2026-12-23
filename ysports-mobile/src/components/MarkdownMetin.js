import { renk } from '../theme';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Hukuki metinler için KÜÇÜK markdown görüntüleyici.
 *
 * NEDEN VAR: legal/*.md metinleri ekrana ham basılıyordu. Kullanıcı
 * sözleşmeyi şöyle görüyordu:
 *   "**1. Yapay zekâ ile performans ölçümü**"  ve  "# BÖLÜM B — ..."
 * Yıldızlar, diyezler ve boru işaretleri metnin içinde düz yazı olarak
 * duruyordu; okunması zor, ciddiyeti düşük ve onaylatılan belge için uygunsuz.
 *
 * NEDEN HAZIR KÜTÜPHANE DEĞİL: yeni bağımlılık APK'yı büyütür ve bakım yükü
 * getirir. Metinlerimizde yalnızca şu işaretler geçiyor — o kadarını
 * destekliyoruz:
 *   #  ##  ###   başlık
 *   **kalın**    satır içi kalın
 *   >            alıntı / uyarı bloğu
 *   -  *  boş kutu (U+2610)  liste ve onay kutusu satırı
 *   | a | b |    tablo satırı (hizalı değil, satır satır)
 *   ---          ayraç
 * Desteklenmeyen bir işaret gelirse metin KAYBOLMAZ, düz yazı olarak görünür.
 */

const C = {
  text: renk.metin, text2: renk.metinIkinci, dim: renk.metinSolgun,
  bdr: renk.cizgi, vurgu: renk.vurgu,
};

/** `**kalın**` parçalarını ayırıp Text dizisine çevirir. */
function satirIci(metin, taban) {
  const parcalar = String(metin).split(/\*\*/);
  return parcalar.map((p, i) =>
    // Tek indisliler ** ** arasındadır → kalın
    i % 2 === 1
      ? <Text key={i} style={[taban, { fontWeight: '800', color: C.text }]}>{p}</Text>
      : <Text key={i} style={taban}>{p}</Text>,
  );
}

export default function MarkdownMetin({ metin, style }) {
  if (!metin) return null;

  const satirlar = String(metin).replace(/\r\n/g, '\n').split('\n');

  return (
    <View style={style}>
      {satirlar.map((ham, i) => {
        const satir = ham.trimEnd();

        if (!satir.trim()) return <View key={i} style={{ height: 10 }} />;

        // Ayraç
        if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(satir)) {
          return <View key={i} style={s.ayrac} />;
        }

        // Başlıklar
        const b = satir.match(/^(#{1,4})\s+(.*)$/);
        if (b) {
          const seviye = b[1].length;
          const stil = seviye === 1 ? s.h1 : seviye === 2 ? s.h2 : s.h3;
          return <Text key={i} style={stil}>{satirIci(b[2], stil)}</Text>;
        }

        // Alıntı / uyarı
        if (/^\s*>/.test(satir)) {
          const icerik = satir.replace(/^\s*>\s?/, '');
          return (
            <View key={i} style={s.alintiKutu}>
              <Text style={s.alinti}>{satirIci(icerik, s.alinti)}</Text>
            </View>
          );
        }

        // Tablo satırı — hizalama yok, hücreler " · " ile ayrılıyor.
        // Ayraç satırı (|---|---|) atlanır.
        if (/^\s*\|/.test(satir)) {
          if (/^\s*\|[\s:|-]+\|\s*$/.test(satir)) return null;
          const hucreler = satir.split('|').slice(1, -1).map(h => h.trim()).filter(Boolean);
          return (
            <Text key={i} style={s.tablo}>{satirIci(hucreler.join('  ·  '), s.tablo)}</Text>
          );
        }

        // Onay kutusu satırı
        if (/^\s*\u2610/.test(satir)) {
          return (
            <Text key={i} style={s.kutuSatir}>{satirIci(satir.replace(/^\s*\u2610\s?/, '• '), s.kutuSatir)}</Text>
          );
        }

        // Liste
        const l = satir.match(/^\s*[-*]\s+(.*)$/);
        if (l) {
          return <Text key={i} style={s.liste}>{satirIci('•  ' + l[1], s.liste)}</Text>;
        }

        return <Text key={i} style={s.p}>{satirIci(satir, s.p)}</Text>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  h1:        { color: renk.metin, fontSize: 17, fontWeight: '900', marginTop: 18, marginBottom: 6 },
  h2:        { color: renk.metin, fontSize: 15, fontWeight: '800', marginTop: 14, marginBottom: 5 },
  h3:        { color: C.vurgu, fontSize: 13, fontWeight: '800', marginTop: 10, marginBottom: 4 },
  p:         { color: C.text2, fontSize: 12.5, lineHeight: 19 },
  liste:     { color: C.text2, fontSize: 12.5, lineHeight: 19, paddingLeft: 8 },
  kutuSatir: { color: C.text2, fontSize: 12.5, lineHeight: 19, paddingLeft: 8 },
  tablo:     { color: C.text2, fontSize: 11.5, lineHeight: 18, paddingLeft: 6 },
  alintiKutu:{ borderLeftWidth: 3, borderLeftColor: C.vurgu, paddingLeft: 10, marginVertical: 6 },
  alinti:    { color: C.dim, fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
  ayrac:     { height: 1, backgroundColor: C.bdr, marginVertical: 12 },
});
