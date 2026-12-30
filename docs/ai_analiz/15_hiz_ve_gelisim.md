# Hız, yorulma ve gelişim yönü: 76 dal (30 Aralık 2026)

## Ne eklendi
| Konu | Ne ölçer | Kod |
|---|---|---|
| Gerçek hız (km/sa) | Yere konan iki huni arasındaki geçiş; ortalama, en yüksek hız ve aralık | `src/ai/futbolOlcum.js` |
| Hareket hızı | Her tekrarın en hızlı anı (°/sn ya da gövde boyu/sn) | `src/ai/motor.js` |
| Yorulma | Setin ilk ve son üçte biri arasındaki hız farkı; doğal oynamadan küçükse 0 | `src/ai/motor.js` |
| Sol ve sağ hız | Vuruşta iki tarafın ayrı hız endeksi | `src/ai/motor.js` |
| Gelişim yönü | Sporcunun kendi ölçümleri yükseliyor mu? | `src/services/gelisimYonu.js` |

Koşunun sonucu belirlemediği, suda, at üstünde ya da araçla yapılan dallarda km/sa verilmez; ekranda nedeni yazar (`dalHizi`).

## "Gelecek vaat ediyor mu?"
Uygulama yetenek tahmini yapmaz. Sponsor sözleşmemiz ölçümün gelecek başarı öngörüsü gibi sunulmasını yasaklar. Araştırmalar da desteklemiyor:
- Güllich ve Barth (2023, 38.383 genç sporcu): başarılı gençlerin çoğu yetişkinlikte aynı düzeye çıkmıyor; başarılı yetişkinlerin çoğu gençken o düzeyde değildi. [Kaynak](https://link.springer.com/article/10.1007/s40279-023-01840-1)
- Olimpik sporlarda genç ve yetişkin sonucu arasındaki ilişki r = 0,148; farkın yaklaşık %2,2'si. [Kaynak](https://link.springer.com/article/10.1007/s40279-023-01906-0)

Bu iki bulgu arama özetinden alındı; makalelerin tam metni açılamadı.

Karar kuralı: en az 4 ölçüm, 14 gün, 3 ayrı gün. Eğim Theil–Sen ile bulunur. Değişim yöntemin hatasından ve ölçümün kendi oynamasının 2,2 katından büyük olmalı. Yapay denemede (6 ölçüm, 5 hafta) gelişmeyen sporcuya yanlışlıkla "yükseliyor" deme oranı %4,9; %10 gerçek gelişimi yakalama oranı %85.

## Bakılan açık projeler
| Proje | Lisans | Karar |
|---|---|---|
| [MediaPipe](https://github.com/google-ai-edge/mediapipe) | Apache-2.0 | Kullanılıyor |
| [Sports2D](https://github.com/davidpagnon/Sports2D) | BSD-3 | Bilgisayarda çalışır. Ölçeği sporcunun boyundan kuruyor; biz huniyi seçtik |
| [Pose2Sim](https://github.com/perfanalytics/pose2sim) | BSD-3 | Birden çok kamera ister |
| [OpenCap](https://github.com/opencap-org/opencap-core) | Apache-2.0 | Sunucu ister |
| [RTMLib](https://github.com/Tau-J/rtmlib) / [MMPose](https://github.com/open-mmlab/mmpose) | Apache-2.0 | Telefonda ağır iş; ileride seçenek |
| [FreeMoCap](https://github.com/freemocap/freemocap) | AGPL-3.0 | Lisansı bize uygun değil |
| [Kinovea](https://github.com/Kinovea/Kinovea) | GPL-2.0 | Lisansı bize uygun değil |

Hiçbirinden kod kopyalanmadı.

Benzer yöntemin doğruluğu: MediaPipe ile sprint süresi, fotosele göre 10 m'de ortalama 0,03 sn, 20 m'de 0,03 sn sapıyor (20 yetişkin; hakem denetiminden geçmemiş ön baskı). [Kaynak](https://sciety.org/articles/activity/10.21203/rs.3.rs-7513017/v1)

## Deneme sonucu
**Hız.** Gerçek sporcu görüntüsü bilinen hızla kadrajdan geçirildi; uygulamanın kendi sayfası ve gerçek modelle ölçüldü.
| Gerçek | Ölçülen |
|---|---|
| 10,8 km/sa | 10,8 |
| 21,6 km/sa | 21,4 |
| yaklaşık 21,6 km/sa (hareketli sporcu) | 21,7 |
| 43,2 km/sa | 43,4 |

Bu deneme sahada, fotosel ya da kronometreyle yapılmış doğrulamanın yerini tutmaz; o protokol `13_futbol_olcum_dogrulama.md` içinde ve henüz uygulanmadı.

**Sayım.** Sayısı bilinen klipler yeni motorla aynı sonucu verdi: basket şut 2, şınav 5, squat 2, sektirme 19, hamle 11, golf 1, tekme 1.

**Dayanıklılık.** 76 dalın 71 hareketi 8 bozuk girdiyle denendi: çökme ve geçersiz sayı yok (`src/ai/dalAnalizi.test.mjs`).

## Bu çalışmada düzelen iki hata
1. Sprint süresi kayda geçmiyordu: ölçü adında rakam olduğu için süzgeç atıyordu.
2. Hız ve sprint testi gerçek videoda reddediliyordu: sporcu kadraja girip çıkınca "tüm vücut görünmüyor" deniyordu.

## Sınırlar
- Telefon koşu çizgisine dik değilse ya da huniler çizgi üstünde değilse hız kayar.
- Çoğu hareketin sayısı yalnız bilgisayar figürüyle sınandı; gerçek kliple doğrulananlar `07_gercek_video_dogrulama.md` içinde.
