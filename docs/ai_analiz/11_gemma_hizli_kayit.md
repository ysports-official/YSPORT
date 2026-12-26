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

## İkinci tur (22 Aralık 2026)

Yeni 60 not: `zor` (ayar yaparken bakıldı) ve `zorson` (en sona saklandı, bir kez ölçüldü).

| Set | Önceki sürüm | Yeni sürüm |
|---|---|---|
| `zorson` (saklı) | 24 / 30 | **28 / 30** |
| `zor` (ayar) | 24 / 30 | 27 / 30, sonra çift kayıt düzeltildi, yeniden ölçülmedi |
| `son` | 29 / 30 | 30 / 30 (artık saklı sayılmaz) |
| `gelistirme` | 50 / 50 | 50 / 50 |

Ne değişti:
- Test adını kod işaretler (`testleriIsaretle`): "Ali 30 metre 4,52" modele "Ali sprint_30 4,52" gider. Model notta geçmeyen testi seçemez.
- 5 örnek eklendi (takım listesi, kişi düzeltmesi). Yalnız talimat ve örnek eklemek 25/30'da kaldı.
- Model ağırlıkları yine değişmedi. Ortanca süre 2,6 sn (işlemci).

Kalan hatalar kişi düzeltmesinde: "Kaan smaç 104, yok o Poyraz" ve "Berk'inki 3,18 olacak". Onay ekranı şart.
Sınır: iki yeni seti de aynı yapay zeka, benzer kalıplarla yazdı; gerçek antrenör notunda oran daha düşük çıkabilir.
Eski düzeni ölçmek: `node scripts/gemma/olc.mjs zorson <model> --isaretsiz`.

## Takım kaydı (antrenör ekranı, 22 Aralık 2026)

- Kulüp paneli → "Takım sonuçlarını gir"; il temsilcisi paneli → "Test sonuçlarını gir". `HizliKayitScreen` aynı ekran, `onayTur` ile açılır.
- Yapay zeka yok (`takimNotu.js`): isimler kadrodan, testler kurallarla tanınır. Not telefondan dışarı çıkmaz.
- Aynı adlı iki sporcu, listede olmayan ad ya da adsız sonuç: satır "Kim? Seç" olur, seçilmeden kaydedilmez.
- Ölçüm: eski 140 notta 139 (kod bunlara bakılarak ayarlandı); ilk kez görülen `takim_sinav.json` 29 / 30, hata düzeltildikten sonra 30 / 30. 170 notta yanlış kişiye yazılan sonuç yok. Notların hepsi uydurma.
- Aynı `zorson` setinde Gemma 28 / 30, kurallar 30 / 30; ama kurallar bu set görülerek ayarlandı, doğrudan karşılaştırma değildir.
- Kural: kurum yalnız kendi sporcusuna, yalnız elle girilmiş `saha_testi` yazar; sonradan değiştiremez. Sporcu silebilir, değiştiremez. **`firestore.rules` yayınlanmadan kaydetme çalışmaz.**

## Üçüncü tur (23 Aralık 2026)

Yeni 60 not, mesaj ve konuşma diliyle: `saha` (ayar yaparken bakıldı) ve `sahason` (saklı).

| Set | Kurallar | Gemma, 2. tur | Gemma, 7 yeni örnekle |
|---|---|---|---|
| `saha` | ilk ölçüm 20 / 30, düzeltmeden sonra 30 / 30 | 22 / 30 | 26 / 30 (ayar seti) |
| `sahason` (saklı) | **30 / 30** | 26 / 30 | 27 / 30 |
| `zorson` | 30 / 30 | 28 / 30 (2. tur ölçümü) | 26 / 30 |

- **Yeni örnekler geri alındı:** saklı iki sette toplam 54'ten 53'e indi, yani kazanç yok. Talimat ve örnekle gidilecek yol bitti; sonraki adım gerçek notlarla ağırlık eğitimidir.
- **Yayındaki kurallarda hata bulundu ve düzeltildi:** birim kelimesiyle başlayan ad sonucu kesiyordu ("4,82 Kerem" → 4, çünkü "kere"). Yasin, Yasemin, Güneş de aynı durumdaydı.
- Kurallara eklenenler: satır satır liste, "1)" sıra numarası, "Mert:44", "Mert=44", "karıştırdım o Yiğit'in", "48 yap", "sil", "ters yazdım", "geçen ay 41, bugün 45", "elifsu".
- **Kural ile Gemma aynı tabloyu verdiğinde** 53 notun 53'ü doğruydu; Gemma'nın 7 hatasının hepsinde ikisi farklıydı (deneme modeliyle, `sahason` + `zorson`). Gemma en çok ikinci göz olarak işe yarar.
- Kurallar bütün setlerde 229 / 230. Kalan not ("geçen ay 47, bugün 49") bilerek farklı: kayıt bugünün tarihiyle yazıldığı için eski sonuç alınmaz.
- Sınır: notları da kuralları da aynı yapay zeka yazdı; saklı setin kalıpları ilk setinkine benziyor. 30 / 30, gerçek antrenör notunda aynı oranı göstermez.
- Kuralları ölçmek: `node scripts/gemma/kural.mjs sahason`.
