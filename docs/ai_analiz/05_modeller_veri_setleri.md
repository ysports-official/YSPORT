# 05 — Modeller, Veri Setleri ve Mobil Çalıştırma Altyapısı

**Tarih:** 2026-08-05
**Kapsam:** ALTYAPI araştırması. Hangi model, hangi depo, hangi veri seti, hangi lisans.
**Kapsam dışı:** Dal bazlı metrik listesi (bunu 4 ayrı ajan araştırıyor — 01–04 numaralı belgeler).

**Proje kısıtları (sports_catalog.json `ilke`):** *"Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."*
Teknik kısıtlar: React Native / Expo, Firebase Spark (ücretsiz), **sunucu yok**, her şey cihaz üstünde.

**Doğrulama notu:** Aşağıdaki her satırda "Kaynak" veya "⚠️ doğrulanmadı" işareti var.
Yıldız sayıları ve lisanslar depo sayfasından okunmuştur; okunamadıysa açıkça yazılmıştır.
**Hiçbir sayı tahmin edilerek yazılmamıştır.**

---

## A) POZ TAHMİNİ MODELLERİ (cihaz üstü)

| Model | Lisans | Boyut | Mobil FPS | 3B? | Çoklu kişi? | React Native yolu |
|---|---|---|---|---|---|---|
| **MediaPipe Pose Landmarker (BlazePose GHUM)** | **Apache-2.0** (çatı kodu; doğrulandı — `google-ai-edge/mediapipe/LICENSE`) | detector ≈3,14 MB + landmarker ≈12,9 MB (belge 01'de kaydedilmiş); lite/full/heavy varyantları — **kesin MB'ler resmî dokümanda yok, indirip ölçülmeli** | Pixel 5 native Android ≈**22–32 FPS**; tarayıcıda ≈11–12 FPS (Kaynak: karşılaştırma yazıları, ⚠️ bağımsız doğrulanmadı) | ✅ 33 nokta 2D + z (göreli derinlik, **mutlak birim değil**) | Kısmen — `num_poses` seçeneği var ama tasarım tek kişilik, kimlik sürekliliği garanti değil | ✅ `.task` dosyası paket içine gömülür; RN köprü paketleri var (bkz. F) |
| **MoveNet Lightning / Thunder** | **Apache-2.0** (TF ekosistemi) | ⚠️ kesin MB doğrulanmadı (TFLite int8/fp16 varyantları var) | Pixel 5 tarayıcı ≈**34 FPS** (Lightning); eski Android'lerde ≥25 FPS iddiası (⚠️ doğrulanmadı) | ❌ sadece 2B, 17 nokta | **MultiPose Lightning** en fazla 6 kişi; kimlik sürekliliği garantisi yok | ✅ `.tflite` → `react-native-fast-tflite` ile doğrudan; en kolay yol |
| **RTMPose (MMPose)** | **Apache-2.0** (kod doğrulandı, `open-mmlab/mmpose`, 7,8k ⭐) | RTMPose-s küçük sınıf; ⚠️ MB doğrulanmadı | RTMPose-s: **Snapdragon 865'te 70+ FPS (ncnn)**, COCO 72.2 AP (Kaynak: RTMPose makalesi arXiv 2303.07399) | ❌ 2B (3B ayrı model) | ✅ top-down, dedektörle çoklu kişi | Zor: ONNX export → `onnxruntime-react-native`. **Ağırlık lisansı ayrıca doğrulanmalı** |
| **RTMO (MMPose)** | Apache-2.0 (kod) | ⚠️ doğrulanmadı | ⚠️ doğrulanmadı | ❌ | ✅ tek aşamalı çoklu kişi | ONNX; ⚠️ mobil performansı doğrulanmadı |
| **ViTPose** | ⚠️ lisans doğrulanmadı (akademik kod; bazı sürümleri Apache-2.0) | Büyük (ViT tabanlı) | **Mobil için uygun değil** — sunucu sınıfı model | ❌ | ✅ | ❌ pratik değil |
| **YOLO-Pose (Ultralytics)** | **AGPL-3.0** | — | — | — | ✅ | ❌ **KULLANILAMAZ** (bkz. eleme listesi) |
| **YOLO-NAS-Pose (Deci)** | **Özel Deci lisansı — ticari kullanım YOK, ağırlıklar sadece ticari olmayan kullanım için; format dönüştürme dahi yazılı izne bağlı** (Kaynak: `super-gradients/LICENSE.YOLONAS-POSE.md`) | — | — | — | ✅ | ❌ **KULLANILAMAZ — AGPL'den de kötü** |
| **PP-TinyPose (PaddleDetection)** | Apache-2.0 (⚠️ doğrulanmadı — Paddle çatısı Apache-2.0'dır) | Mobil için tasarlanmış, küçük | Mobil hedefli (⚠️ sayı doğrulanmadı) | ❌ | ❌ tek kişi odaklı | Paddle Lite gerekir; RN köprüsü **kaynak bulunamadı** |
| **DistilPose** | ⚠️ doğrulanmadı (arXiv 2303.02455) | Küçük (heatmap distilasyonu) | ⚠️ doğrulanmadı | ❌ | — | Araştırma kodu; ürün değil |

**Sonuç A:** Ticari + cihaz üstü + RN için gerçekten iki aday var: **MediaPipe Pose Landmarker** ve **MoveNet**.
RTMPose lisansı temiz ve hızlı ama ONNX/ncnn boru hattı Expo'da ciddi iş yükü.

---

## B) HAREKET TANIMA (Action Recognition) MODELLERİ

| Çatı / Model | Lisans | Hazır ağırlık? | Mobilde çalışır mı? | Not |
|---|---|---|---|---|
| **MMAction2** (open-mmlab) | **Apache-2.0** (doğrulandı, 5,1k ⭐, son sürüm **v1.2.0 — 12 Ekim 2023**) | ✅ geniş model zoo | ❌ doğrudan hayır — PyTorch eğitim/çıkarım çatısı; export gerekir | Kod Apache-2.0, ancak **ağırlıklar çoğunlukla NC lisanslı veri setleriyle eğitilmiştir → ticari kullanım riskli** |
| **ST-GCN / STGCN++ / CTR-GCN / 2s-AGCN** (iskelet tabanlı) | MMAction2 içinden Apache-2.0 (kod) | ✅ | ⚠️ mümkün — **girdi iskelet olduğu için model çok küçüktür**; bizim için en umut verici aile | Girdi = poz noktaları, video değil → cihazda ucuz. **Kendi verimizle sıfırdan eğitirsek lisans sorunu da biter** |
| **PoseC3D** | Apache-2.0 (kod) | ✅ | ⚠️ 3D CNN, ST-GCN'den ağır | İskelet → ısı haritası → 3D CNN |
| **SlowFast / X3D / SlowOnly** | Apache-2.0 (kod, PySlowFast/MMAction2) | ✅ | ❌ ham video 3D CNN, telefonda gerçek zamanlı değil | — |
| **VideoMAE / VideoMAE V2** | ⚠️ kod lisansı doğrulanmadı (MMAction2 içinden Apache-2.0 uygulaması var) | ✅ | ❌ transformer, mobil dışı | — |

**Kritik tespit:** Ham video sınıflandırıcıları (SlowFast, VideoMAE, X3D) bizim mimarimize **uymuyor**.
Doğru yol: **poz → iskelet dizisi → küçük iskelet tabanlı sınıflandırıcı (ST-GCN ailesi) veya basit sinyal işleme.**
Belge 03'ün "nesne tespitini atla, landmark açısal hızından say" önerisi bununla tutarlı ve daha da ucuzdur.

---

## C) AÇIK VERİ SETLERİ (spor)

⚠️ **En önemli bulgu: bu alandaki veri setlerinin büyük çoğunluğu CC BY-NC (ticari kullanım YASAK).**

| Veri seti | Ölçek | Lisans | Ticari? | Kaynak / indirme |
|---|---|---|---|---|
| **FineGym** (Gym99 / Gym288 / Gym530) | 99 / 288 / 530 jimnastik element sınıfı | **CC BY-NC 4.0** (doğrulandı, proje sayfası) | ❌ **TİCARİ KULLANIM YASAK** | sdolivia.github.io/FineGym — ayrıca videolar YouTube linkli, birçoğu ölü |
| **MultiSports** | Çok kişili uzamsal-zamansal spor aksiyonları (ICCV 2021) | **CC BY-NC 4.0** (doğrulandı, depo) | ❌ **TİCARİ KULLANIM YASAK** | github.com/MCG-NJU/MultiSports (HuggingFace / CodaLab) |
| **SportsMOT** | Çoklu nesne takibi, çeşitli spor sahneleri (ICCV 2023) | **CC BY-NC 4.0** (doğrulandı) | ❌ **TİCARİ KULLANIM YASAK** | github.com/MCG-NJU/SportsMOT |
| **Diving48** | Dalış aksiyon sınıfları (RESOUND, UCSD) | ⚠️ **doğrulanmadı** — proje sunucusu (svcl.ucsd.edu) erişilemedi | ⚠️ bilinmiyor; akademik varsayılmalı | svcl.ucsd.edu/projects/resound/dataset.html (erişim hatası) |
| **MTL-AQA** | 1412 dalış örneği, 16 etkinlik (Kaynak: AQA literatürü) | ⚠️ **depoda açık lisans YOK** — okundu, belirtilmemiş | ⚠️ bilinmiyor → **ticari kullanma** | github.com/ParitoshParmar/MTL-AQA |
| **AQA-7** | 7 aksiyon, 1189 video (803 eğitim / 303 test) | ⚠️ **doğrulanmadı** | ⚠️ bilinmiyor | akademik yayın üzerinden |
| **FSD-10 / FR-FS (figür kayağı)** | 10 sınıf (arXiv 2307.02730 çok-modlu figür kayağı veri seti de var) | ⚠️ **doğrulanmadı** | ⚠️ bilinmiyor | — |
| **Penn Action** | 2326 video, 15 sınıf (Kaynak: literatür) | ⚠️ **lisans kaynak bulunamadı** | ⚠️ bilinmiyor | — |
| **UCF101 (spor alt kümesi)** | 101 sınıf | **Özel/custom lisans** (CRCV UCF); CC değil | ⚠️ ticari izin **doğrulanmadı** | crcv.ucf.edu/research/data-sets/ucf101/ |
| **Sports-1M** | ~1M YouTube videosu | Anotasyonlar açık; **videolar YouTube ToS'a tabi** | ❌ pratikte ticari kullanım YouTube ToS ile çatışır | — |
| **FineSports** (CVPR 2024) | Çok kişili hiyerarşik spor videosu | ⚠️ **doğrulanmadı** | ⚠️ bilinmiyor | CVPR 2024 açık erişim |
| **OlympicSports** | 16 sınıf (klasik) | ⚠️ **doğrulanmadı** | ⚠️ bilinmiyor | — |

**Stratejik sonuç:** Bu veri setlerinin hiçbiri ürüne konulacak bir model eğitmek için güvenle kullanılamaz.
**Ama buna ihtiyacımız da yok:** `ilke` gereği yetenek tahmini yapmıyoruz, ölçüm kaydediyoruz.
Ölçüm = poz noktalarından geometri/zaman hesabı → **eğitilmiş sınıflandırıcı gerekmez → veri seti lisansı sorunu ortadan kalkar.**
Veri setleri yalnızca **doğruluk testi (offline benchmark)** için, akademik kapsamda kullanılabilir — üründe değil.

---

## D) HAZIR GITHUB PROJELERİ (spor / fitness analizi)

⚠️ Bu tabloda yıldız ve tarih alanları arama sonucu özetlerinden gelmektedir; **depo sayfasından tek tek doğrulanmamıştır** — entegrasyondan önce açıp bakılmalı.

| Proje | Ne yapıyor | Lisans | ⭐ / güncellik | Olgunluk |
|---|---|---|---|---|
| `yakupzengin/fitness-trainer-pose-estimation` | Gerçek zamanlı tekrar sayımı + form geri bildirimi (squat, şınav, biceps) | **MIT** (arama sonucu; ⚠️ depodan doğrulanmadı) | ⚠️ doğrulanmadı | Demo/örnek seviyesi |
| `yo-WASSUP/Good-GYM` | Poz tahmini + egzersiz sayacı + geri bildirim | **MIT** (⚠️ doğrulanmadı) | ⚠️ doğrulanmadı | Demo |
| `RiccardoRiccio/Fitness-AI-Trainer-...` | Otomatik egzersiz tanıma + sayım, web uygulaması | ⚠️ doğrulanmadı | ⚠️ doğrulanmadı | Uygulama seviyesi, en olgun görünen |
| `DanielGuarnizo/Pose-Estimation-for-Fitness-Exercise-Analysis` | MediaPipe + scikit-learn ile tekrar fazı sınıflandırma → sayım + kalite | ⚠️ doğrulanmadı | ⚠️ doğrulanmadı | Araştırma kodu — **ama bizim yaklaşımımıza en yakın mimari** |
| `CyberMaryVer/workout-app` | MediaPipe ile poz tanıma + tekrar sayımı örneği | ⚠️ doğrulanmadı | ⚠️ doğrulanmadı | Örnek |
| `PJunhyuk/exercise-pose-analyzer` | Poz tahmini tabanlı egzersiz analizi | ⚠️ doğrulanmadı | ⚠️ eski olabilir | Araştırma |
| **Halter bar yolu takibi (barbell path)** | — | — | — | **Doğrudan, bakımı süren, lisansı temiz bir depo BULUNAMADI**; TrackFit-AI sensör (giyilebilir) tabanlı, kamera değil |
| **Yüzme stroke sayımı** | — | — | — | **Kaynak bulunamadı** (açık kaynak, çalışır durumda) |
| **Basketbol atış analizi (açık kaynak, lisansı temiz)** | — | — | — | **Kaynak bulunamadı** — mevcut örneklerin çoğu Ultralytics YOLO (AGPL) tabanlı, kullanılamaz |

**Değerlendirme:** Bu depoların hiçbiri "al ve ürüne koy" seviyesinde değil.
Hepsi Python/OpenCV masaüstü demoları; React Native'e taşınmaları gerekir.
**Değerleri: fikir ve algoritma referansı** (tekrar sayımının faz-geçişi mantığı, açı eşikleri). Kod kopyalanacaksa lisans tek tek doğrulanmalı.

---

## E) HAREKET KALİTESİ DEĞERLENDİRME (Action Quality Assessment — AQA)

Bu alan bizim işimize kavramsal olarak en yakın literatür alanıdır.

| Kaynak | Ne | Lisans | Mobilde? |
|---|---|---|---|
| `ZhouKanglei/Awesome-AQA` ve `Lyman-Smoker/Awesome-AQA` | AQA makale/veri seti derlemesi — **başlangıç noktası olarak en verimli iki liste** | Liste (kod değil) | — |
| `haoyin116.github.io/Survey_of_AQA` | "A Decade of Action Quality Assessment" — en geniş sistematik derleme | Yayın | — |
| `yuxumin/CoRe` (ICCV 2021) | Grup-farkındalıklı karşılaştırmalı regresyon; MTL-AQA için önceden eğitilmiş model var | ⚠️ doğrulanmadı | ❌ araştırma kodu, PyTorch, ağır omurga (I3D) |
| `nzl-thu/MUSDL` | Belirsizlik farkındalıklı skor dağılımı öğrenme; AQA-7 / MTL-AQA / JIGSAWS | ⚠️ doğrulanmadı | ❌ |
| `baiyang4/aqa_tpt` | Temporal Parsing Transformer | ⚠️ doğrulanmadı | ❌ |
| `Luciferbobo/DAE-AQA` | Skor dağılımı regresyonu (otokodlayıcı) | ⚠️ doğrulanmadı | ❌ |
| TSA-Net (ACM-MM 2021) | Tube Self-Attention; AQA-7 + MTL-AQA'da SOTA | ⚠️ doğrulanmadı | ❌ |

### ⚠️ AQA hakkında dürüst değerlendirme — ve projeye uygunluğu

**Literatürdeki AQA = hakem puanını tahmin etmek.** Modeller MTL-AQA/AQA-7 üzerinde eğitilir ve çıktıları
"bu dalışa hakem kaç verir" sorusuna cevaptır. Bu:

1. Projenin `ilke` maddesiyle **doğrudan çelişir** — bu bir yetenek/kalite **tahmini**dir, ölçüm değildir.
2. Eğitildikleri veri setleri **NC lisanslı veya lisanssız** → ağırlıklar ticari olarak kullanılamaz.
3. Omurgaları I3D/C3D sınıfı → **telefonda çalışmaz**, sunucu ister; bizde sunucu yok.

**Sonuç: AQA literatürü ürün için kullanılamaz.** Değeri sadece fikirsel: hangi hareket
özelliklerinin (açı, simetri, tempo tutarlılığı, faz süresi) kaliteyle ilişkilendirildiğini gösterir.
Biz bunları **model olarak değil, açıkça tanımlı ölçüm olarak** kaydederiz (ör. "diz açısı en düşük 78°",
"tekrar süresi standart sapması 0,14 sn") ve puan vermeyiz.

---

## F) MOBİLDE ÇALIŞTIRMA YOLU (React Native / Expo)

**Bugünkü durum:** `ysports-mobile/assets/app_bundle.html` içinde MediaPipe bir **WebView + CDN (jsdelivr)**
üzerinden yükleniyor. Sorunlar: çevrimdışı çalışmaz, CDN sürümü kaybolursa özellik ölür,
her açılışta harici istek (genç kullanıcı → gizlilik sorunu), WebView'da FPS düşük.

| Yol | Paket | Lisans | Expo? | Bakım | APK etkisi | Değerlendirme |
|---|---|---|---|---|---|---|
| **A. TFLite native** | `react-native-fast-tflite` | **MIT** (doğrulandı) | ✅ **config plugin ile Expo destekli** (doğrulandı) | 1,2k ⭐, 174 commit, aktif (doğrulandı) | native TFLite runtime + model MB'leri; ⚠️ kesin sayı doğrulanmadı | **En güçlü aday.** GPU (Android) / CoreML (iOS) delegate; zero-copy; VisionCamera frame processor ile doğrudan; model `.tflite` olarak pakete gömülür → **çevrimdışı** |
| **B. MediaPipe native köprüsü** | `@thinksys/react-native-mediapipe`, `react-native-mediapipe-posedetection`, `@gymbrosinc/react-native-mediapipe-pose` | ⚠️ **her biri ayrı doğrulanmalı** | ⚠️ prebuild + dev-client gerekir | ⚠️ **hepsi küçük/tek geliştirici; bakım riski yüksek** | `pose_landmarker_full.task` paket içinde (gymbros'ta otomatik) | 33 nokta + 3B doğrudan gelir, en az kod. **Ama tedarik zinciri riski var** — biri terk edilirse takılırız |
| | `cdiddy77/react-native-mediapipe` | **MIT**, **78 ⭐** (doğrulandı) | ⚠️ doğrulanmadı | ⚠️ son commit tarihi okunamadı | — | Küçük topluluk; README'de poz değil "object detection" öne çıkıyor |
| **C. ONNX Runtime** | `onnxruntime-react-native` (Microsoft) | **MIT** | ⚠️ **Expo prebuild + custom dev client zorunlu** (doğrulandı) | v1.24.3, ~4 ay önce yayınlandı (doğrulandı) | Runtime ~onlarca MB olabilir (⚠️ doğrulanmadı) | RTMPose gibi ONNX modelleri için tek yol. Expo'da bilinen kurulum sorunları var (GitHub Discussion #26536) |
| **D. ExecuTorch (Meta/PyTorch)** | `react-native-executorch` (Software Mansion) | **MIT**, **1,7k ⭐** (doğrulandı) | ✅ Expo managed + dev-client destekli (doğrulandı) | Aktif geliştirme | ⚠️ doğrulanmadı | Deklaratif hook API'si güzel; **ama hazır poz tahmini modeli listede DOĞRULANMADI** — LLM/vision genel destek var, pose için kendi modelimizi export etmemiz gerekir |
| **E. TensorFlow.js (WebView / RN)** | `@tensorflow/tfjs-react-native` | Apache-2.0 | ✅ | ⚠️ **bakım durumu doğrulanmadı; ekosistem yavaşladı** | — | Bugünkü CDN çözümünün "biraz daha iyi" hali. Yine de yavaş. **Önerilmez** |
| **F. Mevcut: WebView + CDN** | — | — | — | — | 0 MB | ❌ **çevrimdışı çalışmaz, değiştirilmeli** |

---

## HEMEN KULLANILABİLİR (lisans temiz + mobilde çalışır + bakımı sürüyor)

| # | Bileşen | Lisans | Neden |
|---|---|---|---|
| 1 | **MediaPipe Pose Landmarker** (`.task` / `.tflite`, pakete gömülü) | Apache-2.0 (çatı) | Cihaz üstü tasarlanmış, 33 nokta + göreli 3B, GPU delegate. ⚠️ Ağırlıkların model kartı lisansı entegrasyondan önce okunmalı |
| 2 | **MoveNet Lightning/Thunder** (`.tflite`) | Apache-2.0 | En hafif; MediaPipe yetmezse veya çok kişi (MultiPose ≤6) gerekirse yedek |
| 3 | **`react-native-fast-tflite`** | MIT | Expo config plugin, aktif bakım, GPU/CoreML delegate, model gömme |
| 4 | **`react-native-vision-camera`** (frame processor) | ⚠️ lisans doğrulanmadı (MIT olduğu biliniyor, teyit et) | Kamera karesini native tarafta modele vermenin standart yolu |
| 5 | **`react-native-executorch`** | MIT | İleride kendi küçük ST-GCN modelimizi export edip çalıştırmak için gerçekçi yol |
| 6 | **MMPose / MMAction2 (kod)** | Apache-2.0 | **Sadece geliştirme makinesinde** — kendi verimizle model eğitmek/export etmek için. Hazır ağırlıkları üründe kullanma |
| 7 | **Awesome-AQA listeleri + AQA survey** | Yayın | Hangi ölçülebilir özelliklerin anlamlı olduğunu öğrenmek için okuma kaynağı |

## LİSANS YÜZÜNDEN ELENDİ

| Eleme | Lisans | Neden |
|---|---|---|
| **Ultralytics YOLOv8/v11-Pose** | **AGPL-3.0** | AGPL, ağ üzerinden hizmet verildiğinde bile kaynak açma zorunluluğu getirir. Kapalı kaynak mobil uygulamada kullanılamaz. Ticari lisans ücretli |
| **YOLO-NAS / YOLO-NAS-Pose (Deci)** | Özel Deci lisansı | Ağırlıklar **sadece ticari olmayan** kullanım. Ayrıca yeniden dağıtım, alt lisans ve **format dönüştürme** dahi yazılı izne bağlı. AGPL'den daha kısıtlayıcı |
| **FineGym** | CC BY-NC 4.0 | **TİCARİ KULLANIM YASAK** |
| **MultiSports** | CC BY-NC 4.0 | **TİCARİ KULLANIM YASAK** |
| **SportsMOT** | CC BY-NC 4.0 | **TİCARİ KULLANIM YASAK** |
| **Sports-1M** | YouTube ToS | Videoların ticari yeniden kullanımı ToS ile çatışır |
| **MTL-AQA / AQA-7 / Diving48 / Penn Action / FSD-10 / OlympicSports** | Lisans **belirtilmemiş veya doğrulanamadı** | Lisansı bilinmeyen veri seti = ticari üründe kullanılamaz. Varsayılan "hayır" |
| **AQA önceden eğitilmiş ağırlıkları (CoRe, MUSDL, TSA-Net, DAE-AQA)** | Türev lisans belirsiz | NC veri setleri üzerinde eğitildiler; ayrıca mobil dışı ve `ilke` ile çelişiyor |

## İLK ADIM — bugünkü CDN kurulumunu neyle değiştirmeliyiz

**Önerilen değişim: WebView + jsdelivr CDN → `react-native-vision-camera` + `react-native-fast-tflite` + pakete gömülü MediaPipe/MoveNet `.tflite`.**

Neden bu (B yolu — hazır MediaPipe RN köprüsü — yerine):
- `react-native-fast-tflite` **MIT + Expo config plugin + aktif bakım** — üçü birden doğrulandı.
- MediaPipe RN köprü paketlerinin hepsi küçük, tek geliştiricili; birinin terk edilmesi bizi kilitler.
- TFLite dosyası bizim varlığımızdır: model değişse bile (MediaPipe → MoveNet) altyapı aynı kalır.

Uygulama sırası:
1. `pose_landmarker_lite` / MoveNet Lightning `.tflite` dosyasını indir, **gerçek MB'sini ölç ve yaz** (bugün hiçbir belgede doğrulanmış bir sayı yok).
2. Bir Expo dev-client build'inde `react-native-fast-tflite` ile tek kare üzerinde çalıştır, FPS'i **kendi cihazımızda ölç** — internetteki FPS iddialarına güvenme.
3. Ölçüm mantığını (açı, tekrar sayımı, süre) **JS tarafında saf fonksiyon** olarak yaz — model değişse de bu katman aynı kalır.
4. Çevrimdışı çalıştığını uçak modunda doğrula → CDN bağımlılığını `app_bundle.html`'den kaldır.

Eğer hızlı bir ara adım gerekiyorsa: **MediaPipe'ın `.task`/`.wasm` varlıklarını CDN yerine `assets/` altına indirip WebView'a yerelden yükle.** Bu tek başına çevrimdışı sorununu ve gizlilik sorununu çözer, mimariyi değiştirmez — ama FPS sorununu çözmez.

---

## AÇIK KALAN / DOĞRULANMAMIŞ NOKTALAR

- MediaPipe ve MoveNet **model ağırlıklarının** ayrı model-kartı lisansı var mı — **doğrulanmadı** (çatı kodu Apache-2.0).
- lite/full/heavy `.task` dosyalarının gerçek MB değerleri — **ölçülmedi**.
- `react-native-fast-tflite` + VisionCamera'nın APK boyutuna net etkisi — **doğrulanmadı**.
- `react-native-executorch`'un hazır poz tahmini modeli sunup sunmadığı — **doğrulanmadı** (dokümantasyon sayfası 404 verdi).
- D bölümündeki GitHub depolarının yıldız/tarih/lisans bilgileri — **depo sayfasından tek tek doğrulanmadı**.
- Diving48 lisansı — proje sunucusu erişilemedi, **doğrulanmadı**.
- RTMPose/RTMO **ağırlıklarının** lisansı (kod Apache-2.0) — **doğrulanmadı**.
- Yüzme stroke sayımı, halter bar yolu, basketbol atışı için lisansı temiz çalışan açık kaynak proje — **kaynak bulunamadı**.

## KAYNAKLAR

- MediaPipe — https://github.com/google-ai-edge/mediapipe (Apache-2.0)
- MediaPipe Pose Landmarker — https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker
- MMPose (RTMPose, RTMO) — https://github.com/open-mmlab/mmpose (Apache-2.0, 7,8k ⭐)
- MMAction2 — https://github.com/open-mmlab/mmaction2 (Apache-2.0, 5,1k ⭐, v1.2.0 / 2023-10-12)
- RTMPose makalesi — https://arxiv.org/pdf/2303.07399
- YOLO-NAS-Pose lisansı — https://github.com/Deci-AI/super-gradients/blob/master/LICENSE.YOLONAS-POSE.md
- FineGym — https://sdolivia.github.io/FineGym/ (CC BY-NC 4.0)
- MultiSports — https://github.com/MCG-NJU/MultiSports (CC BY-NC 4.0)
- SportsMOT — https://github.com/MCG-NJU/SportsMOT (CC BY-NC 4.0)
- UCF101 — https://www.crcv.ucf.edu/research/data-sets/ucf101/
- MTL-AQA — https://github.com/ParitoshParmar/MTL-AQA
- Awesome-AQA — https://github.com/ZhouKanglei/Awesome-AQA , https://github.com/Lyman-Smoker/Awesome-AQA
- AQA survey — https://haoyin116.github.io/Survey_of_AQA/
- CoRe — https://github.com/yuxumin/CoRe | MUSDL — https://github.com/nzl-thu/MUSDL | TPT — https://github.com/baiyang4/aqa_tpt
- react-native-fast-tflite — https://github.com/mrousavy/react-native-fast-tflite (MIT, 1,2k ⭐)
- react-native-executorch — https://github.com/software-mansion/react-native-executorch (MIT, 1,7k ⭐)
- onnxruntime-react-native — https://www.npmjs.com/package/onnxruntime-react-native (v1.24.3)
- react-native-mediapipe (cdiddy77) — https://github.com/cdiddy77/react-native-mediapipe (MIT, 78 ⭐)
- @thinksys/react-native-mediapipe — https://github.com/ThinkSys/mediapipe-reactnative
