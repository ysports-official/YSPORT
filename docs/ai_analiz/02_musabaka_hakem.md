# 02 — Müsabaka ve Hakem Aileleri: Telefon Kamerasından Ne Ölçülebilir?

**Kapsam:** 18 dal — `musabaka` ailesi (10) + `hakem` ailesi (8)
**Tarih:** 2026-08-05
**Kısıt:** Tek telefon kamerası, cihaz üstü çalışma (sunucu yok, Firebase Spark), MUTLAK birim yasak.
**İlke (katalogdan):** *"Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."*

---

## 0. Önce üç sert gerçek

Bu üç madde, aşağıdaki tüm tabloların ön koşuludur. Kabul edilmezse doküman geçersizdir.

### 0.1 Ölçek problemi çözülmedi, çözülemez
Tek kameradan piksel → metre dönüşümü, kameranın odak uzaklığı **ve** objeye uzaklığı bilinmeden kurulamaz. Bu yüzden `yasak_alanlar` listesindeki her şey (kosu_hizi_kmh, mesafe_m_video, vurus_kuvveti_n, yumruk_hizi_ms) gerçekten ölçülemez — kod hilesiyle de, "kalibrasyon ekranı"yla da değil. Uygulamada mevcut olan `maxWristSpeed` değeri **gövde boyuna normalize edilmiş bağıl bir endekstir**, m/s değildir ve öyle etiketlenmemelidir.

**Ölçeksiz ölçülebilen üç sınıf vardır ve fırsat tam olarak buradadır:**
1. **Sayım** (kaç yumruk, kaç dönüş, kaç tekrar) — birimsiz.
2. **Zaman** (havada kalma, aktif süre oranı, kombinasyon süresi) — kare sayısı ile ölçülür, ölçek gerekmez.
3. **Açı ve oran** (diz açısı, gövde çizgisi sapması, sol/sağ simetri) — piksel oranı olduğu için ölçekten bağımsız.

### 0.2 Dövüşte kadroda İKİ kişi var — bu tek başına bir proje riski
Mevcut kod `MediaPipe Pose` (eski `@mediapipe/pose` JS çözümü) kullanıyor; bu çözüm **tek kişiliktir**. Ringde/tatamide iki sporcu varken model, karede en belirgin gövdeyi seçer ve **kare kare rakibe atlayabilir**. Bu atlama, bilek hızında sahte sıçrama üretir ve mevcut eşik tabanlı sayaç bunu "yumruk" sayar. Yani **maç videosunda mevcut sayaç güvenilmezdir.**

Sonuç: ilk sürümde **yalnızca tek kişilik senaryolar** desteklenmelidir — gölge boks, kum torbası/pad çalışması, teknik tekrar (kata/poomsae), jimnastik seri. Müsabaka videosu analizi kapsam dışıdır ve öyle etiketlenmelidir.

Çoklu kişi gerektiğinde çözüm: yeni **MediaPipe Pose Landmarker** görevinin `num_poses > 1` seçeneği (doğrulandı — resmî dokümanda `num_poses` varsayılanı 1, "0'dan büyük herhangi bir tamsayı"). Ancak bu, kişiler arasında **kimlik takibi (ID tracking) sağlamaz**; sporcuyu rakipten ayırmak için ek bir eşleştirme mantığı (t-shirt rengi, başlangıç karesinde kullanıcı dokunuşu ile seçim) gerekir. *Bu ek mantığın doğruluğu bizim tarafımızdan test edilmedi — doğrulanmadı.*

### 0.3 "AI hakem" var ama telefonla değil
FIG'in Fujitsu ile kullandığı Judging Support System, kamera değil **3D lazer/LiDAR sensörü** ile çalışır; derinlik görüntüsünden iskelet çıkarır. Yani jimnastikte gerçekten çalışan hakem-destek sistemi, tek RGB kameradan **değil**, derinlik sensöründen beslenir. Bunu telefon kamerasıyla eşdeğer sunmak yanlış olur. Bizim yapabileceğimiz, hakem puanının kendisi değil, **hakem kriterlerinin ölçülebilir alt kümesidir** (bkz. §2).

---

