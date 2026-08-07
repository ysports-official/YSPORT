# Y SPORTS — Arayüz Kıyaslama Araştırması

Tarih: 2026-08-07
Kapsam: Dünyanın önde gelen spor / sporcu / fitness uygulamalarının arayüz desenleri ve
bunların Y SPORTS'a somut uyarlaması.

## DOĞRULAMA NOTU (önce oku)

Bu araştırma **ekran görüntüsü üzerinden birebir inceleme değildir**. Uygulamaların
canlı arayüzleri bu ortamda açılamadı. Aşağıdaki her satır şu üç kaynaktan birine
dayanır:

- **[R]** = Resmî ürün/blog sayfası ile doğrulandı (en güçlü)
- **[İ]** = Bağımsız tasarım incelemesi / vaka çalışması / basın ile doğrulandı
- **[D]** = **DOĞRULANMADI** — sektör bilgisi, kaynakla teyit edilmedi. Karar verirken
  bunlara yaslanma, önce Mobbin/App Store ekran görüntüsüyle teyit et.

Kaynakça (e) bölümünde.

---

## (a) UYGULAMA BAŞINA İNCELEME

### WHOOP — en yakın referansımız

| Başlık | Bulgu | Durum |
|---|---|---|
| Ana ekran | Üstte **üç ayrı kadran/halka**: Sleep, Recovery, Strain. Her birinin kendi "deep dive" sayfası var. Karar tek bakışta veriliyor. | [R] |
| Bilgi mimarisi | **Üç kademeli progressive disclosure**: (1) tek bakışlık skor, (2) haftalık trend grafiği, (3) HRV/nabız detay grafikleri. | [İ] |
| Renk | **Siyah zemin**, üzerinde renkli veri noktaları patlıyor. Skor rengi anlam taşıyor: yeşil = hazırsın, sarı/kırmızı = yüklenme. Renk = tavsiye. | [R][İ] |
| Skor | Recovery **0–100 (1–99%)** tek sayı. Tüm ürün bu tek sayının etrafında dönüyor. | [R] |
| Tipografi | Büyük sayı + küçük etiket kontrastı; sayı ekranın kahramanı. | [D] |
| İkon | Özel ikon seti, emoji yok. | [D] |
| Görsel | Fotoğraf yok denecek kadar az; veri grafiği görselin kendisi. | [İ] |
| Hareket | Halka dolum animasyonu. | [D] |
| Oyunlaştırma | Skor + günlük "bugün ne yapmalısın" tavsiyesi = alışkanlık döngüsü. | [İ] |

**Y SPORTS için ders:** SGD 0-100 skoru WHOOP Recovery'nin birebir muadili. Aynı üç
kademeli yapı (skor → trend → ölçüm detayı) doğrudan kopyalanabilir.

### OURA

| Başlık | Bulgu | Durum |
|---|---|---|
| Ana ekran | 2024 yeniden tasarımı: 5 sekme → **3 sekme** (Today, Vitals, My Health). Üstte "quick glance **Circles**" — Readiness, Sleep, Activity. | [R] |
| Odak | Today sekmesi "**one big thing**" ilkesi — şu an eyleme geçirilecek TEK en kritik skor/içgörü öne çıkar. | [R][İ] |
| Renk | Biyometriye göre vücut durumunu bildiren **renk sistemi** (Vitals). Renk kod = durum. | [R] |
| Sekme sadeleştirmesi | Sekme azaltmak, kaydırmadan görülen veri artırmak. | [R] |

**Y SPORTS için ders:** "one big thing" — ana ekranda 3 sayı yan yana koymak yerine
bir sayı kahraman, diğerleri destek.

### STRAVA

| Başlık | Bulgu | Durum |
|---|---|---|
| Tipografi | UI için **Inter**, marka için özel **Boathouse** (Grilli Type). Inter önce pace/mesafe/yükselti gibi sayısal alanlarda denendi — okunabilir ve stabil olduğu için tüm UI'a yayıldı. | [İ] |
| Tasarım sistemi | Yeni yazı tipi + grafik dil + **dark theme** içeren bütünsel görsel kimlik yenilemesi. | [İ] |
| İkon | **1440 ikonluk** özel set (360 konsept × 4 boyut). İkon seti ürünün çekirdek parçası. Emoji yok. | [İ] |
| Renk | Tek güçlü imza rengi: **turuncu**. Tek vurgu rengi stratejisi. | [İ] |
| Ana ekran | Sosyal **akış** (feed) merkezli — aktivite kartları, harita önizlemesi, kudos. | [D] |
| Yıllık özet | "Year in Sport" — paylaşılabilir, ikon dilini kullanan yıllık rapor. | [İ] |

