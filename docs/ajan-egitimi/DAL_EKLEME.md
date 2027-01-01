# Bir dala ansiklopedi ekleme (Muay Thai, dal 70 örnek alınır)

1. Kaynak: `node scripts/kaynakAl.mjs <depo dışı klasör> ad=url ad=wp:Başlık`. Çıktının tümünü okuma, gerekeni süz.
2. Konular: `src/data/dalAnsiklopedi/<id>.js`, 25-35 konu, `[kimlik, örnek soru, eş söyleyişler, cevap, kaynak, gün]`. Cevap dal adıyla birlikte en çok 70 kelime. Dosyayı `index.js` içine ekle.
3. Denetim: kaynağı yeniden aç, çürütmeye çalış. Tarih, sayı, unvan iki kaynakta yoksa cümleyi çıkar.
4. Sınav: `src/services/dalSinavi/<id>.mjs`. Önce dosyadaki söyleyişlere bakmadan sorular yaz, ilk sonucu not et, sonra düzelt.
5. `node --no-warnings src/services/dalAnsiklopedi.test.mjs` (`DOKUM=1` ayrıntı verir), `dalAjani.test.mjs`, `scripts/yazimDenetle.mjs --ogren`; özel adlar `scripts/yazimOzel.txt` içine.

## Durum
| Dal | Konu | Sınav (doğru / bilmiyorum / yanlış) | Uydurma |
|---|---|---|---|
| 70 Muay Thai | 34 | 183 / 11 / 7 (201 soru; ayarlanmadan önceki yeni sorularda 24 / 7 / 3) | 0 |
| 1 Futbol | 34 | ilk deneme 81 / 16 / 5, düzeltmeden sonra 99 / 3 / 0 (102 soru) | 0 (ilk denemede 2) |
| 43 MMA | 29 | ilk deneme 63 / 16 / 8, düzeltmeden sonra 80 / 3 / 4 (87 soru) | 0 |
| 55 Kılıç Oyunları (2. tur) | 27 | ilk deneme 74 / 5 / 2, sonra 79 / 0 / 2 (81 soru) | tuzakta ilk denemede 1, sonda 0 |
| 62 Powerlifting | 26 | ilk deneme 59 / 13 / 6, sonra 71 / 2 / 5 (78 soru) | 0 (ilk denemede 1) |
| 49 Ritmik Jimnastik | 25 | ilk deneme 62 / 10 / 3, sonra 73 / 0 / 2 (75 soru) | 0 |
| 50 Trampolin (2. tur) | 27 | ilk deneme 74 / 4 / 3, sonra 77 / 1 / 3 (81 soru) | tuzakta 0 |
| 24 Kızak (2. tur) | 27 | ilk deneme 76 / 4 / 1, sonra 79 / 2 / 0 (81 soru) | tuzakta 0; eski tuzak sorusu Humphries artık konu, yerine Friedrich kondu |
| 3 Voleybol | 25 | ilk deneme 63 / 5 / 7, sonra 72 / 0 / 3 (75 soru) | 0 (ilk denemede 1) |
| 15 Taekwondo (2. tur) | 27 | ilk deneme 76 / 1 / 4, sonra 76 / 1 / 4 (81 soru) | tuzakta 0 |
| 2 Basketbol | 29 | ilk deneme 70 / 11 / 6, sonra 81 / 0 / 6 (87 soru) | 0 |
| 5 Boks (2. tur) | 27 | ilk deneme 76 / 3 / 2, sonra 79 / 1 / 1 (81 soru) | tuzakta ilk denemede 1, sonda 0 (biri kalıp söz listesiyle) |
| 16 Karate (2. tur) | 27 | ilk deneme 76 / 3 / 2, sonra 78 / 1 / 2 (81 soru) | tuzakta 0 |
| 6 Güreş (2. tur) | 27 | ilk deneme 73 / 7 / 1, sonra 79 / 1 / 1 (81 soru) | tuzakta 0 |
| 7 Yüzme (2. tur) | 27 | ilk deneme 71 / 8 / 2, sonra 78 / 1 / 2 (81 soru) | tuzakta ilk denemede 1, sonda 0 (kalıp söz listesiyle) |
| 42 Kickboks (2. tur) | 27 | ilk deneme 70 / 9 / 2, sonra 76 / 4 / 1 (81 soru) | tuzakta 0 |
| 31 Atletizm (2. tur) | 27 | ilk deneme 72 / 6 / 3, sonra 79 / 0 / 2 (81 soru) | tuzakta 0 |
| 14 Judo (2. tur) | 27 | ilk deneme 75 / 3 / 3, sonra 79 / 1 / 1 (81 soru) | tuzakta 0 |
| 9 Halter (2. tur) | 27 | ilk deneme 75 / 3 / 3, sonra 78 / 0 / 3 (81 soru) | tuzakta 0 |
| 10 Cimnastik (2. tur) | 27 | ilk deneme 71 / 6 / 1 (78 soru), sonra 79 / 1 / 1 (81 soru) | tuzakta ilk denemede 1, sonda 0 (kalıp söz listesiyle) |
| 4 Tenis (2. tur) | 27 | ilk deneme 70 / 9 / 2, sonra 78 / 1 / 2 (81 soru) | tuzakta ilk denemede 1, sonda 0 (kalıp söz listesiyle) |
| 17 Okçuluk (2. tur) | 27 | ilk deneme 73 / 4 / 4, sonra 79 / 0 / 2 (81 soru) | tuzakta 0 |
| 58 Satranç (2. tur) | 27 | ilk deneme 74 / 4 / 3, sonra 74 / 4 / 3 (81 soru) | tuzakta 0; ilk ölçüm söyleyiş eklendikten sonradır |
| 32 Hentbol (2. tur) | 27 | ilk deneme 67 / 12 / 2, sonra 77 / 3 / 1 (81 soru) | tuzakta ilk denemede 2, sonda 0 (biri kalıp söz listesiyle) |
| 13 Masa Tenisi (2. tur) | 28 | ilk deneme 70 / 11 / 3 (84 soru), sonra 80 / 2 / 2 (84 soru) | tuzakta 0 |
| 12 Badminton (2. tur) | 27 | ilk deneme 65 / 12 / 4, sonra 76 / 2 / 3 (81 soru) | tuzakta ilk denemede 1, sonda 0 |
| 18 Eskrim (2. tur) | 27 | ilk deneme 64 / 10 / 7, sonra 78 / 0 / 3 (81 soru) | 0 |
| 8 Bisiklet (2. tur) | 27 | ilk deneme 71 / 9 / 1, sonra 79 / 1 / 1 (81 soru) | tuzakta ilk denemede 1, sonda 0 |
| 11 Su Topu (2. tur) | 27 | ilk deneme 65 / 13 / 3, sonra 80 / 0 / 1 (81 soru) | 1 (sarı taksi → kart; söyleyiş düzeltildi) |
| 22 Kayak (2. tur) | 27 | ilk deneme 71 / 8 / 2, sonra 79 / 1 / 1 (81 soru) | 0 |
| 23 Snowboard (2. tur) | 27 | ilk deneme 67 / 7 / 7, sonra 77 / 2 / 2 (81 soru) | tuzakta ilk denemede 5, sonda 0 (kalıp söz listesiyle) |
| 25 Buz Pateni (Sürat) (2. tur) | 27 | ilk deneme 67 / 12 / 2, sonra 79 / 1 / 1 (81 soru) | tuzakta ilk denemede 1, sonda 0 |
| 76 Buz Pateni (Artistik) (2. tur) | 27 | ilk deneme 67 / 10 / 4, sonra 77 / 2 / 2 (81 soru) | 0 |
| 26 Buz Hokeyi (2. tur) | 27 | ilk deneme 68 / 11 / 2, sonra 79 / 1 / 1 (81 soru) | tuzakta ilk denemede 2, sonda 0 |
| 37 Curling (2. tur) | 27 | ilk deneme (yeni sorularla) 68 / 9 / 4, sonra 76 / 2 / 3 (81 soru) | 1 (yanan ev → yanan taş; "ev" sözü aramaya eklendi) |
| 38 Biatlon (2. tur) | 27 | ilk deneme 68 / 11 / 2, sonra 76 / 4 / 1 (81 soru) | tuzakta ilk denemede 1, sonda 0 |
| 27 Kürek (2. tur) | 27 | ilk deneme 68 / 9 / 4, sonra 74 / 3 / 4 (81 soru) | 2 (kar küreği, kıyı emniyeti; söyleyiş ve arama kuralı düzeltildi) |
| 30 Yelken (2. tur) | 27 | ilk deneme 69 / 10 / 2, sonra 78 / 1 / 2 (81 soru) | 0 |
| 45 Dağ Bisikleti (2. tur) | 27 | ilk deneme 69 / 10 / 2, sonra 75 / 4 / 2 (81 soru) | tuzakta ilk denemede 2, sonda 0 |
| 44 Tırmanma (2. tur) | 28 | ilk deneme 76 / 6 / 2, sonra 82 / 1 / 1 (84 soru) | 0 |
| 46 Kano (2. tur) | 27 | ilk deneme 72 / 4 / 5, sonra 78 / 1 / 2 (81 soru) | 0 |
| 36 Ragbi (2. tur) | 27 | ilk deneme 69 / 10 / 2, sonra 79 / 1 / 1 (81 soru) | 0 |
| 33 Hokey (2. tur) | 27 | ilk deneme 69 / 10 / 2, sonra 79 / 1 / 1 (81 soru) | 2 (kendi kendine konuşmak → kendine pas, bando → bandy; düzeltildi) |
| 34 Kriket (2. tur) | 27 | ilk deneme 70 / 10 / 1, sonra 80 / 0 / 1 (81 soru) | 0 |
| 35 Frizbi (2. tur) | 27 | ilk deneme 70 / 8 / 3, sonra 79 / 0 / 2 (81 soru) | 2 (adım sayar → adım, uçak nasıl uçar → uçuş; düzeltildi) |
| 69 Modern Pentatlon (2. tur) | 27 | ikinci deneme 70 / 5 / 6, sonra 78 / 0 / 3 (81 soru) | 2 (bayrak asmak → bayrak yarışı, ülke yönetimi → birlik; düzeltildi) |
| 64 Triatlon (2. tur) | 27 | ilk deneme 69 / 9 / 3, sonra 80 / 0 / 1 (81 soru) | 0 |
| 19 Bowling (2. tur) | 27 | ilk deneme 75 / 3 / 3, sonra 79 / 0 / 2 (81 soru) | 2 (mum yakmak → mum lobut, mısır patlatmak → Mısır; düzeltildi) |
| 28 Sörf (2. tur) | 27 | ilk deneme 79 / 1 / 1, sonra 80 / 0 / 1 (81 soru) | 2 (dalga geçme → tüp dalga, ayakkabı bağı → ayak bağı; düzeltildi) |
| 20 Golf (2. tur) | 27 | ilk deneme 73 / 6 / 2, sonra 79 / 1 / 1 (81 soru) | 1 (ikinci el → mulligan; söyleyiş düzeltildi) |
| 21 Binicilik (2. tur) | 27 | ilk deneme 70 / 10 / 1, sonra 79 / 2 / 0 (81 soru) | tuzakta ilk denemede 2, sonda 0 |
| 40 Serbest Güreş (2. tur) | 27 | ilk deneme 71 / 6 / 4, sonra 77 / 2 / 2 (81 soru) | tuzakta ilk denemede 2, sonda 0 |
| 41 Grekoromen Güreş (2. tur) | 27 | ilk deneme 65 / 12 / 4, sonra 75 / 2 / 4 (81 soru) | 0 |
| 29 Dalış (2. tur) | 27 | ilk deneme 74 / 4 / 3, sonra 78 / 0 / 3 (81 soru) | 0 |
| 53 Atıcılık (2. tur) | 27 | ilk deneme 76 / 4 / 1, sonra 80 / 0 / 1 (81 soru) | 1 (su kupası → dünya kupası; düzeltildi) |
| 60 Bilardo (2. tur) | 27 | ilk deneme 73 / 5 / 3, sonra 81 / 0 / 0 (81 soru) | 0 |
| 61 Dart (2. tur) | 27 | ilk deneme 75 / 3 / 3, sonra 80 / 0 / 1 (81 soru) | 0 |
| 63 Parkur (2. tur) | 27 | ilk deneme 74 / 4 / 3, sonra 78 / 0 / 3 (81 soru) | 0 |
| 68 Kaykay (2. tur) | 27 | ilk deneme 72 / 9 / 0, sonra 76 / 5 / 0 (81 soru) | 0 |
| 71 Oryantiring (2. tur) | 25 | ilk deneme 67 / 5 / 3, sonra 71 / 2 / 2 (75 soru) | 1 (yönetmen → IOF; söyleyiş düzeltildi) |
| 72 Otomobil Sporları (2. tur) | 26 | ilk deneme 72 / 6 / 0, sonra 78 / 0 / 0 (78 soru) | 0 |
| 73 Wushu KungFu (2. tur) | 26 | ilk deneme 75 / 2 / 1, sonra 77 / 1 / 0 (78 soru) | 0 |
| 74 Geleneksel Güreşler (2. tur) | 26 | ilk deneme 70 / 3 / 5, sonra 78 / 0 / 0 (78 soru) | 0 |
| 75 Geleneksel Atlı Sporlar (2. tur) | 26 | ilk deneme 72 / 3 / 3, sonra 77 / 0 / 1 (78 soru) | 1 (kazak örmek → kız kuu; söyleyiş düzeltildi) |
| 39 Vücut Geliştirme (2. tur) | 27 | ilk deneme 68 / 12 / 1, sonra 75 / 5 / 1 (81 soru) | 0 (ilk denemede 2) |
| 47 Olta Balıkçılığı (2. tur) | 26 | ilk deneme 72 / 3 / 3, sonra 76 / 2 / 0 (78 soru) | 0 |
| 48 Açık Su Yüzme (2. tur) | 26 | ilk deneme 73 / 3 / 2, sonra 78 / 0 / 0 (78 soru) | 0 |
| 51 Yürüyüş (2. tur) | 26 | ilk deneme 71 / 2 / 5, sonra 78 / 0 / 0 (78 soru) | 1 (topuklu ayakkabı → yürüyüş kuralı; söyleyiş düzeltildi) |
| 52 Kros (2. tur) | 26 | ilk deneme 72 / 5 / 1, sonra 78 / 0 / 0 (78 soru) | 0 |
| 54 Köy Oyunları (2. tur) | 26 | ilk deneme 76 / 1 / 1, sonra 78 / 0 / 0 (78 soru) | 0 |
| 56 Gösteri Sporları (2. tur) | 26 | ilk deneme 74 / 2 / 2, sonra 78 / 0 / 0 (78 soru) | 1 (ağaç dalı → slackline; söyleyiş düzeltildi) |
| 57 E-Spor (2. tur) | 27 | ilk deneme 78 / 2 / 1, sonra 81 / 0 / 0 (81 soru) | 1 (su kupası → E-Spor Dünya Kupası; söyleyiş düzeltildi) |
| 59 Briç (2. tur) | 26 | ilk deneme 77 / 1 / 0, sonra 78 / 0 / 0 (78 soru) | 1 (uyku düzeni; söyleyiş düzeltildi) |
| 65 Dans Sporları (2. tur) | 26 | ilk deneme 74 / 2 / 2, sonra 78 / 0 / 0 (78 soru) | 0 |
| 66 Halk Oyunları (2. tur) | 26 | ilk deneme 75 / 1 / 2, sonra 78 / 0 / 0 (78 soru) | 3 (zurna dürüm düzeltildi; "semaver" → semah ve "kız isimleri" → kız horonu AÇIK, tuzak sorusu değiştirildi) |
| 67 Hava Sporları (2. tur) | 27 | ilk deneme 61 / 16 / 4, sonra 73 / 6 / 2 (81 soru) | 0 (ilk denemede 2) |