## 1. Havada kalma süresinden sıçrama yüksekliği: NET CEVAP

**Soru:** `h = g·t²/8` meşru bir yol mu?

**Cevap: Fizik doğru, uygulanabilirliği kare hızına bağlı. 30 fps'te HAYIR, 120 fps'te sınırda, 240 fps'te EVET.**

Formül literatürde standarttır (Pueo ve ark., *Biology of Sport* 2023: `h = t²g/8`). Ölçek gerektirmez — bu yüzden `yasak_alanlar` ihlali **değildir**. Sorun ölçek değil, **zaman kuantizasyonudur**.

Hata türevi: `dh = (g·t/4)·dt`. Kalkış ve iniş karelerinin her biri en fazla bir kare periyodu belirsizdir; pratik üst sınır `dt ≈ 1 kare`.

Tipik bir genç sporcu sıçraması (t = 0.45 s → h ≈ 24.8 cm):

| Kare hızı | dt (1 kare) | Yükseklik hatası | Bağıl hata |
|---|---|---|---|
| 30 fps | 33.3 ms | **± 3.7 cm** | ~15 % |
| 60 fps | 16.7 ms | ± 1.8 cm | ~7.4 % |
| 120 fps | 8.3 ms | ± 0.9 cm | ~3.7 % |
| 240 fps | 4.2 ms | ± 0.5 cm | ~1.9 % |

Bu hesap katalogdaki `dikey_sicrama` notuyla ("30 fps'te ±4 cm hata") ve `sicrama_yuksekligi: guvenilir_30fps = false` bayrağıyla **birebir tutarlıdır**. Referans çalışmanın gözlemci-tabanlı teknik hatası daha küçüktür (120 Hz'de %1.4, 240 Hz'de %0.7) çünkü orada insan gözlemci kareyi seçer ve çalışma 120 Hz altını hiç incelememiştir; yukarıdaki tablo otomatik tespit için **kötümser üst sınırdır**.

**Karar:**
- **cm cinsinden sıçrama yüksekliği yalnızca ≥120 fps yavaş çekimde gösterilir**, ve her zaman hata payıyla ("24.8 cm ± 0.9").
- 30 fps'te **yükseklik hiç gösterilmez**; onun yerine ham **havada kalma süresi (ms)** ve **kare sayısı** kaydedilir. Bu, sporcunun kendi geçmişiyle karşılaştırma için yeterlidir ve dürüsttür.
- Ek hata kaynağı: ayak bileği açısının kalkış ve iniş arasında 10°–20° değişmesi tek başına ~%6.5 hata üretir (PeerJ 2024). Yani 240 fps'e çıkmak bile mutlak doğruluğu garanti etmez; **karşılaştırma her zaman sporcunun kendi serisi içinde yapılmalıdır.**

---

## 2. Dal başına ölçülebilirlik tablosu

Zorluk: 1 = bugün yapılabilir, 5 = araştırma projesi.
"Gereken kare hızı" = metriklerin çoğunun anlamlı olduğu en düşük hız.

### 2.1 Müsabaka ailesi (10 dal)

> **Aile kuralı:** Sonuç + SIKLET birlikte kaydedilmezse anlamsız. Aşağıdaki video metrikleri **Katman 3**'tür; Katman 1 (federasyon sonucu + sıklet) her zaman üsttedir ve video onu ezemez.

