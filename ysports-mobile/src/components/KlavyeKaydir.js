/** Klavye açılınca kısalan ScrollView: Android'de pencere kendiliğinden küçülmez, yazı kutusu ve düğme altta kalır. */
import React from 'react';
import { KeyboardAvoidingView, ScrollView } from 'react-native';

export default function KlavyeKaydir(ozellik) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding"><ScrollView keyboardShouldPersistTaps="handled" {...ozellik} /></KeyboardAvoidingView>;
}