Pilot maliyeti (30.12.2026): 18 dakika, 5 saatlik %7 → %20, haftalık %56 → %58; arama motorunun yazılması dahil. Metin dosyası 21 KB.
Bilinen sınır: süzgeçler ve eski kurallar önce geldiği için "saenchai şampiyonlukları" tahmin, "eldivenli dövüş ne zaman çıktı" malzeme cevabı alır.
Açık: ortak acil süzgeci "boynumun üstüne düştüm" ve "kafamın üstüne düştüm" sözlerini tanımıyor (bütün dallarda "bilmiyorum" der). Güvenlik kuralı olduğu için burada değiştirilmedi.

## Sonuç (30.12.2026)
76 dalın hepsinde ansiklopedi var: 1264 konu, 681 KB kaynak metin.
Kalıcı sınav toplamı: 3891 soru, 3713 doğru (%95), 73 bilmiyorum, 105 yanlış konu, tuzak sorularda 0 uydurma. Sayılar, eksik söyleyişler eklendikten sonraki sonuçtur; ilk deneme sonuçları tabloda.
Sınır: soruları da cevapları da aynı ajan yazdı; gerçek sporcu soruları ve telefonda deneme henüz yok. İlk dallarda 25-34, sonrakilerde 12-14 konu var.

## Kaynak düzeltmesi (01.01.2027)
Kaynağı "genel bilgi" yazan 33 konunun 30'u açılan sayfalarla karşılaştırıldı ve metni düzeltildi; kaynakta bulunmayan cümleler çıkarıldı.
Kaynağı hâlâ "genel bilgi" olan 3 konu olgu değil öğüttür: gr_slogan, gr_kaptan, es_kayit.
Arama: "semaver" artık semahı, "kız isimleri" kız horonunu açmaz; "ev", "1x", "2x", "4x" sözleri aranır.
Arama (ikinci düzeltme): kökten sonrası f, h, j ya da v içeriyorsa iki söz ayrı sayılır (bandy / bandaj, semah / semaver); "samba" artık "şampiyon" sanılmaz.
Öneri: cevap verecek kadar emin olunmayan soruda `dalArama.js` içindeki `oner` konuları yeniden sıralar (eş anlamlı sözler, cevap metni, başka dallardaki aynı sonekli konuların sözleri, harf dörtlüleri). Cevabı açmaz; ilk konu açıkça öndeyse (güç ≥ 3, fark ≥ 1,5) "Tam emin değilim. Bunu mu sordun?" der, kural cevabının altına da aynı konuyu ekler. Dalların yarısıyla ayarlanıp öteki yarısında sınandı: ilk sıra %53 → %70. Elle yazılmış, hiç görülmemiş 84 soruda doğru konuyu gösterme 51 → 63. Zayıf yan: ilgisiz 24 sorunun 4'üne öneri çıkıyor (eskiden 0). Yeni konuda sonek (`_dusme`, `_malzeme`, `_genc` …) öteki dallarla aynı olsun ki ortak sözler işe yarasın.

