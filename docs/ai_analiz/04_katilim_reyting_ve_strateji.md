# 04 — "Katılım" ve "Reyting" Aileleri + Ürün Stratejisi

**Kapsam:** 10 dal (katilim ailesi 7 + reyting ailesi 3) ve 64 dalın tamamını ilgilendiren
"kaç dalda AI analizi yapmalıyız" stratejisi.
**Tarih:** 5 Ağustos 2026
**Bağlam:** React Native/Expo, Firebase Spark (ücretsiz), **sunucu yok**.

## 0. Bu belgenin uyduğu değişmez kısıtlar

1. **Tek kameradan mutlak birim ÖLÇÜLEMEZ.** `yasak_alanlar` listesi geçerlidir:
   `kosu_hizi_kmh`, `mesafe_m_video`, `vurus_kuvveti_n`, `yetenek_tahmini`, `yumruk_hizi_ms`.
2. **Ultralytics YOLO (v5/v8/v11) = AGPL-3.0 → KULLANILAMAZ.** Bu belgede önerilen her model için
   lisans açıkça yazılmıştır.
3. **Sunucu yok.** Her şey cihaz üstünde veya istemciden doğrudan üçüncü taraf API'ye gitmelidir.
   Bu, API anahtarı gerektiren her servisi otomatik olarak **riskli** yapar (anahtar istemcide açıkta kalır).
4. **"Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."**

### Bu belgenin ana bulgusu (özet)

> Bu 10 dalın **hiçbirinde** kamera analizi ürünün ana değeri değildir.
> Reyting ailesinde (Satranç, E-Spor, Briç) kamera **tamamen anlamsızdır** — bu dallar zaten
> kendi içinde normalize edilmiş resmî reyting üretir. Katılım ailesinde kamera yalnızca
> **form/teknik geri bildirimi** için anlamlıdır, **sıralama** için değil.
>
> Ve stratejik olarak asıl önemli olan: **Türkiye'de en çok lisanslı sporcusu olan dal satranç**
> (~1,8–1,9 milyon, TSF beyanı) — yani hiç kamera gerektirmeyen dal. AI'a değil, **veri girişine**
> yatırım yapmak Türkiye pazarında daha büyük kitle açıyor.

---

## (a) 10 dal — ne ölçülebilir, ne ölçülemez

Sütun anlamları:
- **Kameradan ölçülebilir:** tek kamera + Apache-2.0 pose modeliyle, cihaz üstünde, **göreli** olarak.
- **Ölçülemez:** teknik olarak imkânsız ya da `yasak_alanlar`a giriyor.
- **Zorluk:** ürün geliştirme maliyeti (düşük / orta / yüksek).

