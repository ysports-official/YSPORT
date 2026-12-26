# Dünya araştırması: veri sağlayıcılar, ölçüm ve sponsorluk uygulamaları (22 Aralık 2026)
Dört Haiku modeli bölge bölge taradı (Amerika, Avrupa+Türkiye, Asya+Okyanusya, Orta Doğu+Afrika+API).
Raporların çoğu **yalnız arama özetine** dayanıyor. "Kontrol edildi" bölümündeki bilgiler sayfası açılarak ya da ayrı aramayla sınandı.

## Karar
1. **Profesyonel futbol verisinin en güçlüsü:** Hudl Wyscout. TFF ile 2025–26 ve 2026–27 anlaşması var: Süper Lig, 1., 2., 3. Lig ve
   milli takımların iç saha maçları (kadın, erkek, genç). Fiyat açık değil. U14–U19 Gelişim Ligleri kapsamda yazmıyor.
2. **Küçük şirketin alabileceği:** Sportmonks. 5 lig 29 €/ay, 30 lig 99 €/ay, Süper Lig var, ücretsiz deneme var.
   Şartlar veriyi yazılı izinsiz çoğaltmayı ve dağıtmayı yasaklıyor: uygulamada göstermeden önce **yazılı izin** alınmalı.
3. **Bizim sporcumuz (amatör, genç, çok branş):** hazır veri satan sağlayıcı bulunamadı. Veri uygulamanın içinde üretilmeli:
   Maç analizi + Saha testi + kulüp/il temsilcisi onayı. Şimdilik dış veri satın alınmamalı.

## Kontrol edildi
| Ürün | Bulgu | Kaynak |
|---|---|---|
| Hudl–TFF | 22 Ocak 2026, iki sezon | [hudl.com](https://www.hudl.com/blog/hudl-turkish-football-federation-scouting-rights-agreement) |
| Sportmonks | Fiyat, Süper Lig, dağıtım yasağı | [fiyat](https://www.sportmonks.com/football-api/plans-pricing/), [Süper Lig](https://www.sportmonks.com/football-api/super-lig-api/), [şartlar](https://www.sportmonks.com/terms-of-service/) |
| CricHeroes (Hindistan) | Amatör maçı kullanıcı sayar; skor ücretsiz; ABD App Store 4,7 / 822 puan | [App Store](https://apps.apple.com/us/app/cricheroes-cricket-scoring-app/id1222844050) |
| My Jump Lab | 4,6 / 269 puan; şikâyet: deneme hakkı test başına tek kullanım, açı aracı anlaşılmıyor | [App Store](https://apps.apple.com/us/app/my-jump-lab/id1554077178) |
| VueMotion | 35 $/ay (2 AI hakkı) ya da 249 $/yıl; yalnız 4 puan | [App Store](https://apps.apple.com/us/app/vuemotion/id6445908492) |
| Sponsoo (Almanya) | Üyelik ücretsiz, anlaşma olursa %20 + KDV | [SSS](https://www.sponsoo.com/help/for-athletes) |
| OpenSponsorship | Yorumlarda en sık şikâyet %20 komisyon (arama özeti) | [G2](https://www.g2.com/products/opensponsorship/reviews) |

## DeepSport yorumları
- DeepSport Athletic: App Store'da 1 puan, yazılı yorum yok; Google Play'de puan görünmüyor. DeepAthletic Pro kapanıyor, Athletic'e taşınıyor.
- [DeepClinic](https://apps.apple.com/tr/app/deepclinic/id6756218844) (fizyoterapist ürünü): 4,1 / 13 puan. Övgü: hız, rapor, Türkçe, 5 kişilik deneme.
  Şikâyet: çökme, anlaşılmaz terimler, fiyat. Bir yorumcu yıllık 17 bin TL küsur, aylık 1.700 TL küsur diyor (nisan; Athletic'in fiyatı değil).
  Üç olumlu yorum aynı gün yazılmış; bundan sonuç çıkarılmadı.
- Tasarımcının [2023 saha çalışması](https://celikbasak.com/deepsport-athletic/): bilgiyi test anında girmek yavaş ve hatalı; ham veri antrenöre fazla teknik;
  hatalı sonuç gözden kaçıyor; tekrar testte hangi sonucun geçerli olduğu karışıyor. Satış özel okul ve spor okuluna birebir.

## Bize dersler
1. CricHeroes modeli: ücretsiz maç sayma + paylaşılabilir profil + turnuva. Amatör veri böyle birikiyor.
2. Şüpheli sonucu işaretle (Saha testinde var); aynı gün tekrar testte geçerli olanı sporcu seçsin (yok).
3. Her sonucun yanında tek cümlelik düz açıklama (kısmen var).
4. Komisyon: emsaller %20. Bizde platform %10, ama sporcuya toplam %75 kalıyor; %25 kesinti açıkça anlatılmalı.
5. Deneme hakkını tek kullanımla sınırlama.

## Bakılan bölgelerden diğer adlar (yalnız arama özeti)
Bepro (Kore), Champion Data ve VALD (Avustralya), HOOPER ve SPLYZA (Japonya), Balltime (voleybol, ülkesi belirsiz), Veo (Danimarka), Spiideo (İsveç),
Pixellot (İsrail), SkillCorner (Fransa), Scoutium (Türkiye), Eyeball (Çekya), Grintafy (Suudi Arabistan), Afriskaut (Afrika), AtletasNow (Brezilya), Opendorse (ABD).

## Eksik
- **Her ülke taranamadı.** Sonuç çıkmayan ya da ayrı aranmayan: Kanada, Peru, Ekvador, Uruguay, Kolombiya, Pakistan, Vietnam, Filipinler, Azerbaycan, Yeni Zelanda,
  Portekiz, Belçika, Hollanda, Avusturya, Baltıklar, İran, Ürdün, Etiyopya, Senegal, Gana, Katar.
- Opta, Sportradar, Genius Sports ve Wyscout fiyatları yayımlanmıyor. API-Football bot doğrulaması istedi, sayfası okunamadı.
- Araştırma futbol ağırlıklı; diğer branşların veri API'leri ayrıca bakılmalı.
