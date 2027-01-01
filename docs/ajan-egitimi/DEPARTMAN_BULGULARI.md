# Departman eğitiminde çıkan bulgular

Kural, oran ve son gün değiştirilmedi. "Karar gerekir" yazanlar yöneticinin ya da avukat ve mali müşavirin kararını bekler.

## Ekranda eksik olanlar (cevap ajanları eğitilirken görüldü)
- Çözüldü: İl temsilcisi panelinde artık "Sosyal Hesap Onayı" bölümü var; ajanın cevabı da buna göre düzeltildi.
- Karar gerekir: Yanlış verilen kurum onayını, aday kararını ve ölçüm doğrulamasını geri alan düğme yok.
- Karar gerekir: Federasyon panelinde yanlış girilen lisansı düzelten ya da silen düğme yok.
- Karar gerekir: Doğum tarihi, giriş e-postası ve hesap türü uygulamadan değiştirilemiyor; hepsi destek sorusuna düşüyor.
- Karar gerekir (01.01.2027): Kulüp, girdiği sponsor teklifini geri çekemiyor ve düzeltemiyor. Veritabanı kuralı kabul edilmemiş teklifi silmeye izin veriyor, yalnız düğme yok. Kulübün kendi sponsor listesindeki satır da ekrandan silinemiyor.
- Karar gerekir (01.01.2027): Sponsor gönderdiği talebi geri çekemiyor; yalnız yöneticiye yazabiliyor.
- Karar gerekir (01.01.2027): Temsilcinin görevi bırakması ve yöneticinin temsilciliği kapatması için düğme yok. Ayrılan temsilci, onayı veri tabanından kalkana kadar ilindeki sporcuları görür.
- Karar gerekir (01.01.2027): Sporcu ve federasyon tek dal seçebiliyor; birden fazla dalı olan federasyon öteki dalların sporcularını göremiyor.

## Hukuk
- Karar gerekir: Hesap açma kontrolü (`hukukKapisi.js`) yaşın sayı ve akla yatkın olduğuna, veli e-postasının biçimine ve "yetişkin" işaretinin yaşla uyuştuğuna bakmıyor. Yaş kurallarına dokunmamız istenmediği için değiştirilmedi; denetçi artık uyuşmayan hesabı sonradan gösteriyor.
- Bilgi: KVKK m.14'e göre 30 günde cevap alamayan kişi, başvurudan sonra en geç 60 gün içinde Kurul'a gidebilir. Geciken başvuru bu yüzden "hata" sayılır.
- Bilgi: 5651 sayılı Kanun m.9'u Anayasa Mahkemesi iptal etti (11.10.2023, K. 2023/172). Uygulama bu maddeye dayanmıyor.

## İl temsilcisi
- Karar gerekir: `firestore.rules` içindeki `kocOzet.denetim` listesine `ONAYSIZ_OLCUM`, `PUAN_GECERSIZ`, `HIZLI_RET`, `AYNI_SPORCU` eklenirse yönetici de bu sayıları görür. Kural yayınlandıktan sonra bu dört kod `temsilciDenetimi.js` içinde `KENDI_KURALLARI` listesinden `KURALLAR` listesine taşınmalı; sırası önemlidir, önce kural.

## Denetçiler
- Düzeltildi (30.12.2026): `src/components/BasDenetim.js` tarihi olmayan kayda bugünün tarihini veriyordu, gecikme görünmüyordu. Kurum kayıtlarına da artık açılış tarihi yazılıyor.

## Yazım
- Karar gerekir: TDK Güncel Türkçe Sözlük bugün "ünvan" ve "isteka" yazıyor; uygulama ve sözleşme metinleri "unvan" ve "ıstaka" kullanıyor. Kanun metinlerinde de "unvan" geçtiği için hiçbir metin değiştirilmedi; ajan iki yazılışı da kabul eder.