| # | Dal | Kameradan ölçülebilir (göreli, kendi geçmişine kıyas) | Kameradan ÖLÇÜLEMEZ | Resmî / harici veri kaynağı | Zorluk |
|---|-----|--------------------------------------------------------|---------------------|------------------------------|--------|
| 21 | **Binicilik** | Binicinin oturuş simetrisi (omuz-kalça hizası), üzengi hattı, gövde salınım genliği — **sadece binici gövdesi** | Atın hızı/mesafesi (yasak: `kosu_hizi_kmh`, `mesafe_m_video`); atın payı ile binicinin payının ayrıştırılması **teoride de mümkün değil** | Türkiye Binicilik Federasyonu yarışma kaydı; FEI yarışma sonuçları (kamu web sayfası, API doğrulanmadı) | Orta — at + insan aynı karede, pose modeli atı gövde parçası sanabilir |
| 29 | **Dalış** (SCUBA/serbest) | Yüzeyde/sığ suda gövde-bacak hattı düzlüğü, palet vuruş frekansı (Hz), trim açısı | Derinlik, dip süresi, tüketim — kameradan **hiçbiri**. Su altı görüntüsünde ışık kırılması pose modelini bozar | Sertifika seviyesi (CMAS / PADI kart no) — **manuel + belge fotoğrafı**; TSSF lisansı. Otomatik doğrulama API'si **bulunamadı** | Yüksek (su altı) / Düşük (sertifika girişi) |
| 30 | **Yelken** | Teknede sporcunun hiking (dışa yatma) açısı, pozisyon değiştirme sıklığı | Tekne hızı, mesafe, rüzgâr — kameradan yok. Sonuç zaten **tekne sınıfı + rüzgâr koşuluna** bağlı | Türkiye Yelken Federasyonu yarış sonuçları; sınıf birliği (Optimist/Laser) sonuç listeleri. **Sınıf belirtilmeden puan anlamsız** | Yüksek (kamera anlamsız) / Düşük (sonuç girişi) |
| 44 | **Tırmanma** | **En verimli dal.** Rota üzerinde tamamlanma (top/zone), duruş kalitesi: kalça-duvar mesafesi, kol düzlüğü oranı (asılıyken kol bükülmesi = enerji israfı), hareket sayısı, duraklama süresi, ağırlık ayaklarda mı ellerde mi (kalça yüksekliği) | Hız disiplininde **saniye kameradan güvenilir değil** (start/finish teması resmî panelden gelir); zorluk derecesi (Fransız/V skalası) **öznel**, videodan çıkarılmaz | IFSC yarışma sonuçları (kamu); Türkiye Dağcılık Federasyonu; salon rota derecesi = salonun beyanı | Orta — tutamak tespiti gerekir; **tutamak tespiti için hazır Apache-2.0 model yok**, kendi verimizi etiketlemek gerekir |
| 47 | **Olta Balıkçılığı** | Atış (kast) kolu açısı ve tekrar sayısı — ama sportif değeri **çok düşük** | Balık ağırlığı/boyu (kalibrasyon nesnesi olmadan `mesafe_m_video` yasak), atış mesafesi | Yarışma standardı yok. TSSF/yerel dernek yarışma katılım belgesi. **Sadece katılım kaydı** | Düşük (kamera yapmayın) |
| 54 | **Köy Oyunları** (yağlı güreş, cirit, aba/kuşak güreşi) | Güreşte aktiflik oranı, temas süresi, ayakta/yerde geçen süre; ciritte binicinin gövde rotasyonu | Kuvvet (`vurus_kuvveti_n` yasak), teknik puanı — yerel kurallar standart değil | Türkiye Geleneksel Spor Dalları Federasyonu (gsdf.gov.tr) — 9 dal, 247 kulüp, 20.000+ sporcu beyanı. **Yağlı güreş bu federasyonda değil** (Güreş Federasyonu tarafında olduğu düşünülüyor — *doğrulanmadı*). Kırkpınar sonuçları yerel kayıt | Orta — kıyafet (kispet, yağ) pose modelini zorlar |
| 55 | **Kılıç Oyunları** (geleneksel) | Kılıç kolunun hareket frekansı, duruş (stance) genişliği, öne-arkaya yer değiştirme | Vuruş hızı (`yumruk_hizi_ms` mantığıyla yasak), isabet — elektronik hakem olmadan kameradan çıkmaz | **Ulusal puan sistemi doğrulanamadı.** Olimpik eskrim ayrı bir daldır ve bu dal o değildir. Yalnızca etkinlik katılım belgesi | Yüksek (kaynak yok) |
| 57 | **E-Spor** | **HİÇBİR ŞEY.** Kamera oyuncunun yüzünü/elini görür, oyun performansını görmez | Oyun içi her şey | Riot / Steam / FACEIT API — aşağıdaki (b) tablosu. **MMR ekran görüntüsü kanıt sayılmaz** | Orta (API entegrasyonu) — ama hukuken riskli |
| 58 | **Satranç** | **HİÇBİR ŞEY.** (Fiziksel tahtadan hamle okuma teorik olarak mümkün ama ürüne katkısı sıfır) | — | **FIDE resmî reyting listesi (ücretsiz indirilebilir XML/TXT)**, Lichess API, Chess.com PubAPI, TSF lisans no | **Düşük** — en ucuz ve en sağlam veri yolu |
| 59 | **Briç** | **HİÇBİR ŞEY.** | — | Türkiye Briç Federasyonu masterpoint kaydı. **Masterpoint birikimlidir: yaşla artar, yeteneği değil kıdemi ölçer** — genç sporcuda yanıltıcı. Açık API **bulunamadı** | Düşük (manuel giriş) |

