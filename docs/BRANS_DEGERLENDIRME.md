# Branş bazında başarı değerlendirmesi (75 branş)

Üretildi: `node scripts/bransRaporu.mjs` · Kaynak: `src/services/bransDegerlendirme.js`

Puan = branş sonucu gelişimi + ortak fiziksel test norm yüzdeliği + video AI gelişimi (aileye göre ağırlıklı). Branş sonucu ve video yalnızca sporcunun **kendi geçmişiyle** karşılaştırılır; yetenek/gelecek tahmini yapılmaz (KVKK Aydınlatma m.8.2). Verinin yarısından azı varsa puan verilmez.

## Aileler

| Aile | Branş / Test / Video | Öne çıkan testler | Video metrikleri | Gerekçe |
|---|---|---|---|---|
| zaman | %60 / %30 / %10 | 20 m gidiş-geliş koşusu (bip testi) %30, Dikey sıçrama %20, Durarak uzun atlama %20, 10×5 m gidiş-geliş koşusu %15, Karın mekiği (30 sn) %15 | Adım/tempo frekansı %40, Ortalama eklem hızı %30, Aktiflik oranı %20, Hareket alanı %10 | Derece en objektif veri; dayanıklılık ve tempo öne çıkar. |
| olculen | %60 / %30 / %10 | El kavrama kuvveti %30, Durarak uzun atlama %25, Dikey sıçrama %25, Şınav (60 sn) %20 | Ortalama eklem hızı %50, Hareket alanı %30, Tekrar sayısı %20 | Kilo/mesafe objektif; kuvvet ve patlayıcı güç belirleyici. |
| hakem | %50 / %30 / %20 | Otur-uzan esneklik %30, Dikey sıçrama %25, Şınav (60 sn) %25, Karın mekiği (30 sn) %20 | Hareket alanı %40, Ortalama eklem hızı %30, Aktiflik oranı %30 | Hakem puanı esas; esneklik ve hareket genişliği önemli. |
| isabet | %75 / %20 / %5 | El kavrama kuvveti %50, Karın mekiği (30 sn) %30, Otur-uzan esneklik %20 | Tekrar sayısı %100 | Skor objektif; video metrikleri nişan kalitesini ölçemez, payı küçük. |
| musabaka | %50 / %30 / %20 | El kavrama kuvveti %25, 10×5 m gidiş-geliş koşusu %25, Şınav (60 sn) %20, Karın mekiği (30 sn) %15, Dikey sıçrama %15 | Ortalama eklem hızı %35, Yön değiştirme %30, Aktiflik oranı %20, Tekrar sayısı %15 | Galibiyet sikletle birlikte okunur; hız ve çeviklik belirleyici. |
| takim | %30 / %40 / %30 | 10×5 m gidiş-geliş koşusu %30, 20 m gidiş-geliş koşusu (bip testi) %30, Dikey sıçrama %20, Durarak uzun atlama %20 | Yön değiştirme %35, Adım/tempo frekansı %25, Ortalama eklem hızı %20, Aktiflik oranı %20 | Bireysel maç istatistiği takım gücünden ayrışmaz; fiziksel test ağırlıklı. |
| raket | %50 / %30 / %20 | 10×5 m gidiş-geliş koşusu %40, El kavrama kuvveti %20, Dikey sıçrama %20, 20 m gidiş-geliş koşusu (bip testi) %20 | Ortalama eklem hızı %35, Yön değiştirme %35, Adım/tempo frekansı %15, Aktiflik oranı %15 | Resmî sıralama net; çeviklik ve kol hızı öne çıkar. |
| reyting | %100 / %0 / %0 | — | — | Reyting kendi içinde normalize; fiziksel test ve video anlamsız. |
| katilim | %0 / %70 / %30 | 20 m gidiş-geliş koşusu (bip testi) %25, El kavrama kuvveti %25, Otur-uzan esneklik %25, Karın mekiği (30 sn) %25 | Aktiflik oranı %50, Hareket alanı %50 | Yarışma verisi standart değil: branş sonucu puana GİRMEZ, sıralama YAPILMAZ. |

## 75 branş

