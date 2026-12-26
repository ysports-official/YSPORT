# AI ölçümü: ilk 10 dalda gerçek video doğrulaması (22.12.2026)

**Yöntem.** Bu turun kliplerinde gerçek sayı, uygulama çalıştırılmadan önce karelerden yazıldı. Klipler uygulamanın kendi ölçüm sayfasında, gerçek poz modeliyle (MediaPipe lite) masaüstü Chrome'da işlendi. "Önceki" yazan satırlar aynı oturumun daha eski turundandır.

**Ayar.** İlk turda (Mixkit) hiçbir sayım eşiği değişmedi. İkinci turda (Pixabay) bench ve tekme düzeltildi; aşağıda "önce → sonra" yazar.

**Lisans.** İlk tablodaki kliplerin hepsi Mixkit "Stock Video Free License"; her birinin sayfasından tek tek bakıldı. Adres: `https://mixkit.co/free-stock-video/<ad>-<no>/`. Klipler repoda yoktur.

**Karar ölçütü.** *Güvenilir*: en az iki uygun klipte tutuyor. *Sınırlı*: tek klip, uygunsuz çekim ya da bilinen eksik var. *Sınanamadı*: uygun klip yok; yalnız bilgisayar figürüyle sınandı.

| Dal | Hareket | Klip (Mixkit no) | Gerçek | Uygulama | Karar |
|---|---|---|---|---|---|
| Futbol | Top sektirme | 43490 (önceki) | 18–20 | 20–21 | Sınırlı: tek klip |
| Futbol | Şut | uygun klip yok (736, 43493, 43497 kesik kadraj) | – | – | Sınanamadı |
| Futbol | Duvara pas | klip bulunamadı | – | – | Sınanamadı |
| Futbol, Atletizm | Koşu | 40766, arkadan | 2,6–2,9 adım/sn | 2,55 adım/sn | Sınırlı: yandan klip yok |
| Futbol, Atletizm | Koşu | 40881, arkadan, ağır çekim (önceki) | 9–10 adım | 8 | Sınırlı |
| Basketbol | Şut mekaniği | 2278, tüm vücut | 2 | 2 | Güvenilir (sayım) |
| Basketbol | Şut mekaniği | 44451, belden yukarı | 3 + yarım | 4 | Güvenilir (sayım) |
| Basketbol | Dripling | 2285, arkadan, çapraz geçişli | 7 | 8 | Sınırlı: tek klip, 1 fazla |
| Basketbol, Voleybol, Atletizm | Dikey sıçrama | uygun klip yok (kutu ve ip atlama başka hareket) | – | – | Sınanamadı |
| Voleybol | Smaç kolu | klip bulunamadı | – | – | Sınanamadı |
| Voleybol | Parmak pas | klip bulunamadı | – | – | Sınanamadı |
| Voleybol, Tenis | Servis | 873, tenis (önceki) | 1 | 1 | Sınırlı: tek klip, voleybol servisi yok |
| Atletizm | Baş üstü atış | 881, beyzbol atışı (önceki) | 1 | 1 | Sınırlı: cirit ya da gülle değil |
| Boks | Gölge boks | 40145, belden yukarı, kamera hareketli | 9–10 | ölçmeyi reddetti | Sınırlı |
| Boks | Gölge boks | 40276, torba, ağır çekim (önceki) | ~11 | 6 | Sınırlı: eksik sayar, ekranda yazar |
| Boks | Yüksek diz | 583 (önceki) | 3 | 3 | Sınırlı: tek klip |
| Güreş | Sprawl | Pixabay 65162, burpee, yandan | 4–5 | 5 | Sınırlı: tek klip; burpee, güreş sprawl'ı değil |
| Güreş | Dalma girişi | klip bulunamadı | – | – | Sınanamadı |
| Taekwondo | Tekme | 49634 (önceki) | 1 | 1 | Güvenilir (tek tekme) |
| Taekwondo | Tekme | 49630 | 1 | 1 | Güvenilir (tek tekme) |
| Taekwondo | Seri tekme | Pixabay 203717, kickboks gölge çalışması | 7–8 | 12 → 9 | Sınırlı: fazla sayabilir, ekranda yazar |
| Taekwondo | Tek ayak denge | uygun klip yok (50062 karanlık ve uzak) | – | – | Sınanamadı |
| Yüzme | Kulaç | 3168, su altı (önceki) | sayılamadı | ölçmeyi reddetti | Sınanamadı |
| Yüzme | Kulaç | Pixabay 113675, açık su, yandan | yakın kol 4 | algılamadı | Sınırlı: suda çalışmıyor, karada çekilmeli |
| Tenis | Raket vuruşu | 877, belden yukarı | 2 | ölçmeyi reddetti | Sınanamadı: tüm vücut klibi yok |
| Halter | Kaldırış | 44433, belden yukarı | yerden 1, omuzdan 7 itiş | 1 | Sınırlı: yalnız yerden kalkış sayılır |
| Halter | Kaldırış | 44434, çok yakın (önceki) | 2 | ölçmeyi reddetti | Sınırlı |
| Halter | Squat | 752 (önceki, yeniden sayıldı) | 2 + yarım | 2 | Güvenilir (sayım) |
| Halter | Squat | Pixabay 66366, arkadan | 4 + yarım | 4 | Güvenilir (sayım); arkadan diz açısı yanlış çıkar |

## Öbür dallar (Pixabay turu)
Pixabay İçerik Lisansı; adres `https://pixabay.com/videos/id-<no>/`. Bütün sayılar ölçümden önce yazıldı.

