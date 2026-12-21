# Y SPORTS — Teknik Tasarım Altyapısı Araştırması

Tarih: 2026-08-07
Kapsam: React Native 0.85.3 + Expo SDK 56.0.12, Android öncelikli, çevrimdışı, Firebase Spark (sunucu yok).

---

## 0. ÖNCE OKUNMASI GEREKEN: PROJEYİ BAĞLAYAN İKİ GERÇEK

### 0.1 ⚠️ Eski Mimari (Old Architecture) açık — bu her şeyi belirliyor

`app.json` → `expo-build-properties` içinde:

```
"android": { "newArchEnabled": false }
"ios":     { "newArchEnabled": false }
```

Bu tek satır, aşağıdaki kütüphanelerin **çoğunu doğrudan eliyor**. Expo SDK 56'nın
kendi `bundledNativeModules.json` dosyasında sabitlenmiş sürümler:

| Paket | SDK 56 sabit sürümü | Eski Mimari'de çalışır mı? |
|---|---|---|
| `react-native-reanimated` | **4.3.1** | ❌ **HAYIR.** Reanimated 4 yalnızca New Architecture destekler. Eski mimaride Reanimated 3.x gerekir — ama o sürüm SDK 56 ile sabitlenmemiştir (uyum doğrulanmadı). |
| `react-native-worklets` | 0.8.3 | Reanimated 4'ün zorunlu eşlikçisi — aynı kısıt. |
| `react-native-unistyles` v3 | — | ❌ Yalnızca New Architecture (Nitro Modules tabanlı). |
| `react-native-svg` | 15.15.4 | ✅ Her iki mimaride çalışır. |
| `expo-linear-gradient` | 56.0.4 | ✅ |
| `expo-blur` | 56.0.3 | ✅ (Android sınırları için D bölümü) |
| `expo-font` | 56.0.7 | ✅ — **zaten kurulu** (transitive bağımlılık, MIT) |
| `expo-image` | 56.0.11 | ✅ |
| `@expo/vector-icons` | ^15.0.2 | ✅ |
| `@shopify/react-native-skia` | 2.6.2 | Eski Mimari desteği **doğrulanmadı** — Skia 2.x New Arch odaklı. |
| `lottie-react-native` | 7.3.4 | Eski Mimari desteği **doğrulanmadı**. |

> **Yukarıdaki sürüm numaraları uydurma değil** — `node_modules/expo/bundledNativeModules.json`
> dosyasından okundu; Expo SDK 56'nın resmi olarak test ettiği sürümlerdir.
> **Boyut rakamları ise tahmindir ve "doğrulanmadı" olarak işaretlenmiştir** (npm registry'ye
> erişilerek ölçülmedi; ayrıca npm paket boyutu ≠ APK boyutu).

**Sonuç:** Ya (a) New Architecture'a geçilir ve modern yığın açılır, ya da (b) eski mimaride
kalınıp yalnızca SVG + gradient + `Animated` ile ilerlenir. Bu doküman **(b) ile başlayıp
(a)'yı ayrı bir karar olarak** öneriyor — çünkü New Arch'a geçiş MediaPipe/WebView/Google
Sign-In tarafında ayrı bir regresyon testi turu demektir ve tasarım işiyle aynı oturuma sığmaz.

### 0.2 Mevcut kodda tespit edilenler (doğrulandı)

- `RoleSelectScreen.js` ve `HomeScreen.js` — `#090b11`, `#161d2e`, `#1a4fff`, `#4a6fa5`,
  `#1e2d4a`, `#c9a227`, `#00b97a`, `#8b2fff`, `#e84545` renkleri **her dosyada elle tekrar**
  yazılmış. Ortak tema dosyası yok.
- İkonların tamamı emoji: `🏃 🏛️ 🛡️ 🏙️ 🛠️ 🏅 🤖 🔍 🏆 🔥 💰 👋`.
- Ok işareti `›` bir metin karakteri (`fontSize: 24`) — platformlar arasında farklı hizalanır.
- `HomeScreen` zaten RN'in yerleşik `Animated` API'sini `useNativeDriver: true` ile kullanıyor
  (nabız animasyonu). Yani **animasyon için sıfırdan başlanmıyor** — ek paket olmadan da yol var.
- `assets/` klasöründe yalnızca ikon/splash PNG'leri var; tasarım görseli yok.

---

## A) TEMA / TASARIM SİSTEMİ

### Karşılaştırma