| # | Branş | Aile | Branş sonucu alanları (yön) | Güven |
|---|---|---|---|---|
| 1 | Futbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Gol (bilgi), Asist (bilgi), Kullandığı ayak (bilgi) | dusuk |
| 2 | Basketbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Sayı (bilgi), Ribaund (bilgi), Asist (bilgi), Top çalma (bilgi), Blok (bilgi) | dusuk |
| 3 | Voleybol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Smaç sayısı (bilgi), Blok (bilgi), Servis sayısı (bilgi) | dusuk |
| 4 | Tenis | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek), Tekler / çiftler (bilgi), Turnuva/şampiyona derecesi (dusuk) | yuksek |
| 5 | Boks | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Yaş grubu (bilgi), Kazanma yöntemi (puan/RSC/nakavt) (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 6 | Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Stil (serbest/greko/kadın) (bilgi), Kazanma türü (tuş/teknik üstünlük/sayı) (bilgi), Teknik puan (yuksek), Turnuva/şampiyona derecesi (dusuk) | orta |
| 7 | Yüzme | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Kulvar (25 m / 50 m) (bilgi), Stil (bilgi), Elektronik skorbord (evet/hayır) (bilgi), World Aquatics puanı (belgeden) (bilgi) | yuksek |
| 8 | Bisiklet | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Disiplin (bilgi), Ortalama hız (yuksek), Ortalama güç (yuksek), Güç/ağırlık (yuksek) | yuksek |
| 9 | Halter | olculen | Koparma (yuksek), Silkme (yuksek), Toplam (yuksek), Vücut ağırlığı (bilgi) | yuksek |
| 10 | Cimnastik | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek), Alet (yer, halka, atlama…) (bilgi), Ceza (dusuk) | orta |
| 11 | Su Topu | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 12 | Badminton | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek), Tekler / çiftler / karışık (bilgi), Turnuva/şampiyona derecesi (dusuk) | yuksek |
| 13 | Masa Tenisi | raket | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıralama puanı (yuksek), Tekler / çiftler / karışık / takım (bilgi), Turnuva/şampiyona derecesi (dusuk) | yuksek |
| 14 | Judo | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Kazanma türü (ippon/waza-ari) (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 15 | Taekwondo | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Kuşak (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 16 | Karate | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Kuşak (bilgi), Kata puanı (hakem) (yuksek), Turnuva/şampiyona derecesi (dusuk) | orta |
| 17 | Okçuluk | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Yay türü (klasik/makaralı/barebow) (bilgi), Mesafe (bilgi), X sayısı (yuksek), 10+X sayısı (yuksek) | yuksek |
| 18 | Eskrim | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Müsabaka sayısı (yuksek), Silah (epe/flöre/kılıç) (bilgi), Kategori (bilgi), Direkt eleme: ulaşılan tablo (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 19 | Bowling | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Seri toplamı (yuksek), En yüksek oyun (yuksek), Oyun ortalaması (yuksek) | yuksek |
| 20 | Golf | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Par'a göre (+/-) (dusuk), Handikap indeksi (düşük iyi) (dusuk), Fairway isabeti (bilgi), Green in regulation (bilgi), Putt sayısı (bilgi) | yuksek |
| 21 | Binicilik | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 22 | Kayak | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Disiplin (bilgi), Atlama mesafesi (yuksek), Stil puanı (hakem) (yuksek), FIS puanı (belgeden; düşük iyi) (bilgi) | yuksek |
| 23 | Snowboard | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 24 | Kızak | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 25 | Buz Pateni (Sürat) | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Düşme / diskalifiye (bilgi) | yuksek |
| 26 | Buz Hokeyi | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Gol (bilgi), Asist (bilgi), Ceza dakikası (bilgi) | dusuk |
| 27 | Kürek | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Tekne sınıfı (1x, 2-, 4x…) (bilgi), Ergometre 2000 m (dusuk), Ergometre ortalama güç (yuksek), Güç/ağırlık (yuksek), Vücut ağırlığı (bilgi) | yuksek |
| 28 | Sörf | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 29 | Dalış | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 30 | Yelken | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 31 | Atletizm | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Branş (100 m, uzun atlama…) (bilgi), Rüzgâr (bilgi), Alet ağırlığı (atmalarda) (bilgi), World Athletics puanı (belgeden) (bilgi) | yuksek |
| 32 | Hentbol | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Gol (bilgi), Atış (bilgi), Kurtarış (kaleci) (bilgi) | dusuk |
| 33 | Hokey | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Gol (bilgi) | dusuk |
| 34 | Kriket | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Koşu (run) (bilgi), Out (bilgi) | dusuk |
| 35 | Frizbi | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi) | dusuk |
| 36 | Ragbi | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Sayı (try vb.) (bilgi), Karşı hareket sıçraması (CMJ) (yuksek), 10 m sürat (dusuk), 40 m sürat (dusuk), Yo-Yo IRT-1 (yuksek), Illinois çeviklik (dusuk) | dusuk |
| 37 | Curling | takim | Oynanan maç (yuksek), Sahada geçen süre (yuksek), Mevki (bilgi), Hız kontrol testi (yuksek), Lazerli çizgi kontrol testi (yuksek), Dolly-Draw atışları (yuksek), Take-out atışları (yuksek), Peel atışları (yuksek) | dusuk |
| 38 | Biatlon | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi), Atış isabeti (yuksek), Ceza turu (dusuk) | yuksek |
| 39 | Vücut Geliştirme | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 40 | Serbest Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Kazanma türü (tuş/teknik üstünlük/sayı) (bilgi), Teknik puan (yuksek), Turnuva/şampiyona derecesi (dusuk) | orta |
| 41 | Grekoromen Güreş | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Kazanma türü (tuş/teknik üstünlük/sayı) (bilgi), Teknik puan (yuksek), Turnuva/şampiyona derecesi (dusuk) | orta |
| 42 | Kickboks | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Disiplin (bilgi), Kazanma yöntemi (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 43 | MMA | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Bitiriş (teslim/TKO/karar) (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 44 | Tırmanma | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 45 | Dağ Bisikleti | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 46 | Kano | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 47 | Olta Balıkçılığı | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 48 | Açık Su Yüzme | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 49 | Ritmik Jimnastik | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek), Alet (top, çember, kurdele…) (bilgi), Artistik puan (A) (yuksek), Ceza (dusuk) | orta |
| 50 | Trampolin | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 51 | Yürüyüş | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 52 | Kros | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 53 | Atıcılık | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Disiplin (bilgi), İç onluk (X) (yuksek) | yuksek |
| 54 | Köy Oyunları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 55 | Kılıç Oyunları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 56 | Gösteri Sporları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 57 | E-Spor | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi), Oyun (bilgi), Galibiyet oranı (yuksek), Turnuva/şampiyona derecesi (dusuk) | yuksek |
| 58 | Satranç | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi), UKD (yuksek), FIDE unvanı (bilgi), Rapid ELO (yuksek), Blitz ELO (yuksek) | yuksek |
| 59 | Briç | reyting | Reyting (yuksek), Oynanan parti/maç (bilgi), Masterpoint (bilgi), İkili yüzde skoru (yuksek), Kategori (açık/kadın/genç…) (bilgi) | yuksek |
| 60 | Bilardo | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Disiplin (bilgi), Genel ortalama (sayı/vuruş) (yuksek), En yüksek seri (yuksek) | yuksek |
| 61 | Dart | isabet | Seri/tur skoru (yuksek), Atış/tur sayısı (bilgi), Oyun türü (501/Cricket…) (bilgi), 3 ok ortalaması (yuksek), Checkout yüzdesi (yuksek), 180 sayısı (yuksek) | yuksek |
| 62 | Powerlifting | olculen | Squat (yuksek), Bench press (yuksek), Deadlift (yuksek), Toplam (yuksek), Classic / Equipped (bilgi), Vücut ağırlığı (bilgi) | yuksek |
| 63 | Parkur | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 64 | Triatlon | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 65 | Dans Sporları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 66 | Halk Oyunları | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 67 | Hava Sporları | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 68 | Kaykay | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 69 | Modern Pentatlon | olculen | Toplam puan (federasyon) (yuksek), Eskrim galibiyeti (yuksek), Yüzme süresi (dusuk), Engel süresi (dusuk), Laser-Run bitiş sırası (dusuk), Binicilik puanı (yuksek) | yuksek |
| 70 | Muay Thai | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Sıklet (bilgi), Müsabaka sayısı (yuksek), Disiplin (bilgi), Kazanma yöntemi (bilgi), Turnuva/şampiyona derecesi (dusuk) | orta |
| 71 | Oryantiring | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 72 | Otomobil Sporları | zaman | Resmî derece (dusuk), Yarış mesafesi (bilgi) | yuksek |
| 73 | Wushu KungFu | hakem | Zorluk puanı (D) (yuksek), Uygulama puanı (E) (yuksek), Toplam puan (yuksek) | orta |
| 74 | Geleneksel Güreşler | musabaka | Galibiyet (yuksek), Mağlubiyet (bilgi), Kategori (sıklet/boy) (bilgi), Müsabaka sayısı (yuksek) | orta |
| 75 | Geleneksel Atlı Sporlar | katilim | Katıldığı etkinlik (yuksek), Belge/sertifika (bilgi) | dusuk |
| 76 | Buz Pateni (Artistik) | hakem | Toplam segment puanı (yuksek), Teknik puan (TES) (yuksek), Program bileşenleri (PCS) (yuksek), Segment (kısa program / serbest) (bilgi), Düşüş sayısı (dusuk) | orta |

## Katalog düzeltmeleri (21 Ara 2026, yapıldı)

- **Buz Hokeyi**: `zaman` → `takim`.
- **Buz Pateni**: ikiye ayrıldı — Sürat (25, `zaman`) ve Artistik (76, `hakem`, TES/PCS).
