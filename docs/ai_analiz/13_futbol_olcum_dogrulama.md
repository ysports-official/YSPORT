# Futbol ölçümü: otomatik sprint ve sıçrama, doğrulama protokolü (26 Aralık 2026)

**Ne değişti.** AI ölç → Futbol'da dört yeni ölçüm var: 10 m, 20 m (10 m ara), 30 m (10/20 m ara) sprint ve aktif sıçrama (CMJ). Başlangıç, bitiş, kalkış ve iniş karesi artık elle işaretlenmiyor; motor buluyor. Kod: `ysports-mobile/src/ai/futbolOlcum.js`, testler `futbolOlcum.test.mjs`.

Formüller ve eşikler bizim; başka uygulamanın metni, formülü ya da norm tablosu kullanılmadı. Kullanılan tek "formül" fizik: uçuştaki cisim için yükseklik = g·T²/8.

## Nasıl ölçüyor
**Sprint.** Sahaya huni ya da çizgi konur (0 ve 10 m; 20/30 m için ara huniler). Video seçilince ilk karede her huniye bir kez dokunulur. Ölçek bu iki uç huniden çıkar (piksel/metre). Kalça ortası izlenir:
- Başlangıç: durarak başlayan sporcunun ilk hareket anı (kalça 15 cm ilerleyince geriye, durgun son kareye dönülür). İstenirse fotosel gibi "başlangıç çizgisini geçiş" de seçilebilir (`baslangic: 'cizgi'`).
- Bitiş ve ara süreler: kalçanın huni çizgisini geçtiği an, iki kare arasında aradeğerle.
- Hız 2–11 m/sn dışındaysa, arada kare kaybı varsa ya da çizgi görülmediyse sayı verilmez, neden yazılır.

**Sıçrama.** Ayak (bilek, topuk, parmak) yüksekliği izlenir. İki eşik: uçuşu yakalamak için boyun %3'ü, kalkış/iniş anı için duruştaki oynamanın 3 katı. Uçuş süresi 0,15–1,0 sn dışındaysa sayı yok. 60 kare/sn altı reddedilir. 30 kare/sn video 1/60 adımla okunursa aynı kare iki kez gelir; bu kareler atılır, kare hızı gerçek kalır.

**Belirsizlik (ekranda yazar).** Her olay en çok yarım kare kayar.
| Test | 30 kare/sn | 60 kare/sn |
|---|---|---|
| Sprint (durarak başla) | ±0,05 sn | ±0,025 sn |
| Sprint (çizgiden) | ±0,033 sn | ±0,017 sn |
| CMJ, 30 cm civarı | reddedilir | yaklaşık ±2,3 cm |
Bu yalnız kare hızından gelen paydır. Poz modelinin hatası, kamera açısı ve sporcunun inişte diz kırması (uçuşu uzatır, yüksekliği şişirir) bunun üstüne eklenir; asıl hatayı aşağıdaki deneme gösterecek.

**Çekim kontrol listesi.** Beş madde yeşil olmadan sayı verilmez: telefon sabit (kareler arası fark), tüm vücut kadrajda (baş, kalça, ayak karelerin %90'ında), ışık (ortalama parlaklık 60–225), mesafe (sporcu boyu ekranın sprintte %20–80'i, CMJ'de %35–80'i), kare hızı (CMJ ≥ 50, sprint ≥ 25). Kamerayla CMJ'de liste ekranda canlı görünür; hepsi yeşil olunca "Şimdi sıçra" der. Sprint kamerayla değil videodan ölçülür (huniler ilk karede işaretlenir).

## Deneme protokolü (Ömer)
**Amaç.** Uygulama sonucu, kronometre ve şerit metreye göre ne kadar şaşıyor? Hedef ortalama mutlak hata: 10 m ≤ 0,05 sn, 20 m ≤ 0,06 sn, 30 m ≤ 0,08 sn, CMJ ≤ 2,5 cm.

**Gerekenler.** 2 telefon (biri sehpada, 60 kare/sn), 4 huni, 30 m şerit metre, el kronometresi, duvar ve tebeşir/bant (sıçrama için), yardımcı bir kişi. Ömer 18 yaşından küçükse çekimden önce veli onayı alınmalı; videolar telefonda kalır, yüklenmez.