**Y SPORTS için ders:** (1) İkon seti bir yan iş değil, ürünün kimliği. (2) Sayılar
için ayrı, sekmeli-rakamlı (tabular) bir font seçimi kritik.

### SORARE

| Başlık | Bulgu | Durum |
|---|---|---|
| Kart tasarımı | Kartlara **derinlik/hacim** verildi; ışıklandırma güncellendi. Derinlik miktarı **nadirlik seviyesine göre değişiyor**. | [R] |
| Kompozisyon | Oyuncu fotoğrafı **merkezde**, etrafında **kalkan (shield)**; arka planlar stencil deseniyle her kartta farklı. | [R] |
| Nadirlik | 5 seviye: Common, Limited, Rare, Super Rare, Unique. Fark **kalkanda** vurgulanıyor. | [R] |
| Tipografi | "Güncellenmiş, keskin tipografi" ile kart üstündeki veriyi okunur kılmak. | [R] |

**Y SPORTS için ders:** Sporcu profili = **kart**. Fotoğraf merkezde, çerçeve seviyeye
göre değişiyor. Genç kitlede kart toplama/paylaşma davranışı zaten yerleşik.

### GEN Z / 13-18 GÖRSEL DİL (kitle araştırması)

| Başlık | Bulgu | Durum |
|---|---|---|
| Tipografi | **Büyük, iddialı, "statement" tipografi**; oversized başlıklar ve butonlar, buna karşılık sade zemin. Minimalizm + iri tipografi birleşimi. | [İ] |
| Renk | **Neon gradientler**, cesur renkler, asimetrik yerleşim. | [İ] |
| Hareket | Mikro-etkileşim ve akıcı animasyon beklentisi standart; scroll tetiklemeli/animasyonlu tipografi. | [İ] |
| Kıyas noktası | Gen Z uygulamanı rakiplerinle değil **TikTok ve Instagram'la** kıyaslıyor. Sürtünmesiz olmayan her şey ucuz görünüyor. | [İ] |
| Duygu dili | Emoji/GIF/motion ile anlam taşıma alışkanlığı var — **ama bu içerik tarafında**, sistem ikonu olarak değil. | [İ] |

**Kritik ayrım:** Genç kitle emojiyi *kendi ürettiği içerikte* sever; **uygulamanın
navigasyon ikonu olarak emoji görmek ucuzluk sinyalidir.** Mevcut Y SPORTS'un sorunu
tam olarak bu.

### DİĞERLERİ — DOĞRULANMADI

Aşağıdakiler için bu araştırmada güvenilir, birincil kaynak teyidi yapılamadı.
Sektör bilgisi olarak yazıyorum, **karar dayanağı yapma, önce Mobbin'den ekran
görüntüsü doğrula**:

| Uygulama | Beklenen desen (DOĞRULANMADI) |
|---|---|
| Nike Run Club / Training | Siyah zemin, çok iri kondens tipografi, tam ekran atlet fotoğrafı, koşu sonrası paylaşılabilir kart. |
| Hudl | Koyu tema, video-merkezli; küçük ekranda video-önce grid. |
| Veo | Video/klip merkezli, otomatik highlight. |
| Tonsser | Genç futbolcu odaklı, profil kartı + skaut görünürlüğü. |
| Athlytic / Runna | Halka+skor deseni, Apple Health estetiği. |
| Peloton / Apple Fitness+ | Tam ekran eğitmen fotoğrafı/videosu, kapak-kart grid'i, üç halka. |
| Zwift | 3B oyun dünyası, gerçek zamanlı HUD. |
| Garmin Connect / MyFitnessPal | Yoğun veri, düşük görsel yatırım — **taklit etme**. |
| NBA / FIFA / UEFA / Onefootball | Tam ekran oyuncu fotoğrafı + takım renkli gradient, canlı skor kartı, haber akışı. |

---

## (b) TEKRAR EDEN 10 DESEN

En iyi uygulamaların ORTAK yaptığı, kanıtlanmış şeyler:

1. **Tek kahraman skor.** Ekranda eşit ağırlıklı 3-5 sayı yok; bir sayı kahraman
   (WHOOP Recovery, Oura Readiness "one big thing"). Diğerleri destek boyutta. [R]
2. **Halka / kadran, çubuk değil.** Skor dairesel bir göstergede. Oura "Circles",
   WHOOP üç kadran. Dairesel form 0-100'ü anında oransal okutuyor. [R]
