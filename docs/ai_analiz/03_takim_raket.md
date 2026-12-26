# 03 — Takım ve Raket Aileleri: Kameradan Bireysel Ölçüm Analizi

**Kapsam:** 13 dal — `takim` ailesi (Futbol, Basketbol, Voleybol, Su Topu, Hentbol, Hokey, Kriket, Frizbi, Ragbi, Curling) + `raket` ailesi (Tenis, Badminton, Masa Tenisi)
**Tarih:** 2026-08-05
**Kaynak katalog:** `data/sports_catalog.json` v1.0
**İlke:** "Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."

---

## 0. Baştan söylenmesi gereken sonuç

Bu kümenin **maç çekiminden bireysel performans ölçümü pratikte yapılamaz.** Bu bir mühendislik eksikliği değil, üç bağımsız duvarın kesişimi:

1. **Çoklu oyuncu takibi telefonda çalışmıyor.** MediaPipe Pose (BlazePose) tasarımı gereği **tek kişiliktir**. Çok kişili alternatif MoveNet MultiPose en fazla 6 kişiyi, üstelik kimlik sürekliliği garantisi olmadan çıkarır. 22 kişilik bir futbol sahası hiçbir cihaz-üstü modelin hedef senaryosu değil.
2. **Kimlik karışması (re-ID) amatör çekimde çözülmemiş bir problemdir.** SoccerNet Re-Identification challenge tam olarak bu yüzden ayrı bir yarışma olarak var; aynı formalı, benzer boylu, birbirini kapatan oyuncular yayın kalitesinde videoda bile ID switch üretiyor. Amatör sabit kameralarda oyuncular karede küçük göründüğü için sorun daha da ağırlaşıyor (SoccerNet ve TrackID3x3 literatürünün açıkça belirttiği kısıt).
3. **Bireysel istatistik takım gücünden ayrıştırılamaz** — kataloğun kendi tespiti. Videodan mükemmel istatistik çıkarsan bile "10 asist" iyi oyuncuyu mu, iyi takımı mı ölçtüğünü söyleyemezsin.

**Ama bu, kümenin tamamen ölü olduğu anlamına gelmiyor.** İki çıkış kapısı var ve ikisi de gerçek:

- **A) STANDART DRILL çekimi.** Maç yerine tek sporcunun tek başına yaptığı, kuralı sabit, kamerası sabit bir beceri testi. Bu, "en zayıf karşılaştırma tabanı" sorununu **tamamen atlatır** — çünkü artık takım yok, sadece sporcu ve sayılabilir bir tekrar var. Spor bilimi literatüründe bu testlerin geçerlilik/güvenilirlik çalışmaları zaten mevcut (bkz. Kaynakça 12-15), yani uydurmak zorunda değiliz.
- **B) Raket ailesi.** Tenis / masa tenisi / badminton çekiminde karede **1-2 kişi** var, kort/masa **sabit boyutlu**, oyuncu kamerayı kendisi kurar. Takım ailesinin üç duvarının hiçbiri burada geçerli değil. Raket ailesi bu görevin gerçek kazananı.

- **C) SÜRE, mutlak birim yasağının DIŞINDADIR.** Katalog `mesafe_m_video` ve `kosu_hizi_kmh` alanlarını yasaklamış — haklı olarak, çünkü ölçek bilinmeden metre üretilemez. Ama **saniye ölçekten bağımsızdır**: video kare hızı biliniyorsa süre doğrudan ve doğru okunur. Dolayısıyla **"standart parkur + video ile süre"** kombinasyonu hem yasağı ihlal etmez hem de gerçek bir metrik verir. Bu, bu belgedeki en değerli teknik açıklardan biridir: mesafe standardı sahada işaretlenir (koni), video sadece **süreyi** ve **tekrarı** sayar.

---

## 1. (a) Dal başına ölçülebilirlik tablosu

Zorluk: 1 = kolay/güvenilir, 5 = pratikte yapılamaz.

