# Departman ajanlarının eğitimi

Yöntem: önce ölç, eksikleri çıkar, önce sınava sonra kurala yaz, görülmemiş sorularla yeniden sına. Karar gereken bulgular: `DEPARTMAN_BULGULARI.md`.
"Görülmemiş soru" sütunu, kurallar yazılmadan önce hazırlanan sorulardaki ilk sonuçtur; sonradan bu sorular da sınava eklenir.

| Departman | Vaka/soru önce → sonra | Konu önce → sonra | Görülmemiş soruda önce → sonra | Kaynak | Bilinen eksik | Kayıt |
|---|---|---|---|---|---|---|
| Cevap ajanları (7 rol) | 108 → 366 | 53 → 165 | 34/72 → 48/72 (üçüncü takım; birinci takımda ilk ölçüm 14/88) | Uygulamanın kendi ekranları ve kuralları | Emin olamadığında seçenek sorar; "takip edemez", "ne kadar sürede" gibi dolaylı sözler | 332cf75 |
| Hukuk (denetçi, kapı, mevzuat) | 45 → 68 vaka; kapı durumlarına 11, yazı sınavına 239 örnek eklendi | 15 → 18 denetim kuralı; 5 yeni kanun maddesi | 66/111 → 95/111 (ikinci takım; birinci takımda ilk ölçüm 74/137) | KVKK m.11-14, TCK m.134-138, 5651 m.9 (mevzuat.gov.tr) | Bazı bahis markaları addan anlaşılmaz; pasaport numarası tanınmaz; "ses kaydı nasıl kapatılır" başvuru sanılır (zararsız yön) | 298ba81 |
| Muhasebe (denetçi, banka, ay kapanışı, ödeme takibi) | 49 → 71 vaka; yazı sınavına 107 örnek eklendi | 31 → 35 denetim kuralı | 34/57 → 51/57 (ikinci takım; birinci takımda ilk ölçüm 45/81) | VUK m.231 (mevzuat.gov.tr) | Tek satırlı dökümde tutarın yönü bakiyeden doğrulanamaz; kira ve maaş gibi ödemelere öneri yapmaz, sorar | 5a5e34c |
| Sponsor bulma ekibi | 13 → 27 vaka; ayrıca 29 ekleme ve adım sınavı | 7 → 11 kural | 15/29 → 28/29 (ikinci takım; birinci takımda ilk ölçüm 25/54) | Uygulamadaki İleti Yönetmeliği m.6 ve m.8 özetleri | Aynı firmanın farklı e-postalı kaydını yalnız adı ve ili tutarsa tanır | 76a9c5c |
| Büyüme | sınavı yoktu → 23 vaka (artık saatlik sınavda) | 5 → 8 kural | 13/18 → 18/18 (ikinci takım; birinci takımda ilk ölçüm 22/34) | Uygulamanın kendi il ve branş listeleri | Hedefe ulaşıp tercih yazmayan sponsoru "önce şunu yap" satırında söylemez, denetçi söyler | 1679633 |
| Federasyon ilişkileri | 11 → 21 vaka; gelen yazı sınavı 0 → 99 | 6 → 9 kural; tanınan yazı konusu 9 → 13 | 9/22 → 15/22 (üçüncü takım; birinci takımda ilk ölçüm 26/58, ikincide 5/31 → 16/31) | Uygulamadaki Spor Kanunu m.47/6 özeti; federasyon sitesi okunmadı | Dolaylı yazıları tanımayabilir, o zaman "cevabı sen yaz" der; üçüncü takımda bir yazıda konuyu yanlış seçti | 7bf3587 |
| İl temsilcisi (iş denetimi ve destek) | 20 → 35 ve 11 → 18 vaka | 8 → 12 ve 4 → 5 kural | 6/11 → 9/11 (ikinci takım; birinci takımda ilk ölçüm 29/41) | Uygulamanın kendi kayıt kuralları | Dört yeni kod yöneticiye sayı olarak gitmez, yalnız temsilci görür (veritabanı kuralı) | f07c3d6 |
| Koç, kurum asistanı ve takım notu | koç 17 → 18 sınama (2 yeni konu), kurum 3 → 28, takım notu 230 yazı + 14 → 22 örnek | koç 8 iş, kurum 11 iş türü (değişmedi) | 7/15 → 14/15 (takım notu, ikinci takım; birinci takımda üçü birlikte ilk ölçüm 37/62) | Uygulamanın kendi kayıt kuralları | "Dikey 45 yapan Deniz" gibi sayı önce, tek kişi sonra yazılınca kişiyi boş bırakır, antrenör seçer | d71c7cd |
| Bölüm denetçileri, ajan denetçisi ve baş denetçi | bölüm 33 → 51, ajan denetçisi 0 → 20 vaka (ayrıca cevap ajanı sınamalarında örnekler), baş denetçi 3 yeni sınama | 18 + 11 kural (değişmedi, ikisi genişledi) | 20/24 → 24/24 (ikinci takım; birinci takımda ilk ölçüm 36/59, bunun 3 vakasında beklenti yanlıştı) | Uygulamanın kendi kayıt kuralları | Tarihi olmayan kayıtlar ekranda bugünün tarihiyle geldiği için gecikmiş görünmez (bulgulara yazıldı) | d5c3fa8 |
| Moderasyon ve şikâyet | 5 → 39 örnek | 2 → 4 kural (çocuk, cinsel içerik, en eski, okunamayan tarih) | 7/14 → 12/14 (kalan ikisi sonradan eklendi; birinci takımda ilk ölçüm 14/34) | Sporcu sözleşmesi m.8.5 (48 saat; değişmedi) | Öne alınan şikâyetin çerçevesi kırmızı olmaz, yalnız sırası değişir (ekran dosyası) | 3ed749b |
| Yazım | 30 → 46 vaka | 6 → 8 kural, 23 yeni sözcük çifti; 2 yanlış kural kaldırıldı | 8/20 → 20/20 (ikinci takım; birinci takımda 51/76 → 66/76) | TDK Güncel Türkçe Sözlük (sozluk.gov.tr) | "Sende gel", "bizde geleceğiz" gibi yanlışlar anlam bilmeden ayırt edilemez, söylenmez | 3ed749b |
| Otomasyon ajanları (`ajanKurallari.js`: kayıt, temsilci, destek, sponsor) | 13 → 53 örnek | aynı ajanlar; destek ajanında yöneticiye giden konu 13 → 43 sözcük | 10/17 → 15/17 (ikinci takım, kalan ikisi eklendi; birinci takımda ilk ölçüm 26/40) | Uygulamanın kendi kayıt kuralları | Sunucuda çalışır; sunucu yayınlanmadan etkisi olmaz | "otomasyon" kaydı |

