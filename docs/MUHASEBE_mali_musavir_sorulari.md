# Muhasebe: mali müşavir ve avukata sorular (28 Aralık 2026)

Kod: `ysports-mobile/src/services/muhasebe.js`. Vergi oranı kodda YOK; aşağıdaki cevaplar ayar olarak girilir.

## Paranın yolu
KARAR (28.12.2026): sporcu %75, Y SPORTS %10, kulüp %5, federasyon %5, il temsilcisi %5. Kulüp yoksa payı sporcuya geçer. Sponsor bedeli doğrudan sporcuya öder.

Metinler bu karara UYMUYOR, değişmeli:
- Sporcu m.9.1, 9.2, 10.2 (80/12/5/3, %88, federasyon yok)
- Kulüp m.7.1 tablosu ve notu
- Federasyon protokolü girişi ve m.1.4 ("pay almaz", "hiçbir yönde ödeme yoktur"; gerekçe: menfaat çatışması)
- İl temsilcisi m.2.1 (%3)
- Sponsor m.2.1 (%12, %88) ve m.3.3 (federasyon payı yok)
1. Avukat: Federasyona sponsorluktan %5 pay verilebilir mi? Verilemezse bu pay kime geçer? Yeni oranlarla metinler uygun mu? İl temsilcisi yoksa payı sporcuya mı geçer?
2. Sporcu sözleşmesi m.10'un dayandığı Sponsorluk Yönetmeliği hükmü bugün yürürlükte mi, madde numarası doğru mu? (İnternette doğrulanamadı.)
3. Kulüp ve temsilci payını kim öder: sponsor mu Y SPORTS mu? (Sporcu m.10.3 "Sponsor veya Platform"; kulüp m.8.2 sponsor.) Y SPORTS öderse bu tutar bizim giderimiz olur ve hizmet bedelinin üstüne ayrıca tahsil edilmesi gerekir.

## Vergi (mali müşavir)
Her alıcı türü için: belge, KDV oranı, stopaj oranı, stopajı kimin beyan edeceği.
4. Sporcu: vergi mükellefi olmayan / serbest meslek erbabı / 18 yaş altı. Sponsorluk ücret mi, arızi kazanç mı? GVK geçici 72 uygulanır mı?
5. Kulüp: dernek / spor A.Ş. (iktisadi işletme doğar mı?)
6. İl temsilcisi: mükellef olan / olmayan.
7. Y SPORTS hizmet faturası: KDV oranı, KDV tevkifatı var mı?
8. %1 e-ticaret stopajı (GVK 94/19, 330 seri no.lu tebliğ) bize uygulanır mı? Tebliğe göre ödemeye aracılık edilmezse stopaj doğmayabilir, ama bildirim yükümlülüğü kalabilir (m.6).
9. Yurt dışı giderler (Google, Apple, Expo): sorumlu sıfatıyla KDV ve stopaj. Çekirdek bunu henüz hesaplamıyor.
10. Yuvarlama kuralı: yarım kuruş yukarı uygun mu?


## Denetçi ajan için teyit (28.12.2026)
Ajan `denetimAjani.js` sabit kurallarla çalışır. Şunlar resmî kaynaktan doğrulanamadı; cevap gelince kural ve vaka güncellenir:
11. KDV beyannamesinin son günü ayın 26'sı mı 28'i mi? (Kaynaklar çelişiyor.)
12. Geçen yılın faturasındaki KDV bu yıl indirilebilir mi, hangi şartla? (KDVK 29/3)
13. Y SPORTS faturasını hangi gün keser? (VUK 231/5: hizmetten sonra en geç 7 gün; hizmetin tamamlandığı gün hangisi: imza mı, kampanya sonu mu?)
14. Avukat (S2): Sponsorun sporcuya, kulübe, federasyona ve temsilciye ödeme süresi kaç gün? Sözleşmelerde sponsorun ödemesi için gün yazmıyor; ajan bu yüzden gecikme uyarısı veremiyor.
15. Banka masrafı ve BSMV doğrudan gider (770), ödenen vergi/SGK 360, ortağın koyduğu/çektiği para 331 hesabına yazılıyor. Şirket türümüze uygun mu? (Şahıs işletmesinde 331 yerine başka hesap gerekebilir; SGK için 361 mi?)
16. KDV'nin 360'a devri (ay sonu mahsup fişi) uygulamada YOK; ay kapatmayı kim, hangi fişle yapacak?

## Hukuk ekranıyla eklenen avukat soruları (28.12.2026)
Uygulamadaki liste: `ysports-mobile/src/data/hukukSorulari.js`. Cevaplar Hukuk ekranına işlenir.
17. Veriler Google Cloud'da yurt dışında. 2024'te değişen KVKK m.9'a göre açık rıza yeterli mi, standart sözleşme ve Kurum'a 5 iş günü içinde bildirim gerekir mi?
18. Veli, onayını 24 saatten sonra yalnız e-postayla geri alabiliyor. Metinler "her zaman" diyor (sporcu m.2.6, KVKK m.7.3). Bu yol yeterli mi?
19. Sporcu 18 yaşına girince yeni onay nasıl alınmalı, eski veli onayıyla yayınlanan içerik ne olmalı?
20. VERBİS kaydı ile saklama ve imha politikası zorunlu mu? (Yönetmelik m.11: politika varsa imha aralığı en çok 6 ay.)

## Mevzuat araştırması (28.12.2026)
Kendi okuduğumuzdur, avukat ve mali müşavir cevabının yerine geçmez. Uygulamada her sorunun altında "Bulduğumuz" diye görünür.
- KDV beyanı (soru 11): izleyen ayın 28'i (VUK 149 sirküleri), sorumlu sıfatıyla 25'i (VUK 164). Hafta sonuysa ilk iş günü. Uygulama düzeltildi.
- Geçen yılın KDV'si (soru 12): KDVK 29/3'e göre izleyen takvim yılının sonuna kadar indirilir. Uygulama düzeltildi.
- Sponsorluk Yönetmeliği: yalnız lisanslı sporcu (m.5), yazılı sözleşme ve sporcunun 10 gün içinde Bakanlığa bildirmesi (m.8), nakit desteklenenin banka hesabına (m.12), vergi/SGK borcundan takipteki firma sponsor olamaz (m.13).
- Yeni sorular: a17 (bedelin beşe bölünerek ödenmesi m.12'ye uygun mu), a18 (15-17 yaş gizli hesap), m9 (e-Arşiv ve defter türü), m10 (sporcunun gelir türü, GVK geçici 72).
- Sosyal ağ yönetmeliği (RG 10.10.2026/33396): mevcut hesaplar 31.3.2027'ye kadar doğrulanır; kapsamda olup olmadığımız a9.
