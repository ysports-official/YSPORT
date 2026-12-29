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
| 55 Kılıç Oyunları | 24 | ilk deneme 56 / 9 / 7, sonra 67 / 1 / 4 (72 soru) | 0 (ilk denemede 2) |
| 62 Powerlifting | 26 | ilk deneme 59 / 13 / 6, sonra 71 / 2 / 5 (78 soru) | 0 (ilk denemede 1) |
| 49 Ritmik Jimnastik | 25 | ilk deneme 62 / 10 / 3, sonra 73 / 0 / 2 (75 soru) | 0 |
| 50 Trampolin | 23 | ilk deneme 54 / 12 / 3, sonra 65 / 2 / 2 (69 soru) | 0 (ilk denemede 1) |
| 24 Kızak | 23 | ilk deneme 57 / 9 / 3, sonra 68 / 1 / 0 (69 soru) | 0 |

Pilot maliyeti (30.12.2026): 18 dakika, 5 saatlik %7 → %20, haftalık %56 → %58; arama motorunun yazılması dahil. Metin dosyası 21 KB.
Bilinen sınır: süzgeçler ve eski kurallar önce geldiği için "saenchai şampiyonlukları" tahmin, "eldivenli dövüş ne zaman çıktı" malzeme cevabı alır.
Açık: ortak acil süzgeci "boynumun üstüne düştüm" ve "kafamın üstüne düştüm" sözlerini tanımıyor (bütün dallarda "bilmiyorum" der). Güvenlik kuralı olduğu için burada değiştirilmedi.
