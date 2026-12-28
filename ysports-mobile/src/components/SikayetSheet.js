import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  View, Text, Modal, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { renk, yazi, bosluk, yaricap, DOKUNMA_MIN } from '../theme';
import Ikon from '../theme/Ikon';
import {
  SIKAYET_SEBEPLERI, SIKAYET_INCELEME_SAAT, sikayetGonder, kullaniciEngelle,
} from '../services/ModerasyonService';

/**
 * ŞİKÂYET / ENGELLE sayfası — Keşfet ve Yetenek Avı akışlarının ikisinde de
 * aynısı kullanılır. Google Play politikası bu iki eylemi içeriğin GÖRÜNDÜĞÜ
 * yerde istiyor; ayrı bir "iletişim" ekranına yönlendirmek yeterli değil.
 *
 * Neden tek bileşen: iki ekranda iki ayrı kopya olsaydı sebep listesi zamanla
 * ayrışırdı ve inceleme kuyruğuna iki farklı şema düşerdi.
 *
 * @param hedef {{ tur:'video'|'sporcu', id, sahipUid, baslik, sahipAdi }} | null
 * @param onKapat   kapatma
 * @param onEngellendi(uid)  engelleme başarılıysa — ekran akışını süzsün diye
 */
export default function SikayetSheet({ hedef, onKapat, onEngellendi }) {
  const [sebep,    setSebep]    = useState(null);
  const [aciklama, setAciklama] = useState('');
  const [islemde,  setIslemde]  = useState(false);

  // Sayfa her açıldığında sıfırlanmalı: önceki şikâyetin sebebi seçili
  // kalırsa kullanıcı yanlışlıkla onu gönderir.
  useEffect(() => { setSebep(null); setAciklama(''); }, [hedef?.id]);

  const acik = !!hedef;
  const sahipUid = hedef?.sahipUid || hedef?.id;

  const gonder = async () => {
    setIslemde(true);
    try {
      await sikayetGonder(hedef, sebep, aciklama);
      onKapat();
      Alert.alert(
        'Şikâyetin alındı',
        `Şikâyetini en geç ${SIKAYET_INCELEME_SAAT} saat içinde değerlendireceğiz. `
        + 'İstersen bu kullanıcıyı engelleyerek içeriğini hemen gizleyebilirsin.',
        [
          { text: 'Yeter', style: 'cancel' },
          { text: 'Engelle de', onPress: () => engelle(true) },
        ],
      );
    } catch (e) {
      Alert.alert('Gönderilemedi', e.message);
    } finally {
      setIslemde(false);
    }
  };

  const engelle = async (sessiz = false) => {
    if (!sessiz) setIslemde(true);
    try {
      await kullaniciEngelle(sahipUid);
      onEngellendi?.(sahipUid);
      if (!sessiz) onKapat();
      Alert.alert('Engellendi', 'Bu kullanıcının içeriği artık sana gösterilmeyecek. '
        + 'Ayarlar → Engellediklerim bölümünden geri alabilirsin.');
    } catch (e) {
      Alert.alert('Engellenemedi', e.message);
    } finally {
      if (!sessiz) setIslemde(false);
    }
  };

  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={onKapat}>
      <KeyboardAvoidingView style={s.perde} behavior="padding">
        <View style={s.sayfa}>
          <View style={s.tutamak} />

          <Text style={s.baslik}>Bu içeriği bildir</Text>
          {!!hedef?.baslik && (
            <Text style={s.hedef} numberOfLines={1}>{hedef.baslik}</Text>
          )}

          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
            {SIKAYET_SEBEPLERI.map(sb => {
              const secili = sebep === sb.anahtar;
              return (
                <TouchableOpacity
                  key={sb.anahtar}
                  style={[s.satir, secili && s.satirSecili]}
                  onPress={() => setSebep(sb.anahtar)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: secili }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[s.satirBaslik, secili && { color: renk.vurgu }]}>{sb.baslik}</Text>
                    <Text style={s.satirAlt}>{sb.aciklama}</Text>
                  </View>
                  {secili && <Ikon ad="onay" boyut={18} renkli={renk.vurgu} />}
                </TouchableOpacity>
              );
            })}

            <TextInput
              style={s.aciklama}
              value={aciklama}
              onChangeText={setAciklama}
              placeholder="İstersen kısaca anlat (isteğe bağlı)"
              placeholderTextColor={renk.metinSolgun}
              multiline
              maxLength={500}
            />
          </ScrollView>

          <TouchableOpacity
            style={[s.dugme, { backgroundColor: renk.vurgu }, (!sebep || islemde) && s.pasif]}
            onPress={gonder}
            disabled={!sebep || islemde}
          >
            {islemde
              ? <ActivityIndicator color={renk.metin} />
              : <Text style={s.dugmeYazi}>Şikâyeti gönder</Text>}
          </TouchableOpacity>

          {/* Engelleme şikâyetten BAĞIMSIZ olmalı: kullanıcı sebep seçmek
              zorunda kalmadan da birini görmeyi kesebilmeli. */}
          <TouchableOpacity
            style={[s.dugme, s.dugmeCerceve]}
            onPress={() => engelle(false)}
            disabled={islemde}
          >
            <Text style={[s.dugmeYazi, { color: renk.hata }]}>
              Bu kullanıcıyı engelle
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.iptal} onPress={onKapat} disabled={islemde}>
            <Text style={s.iptalYazi}>Vazgeç</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  perde:   { flex: 1, backgroundColor: renk.perde, justifyContent: 'flex-end' },
  sayfa:   { flexShrink: 1, backgroundColor: renk.yuzey, borderTopLeftRadius: yaricap.l, borderTopRightRadius: yaricap.l, paddingHorizontal: bosluk.l, paddingTop: bosluk.m, paddingBottom: bosluk.xxl },
  tutamak: { width: 40, height: 4, backgroundColor: renk.yuzey2, borderRadius: 2, alignSelf: 'center', marginBottom: bosluk.l },

  baslik:  { ...yazi.altBaslik, color: renk.metin, textAlign: 'center' },
  hedef:   { ...yazi.kucuk, color: renk.metinSolgun, textAlign: 'center', marginTop: bosluk.xs, marginBottom: bosluk.s },

  satir:       { flexDirection: 'row', alignItems: 'center', gap: bosluk.s, paddingVertical: bosluk.m, paddingHorizontal: bosluk.m, borderRadius: yaricap.m, minHeight: DOKUNMA_MIN },
  satirSecili: { backgroundColor: renk.vurguSis },
  satirBaslik: { ...yazi.kucuk, color: renk.metin },
  satirAlt:    { ...yazi.minik, color: renk.metinSolgun, fontWeight: '400', letterSpacing: 0, marginTop: 2 },

  aciklama: { ...yazi.govde, color: renk.metin, backgroundColor: renk.zemin, borderWidth: 1, borderColor: renk.cizgi, borderRadius: yaricap.m, padding: bosluk.m, marginTop: bosluk.m, minHeight: 70, textAlignVertical: 'top' },

  dugme:     { borderRadius: yaricap.m, paddingVertical: bosluk.m, alignItems: 'center', marginTop: bosluk.m, minHeight: DOKUNMA_MIN, justifyContent: 'center' },
  dugmeCerceve: { borderWidth: 1, borderColor: renk.hataSis, backgroundColor: 'transparent' },
  dugmeYazi: { ...yazi.kucuk, color: renk.metin, fontWeight: '800' },
  pasif:     { opacity: 0.4 },

  iptal:     { alignItems: 'center', paddingVertical: bosluk.m, minHeight: DOKUNMA_MIN, justifyContent: 'center' },
  iptalYazi: { ...yazi.kucuk, color: renk.metinSolgun },
});