| Çözüm | Lisans | Expo SDK 56 | Eski Mimari (bu proje) | Tahmini APK maliyeti | Bakım | Not |
|---|---|---|---|---|---|---|
| **Elle yazılmış `theme.js`** | — (kendi kodun) | ✅ | ✅ | **~0 KB** (birkaç KB JS) | Kendi sorumluluğun | Yalnız JS nesnesi + `StyleSheet` |
| `@shopify/restyle` | MIT | ✅ (saf JS) | ✅ | ~10–20 KB JS *(doğrulanmadı)* | Shopify, aktif ama yavaş tempolu | Yalnız TS/JS, native modül yok |
| `react-native-unistyles` v3 | MIT | ⚠️ dev build şart | ❌ **New Arch zorunlu** | Native modül (Nitro) *(doğrulanmadı)* | Çok aktif | Bu projede **kullanılamaz** |
| `tamagui` | MIT | ✅ | ✅ (saf JS + Babel) | **Büyük** — derleyici + bileşen kitaplığı *(doğrulanmadı, ancak açık ara en ağır seçenek)* | Çok aktif | Kurulumu ağır: Babel eklentisi + `tamagui.config.ts` |
| `nativewind` v4 | MIT | ✅ | ⚠️ **Reanimated'e bağımlı** → New Arch sorunu | Tailwind + reanimated *(doğrulanmadı)* | Çok aktif | Bağımlılık zinciri bu projede riskli |
| `react-native-paper` | MIT | ✅ | ✅ | **Ağır** — tüm Material bileşen seti + ikon fontu *(doğrulanmadı)* | Callstack, aktif | Material Design görünümü dayatır — "dikkat çekici" hedefiyle çelişir |
| `gluestack-ui` | MIT | ✅ | ⚠️ v2 NativeWind tabanlı → aynı zincir | *(doğrulanmadı)* | Aktif ama sürüm sürüm kırılgan (v1→v2 tam yeniden yazım) | Sürüm istikrarsızlığı risk |

### Öneri: **Elle yazılmış tema dosyası.** Kütüphane alma.

Gerekçe:

1. **Sorun kütüphane eksikliği değil, tekrar.** 8 ekranda aynı 9 hex kodu yazılmış. Bunu
   çözen şey `src/theme/index.js` içinde tek bir nesne — 60 satır. Restyle bile bu işi
   yapmak için `ThemeProvider` + `createBox` + tip tanımları getirir; kazanç yok.
2. **Boyut kısıtı mutlak.** APK 83 MB. Tema kütüphanesinin tek başına sağladığı görsel
   iyileşme sıfırdır — görsel iyileşmeyi ikon + tipografi + gradient sağlar. Bütçeyi oraya harca.
3. **Eski Mimari ikisini (Unistyles, NativeWind zinciri) zaten eliyor**, kalan üçü (Tamagui,
   Paper, gluestack) ya ağır ya da görsel kimliği dayatıyor.
4. **Çevrimdışı/Spark kısıtı** hiçbirinde sorun değil — hepsi derleme zamanı. Yani bu kısıt
   tema seçiminde ayırt edici değil; boyut ve mimari ayırt edici.

Tema dosyasında bulunması gerekenler (token listesi):

| Token grubu | İçerik |
|---|---|
| `colors` | `bg #090b11`, `surface #161d2e`, `border #1e2d4a`, `textPrimary #fff`, `textMuted #4a6fa5`, `textDim #2a3a5a` + rol renkleri (`primary #1a4fff`, `violet #8b2fff`, `gold #c9a227`, `green #00b97a`, `red #e84545`, `gray #94a3b8`) |
| `spacing` | 4 tabanlı ölçek: `xs 4, sm 8, md 12, lg 16, xl 20, 2xl 24, 3xl 32` |
| `radius` | `sm 8, md 12, lg 14, xl 16, pill 999` (kodda 8/12/13/14/16 dağınık — normalleştir) |
| `type` | `display 26/900`, `title 18/900`, `body 15/700`, `label 13/700`, `caption 11/400`, `micro 9/700` + `letterSpacing` |
| `elevation` | Android `elevation` + iOS `shadow*` ikilisini tek isimde birleştiren 3 kademe |
| `alpha` | Kodda `color + '22'`, `'44'`, `'55'`, `'88'` elle ekleniyor — bunları `tint(color, 0.13)` gibi tek yardımcıya çevir |

---

## B) İKON SİSTEMİ (emoji yerine)

