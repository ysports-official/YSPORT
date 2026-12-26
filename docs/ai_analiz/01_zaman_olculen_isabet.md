# Y SPORTS — Video ile AI Analiz Fizibilitesi
## Küme 1: "zaman" (15 dal) + "olculen" (2 dal) + "isabet" (6 dal) = 23 dal

Sürüm: 1.0 · Tarih: 2026-08-05 · Kaynak katalog: `data/sports_catalog.json` (v1.0, 64 dal)
Bağlam: React Native / Expo, Firebase **Spark (ücretsiz)**, **sunucu yok**, tüm işlem **cihaz üstünde**.
İlke: **"Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."**

---

## 0. Önce anlaşılması gereken 6 gerçek

Bu bölüm okunmadan aşağıdaki tablolar yanlış yorumlanır.

### 0.1 Ölçek problemi (değişmez)
Tek kameradan **mutlak birim (m, m/s, N, kg) çıkarılamaz.** Görüntüdeki bir nesnenin piksel
boyutu, `gerçek boyut × odak uzunluğu / mesafe` ile orantılıdır. Mesafe ve odak uzunluğu
bilinmiyorsa bu denklemin iki bilinmeyeni vardır ve çözülemez. Katalogdaki `yasak_alanlar`
(`kosu_hizi_kmh`, `mesafe_m_video`, `vurus_kuvveti_n`, `yetenek_tahmini`, `yumruk_hizi_ms`)
tam olarak bu yüzden yasaktır ve **bu belge o yasağı hiçbir yerde delmez.**

### 0.2 Ama ölçeksiz metrikler zaten en değerlileri
Ölçek gerektirmeyen ve tek kameradan **güvenilir** çıkan metrik sınıfları:

| sınıf | örnek | neden ölçek gerekmez |
|---|---|---|
| **Frekans / tempo** | kulaç/dk, adım/sn, pedal devir/dk, kürek darbe/dk | zaman ekseninden çıkar, mekânsal ölçek gerekmez |
| **Zamanlama / faz oranı** | golf 3:1 tempo, çekiş/dönüş süre oranı, klikır–bırakma gecikmesi | saf zaman |
| **Eklem açısı** | diz, dirsek, gövde açısı | açı ölçeğe göre **değişmez** (kameraya dik düzlemde) |
| **Simetri** | sol/sağ kulaç süresi farkı, adım süresi asimetrisi | oran, birimsiz |
| **Tekrar sayısı** | kulaç sayısı, atış sayısı, tekrar (rep) sayısı | sayım |
| **Yörünge BİÇİMİ** | bar yolu "S" mi düz mü, nişan izi sarmalı | şeklin normalize edilmiş hali |
| **Stabilite / salınım** | nişan alma sırasında salınım, duruş titremesi | **gövde boyuna normalize** edilerek birimsizleştirilir |

Kataloğun 3. katmanı (`video_olcum`) bunu zaten doğru kurmuş: birim **"gövde boyu/sn"** ve
**"gövde boyu²"**. Bu birimsizleştirme doğru mühendislik kararıdır — koru.

### 0.3 Meşru ölçek kurma yolları (sadece bazı dallarda var)
Görüntüde **boyutu standartla sabit** bir nesne varsa ölçek kurulabilir. Bu **ayrı ve açık**
şekilde işaretlenmelidir; "kameradan ölçtük" denemez, "şu referansa göre kalibre ettik" denir.

| referans | gerçek boyut | hangi dallarda | güven |
|---|---|---|---|
| Olimpik disk (plaka) çapı | **450 mm** (IWF 25/20/15/10 kg diskler) | Halter, Powerlifting | **yüksek** — sektör standardı, ticari uygulamalar bunu kullanıyor |
| Halter barı uzunluğu / kol aralığı | erkek 2200 mm, kadın 2010 mm | Halter, Powerlifting | yüksek |
| Havuz uzunluğu / kulvar genişliği | 25 m / 50 m, kulvar 2,50 m | Yüzme | yüksek (sabit kamera + havuz kenarı görünüyorsa) |
| Sırtüstü bayrak mesafesi | duvardan 5 m | Yüzme | orta |
| Okçuluk hedef yüzü çapı | 122 cm / 80 cm / 60 cm, altın halka 12,2 cm | Okçuluk | **yüksek** — düz, kameraya dik yüzey |
| Dart tahtası | dış çift halka çapı 340 mm, tahta çapı 451 mm, oche 2,37 m | Dart | **yüksek** |
| Bilardo topu / masa | top 57,2 mm (pool 57,15), masa 2,84 × 1,42 m | Bilardo | **çok yüksek** — düz masa = tam homografi kurulabilir |
| Bowling korsanı (lane) genişliği | 1,0566 m (41,5 inç), 39 tahta | Bowling | yüksek |
| Golf topu çapı | 42,67 mm (min) | Golf | orta — küçük, 30 fps'te bulanıklaşır |
| Atletizm pisti kulvar genişliği | 1,22 m; engel yüksekliği 0,914 / 0,762 m | Atletizm | yüksek |
| Bisiklet tekerlek/jant çapı | 622 mm jant (700C), krank 170–175 mm | Bisiklet, Dağ Bisikleti, Triatlon | orta (kadraj yandan olmalı) |
| Sporcunun **ölçülmüş** boyu | uygulamaya girilen cm | hepsi (yedek plan) | **düşük–orta** — sadece kameraya dik durduğunda, tek karede kalibre |