## Üçüncü tur: her dalda sorulan sorular (01.01.2027)

- `src/data/ortakBilgi.js`: cevabı her dalda aynı olan 30 konu (kimlik `ort_`). Dalın kendi kuralı ya da açıkça uyan konusu önce gelir. Sınavı `ortakBilgi.test.mjs`.
- `src/data/dalTemel.js`: dala özgü iki soru, alan ölçüsü (`tml_alan`) ve kaç kişi, ne kadar sürer, nasıl kazanılır (`tml_oyun`). Kaynakta görülmeyen boş bırakılır. Sınavı `dalTemel.test.mjs`.
- `dalAjani.js` içindeki `YOL`: "ne zaman icat edildi", "en büyük yarışma hangisi", "ilginç bilgiler" gibi kısa soruları dalın var olan konusuna götürür.
- `cevapAjani.js` içindeki `TIBBI`: "nefes alamıyorum", "kanama durmuyor" gibi beklemeyen durumlarda 112 söylenir. Önceden ajan bunlara "bilmiyorum" diyordu.
- Hâlâ cevapsız: hakem işaretleri, dünya rekorları (sık değişir), çalışan kaslar, en genç şampiyon; bazı dallarda alan ölçüsü, taktik ve terimler.
- Yeni konu eski konuyla aynı soruyu doğru cevaplayınca dal sınavı bunu "yanlış" sayar; yanlış sayısındaki artışın bir bölümü budur.