| Dal | Maç çekiminden ölçülebilir | STANDART DRILL'den ölçülebilir | Ölçülemez | Zorluk |
|---|---|---|---|---|
| **Masa Tenisi** | Ralli uzunluğu (vuruş adedi), vuruş temposu (Hz), vuruş tipi (FH/BH/servis) — masa referansı ve kısa mesafe sayesinde en temiz aile üyesi | Duvara/robota vuruş tekrarı 30 sn, servis isabet sayısı (hedef bölge), vuruş tipi tutarlılığı, kol açısal hız zirvesi (gövde-boyu normalize) | Top hızı m/s, dönüş (spin), vuruş kuvveti | **1** |
| **Tenis** | Vuruş sayımı, vuruş tipi (FH/BH/servis), ralli uzunluğu, ralli süresi, vuruşlar arası tempo, kort konumlanma haritası (yer düzlemi homografisi ile) | Servis isabet oranı (kutuya), duvar vuruşu tekrarı, çapraz vuruş isabeti, ayak çalışması mekik süresi | Top hızı km/h, vuruş kuvveti (N), etkili vuruş "kalitesi" | **2** |
| **Badminton** | Vuruş sayımı ve tipi (pose'dan), ralli uzunluğu, ralli/dinlenme süre oranı, kort konumlanma, lunge (hamle) sayısı | Servis isabeti, gölge çalışması (shadow footwork) tekrar/süre, smaç hareketi tekrar sayısı | Tüy top hızı, tüy topun kendisinin izlenmesi (30 fps'te fiilen görünmez), vuruş kuvveti | **2** |
| **Basketbol** | Neredeyse hiçbir şey (5+5 oyuncu, kimlik karışması) | **Serbest atış isabet sayısı/yüzdesi** (en sağlam), lay-up parkuru süresi, dripling frekansı (Hz), dikey erişim (pota/ring referansıyla — bkz. §2), mekik parkuru süresi | Koşu hızı, kat edilen mesafe, maç içi bireysel katkı | **2 (drill) / 5 (maç)** |
| **Futbol** | Hiçbir şey (22 oyuncu; drone/çoklu kamera gerekir) | **Jonglörlük tekrar sayısı** (en kolay), koni slalom top sürme **süresi**, duvara pas 30 sn tekrar, iç ayak vole tekrarı, hedefe şut isabeti | Koşu hızı km/h, kat edilen mesafe m, şut kuvveti, maç içi katkı | **2 (drill) / 5 (maç)** |
| **Voleybol** | Çok sınırlı (6+6, ama oyuncular bölgelerinde kalır — takım ailesinin en az kaotik üyesi); servis/blok sayımı belki | Parmak pas duvara 30 sn tekrar, manşet tekrar, **servis isabeti (hedef bölge)**, **blok/smaç erişim yüksekliği (file üstü referansıyla — bkz. §2)** | Smaç hızı, vuruş kuvveti, maç içi etki | **3 (maç) / 2 (drill)** |
| **Hentbol** | Çok sınırlı, kimlik karışması | 7 m atış isabeti, duvara pas 30 sn tekrar, hedefe atış isabeti | Atış hızı, koşu hızı, maç içi katkı | **3 (drill) / 5 (maç)** |
| **Hokey (çim)** | Hiçbir şey (saha çok büyük, top çok küçük ve hızlı) | Koni slalom top sürme süresi, duvara pas tekrarı, hedefe vuruş isabeti | Top hızı, mesafe, maç içi katkı | **3 (drill) / 5 (maç)** |
| **Ragbi** | Hiçbir şey (temas, yığılma, 15 oyuncu) | Hedefe pas isabeti, direkler arasından tekme isabeti (direk aralığı 5.6 m standarttır → isabet ikili olarak okunur) | Her şey diğer | **4 (drill) / 5 (maç)** |
| **Frizbi (Ultimate)** | Hiçbir şey | Hedefe atış isabeti, yakalama başarım oranı | Disk hızı, mesafe | **4** |
| **Kriket** | Hiçbir şey (Türkiye'de altyapı ligi yok; kataloğun kendi uyarısı) | Teorik olarak: bowling aksiyonu tekrarı, wicket isabeti (stump 71.1 cm standart). Pratikte **veri kaynağı ve kullanıcı tabanı yok** | Bowling hızı, batting kalitesi | **5** |
| **Curling** | Taşın son konumu → house halkalarına uzaklık (teknik olarak **ölçülebilir**, halka çapları standart) | Draw Shot Challenge tipi isabet ölçümü teknik olarak mümkün | Süpürme etkisi, taş hızı | **3 (teknik) / 5 (erişim)** |
| **Su Topu** | **Hiçbir şey** | **Hiçbir şey** | Her şey | **5** |

---

## 2. (b) Homografi / ölçek: hangi dalda hangi standart referans var, işe yarıyor mu?

### 2.1 Temel teknik gerçek

Homografi (saha düzlemine yansıtma), tek kameradan **yalnızca tek bir düzlem üzerinde** ölçek kurar. Sahanın çizgilerinden hesaplanan homografi:

- ✅ **Yerde olan her şey için geçerlidir** — oyuncunun ayak temas noktası, topun yere değdiği nokta, taşın durduğu konum.
- ❌ **Yerden yukarıda olan hiçbir şey için geçerli değildir** — havadaki top, oyuncunun eli, gövde merkezi. Yer düzlemi homografisiyle havadaki topun konumunu hesaplarsan **metrelerce hata** yaparsın, çünkü o nokta düzlemin üstündedir.

Bu ayrım kritiktir ve "homografi ölçek sorununu çözer" iddiasını ciddi biçimde sınırlar.

### 2.2 Dal bazında standart referanslar

| Dal | Standart referans | Ölçüsü | Homografi pratikte işe yarar mı? |
|---|---|---|---|
| Masa Tenisi | Masa (dikdörtgen, tek düzlem), file | 2.74 × 1.525 m, masa yüksekliği 0.76 m, file 15.25 cm | **Evet, en iyi durum.** Masa yüzeyi tam bir düzlem, kamera yakın, 4 köşe her karede görünür. Üstelik masa yüzeyi topun sektiği düzlemdir → sekme noktası gerçekten ölçülebilir. |
| Tenis | Kort çizgileri, file yüksekliği | Kort 23.77 × 10.97 m (tekler 8.23 m), file ortada 0.914 m / direkte 1.07 m | **Evet.** Kort çizgileri yüksek kontrastlı ve tam düzlemde. Oyuncu **ayak konumu** ve topun **sekme noktası** güvenilir; havadaki top değil. TrackNet + kort homografisi bu senaryonun standart yaklaşımıdır. |
| Badminton | Kort çizgileri, file | 13.4 × 6.1 m, file 1.524 m (orta) / 1.55 m (direk) | **Evet (konum için).** Ama tüy topun kendisi 30 fps'te izlenemez → homografi topu değil, **oyuncuyu** ölçmek için kullanılır. |
| Basketbol | Serbest atış çizgisi, 3 sayı yayı, ring | FIBA 28 × 15 m; SA çizgisi panoya 5.80 m, çember zeminden **3.05 m**, çember çapı **45 cm** | **Evet, hatta iki yönlü.** Yer için: boya alanı ve SA çizgisi. **Dikey için: ring yüksekliği 3.05 m bilinen bir DİKEY referanstır** — bu, dikey erişimi uçuş süresi formülüne gerek kalmadan doğrudan ölçmeyi mümkün kılar (§2.3). |
| Voleybol | Saha, **file yüksekliği** | 18 × 9 m; file erkek 2.43 m / kadın 2.24 m; antenler filenin 80 cm üstünde | **Evet.** File, oyuncunun tam yanında duran ve oyuncuyla **aynı düzlemde** bir dikey cetveldir. Voleybolda dikey erişim ölçümü bu yüzden istisnai olarak sağlamdır. |
| Hentbol | Saha, kale, 6/9 m çizgileri | 40 × 20 m; kale 3 × 2 m | Evet ama saha büyük; telefonun kenardan çekiminde uzak yarı sahada perspektif hatası patlar. Sadece 7 m atış gibi **yakın drill** için kullanılabilir. |
| Futbol | **Ceza sahası ve kale** | Saha boyutu **değişken** (100–110 × 64–75 m) ama **kale 7.32 × 2.44 m ve ceza sahası 16.5 m SABİTTİR** | Kısmen. Saha geneli için hayır (boyut standart değil + telefon tüm sahayı göremez). Ama **kale + ceza sahası sabit** olduğu için kale önü drill'lerinde (şut isabeti, penaltı) ölçek kurulabilir. |
| Hokey (çim) | Saha, D yayı | 91.4 × 55 m; D yarıçapı 14.63 m | Teorik evet, pratik hayır — saha çok büyük, top çok küçük. |
| Ragbi | Kale direkleri | Direkler arası 5.6 m, çubuk 3.0 m yükseklikte | Sadece tekme isabeti için. Bu zaten ikili (girdi/girmedi) — homografiye gerek bile yok. |
| Kriket | **Pitch ve stump** | Pitch 20.12 m (22 yarda), stump yüksekliği 71.1 cm, genişlik 22.86 cm | Teknik olarak **mükemmel referans** (pitch dünyanın en standart spor yüzeylerinden biri). Ama Türkiye'de kullanıcı ve saha yok → değersiz. |
| Curling | **House (ev) halkaları** | Sheet 45.72 × 4.75 m; house dış çap 3.66 m, konsantrik halkalar 1.22 m / 0.61 m | **Teknik olarak bu kümenin en iyi durumu.** Buz tam düzlem, halkalar konsantrik ve standart, taş yerde. Uçtan tek kamera + house homografisi = taşın merkeze uzaklığı **gerçekten cm cinsinden ölçülebilir**. Sorun tamamen erişim: Türkiye'de curling pisti yok denecek kadar az. |
| Frizbi | Saha çizgileri | 100 × 37 m, endzone 18 m | Hayır — amatör oyunda saha koniyle işaretlenir, çizgi yoktur. |
| Su Topu | **Yok** | — | **Hayır.** Havuzda kullanılabilir çizgi yok, su yüzeyi yansıma yapıyor, oyuncunun gövdesinin yarısı su altında. Homografi de pose estimation da çöker. |

### 2.3 En değerli bulgu: bilinen DİKEY referans → sıçrama/erişim ölçümü kilidi açılıyor

Katalog `sicrama_yuksekligi` alanını `guvenilir_30fps: false` olarak işaretlemiş ve haklı — çünkü standart yöntem **uçuş süresini** ölçüp fizik formülüyle yüksekliğe çeviriyor, bu da 30 fps'te ±4 cm hata veriyor.

Ama voleybol filesi (2.43 m) ve basketbol çemberi (3.05 m) varken **uçuş süresine hiç ihtiyaç yok**: apex karesinde sporcunun en yüksek el noktasının pikselini, aynı karedeki file/çember pikseliyle karşılaştırıp doğrudan cm okuyabilirsin. Bu **zamansal değil, uzamsal** bir ölçümdür; kare hızından etkilenmez.

Kalan hata kaynakları dürüstçe: (i) apex karesinin yakalanması hâlâ 30 fps'te ±1 kare oynar (apeks civarında hız sıfıra yaklaştığı için bu hata küçüktür, ~1 cm), (ii) sporcunun file düzleminden ileride/geride olması perspektif hatası doğurur → **drill protokolü "file/pota düzleminde sıçra" demelidir**.

⚠️ **Doğrulanmadı:** bu yöntemin saha koşullarındaki hata payına dair hakemli bir çalışma bulunamadı. Uygulamaya koymadan önce elle ölçülmüş 20-30 sıçramayla kalibre edilmeli.

### 2.4 Homografi mutlak hız kilidini açar mı? — Açar, ama YAYINLAMAYIN

Teknik dürüstlük gereği: evet, kort/saha homografisi kurulduğunda oyuncunun ayak noktasının metre cinsinden konumu, dolayısıyla m/s cinsinden hızı hesaplanabilir hale gelir. Yasağın teknik temeli bu senaryoda kısmen ortadan kalkar.

**Buna rağmen `kosu_hizi_kmh` ve `mesafe_m_video` yasağı korunmalıdır**, üç gerekçeyle:
1. Homografi kalitesi kullanıcının kamera kurulumuna bağlıdır ve uygulama bunu doğrulayamaz. Kötü kurulumda %30 hata sessizce üretilir.
2. Ayak temas noktası tespiti (pose estimation'ın en gürültülü landmark'ı) hız türevinde büyütülür.
3. Proje ilkesi: sporcular arası kıyas için mutlak birim yayınlamak, ölçemediğin bir şeyi ölçmüş gibi göstermektir.

**Kabul edilebilir orta yol:** kort konumlanma **ısı haritası** (görsel, birimsiz) ve "kaplanan alan" metriği **gövde boyu² cinsinden** (katalogda zaten `hareket_alani` olarak var). Metre yazma.

---

## 3. (c) YOLO'suz, lisansı temiz nesne (top/raket) tespiti

Ultralytics YOLO **AGPL-3.0** — kapalı kaynak ticari uygulamada kullanılamaz. Alternatifler:

| Araç | Lisans | Ne işe yarar | Telefonda çalışır mı |
|---|---|---|---|
| **MediaPipe** (google-ai-edge) | **Apache-2.0** ✅ doğrulandı | Pose Landmarker (BlazePose, 33 nokta), Hand Landmarker, **Object Detector** (EfficientDet-Lite tabanlı, COCO sınıfları arasında `sports ball` var) | **Evet**, cihaz-üstü tasarlanmış, GPU delegate var |
| **MoveNet / PoseNet** (TF Hub) | **Apache-2.0** ✅ | MultiPose ile en fazla ~6 kişi | Evet, TFLite |
| **TrackNetV3** | **MIT** ✅ doğrulandı ([repo](https://github.com/qaz812345/TrackNetV3)) | Küçük/hızlı top ve tüy topu heatmap ile izleme — tenis/badminton için literatürün standardı | **Hayır, gerçek zamanlı değil.** Ağır. Klip sonrası işleme gerekir. |
| **YOLOX** (Megvii) | **Apache-2.0** ✅ | Genel nesne tespiti, YOLO ailesinin AGPL olmayan üyesi | YOLOX-Nano TFLite/ONNX ile evet |
| **RF-DETR** (Roboflow) | Apache-2.0 (⚠️ doğrulanmadı, repo LICENSE dosyası kontrol edilmeli) | Modern transformer detektör | Sınırlı; mobil için ağır |
| **RT-DETR / D-FINE / DEIM** | Apache-2.0 olduğu belirtiliyor (⚠️ doğrulanmadı) | YOLO'ya permissive alternatif | Muhtemelen ağır |
| **RTMDet** (OpenMMLab) | Apache-2.0 (⚠️ doğrulanmadı; MMDetection Apache-2.0'dır, model ağırlıkları ayrı kontrol edilmeli) | Hızlı detektör | Orta |
| **ByteTrack** | **MIT** ✅ | Çoklu nesne **takibi** (detektöre bağlı, kendisi detektör değil) | Hafif, evet |
| **OpenCV** (4.5+) | **Apache-2.0** ✅ | Renk eşikleme + Hough + Kalman ile klasik top izleme | Evet, çok hafif |
| **TensorFlow Lite / LiteRT** | Apache-2.0 ✅ | Çalıştırma ortamı | Evet |
| **ONNX Runtime** | **MIT** ✅ | Çalıştırma ortamı | Evet |

⚠️ **Tuzak uyarısı:** GitHub'daki hazır spor analiz projelerinin çoğu (ör. [ArtLabss/tennis-tracking](https://github.com/ArtLabss/tennis-tracking) — repo lisansı Unlicense) **içeride YOLO çağırıyor**. Repo lisansı temiz olsa bile bağımlılık zinciri AGPL taşıyabilir. Her projede `requirements.txt` ve model ağırlıklarının lisansı **ayrı ayrı** kontrol edilmelidir.

### 3.1 Önerilen minimal yığın (sunucusuz, Spark planı uyumlu)

1. **Vuruş/tekrar sayımı → sadece MediaPipe Pose.** Top tespiti gerekmez. Vuruş, kol/bilek landmark'ının açısal hız zirvesinden tespit edilir. Tekrar (jonglörlük, mekik, parmak pas) sinyal periyodikliğinden sayılır. **Bu yaklaşım nesne tespitini tamamen atlar, en ucuz ve en sağlam yoldur.**
2. **Top gerekliyse → MediaPipe Object Detector (`sports ball`)** veya renk tabanlı OpenCV. Basketbol serbest atışında ring bölgesini **kullanıcı ekranda bir kez işaretler** (AR/manuel ROI); "top ROI'den yukarıdan aşağı geçti mi" mantığı ile isabet ikili olarak okunur. HomeCourt'un yaklaşımı da özünde budur.
3. **React Native tarafı:** `react-native-vision-camera` frame processor + MediaPipe köprüsü (`react-native-mediapipe`, `@thinksys/react-native-mediapipe` gibi topluluk paketleri mevcut; ⚠️ bunların bakım durumu ve New Architecture uyumu doğrulanmadı) ya da `react-native-fast-tflite`.
4. **Sunucu maliyeti:** Spark planında Cloud Functions/Cloud Run **çalışmaz** (Blaze gerekir). TrackNet gibi ağır modeller cihazda gerçek zamanlı çalışmaz; ya **klip sonrası işleme** (30 sn klip için telefonda tahminen 1–3 dk, ⚠️ ölçülmedi) ya da Blaze'e geçiş gerekir. **Bu yüzden ilk sürümde TrackNet kullanılmamalı, pose-tabanlı sayım yeterlidir.**

---

## 4. (d) Kamera analizi YAPILMAMALI diyeceğim dallar

Net ve gerekçeli:

| Dal | Karar | Gerekçe |
|---|---|---|
| **Su Topu** | ❌ **Kesinlikle yapılmamalı** | Su yansıması, gövdenin yarısının su altında olması, referans çizgi olmaması. Pose estimation da homografi de çöker. Hiçbir drill alternatifi de yok (su içinde standart drill kurulamaz). |
| **Kriket** | ❌ **Yapılmamalı** | Teknik olarak pitch mükemmel referans, ama Türkiye'de altyapı ligi ve kullanıcı yok — kataloğun kendi uyarısı. Geliştirme maliyeti sıfır kullanıcıya harcanır. |
| **Frizbi** | ❌ **Yapılmamalı** | Standart saha işaretlemesi yok, akademik kaynak yok (**kaynak bulunamadı**), kullanıcı tabanı yok. |
| **Ragbi** | ❌ **Maç analizi yapılmamalı.** Sadece "hedefe tekme isabeti" gibi tek bir ikili drill değerlendirilebilir, o da öncelikli değil | Temas ve yığılma pose estimation'ı tamamen bozar; 15 oyuncu. |
| **Hokey (çim)** | ❌ **Maç analizi yapılmamalı** | Saha 91 m, top 7 cm. Telefon çekiminde top hiçbir karede güvenilir görünmez. Drill (slalom süresi) mümkün ama önceliksiz. |
| **Curling** | ⚠️ **Teknik olarak yapılabilir ama şimdi yapılmamalı** | Ölçüm kalitesi bu kümenin en iyisi olurdu (house halkaları + düz buz). Ama Türkiye'de pist erişimi yok. Ürün önceliği değil. |
| **Futbol / Basketbol / Voleybol / Hentbol** | ⚠️ **MAÇ analizi yapılmamalı, DRILL analizi yapılmalı** | Maç: kimlik karışması + takım gücü ayrıştırılamaz. Drill: sağlam. |

**Tüm bu dallar için ortak kurtarma:** kataloğun **Katman 2 — EUROFIT standart testi** 64 dalın hepsinde ortak. Su topu oyuncusunun kameradan hiçbir su içi metriği alınamasa bile durarak uzun atlama, mekik, şınav videosu ölçülebilir ve yaş-cinsiyet normuna oturur. Kamera analizi "yapılmamalı" denen dallarda **uygulama boş kalmaz — Katman 2'ye düşer.** Bunu ürün içinde açıkça yazın: "Bu dalda maç videosundan bireysel ölçüm yapılmaz; standart test bataryası kullanılır."

---

## 5. (e) İLK YAPILACAK 3 DAL

### 1️⃣ Tenis
- **Neden:** Karede tek oyuncu (tekler), kort ölçüleri dünya standardı, çizgiler yüksek kontrastlı, kamera arka koridora sabitlenir. Kimlik karışması problemi **yok**.
- **Ne ölçülür:** vuruş sayısı, vuruş tipi (FH/BH/servis), ralli uzunluğu, ralli süresi, vuruşlar arası tempo, kort konumlanma ısı haritası, servis isabet oranı.
- **Ek kazanç:** raket ailesinin `resmi_puan_sistemi` alanı zaten dolu (ITF/ATP/WTA sıralama puanı) → **Katman 1 verisi güçlü**, video ölçümü onun üstüne oturur, tek başına taşımak zorunda kalmaz. Kataloğun "üst katman varsa alt katman onu ezemez" kuralı burada doğal olarak işler.
- **Risk:** top izleme gerekirse TrackNet ağır. **Çözüm: ilk sürümde topu hiç izleme, sadece pose'dan vuruş say.**

### 2️⃣ Basketbol — SADECE serbest atış drill'i
- **Neden:** Bu kümedeki **en sağlam tek ölçüm** budur. Sonuç ikili (girdi/girmedi), sporcu sabit noktada, pota sabit, kamera sabit. Hakem, takım, rakip yok. HomeCourt'un pazarda kanıtladığı senaryo tam olarak bu.
- **Ne ölçülür:** N denemede isabet sayısı ve yüzdesi, atış tempo tutarlılığı, (ikinci aşama) dikey erişim — çember 3.05 m referansıyla.
- **Türkiye faktörü:** her okul bahçesinde pota var; ekipman engeli sıfır.
- **Uyarı:** Maç analizi **kesinlikle kapsam dışı** tutulmalı. Ürün içinde "basketbol destekleniyor" demek, "basketbol maçı analiz ediliyor" demek değildir; bu ayrım kullanıcıya net gösterilmeli.

### 3️⃣ Futbol — SADECE jonglörlük ve koni-slalom drill'i
- **Neden:** Teknik olarak 2. sıradakinden zor değil, ama **Türkiye'de kullanıcı tabanı diğer 12 dalın toplamından büyük.** Ürünün yaşaması için burada var olmak gerekiyor; ama maç analizi vaadi vermeden.
- **Ne ölçülür:** jonglörlük tekrar sayısı (pose + top), koni slalom parkuru **süresi** (mesafe sahada koniyle sabitlenir, video sadece süre okur — §0/C), duvara pas 30 sn tekrar, hedefe şut isabeti.
- **Risk:** jonglörlükte top tespiti gerekiyor (MediaPipe Object Detector `sports ball` veya renk eşiği). Sahte sayım (yerden sekme) riski var; diz landmark'ı üstünde/altında mantığı ve minimum vücut mesafesi filtresi ile azaltılır. Bu, literatürde bilinen ve çözülmüş bir problemdir.

### 3+1 — Masa Tenisi: teknik pilot dalı olarak kullanın
Sıralamada 4. ama **teknik olarak listenin en kolayı**: kapalı mekan, sabit ışık, tek oyuncu, kısa mesafe, masa mükemmel homografi referansı, federasyon (TMTF) doğrulanmış ve okul sporlarında yaygın. **İlk prototipi burada yapıp doğrulamak, tenis ve basketbolda harcanacak deneme yanılma süresini kısaltır.** Pazar küçük olduğu için ilk 3'e koymadım; mühendislik açısından ilk yazılacak kod burasıdır.

### Sıralamanın DIŞINDA bırakılanlar
Voleybol 5., Badminton 6., Hentbol 7. Diğer 6 dal (Su Topu, Kriket, Frizbi, Ragbi, Hokey, Curling) için kamera analizi geliştirilmemeli; Katman 2 standart testine düşülmeli.

---

## 6. Amatör çekimde neyin çöktüğü

| Koşul | Çöken metrikler | Ayakta kalanlar |
|---|---|---|
| **Kamera sallantısı (elde çekim)** | Homografi (her karede yeniden hesaplanmalı), konumlanma haritası, mesafe/hız türevi | Tekrar sayımı, vuruş sayımı, ralli uzunluğu — bunlar **kareler arası olay sayımıdır**, kamera hareketinden çok az etkilenir |
| **Düşük çözünürlük / uzaklık** | Top tespiti (özellikle tüy top ve kriket topu), yüz/forma ile kimlik ayrımı, el landmark'ları | Gövde iskeleti (BlazePose kaba gövdeyi düşük çözünürlükte de bulur), aktiflik oranı |
| **30 fps kare hızı** | Uçuş süresine dayalı sıçrama yüksekliği, hızlı topun izlenmesi (badminton tüy topu fiilen kayıp), vuruş anı hassasiyeti | Tekrar sayımı, tempo (Hz), süre ölçümü, **uzamsal referanslı** sıçrama ölçümü (§2.3) |
| **Yan/alçak açı (kenardan çekim)** | Uzak yarı sahada perspektif hatası patlar; oyuncular üst üste biner | Yakın plan drill ölçümleri |
| **Kötü ışık / dış saha gölge** | Renk tabanlı top tespiti tamamen çöker | Pose tabanlı sayım (öğrenilmiş model, renkten bağımsız) |
| **Kalabalık kare (5+ kişi)** | Kimlik sürekliliği — **bu koşulda hiçbir metrik güvenilmez** | Yok. Drill protokolü "karede tek sporcu olsun" demelidir. |

**Ürüne yansıması:** çekim protokolü uygulamada zorunlu kılınmalı — telefon sabit (üçayak/duvar), karede tek sporcu, referans nesne (file/pota/masa/kort çizgisi) görünür, drill süresi 30 sn civarı. Bu protokole uymayan video **reddedilmeli**, "düşük kalitede tahmini sonuç" üretilmemeli.

---

## 7. Kaynakça

Doğrulanmış bağlantılar:

1. TrackNet: A Deep Learning Network for Tracking High-speed and Tiny Objects in Sports Applications — https://arxiv.org/pdf/1907.03698
2. TrackNetV3 (badminton, **MIT lisans doğrulandı**) — https://github.com/qaz812345/TrackNetV3
3. TrackNetV3 makale (PDF) — https://people.cs.nycu.edu.tw/~yushuen/data/TrackNetV3.pdf
4. SoccerNet — Re-Identification görevi — https://www.soccer-net.org/tasks/re-identification
5. SoccerNet — Tracking görevi — https://www.soccer-net.org/tasks/tracking
6. SoccerNet Game State Reconstruction (CVPRW'24) — https://openaccess.thecvf.com/content/CVPR2024W/CVsports/papers/Somers_SoccerNet_Game_State_Reconstruction_End-to-End_Athlete_Tracking_and_Identification_on_CVPRW_2024_paper.pdf
7. Sports Re-ID: Improving Re-Identification Of Players In Broadcast Videos Of Team Sports — https://arxiv.org/pdf/2206.02373
8. TrackID3x3: Multi-Player Tracking with Identification and Pose Estimation in 3x3 Basketball — https://arxiv.org/pdf/2503.18282
9. PnLCalib: Sports Field Registration via Points and Lines Optimization — https://arxiv.org/pdf/2404.08401
10. Camera Calibration in Sports with Keypoints (Roboflow) — https://blog.roboflow.com/camera-calibration-sports-computer-vision/
11. MediaPipe lisansı (**Apache-2.0 doğrulandı**) — https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE
12. A field-test battery for elite, young soccer players — https://pubmed.ncbi.nlm.nih.gov/23143702/
13. Age-Related Differences and Reliability of a Field-Based Fitness Test Battery in Young Trained Footballers — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11595939/
14. Design, Validation, and Reliability of a Basketball Skill and Performance Test Instrument in Adolescent Players — https://www.researchgate.net/publication/375094665_Design_Validation_and_Reliability_of_a_Basketball_Skill_and_Performance_Test_Instrument_in_Adolescent_Players
15. Reliability and construct validity of soccer skills tests (passing, shooting, dribbling) — https://www.researchgate.net/publication/47521348_Reliability_and_construct_validity_of_soccer_skills_tests_that_measure_passing_shooting_and_dribbling
16. Table Tennis Tutor: Forehand Strokes Classification Based on Multimodal Data and Neural Networks — https://www.mdpi.com/1424-8220/21/9/3121
17. Prototype Machine Learning Algorithms from Wearable Technology to Detect Tennis Stroke and Movement Actions — https://doi.org/10.3390/s22228868
18. ArtLabss/tennis-tracking (lisans Unlicense ama **YOLOv3 bağımlılığı var** — tuzak örneği) — https://github.com/ArtLabss/tennis-tracking
19. HomeCourt FAQ (ticari referans, pazarlama iddiası — bağımsız doğrulanmamış) — https://www.homecourt.ai/faq/general
20. Ultralytics YOLO AGPL-3.0 lisans sorunu üzerine derleme — https://medium.com/@bingbai.jp/yolo-model-licenses-a-developers-guide-da722767b6f8
21. Apache 2.0 lisanslı nesne tespiti modelleri listesi — https://roboflow.com/models-by-license/apache-2-0-licensed-object-detection
22. JuggleNet — futbol jonglörlük sayımı (blog seviyesi kaynak, hakemli değil) — https://medium.com/@logan.AI/jugglenet-using-ai-to-count-football-juggles-7a56c7b334d4
23. react-native-mediapipe pose landmark dokümantasyonu — https://cdiddy77.github.io/react-native-mediapipe/docs/api_pages/pose-landmark-detection/

### Kaynak bulunamayanlar (dürüst kayıt)
- **Frizbi (Ultimate)** için kameradan bireysel performans ölçümü: **kaynak bulunamadı.**
- **Curling** için tek kameradan taş konumu ölçümü akademik çalışması: **kaynak bulunamadı** (teknik değerlendirme geometriye dayalı çıkarımdır, literatüre değil).
- **Su topu** için telefon kamerasından bireysel ölçüm: **kaynak bulunamadı.**
- **Çim hokeyi** için amatör tek kamera analizi: **kaynak bulunamadı.**
- **Kriket** için amatör telefon çekimi analizi: **kaynak bulunamadı** (profesyonel Hawk-Eye çoklu kamera sistemidir, karşılaştırılabilir değil).

### "Doğrulanmadı" olarak işaretlenen iddialar
- RF-DETR, RT-DETR, D-FINE, RTMDet lisanslarının Apache-2.0 olduğu — ikincil kaynaklardan okundu, **repo LICENSE dosyaları kontrol edilmedi.**
- MediaPipe Object Detector'ın `sports ball` sınıfında amatör saha koşullarındaki isabet oranı — **ölçülmedi.**
- Bilinen dikey referansla (file/çember) sıçrama ölçümünün hata payı — **hakemli kaynak bulunamadı, kalibrasyon gerekli.**
- React Native MediaPipe topluluk paketlerinin bakım durumu ve Expo/New Architecture uyumu — **doğrulanmadı.**
- Cihaz üstü klip işleme süresi tahminleri (1–3 dk) — **ölçülmedi, kaba tahmin.**
- HomeCourt'un "%99 isabet" iddiası — **şirket sözcüsünün beyanıdır, bağımsız doğrulanmamıştır.**