**Kritik uyarı:** Ölçek yalnızca referans nesnenin bulunduğu **düzlem** için geçerlidir. O
düzlemden 1 m öne/arkaya çıkan hareket sistematik hata üretir. Bu yüzden ölçekli metrik
yalnızca **düzlemsel (2D, kameraya dik) hareketlerde** verilebilir: bar yolu (dikey düzlem),
bilardo (masa düzlemi), dart/okçuluk (hedef düzlemi). Koşu hızı **bu istisnaya girmez** ve
yasak kalır.

### 0.4 Kare hızı (fps) gerçeği
- 30 fps → kare başına 33 ms. Bir sıçramanın havada kalış süresinde ±4 cm hata (katalog
  bunu zaten yazmış, doğru).
- Yürüyüş (race walking) yasal/yasak ayrımı **0,033 s altındaki uçuş sürelerini** gerektirir →
  30 fps ile **fiziken imkânsız**, 120–240 fps şart (bkz. Kaynak [8], [9]).
- iPhone 120 fps'te ortalama sapma **+0,008 s**, 240 fps'te **+0,004 s** (Kaynak [7]) —
  yani **kronometre otomasyonu için modern telefon yeterlidir.**
- Android tarafında 120/240 fps her cihazda yok; **cihaz yetenek kontrolü zorunlu.**
- **Rolling shutter**: hızlı yatay hareket eğrilir. Bar yolu ve dart uçuşunda hata kaynağı.

### 0.5 Mimari sonucu: video **yüklenmez**
Firebase Spark'ta video depolama/işleme yapılamaz (Cloud Storage'ın Spark'ta kullanılabilirliği
**doğrulanmadı** — Ekim 2024 sonrası yeni projelerde Blaze isteniyor olabilir). Doğru mimari
zaten bu değil:

```
[telefon] video çek → cihazda poz kestirimi → metrik JSON (2–20 KB)
                    → Firestore'a SADECE JSON yaz. Video telefonda kalır.
```
Bu hem **maliyeti sıfırlar**, hem **KVKK/veli onayı** yükünü düşürür (çocuk videosu
sunucuya çıkmaz), hem de ölçeklenir. **Video hiçbir koşulda buluta gönderilmemeli.**

### 0.6 Lisans tuzağı (kırmızı çizgi)
**Ultralytics YOLO (v5/v8/v11) = AGPL-3.0.** Ağ üzerinden erişilen bir hizmette bile
kaynak açtırır. **KULLANILAMAZ.** Aynı şey `ultralytics` paketinin ürettiği ağırlıklar için
de geçerli sayılmalıdır. Alternatifler §2'de.

---

## 1. Dal bazında fizibilite tabloları

Zorluk: **1 = bugün yapılır** … **5 = araştırma projesi.**
"Ö" = ölçek gerektiren, ayrı işaretli metrik.

### 1.A Aile: `zaman` (15 dal) — derece saniye, düşük iyi

Bu ailenin **ortak fırsatı: kronometre otomasyonu.** Ortak tuzağı: hız/mesafe yasak.

