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
- Test listesindeki kayıtların yaklaşık 117'sinde "Deneme" etiketi var; oturmuş görünenler 20 kadar.
- Makale: 12 elit erkek basketbolcu, yalnız iki sıçrama testi. Tekrarlanabilirlik (ICC) 0,92–0,96.
  Site "eş zamanlı ölçtü" diyor; makale ölçümlerin ARDIŞIK yapıldığını sınırlılık olarak yazıyor ve bazı
  eklem noktalarının elle düzeltildiğini belirtiyor. Sprint, çeviklik, postür için sitede ayrı kanıt görmedik.
- 4.000 kulüp / 250 bin sporcu kendi beyanları.

## Karşılaştırma
| Konu | DeepSport | Y SPORTS |
|---|---|---|
| Fiziksel test | 138, çoğu deneme | 8 normlu test, elle giriş |
| Sıçrama | 60 kare/sn, video | Yaklaşık, ±4 cm |
| Sprint, çeviklik süresi | Kamera | Elle giriş |
| Tepki testi | Ekran | Yok |
| Branşa özel hareket tekniği | Az (tekme, hamle, hücum sıçraması) | 76 dal |
| Maç analizi (olay sayma) | Sitede görülmedi | 76 dal |
| Kulüp/temsilci onayı, sponsor | Sitede görülmedi | Var |
| Program, egzersiz, zorlanma | Var | Yok |
| Toplu test günü, PDF rapor | Var | Yok |

## Önerilen sıra
1. **Video kronometre:** ağır çekimde kalkış/iniş ya da start/bitiş karesini işaretle → sıçrama (uçuş süresi), 10–20 m
   sprint, 5-10-5. Maç analizi sayfasındaki video oynatıcı kullanılır. Kalkış ve iniş karesini elle seçme yöntemi
   MyJump Lab'da 40 sporcuyla sınandı ([kaynak](https://dergipark.org.tr/tr/download/article-file/4427014)); bizim uygulamamız ayrıca sınanmalı.
2. **Çekim öncesi yeşil kontrol listesi:** AI ölçümünde tüm vücut, mesafe, ışık, sabitlik.
3. **Sonraki hedef ve yeniden test tarihi:** kendi son sonucuna göre.
4. **Tepki testi:** ekranda; kamera gerekmez.
5. **Kulüp test günü:** listeden sporcu seç, sırayla ölç, onaylı kaydet; tek sayfa rapor.
6. **Seans günlüğü:** 1–10 zorlanma (uyku/ağrı sağlık verisidir, hukuk onayı olmadan eklenmez).

## Almayacaklarımız
- Çocuğa "sana en uygun 3 spor" puanı: yetenek tahmini yapmama kararımız.
- Ölçülmeyen beceriyi tahminle doldurma. Kanıtı olmayan watt, kuvvet, sakatlık riski değerleri.