3. **Renk = tavsiye.** Renk dekorasyon değil, anlam. Yeşil/sarı/kırmızı doğrudan
   "ne yapmalısın" diyor. [R]
4. **Üç kademeli derinlik.** Skor → trend → ham ölçüm. Karmaşıklık ancak istenince
   açılıyor (progressive disclosure). [İ]
5. **Koyu zemin + patlayan veri rengi.** Siyah/çok koyu zemin veri renklerini
   parlatıyor ve göz yormuyor. (Y SPORTS'un #090b11'i doğru başlangıç — sorun zemin
   değil, üstündeki içerik.) [İ]
6. **Özel ikon seti, emoji asla.** Strava 1440 ikon üretti. İkon seti markanın
   parçası. [İ]
7. **Sayılar için ayrı tipografi rejimi.** Sayısal alanlar (pace, mesafe, skor) için
   özel seçilmiş, sekmeli rakamlı font — Strava tam olarak buradan başladı. [İ]
8. **Sporcu/oyuncu = kart.** Fotoğraf merkezde, çerçeve/kalkan seviyeyi anlatıyor,
   nadirlik görsel olarak hissediliyor (Sorare). [R]
9. **Paylaşılabilir çıktı.** Yıl özeti, aktivite kartı, rozet — kullanıcı bunu
   Instagram story'e atıyor; ücretsiz büyüme motoru. [İ]
10. **Boş ekran = onboarding.** İlk boş durum bir hata değil, öğretme yüzeyi. "Özelliği
    değil değeri adlandır" ilkesi. Kullanıcı ilk **20 saniyede** kalıp kalmayacağına
    karar veriyor. [İ]

---

## (c) Y SPORTS'A UYGULANACAK 8 SOMUT DEĞİŞİKLİK

Her biri: hangi ekran → ne değişecek → neden.

### 1. Ortak tasarım dosyası (`src/theme/tokens.ts`) — tek kaynak
**Nerede:** 8 ekranda tekrar tanımlanmış palet.
**Ne:** Tek dosyada token: `bg.base #090b11`, `bg.surface`, `bg.elevated`,
`text.primary/secondary/muted`, `accent.primary` (TEK marka rengi), `state.good/mid/low`,
`radius.{8,16,24}`, `space.{4,8,12,16,24,32}`, `type.{display,h1,h2,body,caption,number}`.
**Neden:** Strava'nın yenilemesi de burada başladı; ortak token olmadan hiçbir görsel
karar tutmuyor, her ekran ayrı sapıyor.

### 2. Emoji ikonların tamamı çizgi ikon setiyle değişecek
**Nerede:** Sekme çubuğu ve tüm kart başlıkları (🏃 🏛️ 🛡️ 🔥 💰).
**Ne:** `@expo/vector-icons` içindeki tek bir aile (Feather **veya** Phosphor) seçilip
kilitlenecek — karışık aile kullanılmayacak. Boyut 20/24, stroke 1.5-2, renk tek
token'dan. Uzun vadede SVG özel set.
**Neden:** Emoji Android/iOS/sürüm arasında farklı çiziliyor; kontrol edilemeyen ve
"ucuz" okunan tek unsur bu. Kıyasladığımız uygulamaların hiçbiri sistem emojisi
kullanmıyor.

### 3. Ana ekran: "üç eşit sayı" yerine tek kahraman SGD
**Nerede:** Ana/Profil ekranı, şu an "0 0 0" gösteren blok.
**Ne:** Ekranın üst %40'ı tek bir SGD halkası. Altında yatay kaydırılan 3 küçük destek
metrik çipi (sıçrama, hız, dayanıklılık) — kahramandan bariz küçük.
**Neden:** Oura "one big thing" ve WHOOP Recovery deseni. Eşit ağırlıklı sayılar
hiyerarşi üretmez; ekran boş ve amaçsız görünür.

### 4. Boş durumun tamamen yeniden yazılması (en yüksek etkili madde)
**Nerede:** Yeni kullanıcının gördüğü her liste ve skor alanı.
**Ne:**
- SGD halkası **"0"** yazmayacak; kesikli/soluk boş halka + ortada **"İlk ölçümünü yap"**
  birincil butonu.
- Her boş liste: tek satır değer cümlesi + tek eylem butonu. Örn. "Sıçramanı ölç,
  60 saniyede skorun oluşsun."
- Ana ekranda 3 adımlı ilerleme çubuğu: Profil → İlk video → İlk SGD.
**Neden:** "Empty state = onboarding"; ilk 20 saniye kararı. "0 0 0" kullanıcıya
"burada bir şey yok" diyor, oysa doğru mesaj "burada senin için bir şey olacak".