## Başlangıç ölçümü (30.12.2026)
Muhasebe 49, Hukuk 45, Bölümler 33, İl temsilcisi denetimi 20, Sponsor bulma 13, Federasyon ilişkileri 11, İl temsilcisi desteği 11, Yazım 30 vaka; hepsi kendi sınavını geçiyordu. Cevap ajanlarında federasyon rolünün 5 sorusu vardı, yönetici ve izleyicinin kendi bilgisi yoktu.

## Notlar
- Cevap ajanları: güvenlik süzgeci 5.209 soruda eski hâliyle karşılaştırıldı; kaybolan güvenlik cevabı 0. Süzgeç yalnız genişledi (dövülen çocuk, odaya çağrılma, yetişkinin çocuktan fotoğraf istemesi, özelden buluşma, rüşvet, burkulma).
- Yönetici ve izleyiciye "Ajana öğret" ile cevap öğretilemez; veri tabanı kuralı yalnız beş rolü kabul eder.
- `kuyruk.json` içindeki 362 cevap sorusundan 176'sı artık beklenen cevabı alıyor. Kalanların çoğunda beklenen etiket yanlıştı (rakibi oyunda durdurmak "engelle" değildir) ya da ajan seçenek soruyor.
- Hukuk: okunamayan tarih ya da konu artık bütün denetimi durdurmuyor, "kayıt okunamıyor" diye gösteriliyor. Hiçbir süre, yaş sınırı ya da oran değişmedi; sponsor ve kimlik süzgeçleri yalnız genişledi.
- Muhasebe: hiçbir oran ve son gün değişmedi. Yönü "B/A" sütununda yazan dökümde ilk çıkış giriş sanılabiliyordu, düzeltildi. Açıklamasında kişi ya da iş adı geçen küçük havale artık sorulmadan "banka masrafı" yazılmaz.
- Sponsor bulma: "yazmayın" diyen firma artık şirket türü eklenerek ya da başka adla (aynı telefon, aynı e-posta) yeniden eklenemez.
- Büyüme: "NaN haftada ulaşılır" gibi anlamsız tahmin çıkmaz; yazımı listede olmayan il ve branş artık gösterilir.
- Federasyon ilişkileri: "ücret istemiyoruz" diyen federasyon artık "yazmayın" demiş sayılmaz; otomatik iletiye cevap yazılmaz; ret, bekletme ve tanıtım soruları tanınır.
- İl temsilcisi: yeni kodlar veritabanı kuralının izin listesinde olmadığı için yöneticiye gönderilmiyor; test listenin kuralla aynı olduğunu denetliyor.
- Koç ve takım notu: "Efe ve Zehra dikey 44 ve 38" yazısında iki sonuç da Zehra adına geçiyordu, artık sırayla eşleşir. Koç, veli onayı gelmeyen çocuk için ölçüm ve yıldız önermez. Var olan bir koç sınamasında onaysız çocuk örneğinin yanına yetişkin sporcu eklendi; beklenen sonuç aynı.
- Baş denetçi: iki bölümün aynı adlı bulgusu (örneğin okunamayan kayıt) tek satırda birleşip yanlış ekrana gidiyordu, artık ayrı. Yaşı bilinmeyen sporcunun açık kartı çocuk kartı sayılır.
- Moderasyon: sebep "Diğer" seçilse de açıklamada çocuk, istismar ya da kendine zarar geçen şikâyet kuyruğun başına gelir. Ajan karar vermez, yalnız sırayı değiştirir.
- Yazım: TDK sözlüğünde doğrusu "ünvan" ve "isteka"; ajan bunları yanlış sayıyordu, iki kural kaldırıldı. Yazım testi 45 saniyeden 1 saniyeye indi, ölçülen sonuçlar aynı.
- Otomasyon ajanları: veli onayı gelmeyen çocuk için temsilciye saha testi görevi yazılıyordu, artık yazılmaz. "Hesap açamıyorum" diyene hesap silme cevabı verilmez; sağlık, para, tehdit ve şiddet sorusu yöneticiye gider. Keşif (18) ve sosyal medya kontrolü (15) yeni örneklerle sınandı, yanlış çıkmadı, değiştirilmedi.