### Kullanılabilecek modeller ve lisansları

| Model | Lisans | Kullanılabilir mi | Not |
|-------|--------|-------------------|-----|
| MediaPipe Pose / BlazePose (Google) | **Apache-2.0** | ✅ Evet | Cihaz üstünde, tek kişi, 33 nokta. Bu 10 dalın kamera işleri için yeterli |
| MoveNet (TensorFlow) | **Apache-2.0** | ✅ Evet | Hafif alternatif |
| Ultralytics YOLOv5/v8/v11 (pose dâhil) | **AGPL-3.0** | ❌ **HAYIR** | Ticari kapalı kaynak üründe kullanılamaz; ücretli Enterprise lisansı gerekir |
| MMPose (OpenMMLab) | Apache-2.0 *(doğrulanmadı — repo LICENSE dosyası bu araştırmada teyit edilemedi)* | ⚠️ Kontrol et | Zaten sunucu gerektirir, bizim mimariye uymaz |

> Tırmanma tutamak tespiti için hazır izinli-lisanslı model bulunamadı. Bu, tırmanmayı
> "kolay kazanç" olmaktan çıkarır — kendi veri setimizi etiketlememiz gerekir.

---

## (b) Reyting ailesi — resmî/harici veri kaynakları

| Kaynak | Ücretsiz mi | Lisans / şartlar | 18 yaş altı sorunu | Karar |
|--------|-------------|------------------|---------------------|-------|
| **FIDE resmî reyting listesi** (ratings.fide.com/download_lists.phtml) | ✅ Evet, anahtar gerekmez | Toplu ZIP (TXT + XML), aylık. **Resmî API YOK.** Kullanım lisansı sayfada açıkça belirtilmemiş — *doğrulanmadı* | Liste **kamuya açık resmî yayın**; sporcu zaten FIDE'ye kayıtlı. Yine de FIDE ID'yi **kullanıcı kendisi girmeli**, biz isimden eşleştirme yapmamalıyız | ✅ **Birincil kaynak.** Ama Spark planında sunucu yok → aylık ~70 MB ZIP'i cihazda işleyemeyiz. **Çözüm: kullanıcı FIDE ID'sini girer, tek oyuncu sayfası okunur veya elle reyting girilir + FIDE ID doğrulama linki gösterilir** |
| **Lichess API** (lichess.org/api) | ✅ Tamamen ücretsiz, anahtarsız (public uçlar) | API/yazılım **AGPL-3.0**; ama bu *sunucu kodunun* lisansı — API'yi tüketmek AGPL yükümlülüğü doğurmaz. **Veri tabanı dökümleri CC0**, yayın (broadcast) partileri CC BY-SA 4.0. Lichess ToS: kişisel **ve ticari** kullanıma açık | Lichess hesabı 16 yaş altı için resmî olarak sınırlıdır (*doğrulanmadı*); kullanıcı adı kullanıcının kendi beyanı olduğu için KVKK açısından en temiz yol | ✅ **Önerilen.** Ücretsiz, yasal olarak en net, oran sınırı makul |
| **Chess.com Published-Data API** | ✅ Ücretsiz, anahtarsız | ⚠️ **Riskli.** Chess.com veriler üzerindeki tüm hakları saklı tutuyor; **"veriyi çevrimdışı kullanım için saklamamayı" (harvest/store) kabul ediyorsunuz.** Şartlar "hâlâ geliştiriliyor" ve **geriye dönük uygulanabileceği** yazılı | Çocuk hesap verisi Firestore'a **kopyalanamaz** (saklama yasağı) — bu bizim modelimizle doğrudan çelişiyor | ⚠️ **Kullanma.** Firestore'a yazamayacağımız veri bizim için değersiz. En fazla "anlık görüntüle, kaydetme" |
| **Türkiye Satranç Federasyonu (TSF)** | — | Açık API **bulunamadı**; lisans sorgulama web arayüzü var | — | Manuel: sporcu lisans numarası + veli onayı |
| **Riot Games API** (LoL/Valorant) | ✅ Geliştirme anahtarı ücretsiz; Production key **başvuru ve onay** ister | Ticari kullanım **izinli** ama: geçerli Production key şart, **ürün başına tek anahtar**, HTTPS zorunlu, politikalara uymama = anahtar iptali | ❌ **Ciddi sorun.** Riot hizmetleri **13 yaş altına (AB/İngiltere'de 16) kapalı**. Bizim hedef kitlemizin önemli kısmı bu yaşın altında. Bu yaş grubunun Riot verisini çekmek hem Riot ToS'unu hem KVKK'yı riske atar | ❌ **v1'de yapma.** Ayrıca **sunucu yok**: Riot anahtarı istemciye gömülemez (anahtar sızar, iptal edilir) → mimari olarak zaten imkânsız |
| **Steam Web API** | ✅ Ücretsiz | Ticari kullanıma açık. Şartlar: **gizlilik politikası yayımlama zorunlu**, Steam verisini yalnızca **kullanıcının kendi talebiyle** çekebilirsiniz | Steam yaş politikası ayrı; oyun içi istatistik ≠ e-spor performansı | ⚠️ Düşük değer. Anahtar yine istemcide açıkta kalır |
| **FACEIT API** | Anahtar gerekir | **Şartları bu araştırmada bulunamadı** — *doğrulanmadı* | Bilinmiyor | ❌ Doğrulanmadan kullanma |
| **Türkiye Briç Federasyonu masterpoint** | — | Açık API **bulunamadı** | Masterpoint yaşla birikir → genç sporcuda **sistematik olarak düşük**; sıralamada kullanmak haksızlık | Manuel giriş, ve ekranda "kıdem ölçer, yetenek değil" uyarısı |

### KVKK notu (18 yaş altı)

- Türk hukukunda **18 yaş altı çocuktur**; ayırt etme gücü olmayan küçük için açık rıza **veli/vasi** tarafından verilir.
- KVKK, GDPR'daki gibi net bir yaş eşiği (13/16) **belirlememiştir** — bu belirsizlik bizim aleyhimize çalışır,
  bu yüzden **her yaşta veli onayı** almak en güvenli yoldur (projede zaten veli onayı akışı var).
- **Sonuç:** dış platform (Riot/Steam/Chess.com) hesabını çocuk hesabına bağlamak, hem o platformun
  kendi yaş sınırını hem KVKK'yı devreye sokar. **En temiz yol: kullanıcının kendi girdiği resmî
  lisans/reyting numarası + veli onayı.** Otomatik hesap bağlama v1'de olmamalı.

---

## (c) STRATEJİ — 64 dalın hepsine AI gerekli mi?

### Kısa cevap

**Hayır. 3–5 dalda derin, kalan ~60 dalda resmî/manuel veri.** 64 dalda yüzeysel AI, 64 dalda
**yüzeysel güven** üretir — ve yanlış ölçüm, hiç ölçüm olmamasından daha zararlıdır çünkü geri alınamaz.

### Rakipler nasıl büyümüş — kanıt

| Şirket | Başlangıç | Genişleme | Ders |
|--------|-----------|-----------|------|
| **Hudl** | 2006, **tek dal: Amerikan futbolu**, ABD lise pazarı | 2013'e kadar **7 yıl tek dal**. 2013–2015'te basketbol/voleybol/futbol eklendi, büyüme %150+/yıl; 72M$ turu bunun *sonrasında* geldi. Bugün 35+ dal, 160.000 takım | Çok dallılık **sonuç**, başlangıç değil. Önce bir dalda kazanılmış güven |
| **Veo** | Futbol (soccer) kamerası | Bugün basketbol, hentbol, ragbi, voleybol, lakros vb. destekliyor — **ama gelişmiş analitik hâlâ sadece futbolda.** Diğer dallarda ürün "kaydet ve izle" | **Aynen kopyalanacak model:** çok dalda *temel*, az dalda *derin*. Ve bunu açıkça söylüyorlar |
| **Tonsser** | Genç futbol, **tek dal** | Genişleme bulunamadı — hâlâ futbol | Niş + derinlik |
| **Sorare** | Futbol | NBA (2022) ve MLB — **3 dal**, hepsi resmî lisanslı | Genişleme = **lisans anlaşması**, teknoloji değil |
| **NCSA / Spiideo** | — | Bu araştırmada dal sayıları **doğrulanmadı** | — |

**Örüntü net:** Kazanan hiçbir oyuncu "N dal destekliyoruz" iddiasıyla başlamadı.
Hepsi tek dalda derinleşti, sonra **ya lisansla ya satın almayla** yayıldı
(Hudl → VolleyMetrics 2017, Balltime 2025).

### Y SPORTS için önerilen mimari: üç halka

```
HALKA 1 — DERİN (3–5 dal)          Kamera + EUROFIT + resmî sonuç
HALKA 2 — RESMÎ VERİ (~15 dal)     Federasyon sonucu + EUROFIT, kamera yok
HALKA 3 — KAYIT DEFTERİ (~45 dal)  Katılım/belge + EUROFIT, kamera yok
```

Bunun güzel yanı: **katalog zaten bu yapıda.** `veri_sirasi` katmanları (resmi_sonuc >
standart_test > video_olcum > antrenor) tam olarak bunu söylüyor. Halka 3'te yalnızca
katman 3 (video) devre dışıdır. **Yani ürün 64 dalı gerçekten destekler** — sadece hepsinde
kamera ile değil.

**EUROFIT bataryası burada kritik silahtır:** 9 test, 64 dalın hepsinde ortak, yayınlanmış
yaş-cinsiyet normu var. Yani **AI olmayan bir dalda bile sporcunun ölçülebilir bir SGD puanı olur.**
Rakiplerin hiçbirinde bu yok — Hudl bir güreşçiye "yaşıtlarının %68'i senin altında" diyemiyor.

### "64 dal destekliyoruz" iddiası nasıl dürüstçe karşılanır

Karşılanmaz — **iddia değiştirilir**:

> ❌ "64 spor dalında AI analizi"
> ✅ "64 spor dalında doğrulanabilir sporcu karnesi — 4 dalda video analizi"

İkincisi hem doğru hem daha satılabilir, çünkü "doğrulanabilir" federasyonun ve velinin
ilgilendiği kelimedir; "AI" değil.

### Neden 3–5, neden 10 değil?

- Her derin dal ≈ kendi hareket modeli + kendi doğrulama seti + kendi hata modu.
- Sunucu yok → her model cihazda çalışmalı → **uygulama boyutu** her dalda büyür.
- Yanlış ölçüm riski dal sayısıyla **doğrusal değil, çarpan** gibi artar (her dal yeni bir
  yanlış-güven kaynağı).
- 4 dalı doğru yapmak 1 yıl; 64 dalı yüzeysel yapmak 3 ay + kalıcı itibar hasarı.

---

## (d) Öncelik sıralaması — gerçek lisanslı sporcu sayılarıyla

### Türkiye (Spor Hizmetleri Genel Müdürlüğü / federasyon beyanları)

| Sıra | Dal | Lisanslı sporcu | Kaynak / güven |
|------|-----|-----------------|----------------|
| 1 | **Satranç** | **~1.800.000–1.900.000** (TSF başkanı beyanı, 2025). Daha eski SHGM verisinde 355.547 | ⚠️ İki rakam arasında 5 kat fark var. TSF beyanı **federasyon açıklaması**, bağımsız doğrulanmadı. SHGM tablosu daha eski. **Her iki durumda da Türkiye'nin en kalabalık dalı** |
| 2 | Taekwondo | 280.594 | SHGM verisi (yıl belirsiz — *doğrulanmadı*) |
| 3 | Basketbol | 237.467 | aynı |
| 4 | Voleybol | 189.941 | aynı |
| 5 | Atletizm | 160.623 | aynı |
| — | **Toplam (tüm federasyonlar)** | **2.798.489** (839.553 kadın) | aynı |
| — | Geleneksel Spor Dalları Fed. (cirit, aba/kuşak güreşi, atlı okçuluk…) | **20.000+**, 247 kulüp, 9 dal | gsdf.gov.tr beyanı |
| — | Sualtı Sporları (Dalış) | **bulunamadı** | TSSF'de yayımlanmış sayı bulunamadı |
| — | Binicilik / Yelken / Tırmanma / Briç / E-Spor | **bulunamadı** | Bu araştırmada federasyon bazlı güncel sayı teyit edilemedi |

> ⚠️ **Uyarı:** Yukarıdaki SHGM tablosu bir haber özetinden geldi, birincil PDF'e ulaşılamadı.
> Ticari sunumda kullanmadan önce shgm.gsb.gov.tr → İstatistikler → "Sporcu Sayıları (2024-2025)"
> dosyasından **birebir doğrulanmalıdır.**

### Tunus (INS — Institut National de la Statistique, Gençlik ve Spor Bakanlığı verisi, 2023)

| Sıra | Dal | Lisanslı sporcu (2023) |
|------|-----|------------------------|
| 1 | **Futbol** | 45.963 |
| 2 | Karate ve ilişkili dallar | 15.991 |
| 3 | Taekwondo | 13.044 |
| 4 | Atletizm | 11.298 |
| 5 | Kick-boxing | 9.268 |
| 6 | Basketbol | 7.418 |
| 7 | Judo | 7.312 |
| 8 | Tenis | 5.670 |
| 9 | Voleybol | 5.564 |
| 10 | Yüzme | 4.888 |

> Tunus'ta satranç için sayı bu aramada çıkmadı — INS tablosunda 50+ disiplin var,
> tam tabloyu ins.tn/statistiques/80 üzerinden çekmek gerekir.
> **Tunus'ta futbol tek başına ikinci dalın 3 katı** — Tunus için tek dal stratejisi Türkiye'den bile net.

### Sonuç: önerilen yol haritası

**Halka 1 — DERİN kamera analizi (4 dal, bu sırayla):**

1. **Futbol** — Tunus'ta ezici birinci (45.963), Türkiye'de zaten en görünür. Rakiplerin hepsi
   burada başladı; ama biz *genç sporcu karnesi* açısından gireceğiz, maç analizi açısından değil.
2. **Basketbol** (TR 237k) ve **Voleybol** (TR 190k) — salon sporu, sabit kamera açısı, iyi ışık.
   Teknik olarak en kolay ikinci grup.
3. **Atletizm** (TR 160k) — World Athletics puan tablosu var, EUROFIT'e en yakın dal,
   ölçüm zaten sayısal.
4. **Taekwondo / dövüş** (TR 280k) — kitle çok büyük **ama** kamera zor ve `vurus_kuvveti_n` yasak.
   **Kamerasız başla**, müsabaka sonucu + sıklet + EUROFIT ile.

**Halka 2 — kamera yok, resmî veri var (ilk yatırım burada olmalı, çünkü en ucuzu):**

- **Satranç — 1 numaralı öncelik.** Türkiye'nin en kalabalık dalı, tamamen kamerasız,
  Lichess API ücretsiz ve yasal, FIDE listesi kamuya açık. **Geliştirme maliyeti neredeyse sıfır,
  ulaşılabilir kitle en büyük.** Bu, bu araştırmanın en yüksek getirili tek bulgusudur.
- Judo, güreş, tenis, yüzme: federasyon sonucu + EUROFIT.

**Halka 3 — kayıt defteri (bu belgedeki 7 katılım dalı buraya):**

Binicilik, Dalış, Yelken, Tırmanma, Olta Balıkçılığı, Köy Oyunları, Kılıç Oyunları, Briç, E-Spor.
Katılım + belge + EUROFIT. **Sıralama üretilmez** (katalog zaten `guven: dusuk` diyor).

> **Tırmanma bir istisna adayıdır:** kamera açısından bu 10 dal içinde tek gerçek fırsat
> (rota tamamlama + duruş kalitesi ölçülebilir, sonuç binary ve doğrulanabilir).
> Ama lisanslı sporcu sayısı doğrulanamadığı ve hazır tutamak-tespit modeli olmadığı için
> **v1'de değil, v2 deneyi olarak** ele alınmalı.

---

## (e) AI analizi olmayan dalda kullanıcı ne görmeli?

Kullanıcının kandırılmış hissetmemesinin tek yolu: **eksikliği gizlememek, ama boşluğu da bırakmamak.**

### Ekranda ne olmalı

1. **Açık ifade, özür dilemeden:**
   > "Bu dalda video analizi yapmıyoruz. Sebebi: bu dalda tek kameradan güvenilir ölçüm çıkmıyor.
   > Yanlış sayı vermektense hiç vermemeyi seçtik."

   Bu cümle **güven kazandırır.** Sahte bir "AI skoru" gösterip yakalanmak itibarı bitirir
   (bu projede daha önce sahte AI doğrulayıcı kaldırıldı — aynı hatayı tekrarlamayalım).

2. **Boşluk boş kalmaz — üç şey mutlaka sunulur:**
   - **EUROFIT bataryası + SGD puanı.** Kamerasız dalda bile sporcunun yaşıtlarına göre yüzdelik
     dilimi vardır. **Ürünün asıl değeri burada** ve 64 dalın hepsinde çalışır.
   - **Doğrulanmış resmî kayıt.** Federasyon lisansı, yarışma sonucu, sertifika (CMAS/PADI),
     reyting (FIDE/Lichess). "Doğrulandı ✓" rozeti, sahte AI skorundan çok daha değerlidir.
   - **Δ gelişim puanı.** Zaman içindeki değişim — geç gelişeni koruyan tek metrik
     (`SgdService.gelisimPuani`).

3. **Video yine yüklenebilir — ama "portföy" olarak.**
   Analiz edilmez, saklanır ve paylaşılır. Antrenör/scout izler. Bu, "video özelliği yok"
   algısını ortadan kaldırır ve hiçbir yanlış ölçüm iddiası taşımaz.

4. **Ne zaman geleceğine dair söz VERİLMEZ.** "Yakında AI analizi!" yazmayın —
   gelmezse ikinci kez kandırılmış olur.

### Kısaca kullanıcıya verilen sözleşme

| Dal tipi | Vaat |
|----------|------|
| Halka 1 | "Videonu ölç, kendi geçmişinle karşılaştır" |
| Halka 2 | "Resmî sonucunu doğrula, yaşıtlarınla karşılaştır" |
| Halka 3 | "Emeğini kayda geçir, doğrula, sakla" |

Üçü de dürüst. Üçünde de **SGD puanı vardır.** Hiçbirinde yetenek tahmini yoktur.

---

## Kaynakça

Bağlantılar 5 Ağustos 2026'da erişildi. **"Doğrulanmadı"** işaretli her iddia ticari kullanımdan
önce birincil kaynaktan teyit edilmelidir.

**Satranç / reyting**
- FIDE resmî reyting listesi indirme — https://ratings.fide.com/download_lists.phtml
  (Standard/Rapid/Blitz TXT + XML, ZIP; resmî API yok)
- Lichess Kullanım Şartları — https://lichess.org/terms-of-service
- Lichess API dokümanı — https://lichess.org/api
- Lichess açık veri tabanı (CC0) — https://database.lichess.org/
- Chess.com PubAPI açıklaması — https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it
- Chess.com API şartları tartışması (veri saklama yasağı) — https://www.chess.com/clubs/forum/view/readme-1

**E-Spor**
- Riot API Şartlar ve Koşullar — https://developer.riotgames.com/terms
- Riot Genel Politikalar — https://support-developer.riotgames.com/hc/en-us/articles/22698591841939-General-Policies
- Riot Gizlilik Politikası (13 yaş sınırı) — https://developer.riotgames.com/privacy-policy.html
- Steam Web API Kullanım Şartları — https://steamcommunity.com/dev/apiterms
- FACEIT API şartları — **kaynak bulunamadı**

**Lisanslı sporcu sayıları**
- SHGM İstatistikler sayfası — https://shgm.gsb.gov.tr/Sayfalar/175/105/Istatistikler
  ("Sporcu Sayıları 2024-2025" dosyası listeleniyor; federasyon kırılımlı tablo doğrudan **açılamadı**)
- Türkiye Satranç Federasyonu lisans sayısı beyanı — https://www.milligazete.com.tr/satrancta-kac-lisansli-sporcu-var-hedef-2-milyon
  *(federasyon başkanı beyanı; bağımsız doğrulanmadı)*
- SHGM federasyon kırılımı rakamları (355.547 satranç / 280.594 taekwondo / 2.798.489 toplam)
  — bir haber özetinden alındı, **birincil PDF'e ulaşılamadı, doğrulanmadı**
- Tunus INS — spor disiplinlerine göre lisanslı dağılımı 2015-2023 — https://www.ins.tn/statistiques/80
  (Kaynak: Ministère de la Jeunesse et des Sports)
- Türkiye Geleneksel Spor Dalları Federasyonu — https://www.gsdf.gov.tr/tr/hakkimizda
  (9 dal, 247 kulüp, 20.000+ sporcu — federasyon beyanı)
- Türkiye Sualtı Sporları Federasyonu — https://www.tssf.gov.tr/
  (lisanslı sporcu sayısı **bulunamadı**)
- Binicilik / Yelken / Tırmanma / Briç / E-Spor Türkiye lisanslı sporcu sayısı — **bulunamadı**

**Rakip analizi**
- Hudl tarihçesi (2006 Amerikan futbolu → 2013 çok dallılık) — https://www.forbes.com/sites/timnewcomb/2020/04/02/how-hudl-went-from-nebraska-startup-to-the-global-sports-video-data-leader/
- Hudl (35+ dal, 160.000 takım) — https://en.wikipedia.org/wiki/Hudl
- Hudl / Balltime satın alması (voleybol, 2025) — https://markets.financialcontent.com/stocks/article/bizwire-2025-2-6-hudl-expands-volleyball-focus-through-game-changing-acquisition-of-balltime
- Veo — dala göre yetenek farkları (gelişmiş analitik sadece futbolda) — https://support.veo.com/hc/en-us/articles/30159089390865-Veo-capabilities-by-sport-features-and-differences-explained
- Tonsser (futbol) — https://apps.apple.com/gb/app/tonsser-football-player-app/id963163548
- Sorare NBA genişlemesi (2022) — https://techcrunch.com/2022/09/07/sorare-teams-up-with-nba-for-a-new-nft-fantasy-basketball-game
- NCSA ve Spiideo dal sayıları — **bu araştırmada doğrulanmadı**

**KVKK / çocuk verisi**
- KVKK Kurul kararı 2020/622 (18 yaşını doldurmamış ilgili kişi) — https://www.kvkk.gov.tr/Icerik/6816/2020-622
- Çocuk verilerinin KVKK ve GDPR'a göre işlenmesi — https://www.eralp.av.tr/kvkk-ve-gdpra-gore-cocuk-verilerinin-islenmesi/

**Model lisansları**
- MediaPipe (Apache-2.0) — https://github.com/google-ai-edge/mediapipe
- TensorFlow pose-detection / MoveNet (Apache-2.0) — https://www.npmjs.com/package/@tensorflow-models/pose-detection
- Ultralytics YOLO (AGPL-3.0) — **kullanılamaz**
- MMPose lisansı — **bu araştırmada doğrulanmadı**
