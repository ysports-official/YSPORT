# Y SPORTS — Video Ölçüm Aracı

Telefonla çekilen videodan sporcu metriği çıkarır. Kod tamamen bize ait;
açık repolar yalnızca **yöntem** için okundu, hiçbir kod kopyalanmadı.

## Kurulum

```bash
pip install -r requirements.txt
```

## Kullanım

```bash
python analyze.py video.mp4                  # genel hareketlilik + sıçrama
python analyze.py video.mp4 --test sinav     # şınav sayımı da ekle
python analyze.py video.mp4 --json out.json
```

Test: `python test_metrics.py` (video gerekmez, sentetik veriyle çalışır)

## Ne ölçer, ne ölçmez

| ✅ Güvenilir (ölçek gerekmez) | ❌ Vaat ETMİYORUZ |
|---|---|
| Aktif kare oranı | Koşu hızı (km/s) |
| Eklem hızı — *gövde boyu/saniye* | Yumruk hızı (m/s) |
| Adım frekansı (Hz) | Kat edilen mesafe (metre) |
| Yön değiştirme sayısı | Vuruş kuvveti (Newton) |
| Tekrar sayısı ve tempo | |
| Sıçrama yüksekliği — **240 fps ile** | |

**Neden:** Tek kameradan ölçek (metre/piksel) belirlenemez — perspektifte
nesne boyutu ve mesafe birbirini götürür. Boy referansı bile ±%4 sistematik
hata verir, üstüne poz gürültüsü biner. Mutlak birim yazarsak sporcu ilk
gerçek ölçümde yakalar.

Gerçek metre gereken durum: sahada **bilinen ölçüde** bir referans olmalı
(saha çizgisi, kale direği, 10 m koni arası). O zaman homografi kurulur ve
mutlak birim dürüstçe verilebilir.

## Sıçrama — kare hızı uyarısı

Formül: **h = g·t²/8**. Tek karelik belirsizliğin bedeli:

| fps | hata |
|---|---|
| 30 | ±4 cm ⚠️ kullanılamaz |
| 60 | ±2 cm |
| 120 | ±1 cm |
| 240 | ±0.5 cm ✅ |

Sporcular arası anlamlı fark 2–3 cm olduğu için 30 fps'te ölçüm anlamsız.
Kod bunu kendisi tespit edip `warning` alanına yazar — sessizce sahte
hassasiyet üretmez.

## Kullanıcıya verilecek çekim talimatı

1. Telefonu **sabitle** (tripod/duvar) — elde sallanırsa hareket metrikleri bozulur
2. Sporcu **tam kadrajda**, baştan ayağa görünsün
3. **Yandan** çek (90°) — açı ölçümleri tek düzlemde doğru çalışır
4. Sıçrama için **yavaş çekim (240 fps)** modunu aç
5. Işık yeterli olsun, arka plan sade olsun

## Yeni ölçüm eklemek

`analyze.py` içindeki `TESTS` sözlüğüne bir satır: üç landmark + iki eşik.
64 spor dalı için ayrı kod yazılmaz — ortak atletik ölçümler bu şekilde
konfigürasyon olarak eklenir.

## Lisans notu

Kullanılan: **MediaPipe (Apache-2.0)**, NumPy (BSD), OpenCV (Apache-2.0).
Kaçınılan: Ultralytics YOLO (AGPL-3.0 — sunucuda çalıştırmak bile kaynak
açma yükümlülüğü doğurur), OpenPose (ticari ücretli), SORT/DeepSORT (GPL-3.0).

## Yapay zeka araçları (güvenli yol)

```bash
python egitim.py olc ../docs/video        # "en iyi an" ölçümleri (ısı korumalı, önbellekli)
python egitim.py egit etiketler.csv       # eğit; kural motorundan iyiyse kaydeder (--deneme: sahte etiket)
python gemma_kayit.py kayit.json "soru"   # Gemma kayıttan okur; uydurma sayı / tahmin cümlesi reddedilir
python takip.py video.mp4 0.42 0.55       # dokun-takip: yüz tanıma yok, sadece kutu konumu → odak_x
python test_ai.py                         # testler (Ollama gerekmez)
```
Kurulum: `py -3.12 -m venv .venv` → `.venv/Scripts/python -m pip install -r requirements.txt`