### Neden emoji bırakılmalı

Emoji, **kullanıcının cihazındaki font**la çizilir. Samsung, Xiaomi, Pixel ve Android
sürümleri arasında `🏛️ 🛡️ 🏅` görünümü tamamen değişir; bazı eski cihazlarda ☐ kutusu çıkar.
"Tüm dünyaya açılacak" bir uygulamada bu, kontrol edilemez bir görsel kimlik demektir.
Ayrıca emoji kültürel olarak taşınmaz (🛡️ = kulüp anlamı evrensel değil).

### Karşılaştırma

| Çözüm | Lisans | Expo SDK 56 | Eski Mimari | Boyut | Çevrimdışı | Özel ikon eklemek |
|---|---|---|---|---|---|---|
| **`@expo/vector-icons`** | MIT (paket) — **fontlar ayrı lisanslı**, bkz. alt tablo | ✅ SDK 56 pin: `^15.0.2` | ✅ | Font dosyaları pakete gömülür; **kullanılan her aile ~60–200 KB** *(doğrulanmadı)* | ✅ tam | Zor — kendi fontunu üretmen gerekir |
| `lucide-react-native` | **ISC** (hem kod hem ikonlar) | ✅ | ✅ | `react-native-svg` peer + **ağaç sarsımıyla yalnızca kullandığın ikonlar** — 30 ikon ≈ birkaç 10 KB JS *(doğrulanmadı)* | ✅ tam | ✅ Kolay — kendi SVG'ni aynı desende bileşen yaz |
| `phosphor-react-native` | **MIT** | ✅ | ✅ | `react-native-svg` peer; 6 ağırlık varyantı taşır → ağaç sarsımı düzgün kurulmazsa şişer *(doğrulanmadı)* | ✅ tam | ✅ Kolay |
| `react-native-svg` (tek başına) | **MIT** | ✅ SDK 56 pin: `15.15.4` | ✅ | Native kütüphane — **APK'ya ~ birkaç yüz KB** *(doğrulanmadı)* | ✅ tam | ✅ Tam kontrol |

`@expo/vector-icons` içindeki font ailelerinin **gerçek lisansları** (paket MIT olsa da fontlar değil):

| Aile | Lisans | Ticari kullanım |
|---|---|---|
| Ionicons | MIT | ✅ serbest |
| Feather | MIT | ✅ serbest |
| MaterialIcons / MaterialCommunityIcons | Apache 2.0 / SIL OFL 1.1 | ✅ serbest |
| **FontAwesome (ücretsiz)** | ikonlar **CC BY 4.0** | ✅ ama **atıf gerekli** — uygulamada bir "Lisanslar" ekranı şart |

> Öneri: FontAwesome'dan uzak dur, atıf yükü getiriyor. Ionicons/Feather/Material yeterli.

### 64 spor dalı için özel ikon seti — dürüst cevap

**64 spor dalını kapsayan, tek elden, ticari-serbest, hazır bir ikon seti bilmiyorum ve
doğrulayamadım.** Gerçekçi olan üç yol:

1. **Material Symbols / Material Design Icons (Apache 2.0)** — `sports_soccer`,
   `sports_basketball`, `pool`, `sports_martial_arts` gibi onlarca spor ikonu içerir.
   64'ün hepsini karşılamaz ama **en geniş ücretsiz spor kapsamı burada**. Zaten
   `@expo/vector-icons` içinde geliyor → **ek boyut yok**.
2. **Kalan dallar için tek harf/monogram rozeti** — spor dalının baş harfi + dala özel renk,
   yuvarlak rozet içinde. Sıfır varlık maliyeti, tutarlı, 64 dalın hepsinde çalışır,
   ve emojinin cihaz-bağımlılığı sorununu tamamen ortadan kaldırır.
3. Uzun vadede kendi SVG setini çizdirmek (maliyetli, şimdilik gereksiz).

**Karar: 1 + 2 karması.** Bilinen dallara Material ikonu, kalanlara renkli monogram rozeti.

### İkon önerisi

**`@expo/vector-icons` (Ionicons + MaterialCommunityIcons).** Gerekçe: Expo SDK 56'da resmen
sabitlenmiş, Eski Mimari'de sorunsuz, `react-native-svg` bağımlılığı gerektirmez, çevrimdışı
%100. `lucide-react-native` görsel olarak daha zarif ve ISC ile en temiz lisansa sahip — ama
`react-native-svg` native modülünü de getirir. **İkisini birden alma.** Önce vector-icons ile
emojiden kurtul; `react-native-svg` yalnızca ilerleme halkası (C bölümü) gerektiğinde gelsin.