| Hareket | Klip | Gerçek | Uygulama | Karar |
|---|---|---|---|---|
| Deadlift | 30416, yandan | 5 | 4 | Sınırlı: klip barla başlıyor, ilk kaldırış sayılmadı |
| Bench press | 66999, çapraz | 7 | 10 → 7 | Sınırlı: yalnız ayar klibinde kanıtlı |
| Hamle | 66373, yandan | 11–12 | 11 | Güvenilir (52112 ile iki klip) |
| Şınav | 30418, yandan | 5–6 | 5 | Güvenilir (Mixkit 731 ile iki klip) |
| Golf | 18528, 227526, 375736 | 1, 1, 1 | 1, 1, 1 | Güvenilir (sayım); baş kayması kamera oynarsa şişer |
| Barfiks | 58985, çok yakın | 2 | ölçmeyi reddetti | Doğru davranış |
| Amut | 80550, elleri üstünde yürüyor | duruş yok | en uzun sabit 2,3 sn | Karşılaştırılamadı |

Kalan hareketler için Pixabay'de uygun klip çıkmadı (63 hareketin hepsi arandı). Bench için denenen sınama klibi (Wikimedia, tek kol göğüs itişi: gerçek 8, uygulama 1) uygun değildi: kaldıran kol hiç izlenemedi, eski yöntem de 1 verdi.

**Pixabay sınırı.** Kullanım şartları otomatik veri çıkarımını ve makine öğrenmesi için toplamayı yasaklıyor. Bu yüzden bu kliplerin poz noktaları repoya konmadı ve toplu indirme yapılmadı.

Tablolar yalnız **sayımı** doğrular. Açı, hız endeksi ve tempo oranı gibi değerlerin gerçek karşılığı ölçülmedi.

## Çıkarılan klipler
Mixkit'in "Restricted" lisansı yalnız kişisel projeye izin veriyor. Bu lisanstaki 10 klip önce fark edilmeden kullanıldı (45960, 16300, 36015, 36813, 47278, 48541, 13999, 48167, 33192, 38813). Klipler ve poz dosyaları silindi, sonuçları kanıt sayılmadı. Raket vuruşunun önceki doğrulaması da bu yüzden düştü. 48167 ve 33192 hiç ölçülmedi.

Bu silme ilk 10 dal dışındaki **plank** ve **kürek** ölçümlerinin de tek gerçek video kanıtını düşürdü; ikisi yeniden sınanmalı. Serbest lisanslı yedek arandı (22.12.2026), uygun klip çıkmadı. **Mekik** için serbest lisanslı 4591 (2/2) geçerli, **hamle** için 52112 (gerçek 3 tam ve uçlarda 2 yarım, uygulama 3) geçerli.

45874 (karanlık boks silueti) ve 32809 (önden koşu) gözle güvenilir sayılamadığı için kullanılmadı.

## Bulunan sorunlar
**Bench press:** Yatan kişide dirsek açısı titriyordu; ölçüm bileğin omza göre yüksekliğine geçti. Bu yüzden dirsek açısı artık gösterilmiyor.

**Tekme:** Adımlar da tekme sayılıyordu. Artık ayak yerden belirgin kalkmazsa sayılmıyor.

**Halter:** Bar omuzdan baş üstüne itilince bilek yaklaşık 0,9 gövde boyu yükseliyor; ölçüm en az 1,1 arıyor. Koparma ve silkme yerden başladığı için eşik doğru. Kullanıcı 7 itiş yapıp 1 görünce şaşırmasın diye sınır ekrana yazıldı.

## Dala özel eksikler
- **Futbol:** Topa vurulan ayağın içi/üstü, topun yönü ve isabet yok.
- **Basketbol:** İsabet ve topun elden çıkış anı yok; çapraz dripling ayrılmıyor.
- **Voleybol:** Manşet ve blok ölçümü yok.
- **Atletizm:** Uzun atlama, cirit ve gülle ayrı ölçülmüyor.
- **Boks:** Direkt, kroşe ve aparkat ayrılmıyor.
- **Güreş:** Partnerli çalışma ölçülmüyor.
- **Taekwondo:** Tekme türü ayrılmıyor.
- **Yüzme:** Stil ayrılmıyor; su altındaki kol görülmüyor.
- **Tenis:** Forehand ve backhand ayrılmıyor.
- **Halter:** Koparma ile silkme ayrılmıyor.

## Gereken videolar
Tek kişi, tüm vücut, sabit telefon, gerçek hız, 10–20 saniye; yanında gerçek tekrar sayısı. Çeken ve görünen kişinin izni gerekir. Çocuk videosu gönderilmesin.
1. Boks: gölge boks
2. Güreş: sprawl, dalma girişi
3. Voleybol: smaç kolu, parmak pas, servis
4. Futbol: şut, duvara pas
5. Tenis: raket vuruşu
6. Atletizm: yandan koşu, dikey sıçrama
7. Taekwondo: tek ayak denge, seri tekme
8. Yüzme: havuz kenarından yandan serbest stil
9. Halter: yerden koparma ya da silkme, en az 3 tekrar

## Regresyon testi
`ysports-mobile/src/ai/gercekPoz.test.mjs`, sekiz serbest klibin poz noktalarını (görüntüsüz, yüz ayrıntıları silinmiş) motordan geçirir. Aralıklar gözle sayıma ya da bugünkü sonuca yakın tutuldu; test motorun bozulduğunu gösterir, doğruluğunu ayrıca kanıtlamaz.
