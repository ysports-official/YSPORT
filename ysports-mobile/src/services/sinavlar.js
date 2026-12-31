/** Bütün denetçilerin sınavı, tek yerde: yönetici ekranı ve saatlik eğitim aynı listeyi kullanır. SAF. */
import { denetle } from './denetimAjani.js';
import { VAKALAR as MUHASEBE_VAKA } from './denetimVakalari.js';
import { hukukDenetle } from './hukukAjani.js';
import { VAKALAR as HUKUK_VAKA } from './hukukVakalari.js';
import { dalSinavlari } from './dalAjani.js';
import { bolumDenetle, denetciSina } from './bolumDenetimi.js';
import { VAKALAR as BOLUM_VAKA } from './bolumVakalari.js';
import { VAKALAR as TEMSILCI_VAKA, sinavIcin } from './temsilciDenetimi.js';
import { VAKALAR as EKIP_VAKA, ekipDenetle } from './sponsorEkibi.js';
import { VAKALAR as FED_VAKA, federasyonDenetle } from './federasyonIliskileri.js';
import { VAKALAR as DESTEK_VAKA, sinavIcin as destekSinav } from './temsilciDestek.js';
import { VAKALAR as BUYUME_VAKA, sinavIcin as buyumeSinav } from './buyumeAjani.js';
import { VAKALAR as YAZIM_VAKA, yazimDenetle } from './yazimAjani.js';

let sinav = null;
/** Denetçilerin kendi sınavı; kod değişmedikçe sonuç değişmez, bir kez çalışır. */
export const sinavlar = () => (sinav ||= [
  { ad: 'Muhasebe', soru: MUHASEBE_VAKA.length, yanlis: denetciSina(denetle, MUHASEBE_VAKA, { bugun: '2026-12-15' }) },
  { ad: 'Hukuk', soru: HUKUK_VAKA.length, yanlis: denetciSina(hukukDenetle, HUKUK_VAKA, { bugun: '2026-12-15' }) },
  { ad: 'Bölümler', soru: BOLUM_VAKA.length, yanlis: denetciSina(bolumDenetle, BOLUM_VAKA) },
  { ad: 'İl temsilcileri', soru: TEMSILCI_VAKA.length, yanlis: denetciSina(sinavIcin, TEMSILCI_VAKA) },
  { ad: 'Sponsor bulma', soru: EKIP_VAKA.length, yanlis: denetciSina(ekipDenetle, EKIP_VAKA, { gun: '2026-12-15' }) },
  { ad: 'Federasyon ilişkileri', soru: FED_VAKA.length, yanlis: denetciSina(federasyonDenetle, FED_VAKA, { gun: '2026-12-15' }) },
  { ad: 'İl temsilcisi desteği', soru: DESTEK_VAKA.length, yanlis: denetciSina(destekSinav, DESTEK_VAKA) },
  { ad: 'Büyüme', soru: BUYUME_VAKA.length, yanlis: denetciSina(buyumeSinav, BUYUME_VAKA) },
  { ad: 'Yazım', soru: YAZIM_VAKA.length, yanlis: denetciSina(yazimDenetle, YAZIM_VAKA) },
  { ad: 'Spor dalı ajanları', soru: dalSinavlari().length, yanlis: dalSinavlari().filter((d) => d.yanlis.length).map((d) => d.ad) },
]);