---

## C) HAREKET / ANİMASYON

| Çözüm | Lisans | Expo SDK 56 pin | Eski Mimari | Boyut | Performans | Karar |
|---|---|---|---|---|---|---|
| **RN yerleşik `Animated`** (`useNativeDriver`) | MIT (RN) | — zaten var | ✅ | **0 KB** | UI thread'de çalışır; `transform`/`opacity` ile 60 fps ✅ | ✅ **Kullan** — kodda zaten var |
| `react-native-reanimated` | MIT | **4.3.1** | ❌ **New Arch zorunlu** | Native, büyük *(doğrulanmadı)* | En iyi | ❌ Şimdilik hayır |
| `moti` | MIT | — | ❌ Reanimated'e bağımlı | — | — | ❌ Şimdilik hayır |
| `@shopify/react-native-skia` | MIT | 2.6.2 | Eski Mimari desteği **doğrulanmadı** | **Çok büyük** — Skia motorunu APK'ya gömer, **ABI başına birkaç MB** *(kesin rakam doğrulanmadı)* | Güçlü ama orta segmentte GPU yükü | ❌ 83 MB APK'ya eklenecek son şey |
| `lottie-react-native` | **Apache 2.0** | 7.3.4 | Eski Mimari desteği **doğrulanmadı** | Native kütüphane + her JSON animasyon 10–200 KB *(doğrulanmadı)* | Karmaşık animasyonlarda orta segmentte kare düşürür | ⚠️ Sadece splash/boş-durum için, sonra |

### Üç somut ihtiyaç için cevap

| İhtiyaç | Çözüm | Maliyet |
|---|---|---|
| **Sayaç animasyonu** (SGD puanı 0→değer) | `Animated.timing` + `addListener` ile `setState`, ya da `Animated.Value` üzerinden `interpolate`. Ek paket **gerekmez**. | 0 KB. Not: sayı metnini her karede güncellemek JS thread'i kullanır — 800 ms'lik tek seferlik animasyonda sorun değil, listede 20 tane aynı anda çalıştırma. |
| **İlerleme halkası** | `react-native-svg` (MIT, 15.15.4) `<Circle>` + `strokeDasharray` + `Animated`. **Tek doğru yol** — RN'de yerleşik daire çizimi yok. | `react-native-svg` native paketi *(boyut doğrulanmadı)* |
| **Sayfa geçişi** | `@react-navigation/stack` **zaten kurulu** ve geçiş animasyonlarını kendisi yapar. `cardStyleInterpolator` ile özelleştir. | 0 KB |

**Karar: Şimdilik yeni animasyon paketi alma.** Yerleşik `Animated` üç ihtiyacın ikisini
tamamen karşılıyor; üçüncüsü için yalnızca `react-native-svg` gerekiyor — o da ikon/grafik
tarafında zaten işine yarayacak tek native ekleme.

---

## D) GRADIENT, BULANIKLIK, CAM EFEKTİ

| Çözüm | Lisans | SDK 56 pin | Eski Mimari | Boyut | Orta segment Android maliyeti |
|---|---|---|---|---|---|
| **`expo-linear-gradient`** | MIT | 56.0.4 | ✅ | Çok küçük native modül *(doğrulanmadı)* | **Neredeyse bedava** — Android'de `LinearGradient` shader'ı donanım hızlandırmalı. Tam ekran gradient bile 60 fps'i bozmaz. ✅ |
| `expo-blur` | MIT | 56.0.3 | ✅ | Küçük *(doğrulanmadı)* | ⚠️ Aşağıya bak |
| `@shopify/react-native-skia` | MIT | 2.6.2 | doğrulanmadı | **Çok büyük** | Her kare GPU'da yeniden çizim; orta segmentte riskli |

### ⚠️ Blur Android'de gerçekten çalışıyor mu?

`expo-blur` Android'de **iOS ile aynı kalitede çalışmaz.** iOS'ta `UIVisualEffectView`
donanım desteklidir ve bedavaya yakındır. Android'de gerçek zamanlı arka plan bulanıklığı
işletim sistemi seviyesinde ancak **Android 12+ (`RenderEffect`)** ile verimli;
altındaki sürümlerde ya yazılımsal ya da yaklaşık bir çözüm devreye girer.
Sonuç: **kaydırılan bir liste üzerinde canlı blur, orta segment Android'de kare düşürür.**