**Sprint (her mesafe 5 deneme, aralarda 3 dk dinlenme).**
1. Şerit metreyle 0, 10, 20, 30 m'yi ölç, huniyi koşu çizgisinin **üstüne** koy (yan tarafa konan huni, kameradan farklı uzaklıkta olduğu için ölçeği kaydırır).
2. Telefon koşu çizgisine dik, tablodaki uzaklıkta (`aiHareketler.js` çekim notu), yatay. Bütün huniler kadrajda.
3. Ömer 0 m hunisinin 50 cm gerisinde durur, kendi isteğiyle çıkar (komutla değil).
4. Referans: **ikinci telefonla 240 kare/sn ağır çekim**, bitiş çizgisinin tam karşısından. Ağır çekimde ilk hareket ve göğsün çizgiyi geçtiği kare elle sayılır (uygulamadaki Saha testi → kronometre ekranı bunu yapar). El kronometresi de yazılır ama yalnız yedektir (insan tepkisi ±0,1–0,2 sn).
5. Uygulama: AI ölç → Futbol → 10/20/30 m sprint → Videodan ölç → hunilere dokun.

**CMJ (10 deneme, aralarda 1 dk).**
1. Telefon 3–4 m önde, yerde ya da sehpada, 60 kare/sn.
2. Eller belde, hızlı çök ve sıçra, **dizler düz** in. Dizi kırarak inilen deneme not sütununa "diz" diye yazılır, özetten çıkarılmaz.
3. Referans A: aynı anda ikinci telefonla 240 kare/sn yandan çekim; kalkış (ayak ucunun yerden ayrıldığı) ve iniş karesi sayılıp g·T²/8 hesaplanır.
4. Referans B (şerit metre): duvara uzanma testi — ayakta uzanma ile sıçrayıp tebeşirle dokunma farkı. Bu farklı bir şey ölçer (kollar ve omuz da girer); yalnız ikinci bakış için, hedef kıyası A ile yapılır.

**Kayıt.** Her deneme bir satır: `docs/ai_analiz/13_veri/olcumler.csv` (örnek biçim `ornek_olcumler.csv`). Excel'de `;` ve ondalık virgül de olur.
```
sporcu,test,deneme,uygulama,referans,fps,not
Ömer,sprint_10,1,1.91,1.88,60,
Ömer,cmj,1,34.2,33.0,60,diz
```

**Sonuç tablosu ve hata grafiği.**
```
cd ysports-mobile
node scripts/futbolDogrulama.mjs ../docs/ai_analiz/13_veri/olcumler.csv ../docs/ai_analiz/13_veri
```
Çıktı: `sonuc.md` (her deneme, ortalama hata, ortalama mutlak hata, % hata, %95 uyum aralığı, hedefi geçti mi) ve her test için `hata_<test>.svg` (fark ↔ ortalama grafiği: noktalar sıfır çizgisinin hep üstündeyse uygulama sistematik olarak fazla ölçüyor demektir). 10 denemeden azı "az deneme" diye yazılır, karar verilmez.

**Karar.** Hedef tutarsa ölçüm "doğrulandı (1 sporcu)" diye işaretlenir; kulübe gösterilen değerlerde yine aralık yazar. Tutmazsa önce sistematik hata (ortalama fark) var mı bakılır: sabit bir kayma düzeltilebilir, dağınık hata düzeltilemez. Tek sporcu yeterli değil; sonra en az 5 farklı boy/hızda sporcu ile tekrar.

## Bilinen sınırlar
- Yapay karelerle sınandı (bilinen cevaplı kukla), gerçek videoyla **henüz denenmedi**.
- Kalça göğüsten önce ya da sonra çizgiyi geçer; fotosel göğüsle keser. Bu yüzden ağır çekim referansında da göğüs değil kalça sayılırsa kıyas adil olur — iki türlü de yazın.
- Telefon hunilerin karşısında değilse (açılı çekim) uzak huni yakına göre sıkışır; ölçek doğrusal sayıldığı için ara süreler kayar. 30 m'de tek telefon zor; 10 m en güvenlisi.
- Kamerayla canlı kare hızı telefona bağlı; yavaş telefonda 60'a çıkmazsa CMJ reddedilir, video kullanılmalı.
