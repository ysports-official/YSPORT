# Branş bazında başarı değerlendirmesi (75 branş)

Üretildi: `node scripts/bransRaporu.mjs` · Kaynak: `src/services/bransDegerlendirme.js`

Puan = branş sonucu gelişimi + ortak fiziksel test norm yüzdeliği + video AI gelişimi (aileye göre ağırlıklı). Branş sonucu ve video yalnızca sporcunun **kendi geçmişiyle** karşılaştırılır; yetenek/gelecek tahmini yapılmaz (KVKK Aydınlatma m.8.2). Verinin yarısından azı varsa puan verilmez.

## Aileler

| Aile | Branş / Test / Video | Öne çıkan testler | Video metrikleri | Gerekçe |
|---|---|---|---|---|
| zaman | %60 / %30 / %10 | 20 m mekik koşusu %30, Dikey sıçrama %20, Durarak uzun atlama %20, 10×5 m mekik koşusu %15, Mekik (30 sn) %15 | Adım/tempo frekansı %40, Ortalama eklem hızı %30, Aktiflik oranı %20, Hareket alanı %10 | Derece en objektif veri; dayanıklılık ve tempo öne çıkar. |
| olculen | %60 / %30 / %10 | El kavrama kuvveti %30, Durarak uzun atlama %25, Dikey sıçrama %25, Şınav (60 sn) %20 | Ortalama eklem hızı %50, Hareket alanı %30, Tekrar sayısı %20 | Kilo/mesafe objektif; kuvvet ve patlayıcı güç belirleyici. |
| hakem | %50 / %30 / %20 | Otur-uzan esneklik %30, Dikey sıçrama %25, Şınav (60 sn) %25, Mekik (30 sn) %20 | Hareket alanı %40, Ortalama eklem hızı %30, Aktiflik oranı %30 | Hakem puanı esas; esneklik ve hareket genişliği önemli. |
| isabet | %75 / %20 / %5 | El kavrama kuvveti %50, Mekik (30 sn) %30, Otur-uzan esneklik %20 | Tekrar sayısı %100 | Skor objektif; video metrikleri nişan kalitesini ölçemez, payı küçük. |
| musabaka | %50 / %30 / %20 | El kavrama kuvveti %25, 10×5 m mekik koşusu %25, Şınav (60 sn) %20, Mekik (30 sn) %15, Dikey sıçrama %15 | Ortalama eklem hızı %35, Yön değiştirme %30, Aktiflik oranı %20, Tekrar sayısı %15 | Galibiyet sikletle birlikte okunur; hız ve çeviklik belirleyici. |
| takim | %30 / %40 / %30 | 10×5 m mekik koşusu %30, 20 m mekik koşusu %30, Dikey sıçrama %20, Durarak uzun atlama %20 | Yön değiştirme %35, Adım/tempo frekansı %25, Ortalama eklem hızı %20, Aktiflik oranı %20 | Bireysel maç istatistiği takım gücünden ayrışmaz; fiziksel test ağırlıklı. |
| raket | %50 / %30 / %20 | 10×5 m mekik koşusu %40, El kavrama kuvveti %20, Dikey sıçrama %20, 20 m mekik koşusu %20 | Ortalama eklem hızı %35, Yön değiştirme %35, Adım/tempo frekansı %15, Aktiflik oranı %15 | Resmî sıralama net; çeviklik ve kol hızı öne çıkar. |
| reyting | %100 / %0 / %0 | — | — | Reyting kendi içinde normalize; fiziksel test ve video anlamsız. |
| katilim | %0 / %70 / %30 | 20 m mekik koşusu %25, El kavrama kuvveti %25, Otur-uzan esneklik %25, Mekik (30 sn) %25 | Aktiflik oranı %50, Hareket alanı %50 | Yarışma verisi standart değil: branş sonucu puana GİRMEZ, sıralama YAPILMAZ. |

## 75 branş

| # | Branş | Aile | Branş sonucu alanları (yön) | Güven |
|---|---|---|---|---|
| 1 | Futbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 2 | Basketbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 3 | Voleybol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 4 | Tenis | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek) | yuksek |
| 5 | Boks | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 6 | Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 7 | Yüzme | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 8 | Bisiklet | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 9 | Halter | olculen | Resmî sonuç (yuksek) | yuksek |
| 10 | Cimnastik | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 11 | Su Topu | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 12 | Badminton | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek) | yuksek |
| 13 | Masa Tenisi | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek) | yuksek |
| 14 | Judo | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 15 | Taekwondo | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 16 | Karate | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 17 | Okçuluk | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 18 | Eskrim | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 19 | Bowling | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 20 | Golf | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 21 | Binicilik | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 22 | Kayak | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 23 | Snowboard | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 24 | Kızak | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 25 | Buz Pateni | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 26 | Buz Hokeyi | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 27 | Kürek | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 28 | Sörf | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 29 | Dalış | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 30 | Yelken | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 31 | Atletizm | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 32 | Hentbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 33 | Hokey | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 34 | Kriket | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 35 | Frizbi | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 36 | Ragbi | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 37 | Curling | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 38 | Biatlon | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 39 | Vücut Geliştirme | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 40 | Serbest Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 41 | Grekoromen Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 42 | Kickboks | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 43 | MMA | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 44 | Tırmanma | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 45 | Dağ Bisikleti | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 46 | Kano | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 47 | Olta Balıkçılığı | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 48 | Açık Su Yüzme | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 49 | Ritmik Jimnastik | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 50 | Trampolin | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 51 | Yürüyüş | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 52 | Kros | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 53 | Atıcılık | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 54 | Köy Oyunları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 55 | Kılıç Oyunları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 56 | Gösteri Sporları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 57 | E-Spor | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi) | yuksek |
| 58 | Satranç | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi) | yuksek |
| 59 | Briç | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi) | yuksek |
| 60 | Bilardo | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 61 | Dart | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi) | yuksek |
| 62 | Powerlifting | olculen | Resmî sonuç (yuksek) | yuksek |
| 63 | Parkur | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 64 | Triatlon | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 65 | Dans Sporları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 66 | Halk Oyunları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 67 | Hava Sporları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 68 | Kaykay | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 69 | Modern Pentatlon | olculen | Resmî sonuç (yuksek) | yuksek |
| 70 | Muay Thai | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 71 | Oryantiring | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 72 | Otomobil Sporları | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 73 | Wushu KungFu | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 74 | Geleneksel Güreşler | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek) | orta |
| 75 | Geleneksel Atlı Sporlar | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |

## Katalogda düzeltilmesi önerilen aile atamaları

- **Buz Hokeyi**: `zaman` → `takim` olmalı (takım sporu).
- **Buz Pateni**: artistik patinaj `hakem`, sürat pateni `zaman`; ikiye ayrılmalı.
- **Kızak / Kayak**: `zaman` doğru; Snowboard `hakem` doğru.

(Katalog `data/build_catalog.py` ile üretiliyor; bu değişiklik oradan yapılmalı.)