### 5. Sporcu Kartı bileşeni (Sorare deseni)
**Nerede:** Profil ekranı + Keşfet/Skaut listesindeki her sporcu satırı.
**Ne:** 3:4 dikey kart. Sporcu fotoğrafı merkezde, alt %35'te gradient karartma,
üstünde ad + branş + SGD rozeti. Kart çerçevesi **seviyeye göre** değişiyor
(bronz/gümüş/altın kenar + hafif iç parlama). Liste satırı yerine kart grid'i.
**Neden:** Sorare'de derinlik ve kalkan doğrudan nadirliği anlatıyor. 13-18 yaş için
"kartım var ve gösterebiliyorum" en güçlü motivasyon.

### 6. Tipografi rejimi: 5 boyut, 3 kalınlık, sayılar ayrı
**Nerede:** Global.
**Ne:** `display 48/56 ExtraBold` (sadece SGD sayısı), `h1 28/34 Bold`,
`h2 20/26 SemiBold`, `body 15/22 Regular`, `caption 12/16 Medium`.
Sayısal alanlar için **tabular/monospace rakamlı** varyant (Inter tabular veya
`fontVariant: ['tabular-nums']`) — böylece sayaç animasyonunda rakamlar zıplamıyor.
**Neden:** Strava'nın yenilemesi sayısal alanlardan başladı. Gen Z araştırması
"oversized, statement tipografi + sade zemin" diyor. Şu an her şey aynı boyutta
olduğu için ekran "basit" görünüyor — sorun renk değil, **kontrast eksikliği**.