| dal | kameradan ÖLÇÜLEBİLİR | ÖLÇÜLEMEZ | gereken referans/ölçek | zorluk |
|---|---|---|---|---|
| **Yüzme** | kulaç frekansı (kulaç/dk), kulaç sayısı/uzunluk, sol-sağ kulaç süre simetrisi, dirsek açısı (yüksek dirsek), nefes tarafı dengesi, dönüş (tumble turn) süresi, çıkış/dalış tepki süresi, su altı faz süresi | m/s hız, kulaç uzunluğu (m), itki kuvveti, kulvar içi mesafe | **Ö:** havuz 25/50 m + kulvar 2,5 m + 5 m sırtüstü bayrağı → "kulaç/25 m" ve segment süresi verilebilir | 3 (su yüzeyi yansıması + su altı gövde kaybı ana sorun) |
| **Açık Su Yüzme** | kulaç frekansı, simetri, baş kaldırma (sighting) sıklığı | derece, mesafe, hız, akıntı etkisi | **hiçbir sabit referans yok** — ölçek imkânsız | 4 (kamera dengesiz, sporcu uzak) |
| **Atletizm (koşu)** | adım frekansı (Hz), uçuş/temas süre oranı, adım süresi asimetrisi, gövde eğim açısı, diz kaldırma açısı, kol salınım açısı, dikey salınım (gövde boyuna normalize), **çıkış tepki süresi**, **otomatik kronometre (start–finish)** | koşu hızı km/h (**YASAK**), adım uzunluğu m, mesafe, güç | **Ö:** kulvar 1,22 m / engel yüksekliği ile adım uzunluğu **sadece kameraya dik düzlemde**; hız yine verilmez | **2** — en olgun alan |
| **Atletizm (atlama/atma)** | kalkış açısı, son adım hazırlığı, gövde açısı, faz süreleri, sıçrama havada kalış süresi | mesafe (m), yükseklik (m) — resmî ölçüm gerekir | **Ö:** engel/çıta yüksekliği bilinirse dikey ölçek | 3 |
| **Yürüyüş** | adım frekansı, **temas kaybı (uçuş) süresi** → kural ihlali göstergesi, ön diz düzlüğü (dizin düz olma açısı), kalça düşüşü | derece, hız, mesafe | 120–240 fps **şart** (<0,033 s uçuş görünmez); ölçek gerekmez (açı + zaman) | **2–3** — literatürde telefon kamerasıyla yapılmış çalışma var (Kaynak [9]) |
| **Kros** | adım frekansı, gövde açısı, yokuş yukarı/aşağı form değişimi, yorulmayla frekans düşüşü (aynı video içinde) | hız, mesafe, eğim yüzdesi | zemin standart olmadığı için **ölçek yok** | 3 |
| **Bisiklet (yol/pist)** | pedal kadansı (devir/dk), diz açısı (min/maks), kalça-diz-ayak bileği açı serisi, gövde açısı, diz sağa-sola sapması (frontal), sol-sağ pedal simetrisi | hız, güç (W), mesafe, kalp atışı | kadans/açı için **ölçek gerekmez**; **Ö:** krank 170 mm ile ekstremite ölçeği | **2** (sabit trainer/rulo üzerinde 1) |
| **Dağ Bisikleti** | kadans (kısmen), gövde/kol açısı, iniş duruşu, sıçrama havada kalış süresi | hız, mesafe, eğim, atlayış yüksekliği (m) | referans yok | 4 (kamera hareketli, arka plan karmaşık) |
| **Triatlon** | üç disiplinin kendi metrikleri (yukarı bkz.), **geçiş (T1/T2) süresi** — video ile çok kolay | toplam derece, mesafe, hız | geçiş süresi için ölçek gerekmez | 3 (üç ayrı işlem hattı) |
| **Kürek** | darbe frekansı (strok/dk), çekiş/dönüş süre oranı (rhythm ratio), catch/finish gövde açısı, diz açı serisi, bacak-gövde-kol sıralaması (sequencing hatası), sol-sağ simetri | tekne hızı, uygulanan kuvvet, split (500 m) | **ergometre üzerinde ölçek gerekmez**; teknede referans yok | **2 (ergometre) / 4 (tekne)** |
| **Kano** | darbe frekansı, gövde rotasyon açısı, kulaç simetrisi, faz oranı | hız, mesafe, kuvvet | referans yok | 3 |
| **Buz Pateni (hız)** | adım/itiş frekansı, çömelme (diz-kalça) açısı, gövde açısı, sol-sağ itiş simetrisi, viraj duruşu, **otomatik kronometre** | hız, mesafe, kayma uzunluğu | **Ö:** pist çizgileri/işaretleri (standart) | 3 |
| **Buz Hokeyi** | patinaj adım frekansı, çömelme açısı, yön değiştirme sayısı, aktiflik oranı | hız, mesafe kat edilen, şut hızı | **UYARI (katalog):** bireysel istatistik takım gücüne bağımlı — video metriği **kişisel gelişim** dışında kullanılmamalı | 4 |
| **Kayak** | gövde/diz açısı, dönüş (turn) frekansı, dönüşler arası ritim tutarlılığı, duruş simetrisi | hız, mesafe, eğim, derece | referans yok; kar parlaması + hız → hareket bulanıklığı | 4 |
| **Kızak** | aerodinamik duruş açısı, baş pozisyonu, çıkış itiş frekansı | hız, ivme, derece | referans yok | **5** — sporcu neredeyse hareketsiz + çok hızlı geçiş |
| **Biatlon** | koşu adım frekansı + **atış fazı**: nişan alma süresi, atışlar arası ritim, nişan sırasında gövde salınımı (normalize), poligonda toplam süre | hız, mesafe, isabet (hedef video dışında) | atış için ölçek gerekmez (salınım normalize) | 3 |

### 1.B Aile: `olculen` (2 dal) — kg, yüksek iyi

Bu ailenin **süper gücü**: diskin çapı standart → **meşru ölçek var** → ticari uygulamalar
(Qwik VBT, WL Analysis, RepSpeed, Barbell Tracker) bunu zaten yapıyor (Kaynak [2]).