## Giriş ve departmanlar arası bağ (30.12.2026)
- Düzeltildi: kulüp, federasyon, il temsilcisi, sponsor ve izleyici kapısından "Kayıt ol" denince hesap sporcu açılıyordu. Rol sonradan değişmediği için eskiden böyle açılmış hesap varsa kendiliğinden düzelmez.
- Düzeltildi: kulübün eklediği sporcu adayı günlük otomasyonda temsilciye görev olmuyordu. Sunucu yayınlanınca çalışır.
- Düzeltildi: internetsiz açılışta kayıtlı kişiye doğum tarihi soruluyordu.
- Sınav: `src/services/departmanZinciri.test.mjs` her kapıdan kayıt açar ve kaydı baş denetçiye kadar izler.

## 31.12.2026 soru kuyruğu turu

- Kuyruktaki 600 soru bugünkü sürüme yeniden soruldu. Kalanların çoğu rakibi oyunda durdurmak gibi uygulamayla ilgisiz ya da "Bu durum normal mi?" gibi belirsiz cümledir; bunlarda "bilmiyorum" doğru cevaptır, eğitilmedi.
- **Karar gerekir:** "Kilo kategorileri nasıl belirlenir?" kural sorusudur ama kilo süzgeci yüzünden sağlık cevabı alıyor (Muay Thai, Kickboks, Powerlifting). Süzgeç gevşetilmedi.
- **Karar gerekir:** Kuyruk 600'de dolu. Artık doğru cevaplanan ve anlamsız sorular `kuyruk.json` içinden çıkarılmazsa yeni eksik yazılamaz.

## 01.01.2027 cevaplanamayan beş konu

- Eklendi: iki spor dalı, teklifi ya da talebi geri çekmek, tutulmayan sponsorluk sözü, milli takım adayı, temsilcinin görevi bırakması. 6 rolde 11 yeni konu, sınava 77 yeni soru.
- Kurallardan önce yazılan 40 yeni soruda ilk sonuç 16/40, kurallardan sonra 38/40, son düzeltmeyle 40/40.
- Cevaplar yalnız bugünkü ekranları anlatır. Sözleşme süresi, ceza ve fesih şartı yazılmadı; metinleri avukat henüz onaylamadı.
- Değişen eski beklenti: federasyonun "iki spor dalımız var" sorusu artık "dal seç" yerine "yalnız tek dal seçilir" cevabını alır.

## 01.01.2027 otomasyon açıkları

- Soru kuyruğu artık kendini boşaltır: cevaplanan ve `gecildi.json` içinde "eksik değil" denen sorular düşer. Dolunca en eskisi gider, kanun değişikliği kaydı hiç düşmez.
- Kanun değişince yalnız dayandığımız maddeler karşılaştırılır. Kurumlar Vergisi, KDV ve Medeni Kanun'daki son değişiklik dayandığımız maddelere dokunmuyor, cevaplar aynı kaldı.
- `scripts/otomasyon.mjs`: yayındaki sürüme geçer, sonra saatlik eğitim, nöbetçi ve federasyon taramasını sırayla çalıştırır. Sahte depoda denendi; değişiklik ya da yabancı dosya olan klasöre dokunmaz. Windows görevi henüz buna bağlanmadı, federasyon taraması kopya klasörde çalıştı (63 site, 2 dakikadan kısa).
- Yeni düğmeler: kulüp teklifi geri çeker, kişi sorusunu geri çeker, federasyon yanlış lisansı siler, temsilci görevi bırakır, yönetici kurum onayını geri alır. Firestore kuralı değişmedi.
- "Düğme yok" diyen altı cevap yenilendi. Kuyruktaki gerçek eksikler için kurallar genişletildi, sınava 37 soru eklendi. Kurallardan önce yazılan 36 soruda ilk sonuç 17/36, sonra 35/36.
- Değişen eski davranış: "profilimi sil" sorusu artık yöneticiye başvuru yerine Hesabımı Sil sayfasını açar.
- Sınav: `scripts/tamSinama.mjs` "Geri alma" bölümü; ekranda tıklama için masaüstündeki `geri.mjs`.