> Bu projede blur riski MediaPipe/CDN olayına benzer bir tuzak: iOS'ta test edip
> "çalışıyor" sanmak kolay, hedef cihazda (orta segment Android) bozuk.

**"Cam efekti" için maliyetsiz alternatif — hedeflenen görünümü %90 verir:**
yarı saydam koyu yüzey (`rgba(22,29,46,0.72)`) + 1 px açık kenarlık (`#1e2d4a`) +
üstten aşağı hafif `expo-linear-gradient`. Bu, **gerçek blur olmadan** cam hissi verir
ve her Android sürümünde aynı görünür.

**Karar: `expo-linear-gradient` AL. `expo-blur` ALMA** (ya da yalnızca statik, kaydırılmayan
tam ekran modal arkaplanında, Android 12+ kontrolüyle).

---

## E) GÖRSEL VARLIK — TİCARİ LİSANSLI, ÜCRETSİZ

| Kaynak | Tür | Lisans | Ticari kullanım | Atıf gerekli mi? | Kritik uyarı |
|---|---|---|---|---|---|
| **Unsplash** | Fotoğraf | Unsplash License | ✅ serbest | ❌ gerekmez (önerilir) | Fotoğrafları **satamaz** veya rakip bir fotoğraf servisi kuramazsın. Tanınabilir yüz varsa **model izni (model release) Unsplash tarafından garanti edilmez** — sporcu yüzü içeren fotoğrafı reklam gibi kullanmak riskli. |
| **Pexels** | Fotoğraf + video | Pexels License | ✅ serbest | ❌ gerekmez | Aynı model-izni uyarısı. Tanınabilir kişi/marka/logo içeren kareleri seçme. |
| **unDraw** | İllüstrasyon (SVG) | unDraw open license | ✅ serbest | ❌ gerekmez | İllüstrasyonları **ana ürün olarak yeniden dağıtamazsın**. Renk tek değişkenle ayarlanır → marka rengine (`#1a4fff`) uydurmak kolay. **Bu proje için en uygun kaynak.** |
| **Storyset** (Freepik) | İllüstrasyon | Freepik ücretsiz lisansı | ✅ ama şartlı | ✅ **ATIF ZORUNLU** (ücretsiz planda) | Atıf koymak istemiyorsan Freepik Premium gerekir. Uygulama içine görünür atıf koymak istemiyorsan **kullanma**. |
| **Humaaans** | İnsan illüstrasyonu | **CC BY 4.0** | ✅ | ✅ **ATIF ZORUNLU** | Atıf yükü var. |
| **Blush** | İllüstrasyon | Sanatçı başına değişir | ⚠️ **tek tip değil** | Değişir | Ücretsiz katman sınırlı; çoğu ticari kullanım için ücretli plan ister. **Varlık başına lisans okumadan kullanma.** |
| **LottieFiles** | Animasyon (JSON) | **Varlık başına değişir** | ⚠️ karışık | Değişir | "Free" etiketi ticari-serbest demek değil. Her dosyanın kendi lisansını tek tek doğrula. |

### ⚠️ Yapay zekâ ile üretilmiş görsel kullanmak

Üç ayrı risk var, karıştırılmamalı:

1. **Telif sahipliği yok.** ABD Telif Ofisi'nin yerleşik tutumu: **yalnızca makine tarafından
   üretilmiş, insan yaratıcı katkısı olmayan çıktı telif hakkıyla korunamaz.** Yani ürettiğin
   görselin **sahibi olamazsın** — bir rakip onu birebir kopyalayıp kullanabilir ve
   engelleyemezsin. Marka kimliği (logo, ana görsel) için bu ciddi bir sorundur.
2. **İhlal riski sende kalır.** Model eğitim verisinden bir esere fazla yakın bir çıktı
   üretirse, sorumluluk kullanan taraftadır. Bazı sağlayıcılar ücretli kurumsal planlarda
   tazminat (indemnity) verir, ücretsiz planlarda **vermez**.
3. **Sağlayıcı sözleşmesi ayrı bir katman.** "Ticari kullanabilirsin" demesi, telif sahibi
   olduğun anlamına gelmez.

> Bu proje için önceki kararla tutarlı olarak (kurumsal dosyaya AI görüntüsü koymama kararı):
> **AI görselini marka kimliğinde, logoda ve mağaza görsellerinde kullanma.**
> İç ekranlarda dolgu/atmosfer amaçlı kullanılacaksa, en azından yerine geçebilir olmalı.

