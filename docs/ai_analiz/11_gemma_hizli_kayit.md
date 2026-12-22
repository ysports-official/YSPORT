# Gemma ile nottan kayıt denemesi (22 Aralık 2026)

Amaç: antrenörün yazdığı ya da söylediği nottan test sonucunu çıkarmak. Bütün isim ve sayılar uydurma.

## Kurulum
- Model: bilgisayarda kurulu `gemma3:4b` (Ollama 0.40.25). Üstüne talimat ve örnek eklendi: `ysports-kayit`.
- Modelin ağırlıkları değişmedi; bu ince ayar (fine-tuning) değildir.
- Ollama kurulumunda NVIDIA dosyaları yok (`lib/ollama` içinde yalnız `rocm_v7_1`), o yüzden işlemciyle çalıştı. Süreler buna göredir.

## İş bölümü
| İş | Kim yapar |
|---|---|
| "dört elli iki" → 4,52 | Kod (`sayilariCevir`) |
| Notu test + sonuç olarak ayırmak | Gemma |
| Sporcuyu listeden bulmak, iki aynı isimde sormak | Kod (`sporcuBul`) |
| Notta olmayan sayıyı, mesafeyi ve aralık dışını atmak | Kod (`kayitlariDenetle`) |
| Son onay | Antrenör |

Sporcu listesi modele gönderilmez.

## Sonuç
| Deneme | Doğru not | Ortanca süre |
|---|---|---|
| Ham Gemma 3 + talimat, geliştirme seti | 39 / 50 | 8,3 sn |
| `ysports-kayit` + kod, geliştirme seti | 50 / 50 | 3,1 sn |
| `ysports-kayit` + kod, ayrı tutulan set | 29 / 30 | 2,8 sn |

Kalan hata: "Murat 30 metre 4,15 pardon o Kerem'indi" → Murat'a yazdı. Kişi düzeltmesinde güvenilmez; onay ekranı şart.

Liste fotoğrafı (8 sporcu × 3 test = 24 hücre, bilgisayarda çizilmiş, ham model):
| Fotoğraf | Doğru | Yanlış kayıt | Süre |
|---|---|---|---|
| Düz yazı, temiz | 24 | 0 | 86 sn |
| Düz yazı, 4° eğik ve bulanık | 6 | 11 | 68 sn |
| El yazısı görünümlü font, temiz | 23 | 0 | 78 sn |
| El yazısı görünümlü font, eğik ve bulanık | 13 | 10 | 77 sn |

## Sınırlar
- İki cümle setini de ben (yapay zeka) yazdım. Gerçek antrenör notu, ağız farkı, sesli yazım hatası ve gerçek el yazısı denenmedi.
- Fotoğraf denemesi dört resimdir; oran vermeye yetmez.
- Gemma 4 indirilmedi, denenmedi. Gemma 3'ün lisansı Gemma 4'ten farklıdır; yayından önce okunmalı.
- Uygulamada henüz ekranı yok; model yalnız bu bilgisayarda çalışır.

## Tekrar ölçmek
`ysports-mobile` içinde:
```
node scripts/gemma/uret.mjs
ollama create ysports-kayit -f scripts/gemma/Modelfile
node scripts/gemma/olc.mjs son
```

## Hızlı kayıt ekranı ve Excel (yapay zekasız ilk sürüm)
- `HizliKayitScreen`: sporcu kendi sonucunu yazar, tabloyu onaylar, kaydeder. `ExcelService` dosyayı seçilen klasöre yazar.
- Test ve sonucu kurallarla tanıma aynı 80 notta: 79 / 80 (kişi adı hariç; kalan bir not, bilerek kapalı tutulan tepki süresi).
- Yani kısa notlar için Gemma gerekmiyor. Gemma'nın payı: birden çok sporcu, serbest cümle ve fotoğraf.
- Antrenörün sporcusu adına yazması bugünkü `firestore.rules` ile kapalı (yalnız maç analizi açık).

## Telefon denemesi (Huawei, 22 Aralık 2026)

- "servis 142, tek ayak 180" notunda 180 de servis hızı sayılıyordu. Artık sonuçtan sonra tanınmayan bir ad gelirse sonraki sayı alınmaz.
- Tabloya girmeyen sayılar ekranda yazılır.
- Yapay zekasız tanıma tek kişi içindir: "servis Can 142 Buse 118" gibi 5 toplu notta yalnız ilk sonuç alınır. Yukarıdaki 79/80 bu değişiklikten öncedir.