| Dal | ÖLÇÜLEBİLİR (tek kamera, ölçeksiz) | ÖLÇÜLEMEZ | Kare hızı | Zorluk |
|---|---|---|---|---|
| **Boks** | Vuruş sayısı; sol/sağ dağılımı ve simetri oranı; kombinasyon uzunluğu (ardışık vuruş) ve kombinasyon sayısı; aktif kare oranı; gard yüksekliği (bilek-çene y-farkı) ve gard düşme süresi %; ayak açıklığı / duruş genişliği (gövde boyuna oranla); yumruk başına dönüş süresi (geri çekilme) | Yumruk hızı m/s; vuruş kuvveti N/kg; isabet/temas (rakip yok veya oklüzyon); "yetenek" | 60 fps sayım için yeterli; **tip sınıflandırması için 60 fps önerilir** | 2 (sayım) / 4 (jab-kroşe-aparkat ayrımı) |
| **Kickboks** | Boks metriklerinin tamamı + tekme sayısı; tekme yüksekliği (kalça-ayak bileği açısı, derece); el/ayak oranı | Aynı yasaklar + temas gücü | 60 fps | 3 / 4 |
| **MMA** | Ayakta duruş fazında boks/kickboks metrikleri; aktif süre oranı; duruş değişim sayısı | Yer mücadelesi (grappling) tamamen — ağır oklüzyon, iki gövde iç içe; kontrol süresi; submission | 60 fps | 5 (yer fazı pratikte yapılamaz) |
| **Taekwondo** | Poomsae/teknik tekrarında: tekme sayısı; tekme yüksekliği açısı; denge süresi (tek ayak); dönüşlü tekniklerde gövde rotasyon sayısı; sol/sağ bacak simetrisi | Vuruş kuvveti (resmî PSS elektronik yelekten gelir, kameradan değil); puan | 60 fps (tekme çok hızlı) | 3 |
| **Karate** | Kata'da: teknik sayısı; duraklama (kime) süresi; duruş açıları (zenkutsu diz açısı); sol/sağ simetri; ritim düzenliliği (teknikler arası süre std sapması) | Kumite'de temas/isabet; hakem puanı; güç | 60 fps | 3 (kata) / 5 (kumite) |
| **Judo** | Uchi-komi (teknik tekrarı) sayısı ve tempo; giriş süresi (tsukuri); tek ayak denge süresi; hazırlık duruşu simetrisi | Atış kalitesi, ippon; partnerli her şey (iki gövde iç içe, MediaPipe tek kişi); kavrama (gi) | 30–60 fps | 4 (partnersiz drill) / 5 (müsabaka) |
| **Güreş** | Solo drill: sprawl sayısı, girişteki çökme derinliği (kalça y düşüşü / gövde boyu), tekrar temposu, aktif süre | Müsabakanın tamamı — sürekli oklüzyon, yerde iç içe iki gövde. Poz tahmini burada çöker. | 30 fps | 5 |
| **Serbest Güreş** | Aynı — solo drill/kondisyon | Aynı | 30 fps | 5 |
| **Grekoromen Güreş** | Aynı — solo drill; üst gövde ağırlıklı olduğu için sprawl yerine kavrama girişi tekrarı | Aynı; ayrıca kavrama/kilit hiç görülmez | 30 fps | 5 |
| **Eskrim** | Hamle (lunge) sayısı; hamle derinliği (ön diz–arka ayak açıklığı / gövde boyu); en-garde diz açısı; ileri-geri yön değiştirme sıklığı; kol uzatma-toparlama süresi | Silah ucunun konumu (ince, hızlı, sıklıkla bulanık — poz modeli silahı hiç görmez); dokunuş/touche (resmî sistem elektriklidir); mesafe (m) | **120 fps** (hamle çok hızlı, 30 fps'te bulanır) | 4 |

**Tepki süresi hakkında not:** Uygulama içinde bir uyaran (ekranda ışık/ses) verilip ilk hareket karesi tespit edilirse tepki süresi ölçülebilir ve bu **ölçek gerektirmez**. Ancak toplam gecikme = kamera kuyruğu + model çıkarımı (10–40 ms) + ekran gecikmesidir; **mutlak ms değeri sistematik olarak şişer**. Bu yüzden yalnızca **aynı cihazda, sporcunun kendi geçmişiyle** karşılaştırılmalıdır. Cihazlar arası kıyas yapılmamalıdır.

### 2.2 Hakem ailesi (8 dal)

> **Aile kuralı:** Zorluk (D) ve uygulama (E) AYRI kaydedilir. Aşağıdaki video metrikleri **E'nin (uygulama) ölçülebilir alt kümesine** yaklaşır; **D'ye (zorluk) yaklaşmaz** — zorluk, elementin kod tablosundaki adıyla belirlenir, o da element tanıma gerektirir (zorluk 5).

| Dal | ÖLÇÜLEBİLİR | ÖLÇÜLEMEZ | Kare hızı | Zorluk |
|---|---|---|---|---|
| **Trampolin** | **Havada kalma süresi** (ms, kare sayımıyla — en temiz metrik); sıçrama sayısı; salto/rotasyon sayısı (gövde vektörü açısının sarmalı); burgu (twist) sayısı — sınırlı; vücut çizgisi sapması (omuz-kalça-ayak bileği doğrusallığı, derece); iniş sonrası yatay kayma (gövde boyuna oranla); ardışık sıçramalarda süre tutarlılığı (std) | D puanı; hakem E puanı; mutlak yükseklik (<120 fps); burgu yönü karışırsa sayım | **120 fps** (rotasyon 30 fps'te aliasing yapar) | 2 (süre+sayım) / 4 (burgu) |
| **Cimnastik (artistik)** | Havada kalma süresi; salto sayısı; iniş stabilitesi (iniş sonrası ek adım sayısı, gövde salınımı); diz/kalça açısı — tuck/pike/layout ayrımı; bacak ayrıklığı (istenmeyen açılma, derece); el üstü duruşta gövde çizgisi sapması ve tutma süresi | D puanı; element tanıma; alet üstünde oklüzyon (barfiks/paralel — alet vücudu keser); hakem kesintileri | **120 fps** | 3 (yer/atlama) / 5 (aletli) |
| **Ritmik Jimnastik** | Pivot (dönüş) sayısı ve tutma süresi; denge duruşu süresi; bacak açısı (split açıklığı, derece); sıçrama havada kalma süresi; vücut çizgisi | Alet (top, kurdele, çember) hareketi — poz modeli aleti görmez, ayrı bir nesne tespiti gerekir; alet hataları; sanatsal puan | 60–120 fps | 4 |
| **Parkur** | Sıçrama sayısı ve havada kalma süresi; iniş amortisman derinliği (diz açısı minimumu) ve iniş süresi; yön değiştirme sıklığı; hareketin kesintisizliği (durma sayısı) | Atlanan mesafe/yükseklik (m — ölçek yok, ayrıca çevre hareketli); engel yüksekliği; risk/zorluk | 60 fps | 3 |
| **Snowboard** | **Önce alt dal seçilmeli** (katalog uyarısı). Freestyle: havada kalma süresi; rotasyon sayısı (180/360/540 — gövde yönü sarmalı); iniş stabilitesi | Alpine dalları zaten ZAMAN ailesindedir, kamera gereksiz; hız; hava koşulu; kamera sabitliği (kar/mesafe/kayan konu) | 60–120 fps, **sabit tripod şart** | 4 (saha koşulları) |
| **Sörf** | Manevra sayısı (kaba); dalgada geçirilen süre; ayağa kalkma (pop-up) süresi | Neredeyse her şey: sporcu çok uzak (poz landmark'ları güvenilmez), su/köpük arka planı, dalga her heat'te farklı (katalog uyarısı), kamera kıyıdan | — | **5 — ilk sürümde YAPILMAMALI** |
| **Vücut Geliştirme** | Poz tutma süresi; simetri oranı (sol/sağ uzuv açı farkı); poz açı tekrarlanabilirliği (aynı pozun seanslar arası açı farkı) | Kas kütlesi, yağ oranı, "kondisyon" — hiçbiri kameradan çıkmaz; hakem puanı zaten öznel | 30 fps | 2 (teknik) — ama bkz. uyarı |
| **Gösteri Sporları** | Tekrar sayısı; havada kalma süresi; dönüş sayısı; aktif süre oranı | Standart yok; katalog zaten **sıralama yapılmaz** diyor — yalnızca portföy/video | 30–60 fps | 3 |

**Vücut Geliştirme için etik not:** Katalog uyarısı açık — *"genç sporcuda ayrıca sağlık riski var."* Bu dalda vücut kompozisyonuna dair **hiçbir** otomatik çıktı (yağ %, simetri "skoru", "form puanı") üretilmemelidir. Genç kullanıcıda beden imajı riski, metrik değerinden büyüktür. Yalnızca poz tutma süresi gibi nötr metriklerle sınırlanmalı, hatta ilk sürümde tamamen dışarıda bırakılması savunulabilir.

---

## 3. Mevcut `_onPoseResults` kodunun eleştirisi

Konum: `ysports-mobile/assets/app_bundle.html` satır ~3307.

### 3.1 DOĞRU olanlar
- **`modelComplexity: 0`** — cihaz üstü için doğru tercih; Lite model telefonu boğmaz.
- **Hız normalizasyonu `/(H*0.5)`** — piksel hızını ekran yüksekliğine bölmek doğru refleks; birimsiz endeks üretir.
- **Yorumlardaki dürüstlük** — "m/s DEĞİL", "uydurma kuvvet kaldırıldı", "sgsGain okuyan yer yok" notları isabetli ve korunmalı. Bugünkü temizlik doğru yapılmış.
- **`visibility > 0.4` eşiği** — landmark güveni kontrol ediliyor, iyi.
- **Sol/sağ dağılımının gösterilmesi** — sahte "kuvvet"in yerine gerçekten sayılabilir bir şey konmuş. Doğru karar.
- **`smoothLandmarks: true`** — titreşimi azaltır.

### 3.2 YANLIŞ / riskli olanlar

1. **Normalizasyon tabanı yanlış seçilmiş.** `H*0.5` = *ekran* yüksekliğinin yarısı. Sporcu kameraya yaklaşınca aynı hareket daha büyük piksel yer değiştirmesi üretir → endeks şişer. Doğrusu **gövde boyuna** (omuz orta noktası ↔ kalça orta noktası mesafesi, `lms[11..12]` ve `lms[23..24]`) bölmektir. Katalog zaten `eklem_hizi` birimini **"gövde boyu/sn"** diye tanımlıyor — kod katalogla uyumsuz. **Bu, düzeltilmesi gereken 1 numaralı hatadır.**

2. **Eşik tabanlı sayaç zirve tespiti yapmıyor.** `maxSpd > 2.5` ilk aşan karede sayar, sonra 8 kare kilitler. Sonuçları:
   - Sabit **2.5** eşiği kalibre edilmemiş, keyfi; yaş/boy/mesafeye göre değişir.
   - `_punchCooldown = 8` **kare** cinsinden; 30 fps'te 266 ms, 60 fps'te 133 ms. Yani **sayım cihazın kare hızına göre değişir** — aynı sporcu farklı telefonda farklı sayı alır. Cooldown **milisaniye** cinsinden olmalı (~200 ms).
   - Doğrusu: hızın **yerel maksimumunu** bulmak (yükseliş→düşüş dönüşü) + histerezis (yüksek eşikle tetikle, düşük eşikle sıfırla).

3. **Uzanma (extension) kontrolü yok.** Yumruk = bilek gövdeden **uzaklaşıp geri döner**. Kod yalnızca hıza bakıyor; kolu sallamak, zıplamak, kamerayı oynatmak da sayılır. Minimum ek koşul: dirsek açısının artması **ve** bilek–omuz mesafesinin belirgin artması (gövde boyuna oranla).

4. **Tek kişi varsayımı denetlenmiyor.** §0.2'deki rakip-atlama sorunu. En azından kare kare gövde merkezinin ani sıçraması tespit edilip o kare atılmalı; ideali `num_poses` ile çoklu tespit + kullanıcı seçimi.

5. **`smoothLandmarks: true` + hız türevi çelişkisi.** Yumuşatma, hız zirvelerini bastırır ve gecikme (lag) ekler. Ölçüm için ham landmark, çizim için yumuşatılmış olan kullanılmalı; ya da yumuşatma kapatılıp hız üzerinde kontrollü bir filtre uygulanmalı. *Bu etkinin büyüklüğü ölçülmedi — doğrulanmadı.*

6. **Kare hızı hiç kaydedilmiyor.** `dt` anlık hesaplanıyor ama seansın efektif fps'i saklanmıyor. Farklı telefonlarda farklı fps → metrikler karşılaştırılamaz. **Her seans kaydına `efektif_fps`, cihaz modeli ve çözünürlük yazılmalıdır**; aksi halde sporcunun kendi geçmişiyle kıyası bile bozulur.

7. **`await _aiPose.send()` `requestAnimationFrame` döngüsü içinde.** Çıkarım rAF'tan yavaşsa kareler düşer ve düzensiz `dt` oluşur; hız serisi gürültülenir. Kare atlamayı sayan bir sayaç ve "yetersiz kare hızı" uyarısı gerekir.

8. **CDN bağımlılığı.** MediaPipe `cdn.jsdelivr.net`'ten yükleniyor. Bu, **çevrimdışı çalışmaz**, sürüm bir gün kaybolursa özellik ölür ve her açılışta harici istek (gizlilik + genç kullanıcı) demektir. **Model varlıkları uygulama paketine gömülmelidir.**

9. **`_prevLW` güncellemesi görünürlük denetimsiz.** `_prevLW = lw ? {...} : _prevLW` — `lw` var ama `visibility` düşükse yine de güncelleniyor; bir sonraki karede güvenilmez bir konumdan hız hesaplanıyor.

10. **Ürün çerçevesi hatası.** Ekran "Boks" seçimi sunuyor ama katalog müsabaka ailesi için **sıklet + resmî sonuç** olmadan verinin anlamsız olduğunu söylüyor. Video ekranı, kaydı **Katman 3 / "yalnızca kendi geçmişinle kıyas"** etiketiyle yazmalı ve sıklet alanı boşsa bunu görünür şekilde belirtmelidir.

### 3.3 EKLENMELİ (öncelik sırasıyla)
1. Gövde boyuna normalizasyon (madde 1).
2. Milisaniye tabanlı cooldown + yerel maksimum tespiti (madde 2).
3. Uzanma koşulu — dirsek açısı + bilek-omuz mesafesi (madde 3).
4. Seans meta verisi: efektif fps, çözünürlük, cihaz, model sürümü (madde 6).
5. Gard metriği: bilek y-konumu çene/burun y-konumunun altına düştüğü kare oranı → **"gard düşme %"**. Ucuz, ölçeksiz, antrenör için gerçekten anlamlı.
6. Aktif kare oranı (katalogda zaten `aktif_kare_orani` var, 30 fps'te güvenilir).
7. Kombinasyon uzunluğu: 500 ms'den kısa aralıklarla ardışık vuruşları grupla → ortalama kombinasyon uzunluğu.
8. Havada kalma süresi (ayak bileği y minimumundan) — trampolin/jimnastik için temel metrik. **cm'ye çevirme (§1).**

---

## 4. Önerilen teknik yığın

| Bileşen | Seçim | Lisans | Cihaz üstü? | Boyut / not |
|---|---|---|---|---|
| Poz tahmini (birincil) | **MediaPipe Pose Landmarker** (BlazePose tabanlı, `pose_landmarker_lite`) | **Apache-2.0** (MediaPipe çatısı) | Evet, GPU delegate ile gerçek zamanlı | 33 landmark; `num_poses` ile çok kişi. Kesin MB değeri resmî dokümanda yayımlanmamış — **doğrulanmadı**, indirip ölçülmeli (lite tipik olarak birkaç MB mertebesinde) |
| Poz tahmini (alternatif) | **MoveNet Lightning / Thunder** (TF Hub / tfjs) | **Apache-2.0** (TensorFlow ekosistemi) | Evet, "50+ fps modern telefonlarda" | 17 landmark — yüz/el/ayak detayı yok, **tek kişi**. Jimnastik açıları için 33 landmark daha iyi → ikinci tercih |
| **KULLANILMAYACAK** | Ultralytics YOLO / YOLO-Pose | **AGPL-3.0** | — | Ticari kapalı kaynak uygulamada kullanılamaz. Kesin yasak. |
| **KULLANILMAYACAK** | OpenPose (CMU) | Akademik/ticari-olmayan lisans | Ağır | Literatürde çok geçiyor ama hem lisans hem performans engeli |
| Sınıflandırma (vuruş tipi) | Landmark dizisi üzerinde küçük **1D-CNN / GRU** (25 kare pencere) | Kendi eğitimimiz | Evet, TFLite (<1 MB mertebesinde) | Eğitim verisi: BoxingVI (6.915 etiketli klip, 6 sınıf, 2D keypoint dahil) — **lisansı kontrol edilmedi, doğrulanmadı** |
| Çalışma zamanı | TFLite / MediaPipe Tasks, **model paket içinde gömülü** | — | Evet | CDN bağımlılığı kaldırılmalı |
| Sunucu | **Yok.** Tüm çıkarım cihazda; Firestore'a yalnızca sayısal özet yazılır | — | — | Spark planına uygun; video yüklenmez (hem maliyet hem KVKK/veli onayı açısından doğru) |

**Neden BlazePose/Pose Landmarker birincil:** 33 landmark, ayak ve el noktalarını içerir — havada kalma (ayak bileği), gard (bilek↔burun) ve jimnastik vücut çizgisi için gereklidir. MoveNet'in 17 noktası bunların bir kısmını verir ama ayak ucu yoktur.

**Kare hızı politikası:**
- 30 fps: sayım, aktif süre oranı, gard %, simetri → **geçerli**.
- 60 fps: vuruş tipi sınıflandırması, tekme, hamle → **gerekli**.
- 120 fps+ (yavaş çekim): cm cinsinden sıçrama yüksekliği, rotasyon sayımı → **şart**.
- Uygulama, cihazın gerçekten sağladığı fps'i ölçmeli ve yetersizse ilgili metriği **gizlemeli** — kırmızı uyarı ile.

---

## 5. İLK YAPILACAK 3 DAL

### 1) Boks (gölge boks / kum torbası — müsabaka DEĞİL)
**Neden:** Kod zaten burada; düzeltme maliyeti en düşük. Tek kişi senaryosu doğal (gölge boks). Vuruş sayımı, sol/sağ simetri, gard düşme %, kombinasyon uzunluğu ve aktif süre — hepsi 30–60 fps'te ölçeksiz ve dürüst. Literatürde en olgun alan (BoxingVI, BoxMAC gibi hazır veri kümeleri var). Ayrıca ürün olarak gösterişli: sayaç ekranda artar, kullanıcı hemen anlar.

### 2) Trampolin
**Neden:** **Havada kalma süresi, tek kameradan ölçülebilecek en temiz metriktir** — saf kare sayımı, ölçek yok, oklüzyon yok, tek kişi, sabit arka plan, kamera sabit. Sıçrama sayısı ve süre tutarlılığı (std sapması) doğrudan antrenmana yarar. Ayrıca hakem ailesi için "E'nin ölçülebilir alt kümesi" tezini en net kanıtlayan daldır. Rotasyon sayımı ikinci fazda eklenir.

### 3) Karate — Kata (kumite değil)
**Neden:** Kata tek kişiliktir, koreografisi standarttır, tekrar edilebilir. Duruş açıları (zenkutsu diz açısı), teknik sayısı, sol/sağ simetri ve ritim düzenliliği tamamen açı/zaman metriğidir — ölçek gerekmez. Aynı sporcunun aynı kata'sını haftalar boyunca kıyaslamak, katalogdaki "yalnızca kendi geçmişiyle kıyas" kuralına mükemmel oturur.

**Neden bu üçü ve başkası değil:** üçünde de (a) karede **tek kişi** var, (b) metrikler **sayım/süre/açı** sınıfına giriyor, (c) **30–60 fps** yeterli (özel donanım yok), (d) ölçülen şeyin antrenman karşılığı var. Güreş/judo/MMA elenir çünkü poz tahmini iki iç içe gövdede çöker. Sörf elenir çünkü mesafe + su arka planı. Eskrim ve snowboard elenir çünkü 120 fps + sabit tripod ister.

---

## 6. Kaynakça

**Yumruk tanıma / dövüş sporları video analizi**
- BoxingVI: A Multi-Modal Benchmark for Boxing Action Recognition and Localization — https://arxiv.org/html/2511.16524 (6.915 etiketli klip; 6 yumruk sınıfı; AlphaPose 2D keypoint; 30 fps'te bir yumruğun **azami 25 kare** sürdüğü istatistiği buradan)
- BoxMAC — A Boxing Dataset for Multi-label Action Classification — https://arxiv.org/abs/2412.18204 (60.000+ kare, 13 aksiyon; **iskelet poz verisi yok**)
- An active machine learning framework for automatic boxing punch recognition and classification using upper limb kinematics — PLOS One — https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0322490
- Boxing Punch Detection with Single Static Camera — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11353713/
- TUHAD: Taekwondo Unit Technique Human Action Dataset with Key Frame-Based CNN Action Recognition — https://pmc.ncbi.nlm.nih.gov/articles/PMC7506860/
- FST.ai — AI-Enhanced Precision in Sport Taekwondo — https://arxiv.org/html/2507.14657 (kafa tekmesi tespiti; OpenPose tabanlı)
- Recognition of TaeKwonDo kicking techniques based on accelerometer sensors — https://www.cell.com/heliyon/fulltext/S2405-8440(24)08506-2 (**sensör** tabanlı, kamera değil — %96+ doğruluk buradan; kameradan aynı doğruluk beklenmemeli)

**Sıçrama / havada kalma**
- Pueo B. ve ark., *Accuracy of flight time and countermovement-jump height estimated from videos at different frame rates with MyJump*, Biology of Sport 2023 — https://pmc.ncbi.nlm.nih.gov/articles/PMC10108745/ (`h = t²g/8`; TE: 120 Hz %1.4, 240 Hz %0.7, 480 Hz %0.5, 1000 Hz %0.3; **120 Hz altı incelenmemiş**)
- *Error in jump height estimation using the flight time method: simulation of the effect of ankle position between takeoff and landing*, PeerJ 2024 — https://peerj.com/articles/17704/ (ayak bileği açısı 10–20° farkı → ~%6.5 hata)

**Jimnastik / hakem destek**
- FIG — Fujitsu Judging Support System — https://www.gymnastics.sport/site/pages/judges-support.php
- Fujitsu Plans to Support Professional Judges With Lidar and AI at Gymnastics Meets — IEEE Spectrum — https://spectrum.ieee.org/tech-talk/computing/software/fujitsu-plans-to-support-professional-judges-with-lidar-and-ai-at-gymnastics-meets (**LiDAR/3D lazer**, RGB kamera değil)
- Human Pose Estimation in Trampoline Gymnastics: Improving Performance Using a New Synthetic Dataset — https://arxiv.org/pdf/2604.01322
- A comprehensive survey on pose estimation and tracking in sports — Artificial Intelligence Review — https://link.springer.com/article/10.1007/s10462-025-11344-1

**Poz tahmini modelleri / lisans**
- MediaPipe Pose Landmarker (Google) — https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker (`num_poses` seçeneği; lite/full/heavy; **model dosya boyutları dokümanda yok — doğrulanmadı**)
- tfjs-models / pose-detection README — https://github.com/tensorflow/tfjs-models/blob/master/pose-detection/README.md (MoveNet 17 nokta, "50+ fps"; bu README **yalnızca PoseNet'in çok kişi desteklediğini** söylüyor)
- Comparative Analysis of Skeleton-Based Human Pose Estimation, MDPI Future Internet 14(12):380 — https://www.mdpi.com/1999-5903/14/12/380

**Doğrulanmadı / kaynak bulunamadı olarak işaretlenenler**
- MediaPipe ve MoveNet **model ağırlıklarının** lisansı: MediaPipe çatısı Apache-2.0, TensorFlow ekosistemi Apache-2.0 — ancak ağırlıkların ayrı bir model kartı lisansı olup olmadığı bu araştırmada **doğrulanmadı**. Entegrasyondan önce model kartı okunmalı.
- MediaPipe lite/full/heavy model boyutları (MB): **kaynak bulunamadı**, indirilip ölçülmeli.
- BoxingVI veri kümesinin kullanım lisansı: **kontrol edilmedi**.
- `num_poses > 1` ile iki dövüşçüyü kare kare doğru ayırt etme başarımı: bizim tarafımızdan **test edilmedi**.
- `smoothLandmarks: true`'nun hız zirvelerini ne kadar bastırdığı: **ölçülmedi**.
- Türkiye'deki genç sporcular için tekme/yumruk sayımı doğruluk referansı: **kaynak bulunamadı** — kendi doğrulama seansımızı (antrenör elle sayım vs. uygulama) yapmamız gerekir.