### Bu projeye somut öneri

**Fotoğraf kullanma.** Gerekçe: (a) APK'ya gömülmesi gerekiyor — Spark planı ve çevrimdışı
kısıtı uzaktan çekmeyi yasaklıyor, (b) her fotoğraf 100–500 KB, birkaç tanesi bile MB'larca
büyütür, (c) model izni riski.

Yerine: **unDraw SVG illüstrasyonları** (boş durum ekranları için, 2–3 tane, her biri
birkaç KB) + **kod ile üretilen gradient/geometri** (sıfır varlık maliyeti). Bir spor
uygulamasında görsel gücü fotoğraf değil, **veri sunumu** verir: büyük rakamlar, güçlü
tipografi, renk kodlu rozetler, ilerleme halkaları.

---

## F) TİPOGRAFİ

Şu an uygulama **hiç özel font kullanmıyor** — Android'de sistem fontu (Roboto) çıkıyor.
`fontWeight: '900'` Roboto'da genelde gerçek bir 900 ağırlığı bulamaz ve sahte kalınlaştırma
ya da 700'e yuvarlama olur. Yani mevcut kodun istediği "çok kalın başlık" görünümü
cihazdan cihaza değişiyor.

| Aile | Lisans | Ticari | Rakam kalitesi | Tahmini boyut (statik `.ttf`, ağırlık başına) | Not |
|---|---|---|---|---|---|
| **Inter** | **SIL OFL 1.1** | ✅ serbest | ⭐ Mükemmel — **tabular figür** desteği var, `slashed zero` opsiyonu | ~300–400 KB *(doğrulanmadı)* | Arayüz için tasarlanmış; ekran okunabilirliği referans noktası |
| **Manrope** | **SIL OFL 1.1** | ✅ serbest | İyi, geometrik | ~100–200 KB *(doğrulanmadı)* | Inter'den daha karakterli, daha "premium" his |
| **Space Grotesk** | **SIL OFL 1.1** | ✅ serbest | Karakterli ama uzun metinde yorucu | ~100–200 KB *(doğrulanmadı)* | Yalnız başlıkta kullan |
| **Barlow** | **SIL OFL 1.1** | ✅ serbest | İyi; dar (condensed) varyantları var | ~100–200 KB *(doğrulanmadı)* | Spor/skorboard hissine en yakın aile — dar varyant tabloya sığdırır |
| **Archivo** | **SIL OFL 1.1** | ✅ serbest | İyi; çok geniş ağırlık aralığı | ~150–250 KB *(doğrulanmadı)* | Archivo Black gerçek bir ağır başlık ağırlığı verir |

> **SIL OFL 1.1 ne demek:** ticari kullanım, gömme, değiştirme **serbest**; atıf zorunlu değil;
> tek gerçek şart: fontu **tek başına satamazsın** ve değiştirirsen orijinal isimle dağıtamazsın.
> Uygulamaya gömmek için **hiçbir engel yok**. Beş aile de aynı lisansta.

### ⚠️ Boyut tuzağı — Latin dışı diller

"Tüm dünyaya açılacak" hedefi burada pahalı: Inter'in **tam** sürümü Kiril + Yunan içerir.
Türkçe için Latin-Extended (ş, ğ, ı, İ) **şart**. Arapça/Çince için bu ailelerin hiçbiri
yeterli değil — o diller ayrı font ister ve **CJK fontu tek başına 5–15 MB'dır**.

**Kural: yalnızca `latin` + `latin-ext` alt kümesini (subset) göm.** Tam Unicode sürümünü
gömmek boyutu 3–4 katına çıkarır. Arapça/CJK desteği gerektiğinde o dilde sistem fontuna
düş (`fontFamily` vermeyerek) — gömme.

### Öneri

**İki ağırlık, tek aile.** Örn. `Inter-SemiBold` (600) + `Inter-Black` (900), latin+latin-ext
subset. Gövde metni sistem fontunda kalabilir. Toplam ~2 dosya.

Alternatif ve bu proje için daha karakterli seçim: **başlık/rakamlarda `Archivo` veya
`Barlow`, gövdede sistem fontu.** Skor ve SGD rakamları için `fontVariant: ['tabular-nums']`
kullan — rakamlar sayaç animasyonu sırasında zıplamaz. Bu, kütüphane gerektirmeyen ve
"profesyonel" hissini en ucuza veren tek numaradır.