### 7. Hareket katmanı: 3 kütüphane, 4 kullanım noktası
**Nerede:** Global.
**Ne:** `react-native-reanimated` (zaten Expo'da var) + `react-native-svg` +
`expo-linear-gradient`. Lottie ancak boş durum illüstrasyonu için (P2).
Kullanım noktaları — **sadece bu 4'ü**:
(1) SGD halkası dolumu + sayaç 0'dan hedefe (900 ms, easeOutCubic),
(2) ekran geçişinde kartların 60 ms gecikmeli fade+slide girişi,
(3) buton basımında scale 0.97 + haptic,
(4) yeni rekor/rozet açılışında tek seferlik parlama.
**Neden:** Gen Z beklentisi TikTok akıcılığı. Ama animasyon her yere serpilirse
yavaş hissettirir — 4 noktayla sınırlamak kasıtlı.

### 8. Paylaşılabilir SGD kartı
**Nerede:** SGD sonuç ekranı → "Paylaş" butonu.
**Ne:** 1080×1920 story formatında görsel üret (`react-native-view-shot`): koyu zemin,
SGD halkası, sporcu adı+branş, tarih, alt köşede Y SPORTS logosu.
**Neden:** Strava "Year in Sport" ve aktivite kartları ücretsiz büyüme motoru.
13-18 yaş için sonucu paylaşamamak = sonucun yarısını kaybetmek.

---

## (d) SGD SKORU GÖSTERİMİ — ÇİZİM TARİFİ

**Bileşen:** `<SgdRing value={0..100} state="low|mid|good" size="hero|compact" />`

**Ölçüler (hero):**
- Dış çap **220 dp**, ekran genişliğinin ~%58'i, üstten 32 dp boşluk.
- Halka kalınlığı **14 dp** (çap/16 oranı). Uçlar yuvarlak (`strokeLinecap="round"`).
- Yay **270°** açıklık (gauge/gösterge formu): -225°'den +45°'ye. Tam daire değil —
  alt boşluk "buraya bir şey yazılacak" hissi verir ve boş durumda daha az kaba durur.
- Arka plan yayı: `#1a1f2b`, %100 opak, aynı kalınlık.
- İçeride: SGD sayısı `display 64/64 ExtraBold, tabular-nums`, altında 8 dp boşluk,
  `SGD` etiketi `caption 12 letterSpacing 1.5 uppercase, text.muted`.
- Halkanın 12 dp dışında ince **derece etiketi** çipi: "Gelişiyor / İyi / Elit".

**Ölçüler (compact — liste ve kart içinde):** çap 56 dp, kalınlık 5 dp, içeride
sadece sayı `h2 18 Bold`, etiket yok.

**Renk:**
- Progres yayı **gradient**: `0→100` boyunca değil, **duruma göre** iki duraklı lineer
  gradient (yayın başından sonuna, 45° eğim):
  - low (0-39): `#FF4D5E → #FF8A3D`
  - mid (40-69): `#FFB020 → #FFE066`
  - good (70-100): `#22E3A0 → #4DE8FF`
- Yayın ucunda **6 dp yarıçaplı nokta** + aynı renkte `shadowOpacity .5, radius 12`
  parlama. Bu tek detay halkayı "canlı" gösteren şey.
- Zemin `#090b11` sabit; halkanın altında çok hafif radyal parlama
  (accent %8 opaklık, 260 dp) — skor koyu zeminde yüzüyormuş gibi dursun.

**Hareket:**
- Giriş: yay 0'dan hedef değere **900 ms**, `Easing.out(Easing.cubic)`.
- Sayı aynı süre boyunca sayaçla artar (tabular-nums zorunlu, aksi halde titrer).
- Bitişte tek seferlik parlama: uç noktanın shadowRadius'u 12→20→12, 300 ms.
- Değer düştüğünde animasyon **daha yavaş** (1200 ms) ve parlama yok — kötü haber
  kutlanmaz.
- Haptic: dolum bitiminde `impactLight` (mevcut Haptic servisi kullanılacak).

**Boş durum (veri yok):**
- Progres yayı yok. Arka plan yayı **kesikli** (`strokeDasharray="4 8"`), opaklık %40.
- Ortada sayı yerine: `h2 "—"` değil, doğrudan **birincil buton** "İlk ölçümünü yap".
- Altında caption: "Skorun ilk ölçümden sonra oluşur."
- Bu ekranın asla "0" göstermemesi gerekiyor: 0 bir başarısızlık skorudur, veri
  yokluğu değil.

**Erişilebilirlik:** renk tek başına anlam taşımamalı — derece etiketi (Gelişiyor/İyi/
Elit) metin olarak da var. `accessibilityLabel="SGD skoru 72, İyi"`.

---

## (e) KAYNAKÇA

**WHOOP**
- https://www.whoop.com/us/en/thelocker/the-all-new-whoop-home-screen/ [R]
- https://www.925studios.co/blog/whoop-design-breakdown [İ]
- https://uxdesign.cc/whoop-or-how-to-gamify-training-3-6-billion-product-playbook-2a1380971b88 [İ]

**Oura**
- https://ouraring.com/blog/new-oura-app-experience/ [R]
- https://www.digitaltrends.com/phones/i-used-the-brand-new-oura-ring-app-here-is-why-you-will-want-it/ [İ]
- https://liveworksleep.com/oura-app-features/ [İ]
- https://www.crausser.com/oura-redesign (bağımsız yeniden tasarım vakası) [İ]

**Strava**
- https://sensatype.com/what-font-does-strava-use-in-2026 (Inter + Boathouse) [İ]
- https://griffdesigns.com/strava (1440 ikonluk set vakası) [İ]
- https://the5krunner.com/2025/07/16/strava-app-redesign/ [İ]

**Sorare**
- https://medium.com/sorare/connecting-two-worlds-with-our-new-card-designs-6d3da8d39e31 [R]
- https://medium.com/sorare/introducing-our-new-in-game-design-a37e13cadf9b [R]
- https://help.sorare.com/hc/en-us/articles/4406429217053-What-is-a-Limited-Card- [R]

**Boş durum / onboarding**
- https://mobbin.com/glossary/empty-state [İ]
- https://www.useronboard.com/onboarding-ux-patterns/empty-states/ [İ]
- https://www.72technologies.com/blog/empty-states-as-onboarding-surface [İ]
- https://www.eleken.co/blog-posts/empty-state-ux [İ]
- https://dataconomy.com/2025/11/11/best-ux-ui-practices-for-fitness-apps-retaining-and-re-engaging-users/ [İ]

**Gen Z görsel dil**
- https://www.aufaitux.com/blog/tactile-maximalism-gen-z-ui/ [İ]
- https://www.wildnetedge.com/blogs/how-gen-z-ui-ux-is-shaping-the-future-of-mobile-design [İ]
- https://medium.com/@adtakenseo11/designing-for-gen-z-in-2025-the-psychology-of-color-and-typography-for-younger-audiences-e121836d29bb [İ]
- https://fuselabcreative.com/mobile-app-design-trends-for-2025/ [İ]

**Doğrulanmayanlar için önerilen sonraki adım:** Nike Run Club, Hudl, Veo, Tonsser,
Peloton, Onefootball, NBA — bunların ekran akışları Mobbin (mobbin.com) üzerinden
ekran ekran incelenmeli. Bu araştırmada birincil kaynak teyidi yapılamadı.
