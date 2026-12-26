# 09 — DeepSport incelemesi (22 Aralık 2026)

Yalnız herkese açık kaynaklar okundu: deepsportapp.com sayfaları, Türkiye Ragbi Federasyonu'nun yayınladığı
[kullanım kılavuzu](https://trf.gov.tr/wp-content/uploads/2025/09/tr-Deepsport-kullanim-klavuzu-2025.pdf) ve
[Sensors 2025 makalesi](https://mdpi.com/1424-8220/25/17/5580). Uygulamaya giriş yapılmadı, kodu açılmadı.
Metin, görsel, puan formülü ve norm değerleri KOPYALANMAZ; yalnız fikir düzeyinde yararlanılır.

## Ne yapıyorlar
- **Atletik:** 138 test (kendi listesi: 107 kamera, 25 elle giriş, 5 sesli tempo, 1 ekran), 50 branşa hazır test seti,
  yaş/cinsiyete göre 5 kademe, branş radarı, tek PDF rapor, kulüp web paneli.
- **Yetenek:** 6–18 yaş, 27 spordan 3 öneri; veli onayı, ilgi anketi, 8–13 test.
- **Pro:** 1000+ videolu egzersiz, program, set sayacı, seans sonrası 1–10 zorlanma, kısa iyi oluş anketi.
- **Kurulum:** çekimden önce 6 madde yeşile dönmeden test başlamaz (sabit, dik, ışık, mesafe, tüm vücut, sıçrama payı).

## Sağlamlığı
- 138 testin 117'inde "Deneme" etiketi var; etiketsiz olan 21.
- Makale: 12 elit erkek basketbolcu, yalnız iki sıçrama testi. Tekrarlanabilirlik (ICC) 0,92–0,96.
  Site "eş zamanlı ölçtü" diyor; makale ölçümlerin ARDIŞIK yapıldığını sınırlılık olarak yazıyor ve bazı
  eklem noktalarının elle düzeltildiğini belirtiyor. Sprint, çeviklik, postür için sitede ayrı kanıt görmedik.
- 4.000 kulüp / 250 bin sporcu kendi beyanları.

## Karşılaştırma
| Konu | DeepSport | Y SPORTS |
|---|---|---|
| Fiziksel test | 138, çoğu deneme | 8 normlu test, elle giriş |
| Sıçrama | 60 kare/sn, video | Yaklaşık, ±4 cm |
| Sprint, çeviklik süresi | Kamera (otomatik) | Videoda kare işaretleyerek |
| Tepki testi | Ekran | Ekran |
| Branşa özel hareket tekniği | Az (tekme, hamle, hücum sıçraması) | 76 dal |
| Maç analizi (olay sayma) | Sitede görülmedi | 76 dal |
| Kulüp/temsilci onayı, sponsor | Sitede görülmedi | Var |
| Program, egzersiz, zorlanma | Var | Yok |
| Toplu test günü, PDF rapor | Var | Yok |

## Önerilen sıra
1. (Yapıldı) **Video kronometre:** ağır çekimde kalkış/iniş ya da start/bitiş karesini işaretle → sıçrama (uçuş süresi), 10–20 m
   sprint, 5-10-5. Maç analizi sayfasındaki video oynatıcı kullanılır. Kalkış ve iniş karesini elle seçme yöntemi
   MyJump Lab'da 40 sporcuyla sınandı ([kaynak](https://dergipark.org.tr/tr/download/article-file/4427014)); bizim uygulamamız ayrıca sınanmalı.
2. **Çekim öncesi yeşil kontrol listesi:** AI ölçümünde tüm vücut, mesafe, ışık, sabitlik.
3. **Sonraki hedef ve yeniden test tarihi:** kendi son sonucuna göre.
4. (Yapıldı) **Tepki testi:** ekranda; kamera gerekmez.
5. **Kulüp test günü:** listeden sporcu seç, sırayla ölç, onaylı kaydet; tek sayfa rapor.
6. **Seans günlüğü:** 1–10 zorlanma (uyku/ağrı sağlık verisidir, hukuk onayı olmadan eklenmez).

## Almayacaklarımız
- Çocuğa "sana en uygun 3 spor" puanı: yetenek tahmini yapmama kararımız.
- Ölçülmeyen beceriyi tahminle doldurma. Kanıtı olmayan watt, kuvvet, sakatlık riski değerleri.

## Test kütüphanesi: 138 testin eşleştirmesi

Kaynak: deepsportapp.com/testler. 117 testte "Deneme" etiketi var, 21 testte yok.
Gruplama bizim değerlendirmemizdir; sayı testin bizde çalıştığı anlamına gelmez.

| Grup | Test sayısı | Hangileri |
|---|---|---|
| Bizde var (kamera ya da ölçüm formu) | 20 | Dikey sıçrama (yaklaşık), durarak uzun atlama, tekme, el kavrama, Yo-Yo IR1, şınav, mekik, 20 m mekik koşusu, plank, tek ayak denge, amut, pivot dönüş, otur-uzan, koşu tekniği, 10 m sprint, T-test, Illinois, eskrim hamlesi. Protokolleri birebir aynı değil. |
| 1. Video kronometre ile | 28 | Squat jump, tek bacak sıçrama, 10/5 RSI, 15 ve 60 sn tekrarlı sıçrama, plyometrik şınav, 6 m sıçrama, 20–30 m ve uçan 30 m sprint, topla sprint, tekrarlı sprint, 5-10-5, 505, ADA, T-yarım, MAT, lane agility, spider, eskrim ayak işi, line drill, top sürme slalomu. |
| 2. Mevcut AI motoruna yeni hareket / açı | 37 | Plank türleri, yan plank, sırt kaldırma, topuk yükseltme, asılma, L-oturuş, gözler kapalı denge, relevé, eklem hareket açıklığı, split, köprü, bacak kaldırma, overhead squat, yanal mekik. Her biri gerçek videoyla sınanmadan açılmaz. |
| 3. Elle giriş alanı | 28 | Drop jump, erişim/smaç/blok sıçraması, tek bacak ve üçlü sıçrama mesafesi, sağlık topu atışları, servis hızı (radar), Y denge, diz-duvar, altıgen, yana sıçrama, duvara top atma-tutma, omuz ve kalça kuvveti (dinamometre), boy-kol ölçüleri. |
| 4. Ekran ve sesli tepki | 12 | Ekran tepki testi tek başına yapılabilir. Yöne göre koşu/kayma/hamle testleri için oku gösteren ikinci ekran ve video kronometre gerekir. |
| 5. Sesli tempo | 3 | Yo-Yo IR2, 30-15 IFT, çocuk Yo-Yo. Ses kayıtlarının lisansına bakılmalı. |
| Uzman ve hukuk onayı olmadan eklenmez | 10 | Postür skoru, diz içe kayması, sallanma, sarsıntı denge testi (mBESS), diz ağrısı, kürek kemiği hareketi, koşuda kalça düşmesi, Nordic ve Kopenhag. Sağlık verisine ya da sakatlık yorumuna giriyor; bazıları çocukta yapılmaz. |

## Gelir modeli ve rekabet (22 Aralık 2026)
- **Model:** ağırlık kuruma lisans (kulüp, okul, belediye, federasyon); ayrıca sporcuya Pro üyelik. Hesabı şirket açıyor,
  sitede ve mağazada fiyat yok. Yetenek + Atletik birlikte alınınca %30 indirim yazıyor.
- **Yatırım:** 2021'de 85 bin $ ([Webrazzi](https://webrazzi.com/2021/12/30/yapay-zeka-destekli-yerli-mobil-fitness-uygulamasi-deepsport/)),
  sonra 3 milyon $ değerlemeyle 270 bin $ ([Swipeline](https://swipeline.co/yerli-mobil-fitness-uygulamasi-deepsport-270-bin-dolar-yatirim-aldi/)); TÜBİTAK desteği.
- **Ciro:** yayınlanmış rakam bulunamadı.
- **Ölçek işareti:** yeni mobil uygulama Play'de 100+ indirme, App Store'da 1 değerlendirme (kurum müşterileri web paneli kullanıyor olabilir).
- **Kategori:** ölçüm tarafında doğrudan rakip. Onlar kuruma ölçüm yazılımı satıyor; bizim gelirimiz sponsorluk payı, müşterimiz sporcu ile sponsor.

## Uygulama içi inceleme sınırı
Huawei'de yalnız girişsiz ekranlar görüldü (rol seçimi, giriş, hesap açma bilgisi). Hesap yalnız kuruma açılıyor.
[Kullanım şartları](https://deepathleticapp.com/tr/legal/kullanim-sartlari) tersine mühendisliği, ticari kullanımı ve içerik kopyalamayı
yasaklıyor; uygulama çözülmedi, içeri girilmedi, girilmeyecek.

## Bizde yapılan: Saha testi
54 test: 26 videodan kare işaretleyerek, 27 elle, 1 ekranda tepki. Norm ve puan yok, SGD'ye girmez, her video sonucunda ölçüm payı yazar.
Kare işaretleme 30/60/120/240 karelik, zamanı bilinen videolarla Chrome'da sınandı (işaretler tam karede). Gerçek sporcuyla ve referans cihazla sınanmadı.