| dal | kameradan ÖLÇÜLEBİLİR | ÖLÇÜLEMEZ | gereken referans/ölçek | zorluk |
|---|---|---|---|---|
| **Halter** | **bar yolu (yörünge biçimi)**, yatay sapma, ilk çekiş/geçiş/çekme faz süreleri, diz–kalça–omuz açı serisi, kalça açılma zamanlaması, yakalama (catch) derinliği, tekrar sayısı, sağ-sol bar eğimi (asimetri), **Ö: bar dikey yer değiştirme (cm) ve ortalama/tepe bar hızı (m/s)** | kaldırılan **ağırlık** (kg) — video kg'ı okuyamaz (disk rengi ipucu verir ama **güvenilmez**), üretilen kuvvet (N), güç (W) doğrudan | **Ö:** disk çapı **450 mm** kalibrasyonu; kamera bara **dik** ve sabit (tripod) olmalı | **1–2** — en kolay ve en olgun dal |
| **Powerlifting** | squat derinliği (kalça-diz açı ilişkisi → "paralel altı" kuralı), bar yolu, bench'te bar duraklama süresi, deadlift kalça-omuz kalkış sırası, sıkışma (sticking point) konumu, tekrar sayısı, sağ-sol asimetri, **Ö: bar dikey mesafe + hız** | ağırlık (kg), 1RM, kuvvet (N) | aynı: disk çapı 450 mm | **1–2** |

> **Not:** Halter/Powerlifting'de "hız kaydı" verilecekse bu **VBT (velocity based training)**
> literatürünün standart pratiğidir ve `yasak_alanlar` listesindeki koşu hızı yasağıyla
> çelişmez — çünkü **ölçek referans nesneden geliyor, tahmin edilmiyor.** Yine de UI'da
> "disk çapı kalibrasyonuyla hesaplandı" ibaresi zorunlu tutulmalı.

### 1.C Aile: `isabet` (6 dal) — skor, yüksek iyi

Ortak gerçek: **skorun kendisi video ile okunmamalı** (hedef üzerinden okuma güvenilmez ve
kural gereği resmî sonuç 1. katmandır). Videonun katkısı **tekniğin tutarlılığı**dır.

| dal | kameradan ÖLÇÜLEBİLİR | ÖLÇÜLEMEZ | gereken referans/ölçek | zorluk |
|---|---|---|---|---|
| **Okçuluk** | duruş salınımı (nişan alırken gövde/yay ucu hareketi, gövde boyuna normalize), çekiş süresi, **klikır → bırakma gecikmesi (s)**, bırakma sonrası takip (follow-through) yönü ve süresi, omuz hattı açısı, atışlar arası **tekrarlanabilirlik** (aynı duruşu kurabilme) | isabet skoru, ok hızı, yay çekiş kuvveti (lbs/N), rüzgâr etkisi | salınım için ölçek gerekmez; **Ö:** hedef yüzü çapı (122/80/60 cm) ile nişan izi mm cinsine çevrilebilir (kamera hedefe dik ise) | **2** — literatürde en net desteklenen metrikler (Kaynak [3]) |
| **Atıcılık** | silah/kol salınımı (normalize), nişan alma süresi, tetik öncesi son 1 sn stabilitesi, atış sonrası geri tepme toparlanma süresi, atış ritmi (atışlar arası süre dağılımı), duruş açıları | isabet skoru, mermi hızı, nişan izinin gerçek hedefteki konumu (SCATT/optoelektronik gerekir) | **Ö:** hedef kartı boyutu; SCATT eşdeğeri **video ile elde edilemez** — bu açıkça yazılmalı | 3 |
| **Golf** | **tempo oranı (backswing:downswing ≈ 3:1)**, salınım faz süreleri (address/top/impact), omuz-kalça dönüş farkı (X-factor benzeri, 2D yaklaşık), baş sabitliği (normalize kayma), duruş açısı, salınım tutarlılığı (tekrarlar arası varyans) | top hızı, mesafe (yarda), spin, launch açısı, klüp hızı | tempo/açı için ölçek **gerekmez**; **Ö:** top çapı 42,67 mm — ama 30 fps'te top bulanıklaşır, güvenilmez | **2** (tempo) / 4 (top verisi) |
| **Dart** | atış ritmi, dirsek açısı sabitliği, bırakma anı tutarlılığı (kare bazlı), üst-gövde salınımı, atışlar arası zamanlama varyansı, "proksimal→distal" sıralama kontrolü | dart hızı, isabet skoru (tahta okuma ayrı iş), uçuş açısı | duruş için ölçek gerekmez; **Ö:** tahta çapı 451 mm ile skor okuma **ayrı bir görev** (klasik CV, homografi ile mümkün) | **2** (hareket) / 3 (tahta skor okuma) |
| **Bowling** | yaklaşma (approach) adım sayısı ve ritmi, kol salınım açısı, bırakma anı zamanlaması, duruş dengesi, atışlar arası tutarlılık | top hızı (mph), devir (rev rate) güvenilir değil, skor | **Ö:** korsan genişliği 1,0566 m + tahta çizgileri → **top yolu (board numarası)** çıkarılabilir, bu gerçek bir değer | 3 |
| **Bilardo** | istek (cue) doğrusallığı, vuruş öncesi duraklama süresi, köprü eli sabitliği, gövde salınımı, vuruş ritmi, **Ö: masa homografisi ile top yolları ve açılar (tam 2D)** | vuruş kuvveti (N) — **YASAK**, dönüş (spin) miktarı, skor | **Ö:** masa 2,84 × 1,42 m ve top 57,2 mm → **düz masa = mükemmel homografi**; bu ailenin ölçek açısından en şanslı dalı | 3 (masa düz olduğu için CV kolay, ama üst kamera açısı gerekir) |

