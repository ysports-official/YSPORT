/**
 * GRAFİKLER — saf View ile. react-native-svg native modüldür, OTA ile gelmez.
 * Metinler hep metin renginde; renk yalnız çizgi/halkada.
 */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { renk } from '../theme';
import { noktaKonumlari, seriDegisimi } from '../services/grafikVerisi';

const sayiYaz = (n) => String(+n.toFixed(2)).replace('.', ',');
const gun = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

/** İlerleme halkası. `oran` 0–1; 0'da yalnız gri zemin görünür. */
export function Halka({ oran = 0, boyut = 72, kalinlik = 6, renkli = renk.vurgu, children }) {
  const p = Math.max(0, Math.min(1, oran || 0));
  const daire = { width: boyut, height: boyut, borderRadius: boyut / 2, borderWidth: kalinlik };
  // Yarım halka (üst+sağ kenar) döndürülür; iki yarım pencere kırpar.
  const yay = { ...daire, position: 'absolute', borderColor: 'transparent', borderTopColor: renkli, borderRightColor: renkli, transform: [{ rotate: `${p * 360 - 135}deg` }] };
  const ilk = { ...yay, transform: [{ rotate: `${Math.min(p, 0.5) * 360 - 135}deg` }] };
  return (
    <View style={{ width: boyut, height: boyut, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[daire, { position: 'absolute', borderColor: renk.cizgi }]} />
      {p > 0 && (
        <View style={[g.pencere, { left: boyut / 2, width: boyut / 2, height: boyut }]}>
          <View style={[ilk, { left: -boyut / 2 }]} />
        </View>
      )}
      {p > 0.5 && (
        <View style={[g.pencere, { left: 0, width: boyut / 2, height: boyut }]}>
          <View style={[yay, { left: 0 }]} />
        </View>
      )}
      {children}
    </View>
  );
}

/** Tek ölçümün zaman çizgisi. Noktaya dokununca o günün değeri yazılır. */
export function CizgiGrafik({ seri, boy = 130 }) {
  const [en, setEn] = useState(0);
  const [secili, setSecili] = useState(null);
  const n = seri.noktalar;
  const k = noktaKonumlari(n, en, boy, 12);
  const i = secili !== null && secili < n.length ? secili : n.length - 1;
  const d = seriDegisimi(seri);

  return (
    <View>
      <View style={g.satir}>
        <Text style={g.deger}>{sayiYaz(n[i].deger)}<Text style={g.birim}> {seri.birim}</Text></Text>
        <Text style={g.solgun}>{gun(n[i].t)}</Text>
      </View>
      {d ? (
        <Text style={g.degisim}>
          {d.fark === 0 ? 'İlk ölçümünle aynı' : `İlk ölçümünden ${d.fark > 0 ? '+' : '−'}${sayiYaz(Math.abs(d.fark))} ${seri.birim}`}
          {d.iyi === true ? ' · gelişme' : d.iyi === false ? ' · gerileme' : ''}
          {seri.yon === 'dusuk' ? ' (düşük daha iyi)' : ''}
        </Text>
      ) : <Text style={g.degisim}>İkinci ölçümünden sonra gelişim çizgin burada oluşur.</Text>}

      <View style={{ height: boy, marginTop: 12 }} onLayout={(e) => setEn(e.nativeEvent.layout.width)}>
        {[0, 0.5, 1].map((o) => <View key={o} style={[g.kilavuz, { top: 12 + (boy - 24) * o }]} />)}
        {k.slice(1).map((b, j) => {
          const a = k[j], dx = b.x - a.x, dy = b.y - a.y, uz = Math.hypot(dx, dy);
          return <View key={`c${j}`} style={[g.cizgi, { width: uz, left: (a.x + b.x) / 2 - uz / 2, top: (a.y + b.y) / 2 - 1, transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }] }]} />;
        })}
        {k.map((p, j) => (
          <TouchableOpacity key={`n${j}`} onPress={() => setSecili(j)} hitSlop={6}
            accessibilityLabel={`${gun(n[j].t)}: ${sayiYaz(n[j].deger)} ${seri.birim}`}
            style={[g.dokun, { left: p.x - 12, top: p.y - 12 }]}>
            <View style={[g.nokta, j === i && g.noktaSecili]} />
          </TouchableOpacity>
        ))}
      </View>
      {n.length > 1 && (
        <View style={g.satir}><Text style={g.solgun}>{gun(n[0].t)}</Text><Text style={g.solgun}>{gun(n[n.length - 1].t)}</Text></View>
      )}
    </View>
  );
}

const g = StyleSheet.create({
  pencere: { position: 'absolute', top: 0, overflow: 'hidden' },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  deger: { color: renk.metin, fontSize: 28, fontWeight: '800' },
  birim: { color: renk.metinIkinci, fontSize: 14, fontWeight: '600' },
  solgun: { color: renk.metinSolgun, fontSize: 12 },
  degisim: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  kilavuz: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: renk.cizgi },
  cizgi: { position: 'absolute', height: 2, borderRadius: 1, backgroundColor: renk.vurgu },
  dokun: { position: 'absolute', width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  nokta: { width: 10, height: 10, borderRadius: 5, backgroundColor: renk.vurgu, borderWidth: 2, borderColor: renk.yuzey },
  noktaSecili: { width: 14, height: 14, borderRadius: 7, backgroundColor: renk.metin, borderColor: renk.vurgu },
});