`expo-font` **zaten kurulu** (56.0.7, MIT) — ek bağımlılık yok.

---

## SEÇİLEN YIĞIN

| Katman | Seçim | Lisans | Neden |
|---|---|---|---|
| Tema | **Elle yazılmış `src/theme/index.js`** | kendi kodun | Sorun tekrar, kütüphane eksikliği değil. 0 KB. Eski Mimari en iyi adayları (Unistyles, NativeWind) zaten eliyor. |
| İkon | **`@expo/vector-icons`** (Ionicons + MaterialCommunityIcons) | MIT; fontlar MIT/Apache/OFL | Expo tarafından SDK 56 için sabitlenmiş, Eski Mimari uyumlu, %100 çevrimdışı, native SVG bağımlılığı yok. **FontAwesome'u kullanma** (CC BY → atıf yükü). |
| 64 spor dalı | Material spor ikonları + kalanlar için **renkli monogram rozeti** | Apache 2.0 / — | Tam kapsayan ücretsiz set yok; bu karma sıfır varlık maliyetiyle 64/64 kapsıyor. |
| Animasyon | **RN yerleşik `Animated`** (`useNativeDriver: true`) | MIT | Reanimated 4 New Arch istiyor → bu projede kullanılamaz. Sayaç ve geçiş için yerleşik yeterli, kodda zaten var. |
| İlerleme halkası | **`react-native-svg` 15.15.4** | MIT | Daire çizmenin tek yolu. Eski Mimari uyumlu. |
| Gradient | **`expo-linear-gradient` 56.0.4** | MIT | Orta segment Android'de bedava sayılır, en yüksek görsel getiri/maliyet oranı. |
| Blur | **ALMA** | — | Android'de güvenilmez; yarı saydam yüzey + kenarlık + gradient ile taklit et. |
| Skia / Lottie / Moti / Tamagui | **ALMA** | — | Boyut ve/veya New Arch. |
| Görsel varlık | **unDraw** (2–3 boş-durum SVG'si), fotoğraf yok, AI görseli marka kimliğinde yok | unDraw open | Spark + çevrimdışı → her şey pakete gömülü; fotoğraf MB yakar. |
| Tipografi | **1 aile × 2 ağırlık**, latin+latin-ext subset (`Inter` güvenli / `Archivo`–`Barlow` karakterli) + `tabular-nums` | **SIL OFL 1.1** | `expo-font` zaten kurulu. Atıf gerekmez, gömme serbest. |

**Yeni eklenen paket sayısı: 3** (`@expo/vector-icons`, `react-native-svg`, `expo-linear-gradient`)
— üçü de Expo SDK 56'nın kendi pin listesinde, üçü de Eski Mimari uyumlu, üçü de çevrimdışı.

---

## TOPLAM APK MALİYETİ

⚠️ **Aşağıdaki rakamlar tahmindir ve ölçülerek doğrulanmamıştır.** APK boyutu; ABI sayısı,
ProGuard/R8, resource shrinking ve Hermes bytecode'una göre değişir. Gerçek rakam ancak
öncesi/sonrası iki `.aab`/`.apk` karşılaştırılarak öğrenilir.

| Kalem | Tahmini APK etkisi | Güven |
|---|---|---|
| `theme/index.js` (elle) | ~0 (birkaç KB JS) | Yüksek |
| `@expo/vector-icons` — 2 font ailesi | ~150–400 KB | Düşük *(doğrulanmadı)* |
| `react-native-svg` (native, ABI başına) | ~200 KB – 1 MB | Düşük *(doğrulanmadı)* |
| `expo-linear-gradient` | < 100 KB | Orta *(doğrulanmadı)* |
| Font: 2 ağırlık, latin+latin-ext subset | ~150–400 KB | Orta *(doğrulanmadı)* |
| unDraw SVG × 3 (JSX'e çevrilmiş) | ~10–30 KB | Yüksek |
| **TOPLAM** | **~0.5 – 2 MB** | — |

**83 MB → yaklaşık 83.5 – 85 MB.** Yani ~%1–2 artış.

Karşılaştırma için **alınmayan** yolun maliyeti: `@shopify/react-native-skia` tek başına
Skia grafik motorunu ABI başına gömer ve **birkaç MB** ekler *(kesin rakam doğrulanmadı)*;
Lottie + JSON varlıkları ayrıca. Tamagui'nin bileşen kitaplığı JS bundle'ını büyütür.
Seçilen yığın, reddedilen yığının küçük bir kesridir.

> **Not:** 83 MB zaten yüksek. Boyut gerçekten sorunsa asıl kazanç burada değil —
> **Android App Bundle + ABI splits** ve mevcut varlıkların denetimi (`assets/app_bundle.html`
> nedir, pakete gerekiyor mu?) tek başına buradaki tüm eklemelerden fazlasını geri kazandırabilir.
> Bu ayrı bir iş.

---

## İLK ADIM — tek oturumda yapılabilecek en yüksek etkili değişiklik

### `src/theme/index.js` yaz ve `RoleSelectScreen` + `HomeScreen`'i ona bağla.

Tek oturumda, sıfır yeni bağımlılıkla, sıfır APK maliyetiyle:

1. `src/theme/index.js` oluştur — yukarıdaki token tablosu (renk, spacing, radius, type,
   elevation, `tint()` yardımcısı). ~60 satır.
2. İki ekranı bu dosyaya bağla. Hex kodlarını `StyleSheet` içinde bırakma.
3. Aynı geçişte **radius ve spacing'i normalleştir** — şu an 8/12/13/14/16 ve
   10/12/14/16/18/20/24/28 karışık; ölçeğe oturt. Görsel etkisi tek başına hissedilir:
   dağınık değerler amatör görünmenin en yaygın sebebidir.

**Neden bu, ikon değişiminden önce geliyor:** ikonları emojiden `@expo/vector-icons`'a
çevirmek — asıl görsel kazanç orada — 8 ekranda dokunuş demek ve **ancak renk/boyut
tokenları varsa tutarlı sonuç verir.** Tema olmadan ikon değiştirirsen, dağınık renkleri
bu sefer ikonlara da yaymış olursun.

**Hemen ardından gelen ikinci adım (ayrı oturum):** `@expo/vector-icons` kur, `RoleSelectScreen`'in
5 rol emojisini ve `›` metin okunu gerçek ikonlarla değiştir. En görünür tek iyileşme budur —
açılış ekranı, sahibinin "çok basit" dediği ilk izlenim.

### Şimdi yapılmaması gerekenler

- **New Architecture'a geçiş.** Reanimated/Skia/Unistyles'ın kapısını açar ama MediaPipe,
  WebView, Google Sign-In tarafında ayrı bir regresyon turu ister. Tasarım işiyle aynı
  oturuma sığmaz — ayrı karar, ayrı test.
- **`expo-blur`.** Orta segment Android'de kare düşürme riski, görsel kazancı gradient+
  saydamlık ile bedavaya alınabiliyor.
- **Fotoğraf varlıkları.** Spark + çevrimdışı kısıtı altında MB maliyeti ve model-izni riski.

---

## Doğrulama notu

| Bilgi | Kaynak | Durum |
|---|---|---|
| Paket sürümleri (reanimated 4.3.1, svg 15.15.4, blur 56.0.3, linear-gradient 56.0.4, font 56.0.7, skia 2.6.2, lottie 7.3.4, vector-icons ^15.0.2, worklets 0.8.3) | `node_modules/expo/bundledNativeModules.json` | ✅ **Doğrulandı** (yerel dosyadan okundu) |
| `expo-font` 56.0.7, lisans MIT, halihazırda kurulu | `node_modules/expo-font/package.json` | ✅ **Doğrulandı** |
| `newArchEnabled: false` | `app.json` | ✅ **Doğrulandı** |
| Mevcut renk/emoji/animasyon durumu | `RoleSelectScreen.js`, `HomeScreen.js` | ✅ **Doğrulandı** |
| Tüm **boyut** rakamları | — | ❌ **Doğrulanmadı** — ölçülmedi, tahmindir |
| Üçüncü parti lisanslar (MIT/ISC/Apache/OFL/CC BY, varlık siteleri lisansları) | genel bilgi | ⚠️ **Registry/site üzerinden yeniden doğrulanmadı** — özellikle LottieFiles ve Blush varlık-başına değişir, kullanmadan önce tek tek oku |
| Reanimated 4'ün Eski Mimari'yi desteklememesi | genel bilgi | ⚠️ Yüksek güven, ama uygulamaya almadan önce sürüm notlarından teyit et |
| Skia 2.x / Lottie 7.x Eski Mimari desteği | — | ❌ **Doğrulanmadı** |