---

## 2. Önerilen teknik yığın

### 2.1 Kullanılabilir (lisans temiz)

| bileşen | ne işe yarar | lisans | cihaz üstü? | boyut / not |
|---|---|---|---|---|
| **MediaPipe Pose Landmarker (BlazePose GHUM)** | 33 nokta 2D+3D poz; **birincil seçim** | **Apache-2.0** | **Evet** (Android/iOS, GPU delegate) | detector ≈ **3,14 MB** (815K param) + landmarker ≈ **12,9 MB** (3,37M param); lite/full/heavy varyantları var (Kaynak [6]) |
| **MoveNet Lightning / Thunder (TFLite)** | tek kişi 17 nokta, çok hızlı; düşük donanımlı Android için yedek | **Apache-2.0** | Evet | Lightning ~ 3–5 MB (int8 daha küçük); sınıflandırıcı katmanı ~30 KB |
| **LiteRT / TensorFlow Lite** | model çalıştırma altyapısı | **Apache-2.0** | Evet | — |
| **OpenCV** | disk/top **daire tespiti** (Hough), optik akış (bar yolu), homografi (bilardo/dart tahtası), arka plan çıkarma | **Apache-2.0** (4.5.0'dan itibaren; öncesi 3-clause BSD — ikisi de uygun) | Evet (`opencv4nodejs` değil, native modül veya `react-native-fast-opencv`) | ~10–20 MB APK artışı; **sadece gereken modülleri derle** |
| **ML Kit Pose Detection (Google)** | hazır, çok kolay entegrasyon | Google API ToS (kapalı kaynak ama **ticari kullanım serbest**, kaynak açtırmaz) | Evet | Base/Accurate model; **kaynak kapalı olduğu için ikinci tercih** |
| **Apple Vision `VNDetectHumanBodyPose`** | iOS'ta bedava, sistem içinde | Apple platform lisansı, ek ücret yok | Evet | 0 MB (OS içinde) — **sadece iOS** |
| **YOLOX / NanoDet / RT-DETR / RTMPose (MMPose)** | nesne tespiti gerekirse (bar, top, ok) | **Apache-2.0** | YOLOX-Nano / NanoDet evet | Ultralytics'e temiz alternatif |
| **FFmpeg (LGPL build)** | kare çıkarma, yavaş çekim çözme | **LGPL-2.1** (dinamik bağla, GPL kodeklerini derleme) | Evet | ⚠️ `ffmpeg-kit` **arşivlendi/emekli edildi (2025)** — bakımı yapılan bir alternatif seçilmeli (**doğrulanmadı**, kontrol et) |

### 2.2 KULLANILAMAZ

| bileşen | neden |
|---|---|
| **Ultralytics YOLOv5 / v8 / v11** | **AGPL-3.0.** Ticari kapalı kaynak üründe kullanılamaz; sunucuda bile ağ üzerinden erişim kaynak açtırır. Ticari lisansı ücretli. **Kesin hayır.** |
| **YOLOv7 / YOLOv9 resmî repo** | GPL-3.0 — aynı sorun |
| **OpenPose (CMU)** | akademik/ticari-olmayan lisans; ticari kullanım ayrı ücretli anlaşma gerektirir |
| **DeepLabCut (bazı sürümler)** | LGPL/akademik kısıtlar — **doğrulanmadı**, kullanılacaksa hukuk kontrolü şart |

### 2.3 Boru hattı (tek şablon, 23 dalda tekrar kullanılır)

```
1. Çekim rehberi (UI)   : tripod, kameraya dik, sabit ışık, kadraj şablonu, gerekiyorsa
                          referans nesnenin görünürlüğü (disk / hedef / masa kenarı)
2. Kare çıkarma         : FFmpeg (LGPL) veya platform yerel decoder
3. Poz kestirimi        : MediaPipe Pose Landmarker (Apache-2.0), cihaz üstü
4. (opsiyonel) Nesne    : OpenCV Hough daire (disk/top) — Ultralytics YOK
5. Sinyal işleme        : landmark serisi → düşük geçiren filtre → FFT/tepe bulma
                          → frekans, faz, açı, simetri, varyans
6. Normalizasyon        : tüm mekânsal büyüklükler GÖVDE BOYUNA bölünür (birimsiz)
                          VEYA referans nesne ile kalibre edilir (açıkça etiketlenir)
7. Güven skoru          : landmark visibility ortalaması + fps + kadraj kontrolü
                          → düşükse metrik KAYDEDİLMEZ ("ölçüm geçersiz" gösterilir)
8. Firestore            : sadece metrik JSON + güven skoru + fps + kalibrasyon yöntemi
```

**Adım 7 pazarlık konusu değildir.** Kötü videodan üretilen sayı, sayı üretmemekten daha
zararlıdır — çünkü çocuk sporcu ve ailesi ona inanır.

### 2.4 Maliyet
Yukarıdaki yığının tamamı **cihaz üstünde ve ücretsiz**. Firebase Spark'ta yalnızca birkaç KB
JSON yazılır. **Sunucu maliyeti: 0 TL.** Video buluta çıkarsa bu tablo çöker (Cloud Run +
Storage + çıkış trafiği) — çıkarmayın.

---

## 3. İLK YAPILACAK 3 DAL

### 1) **Halter** (ve aynı kodla **Powerlifting** — 2 dal, tek iş)
**Neden:** Ölçek problemi **çözülmüş** durumda: 450 mm disk çapı standart, kamera sabit,
sporcu sabit yerde, arka plan sade, hareket tek düzlemde (dikey). Yörünge biçimi + faz süreleri
+ açı serisi zaten ölçeksiz çıkıyor; ölçek istenirse disk kalibrasyonu meşru. Ticari
uygulamalar (Qwik VBT, WL Analysis, RepSpeed, Barbell Tracker) yıllardır **telefonla**
yapıyor — yani teknik risk yok, yalnızca uygulama işi (Kaynak [2]).
**Değer:** Genç halterciye "barın yolu nasıl değişti" geri bildirimi, kg söylemeden gerçek
teknik bilgi verir. Katalogdaki Sinclair/IPF GL katsayılarıyla 1. katman resmî sonuca
temiz bağlanır.
**Çaba:** ~2 (MediaPipe + OpenCV Hough daire + basit yörünge çizimi).

### 2) **Atletizm (koşu branşları)**
**Neden:** Dünyada **en olgun** alan. Adım frekansı, uçuş/temas oranı, gövde açısı,
asimetri — hepsi ölçeksiz ve MediaPipe ile doğrulanmış (Kaynak [4]). Ayrıca **kronometre
otomasyonu** burada gerçekten çalışıyor: 120–240 fps telefonla FAT'a göre sapma
0,004–0,008 s (Kaynak [7]). Bu, 15 "zaman" dalının **hepsine** yayılabilecek ortak bir
yetenektir — bir kez yaz, 15 kez kullan.
**Değer:** Atletizm aynı zamanda EUROFIT 2. katman testlerinin (durarak uzun atlama, mekik)
doğal evi → video işlem hattı ikinci kez kullanılır.
**Çaba:** ~2. **Ama hız/mesafe asla gösterilmez** — bu ekranda kırmızı çizgi.

### 3) **Okçuluk**
**Neden:** Sporcu **hareketsiz duruyor** → poz kestirimi neredeyse hatasız; salınım/stabilite
zaten birimsiz (gövde boyuna normalize); klikır–bırakma gecikmesi saf zaman ölçümü.
Literatür bu metriklerin performansı gerçekten öngördüğünü gösteriyor: azalmış klikır
tepki süresi ve azalmış duruş salınımı → daha yüksek skor (Kaynak [3]).
**Değer:** "İsabet" ailesinin 6 dalı için **ortak stabilite motoru** buradan çıkar —
Atıcılık, Dart, Bilardo, Golf aynı salınım/ritim kodunu paylaşır.
**Çaba:** ~2, en düşük donanım gereksinimi (30 fps yeterli, kapalı alan, sabit ışık).

> **Kasten dışarıda bırakılanlar:** Kızak (5), Dağ Bisikleti (4), Kayak (4), Açık Su Yüzme (4),
> Buz Hokeyi (4). Bunlarda kamera hareketli, arka plan karmaşık, referans yok. İlk sürümde
> **hiç metrik vermeyin** — "bu dal için video ölçümü henüz desteklenmiyor" demek, yanlış
> sayı vermekten iyidir.

---

## 4. Açık riskler ve doğrulanmamış noktalar

1. **Firebase Spark'ta Cloud Storage kullanılabilirliği — doğrulanmadı.** Mimari zaten videoyu
   yüklemediği için kritik değil, ama teyit edilmeli.
2. **`ffmpeg-kit` emekliliği — doğrulanmadı.** React Native tarafında bakımlı bir alternatif
   (veya platform yerel decoder) araştırılmalı.
3. **Expo Go'da MediaPipe çalışmaz** — dev build / config plugin gerekir. Proje zaten dev
   build kullanıyor, sorun değil, ama planlanmalı.
4. **Android'de 120/240 fps her cihazda yok.** `CamcorderProfile` ile yetenek sorgulanmalı;
   yoksa yürüyüş ve kronometre metrikleri **kapatılmalı.**
5. **Suda poz kestirimi** (Yüzme) MediaPipe'ın eğitim dağılımının dışında — su altı gövde
   kaybı ve yansıma nedeniyle **ilk sürümde yalnızca su üstü kulaç frekansı** hedeflenmeli.
6. **KVKK / veli onayı:** 18 yaş altı sporcu videosu. Cihazda işlemek bu riski büyük ölçüde
   ortadan kaldırır; video paylaşılırsa ayrı ve açık onay gerekir.
7. **Bilardo/Dart tahtası skor okuma** ayrı bir CV problemi (homografi + renk segmentasyonu);
   1. katman resmî skorla çakışacağı için **öncelik verilmemeli.**

---

## 5. Kaynakça

Aşağıdaki bağlantılar web araştırmasında bulunmuştur. Yalnızca özet düzeyinde okunmuştur;
**tam metin doğrulaması yapılmamıştır** (aksi belirtilmedikçe "doğrulanmadı" sayın).

**Yüzme**
1. Pose estimation for swimmers in video surveillance — Multimedia Tools & Applications (Springer). https://link.springer.com/article/10.1007/s11042-023-16618-w
   - Swimmer Detection and Pose Estimation for Continuous Stroke Rate Determination (SPIE 2012). https://ui.adsabs.harvard.edu/abs/2012SPIE.8304E..10Z/abstract
   - Swimming Stroke Analysis via Pose Estimation (MediaPipe, 33 landmark) — Vanderbilt Young Scientist Journal. https://wp0.vanderbilt.edu/youngscientistjournal/article/swimming-stroke-analysis-and-technique-improvement-via-pose-estimation
   - Açık kaynak örnek: https://github.com/agvdndor/Swimming-Stroke-Rate-Analysis (lisansı **doğrulanmadı** — kullanmadan önce kontrol et)

**Halter / Powerlifting (disk çapı ölçeği)**
2. Barbell Tracker — 45 cm olimpik disk çapını ölçek referansı olarak kullandığını açıkça belirtiyor. http://barbelltracker.com/
   - Qwik VBT (plaka tespiti ile bar hızı): https://apps.apple.com/us/app/qwik-vbt-velocity-bar-tracker/id1660094818
   - WL Analysis (otomatik bar tespiti, bar yolu): https://play.google.com/store/apps/details?id=com.karolsmolak.wlanalysis
   - Metric VBT — telefonla bar yolu takibi rehberi: https://metric.coach/articles/the-complete-guide-to-bar-path-tracking-with-your-smartphone

**Okçuluk**
3. Spratford et al. (2017), "Postural stability, clicker reaction time and bow draw force predict performance in elite recurve archery", *European Journal of Sport Science*. https://pubmed.ncbi.nlm.nih.gov/28276913/
   - Multi-parameter investigation of elite archery (2025), *Frontiers in Sports and Active Living*. https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1650300/full
   - Uncontrolled Manifold ve okçuluk duruş kontrolü: https://doi.org/10.3390/jfmk3030048

**Koşu / yürüyüş biyomekaniği, telefon geçerliliği**
4. Quantitative and Qualitative Running Gait Analysis through an Innovative Video-Based Approach. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8123008/
5. Video-Based Motion Capture Smartphone Apps for Testing Human Motor Performance Skills: Scoping Review. https://www.sciencedirect.com/org/science/article/pii/S2291522226000355
   - Validity and Reliability of a Smartphone-Based Gait Assessment. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12294008/
   - Not: Topuk teması **iyi**, parmak kalkışı **zayıf** tespit ediliyor (r = 0,098–0,704) → temas/uçuş oranı metriklerinde bu belirsizlik kullanıcıya gösterilmeli.

**Model / lisans**
6. MediaPipe Pose Landmarker resmî dokümantasyon (33 landmark, model varyantları). https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
   - Model boyutları (3,14 MB detector / 12,9 MB landmarker): https://huggingface.co/qualcomm/MediaPipe-Pose-Estimation
   - MoveNet + TFLite edge dağıtımı: https://blog.tensorflow.org/2021/08/pose-estimation-and-classification-on-edge-devices-with-MoveNet-and-TensorFlow-Lite.html
   - **Ultralytics AGPL-3.0 durumu:** ultralytics.com/license (resmî lisans sayfası) — bu belge için **ayrıca fetch edilmedi**, ancak AGPL-3.0 olduğu sektörde yerleşik bilgidir. Hukuki karar öncesi resmî sayfadan teyit edin.

**Kronometre otomasyonu**
7. "Athletics — The World's Most Measurable Sport, but at What Price? A Comparison of Fully Automatic Timing with Times Measured with Standard Mobile Phones". https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9003053/
   - Ticari örnek: Photo Finish: Automatic Timing (Android/iOS). https://photofinish-app.com/en/
   - FinishLynx FAT açıklaması (referans standart): https://www.finishlynx.com/about-us/what-is-fully-automatic-timing/

**Yürüyüş (race walking) — temas kaybı**
8. Lee et al., "Detection of Illegal Race Walking: A Tool to Assist Coaching and Judging", *Sensors* 13(12). https://doi.org/10.3390/s131216065
9. "Automatic detection of faults in race walking from a smartphone camera" (poz kestirimi + ML, hakem kararlarıyla eğitilmiş). https://www.researchgate.net/publication/363052498_Automatic_detection_of_faults_in_race_walking_from_a_smartphone_camera_a_comparison_of_an_Olympic_medalist_and_university_athletes
   - Hakemlerin sınırı: 0,033 s altındaki uçuş süresini hakemlerin <%12,5'i görüyor. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7739735/

**Kürek**
10. Kinematic Analysis of Olympic and Traditional Rowing Mechanics at Different Stroke Rates. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12289236/
    - 2D video tabanlı ergometre kürek modeli (doğruluk desteği **sınırlı** — makale kendisi belirtiyor). https://www.researchgate.net/publication/242014150_A_2-DIMENSIONAL_VIDEO_BASED_MODEL_FOR_USE_IN_ERGOMETER_ROWING_KINEMATICS

**Bisiklet**
11. Kinovea ile 2D bisiklet kinematiği — gözlemciler arası değişkenlik (diz ekstansiyon CV %6,2). https://jsc-journal.com/index.php/JSC/article/download/1050/849
    - Bike-fitting teknolojileri literatür taraması: https://journals.sagepub.com/doi/10.1177/17479541221123960
    - Diz valgus açısı için CV tabanlı uygulama geçerlilik çalışması: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10177945/

**Golf**
12. GolfDB veri seti / 8 salınım olayı (Address, Toe-up, Mid-backswing, Top, Mid-downswing, Impact, Mid-follow-through, Finish) — arama sonucunda referans verildi, **birincil kaynak fetch edilmedi (doğrulanmadı)**.
    - 3:1 tempo oranı ticari uygulamalarda standart: https://apps.apple.com/us/app/golf-swing-tempo-analyzer/id1055012099

**Dart**
13. "Toward Personalized Darts Training: A Data-Driven Framework Based on Skeleton-Based Biomechanical Analysis and Motion Modeling" (arXiv). https://arxiv.org/html/2604.01130 — **doğrulanmadı**, arama sonucundan alındı.
    - Two Types of Motor Strategy for Accurate Dart Throwing, *PLOS One*. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0088536

**Atıcılık**
14. Optoelectronic analysis of elite air pistol shooting, *PLOS One*. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0262276
    - SCATT nişan izi metodolojisi (son 1 sn en anlamlı bölüm): https://www.scatt.com/pages/scatt-basic-software
    - **Not:** SCATT lazer/optoelektronik donanım gerektirir; **video ile eşdeğeri üretilemez.**

**KAYNAK BULUNAMADI** (arama yapıldı, ciddi/yayınlanmış çalışma bulunamadı):
- Kızak (luge/skeleton/bobsleigh) tek kamera video analizi
- Kano/kayak sprint için telefon kamerası tabanlı doğrulanmış metrik çalışması
- Bowling'de telefon videosundan devir (rev rate) ölçümü
- Buz pateni/buz hokeyi için tek kameradan doğrulanmış cihaz-üstü metrik
- Açık su yüzmede video tabanlı metrik
- Bilardo için yayınlanmış akademik CV çalışması (ticari sistemler var, akademik doğrulama bulunamadı)

---

## 6. Tek cümlelik özet
Bu 23 dalda telefon kamerasından **frekans, faz, açı, simetri, tekrar, yörünge biçimi ve
stabilite** güvenle ölçülür; **hız, mesafe, kuvvet ve ağırlık ölçülemez** — tek istisna,
görüntüde standart boyutlu bir referans nesnenin (halter diski 450 mm, okçuluk hedefi,
bilardo masası, havuz uzunluğu) bulunduğu ve hareketin o düzlemde kaldığı durumlardır;
ve işin tamamı MediaPipe (Apache-2.0) + OpenCV (Apache-2.0) ile **cihaz üstünde, sıfır
sunucu maliyetiyle** yapılabilir.
