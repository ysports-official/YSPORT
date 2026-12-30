# Departman eğitiminde çıkan bulgular

Kural, oran ve son gün değiştirilmedi. "Karar gerekir" yazanlar yöneticinin ya da avukat ve mali müşavirin kararını bekler.

## Ekranda eksik olanlar (cevap ajanları eğitilirken görüldü)
- Karar gerekir: Sporcu kartında "il temsilcin kontrol edip onaylar" yazıyor, ama il temsilcisi panelinde sosyal hesap onaylayan düğme yok. Ajan şimdilik "Yöneticiye sor" diyor.
- Karar gerekir: Yanlış verilen kurum onayını, aday kararını ve ölçüm doğrulamasını geri alan düğme yok.
- Karar gerekir: Federasyon panelinde yanlış girilen lisansı düzelten ya da silen düğme yok.
- Karar gerekir: Doğum tarihi, giriş e-postası ve hesap türü uygulamadan değiştirilemiyor; hepsi destek sorusuna düşüyor.

## Hukuk
- Karar gerekir: Hesap açma kontrolü (`hukukKapisi.js`) yaşın sayı ve akla yatkın olduğuna, veli e-postasının biçimine ve "yetişkin" işaretinin yaşla uyuştuğuna bakmıyor. Yaş kurallarına dokunmamız istenmediği için değiştirilmedi; denetçi artık uyuşmayan hesabı sonradan gösteriyor.
- Bilgi: KVKK m.14'e göre 30 günde cevap alamayan kişi, başvurudan sonra en geç 60 gün içinde Kurul'a gidebilir. Geciken başvuru bu yüzden "hata" sayılır.
- Bilgi: 5651 sayılı Kanun m.9'u Anayasa Mahkemesi iptal etti (11.10.2023, K. 2023/172). Uygulama bu maddeye dayanmıyor.

## İl temsilcisi
- Karar gerekir: `firestore.rules` içindeki `kocOzet.denetim` listesine `ONAYSIZ_OLCUM`, `PUAN_GECERSIZ`, `HIZLI_RET`, `AYNI_SPORCU` eklenirse yönetici de bu sayıları görür. Kural yayınlandıktan sonra bu dört kod `temsilciDenetimi.js` içinde `KENDI_KURALLARI` listesinden `KURALLAR` listesine taşınmalı; sırası önemlidir, önce kural.

## Denetçiler
- Karar gerekir (ekran dosyası): `src/components/BasDenetim.js` içindeki tarih okuma, tarihi olmayan kayda bugünün tarihini veriyor. Bu yüzden tarihsiz bekleyen video, teklif ve başvuru hiç gecikmiş görünmez. Sonundaki bugünün tarihi yerine 0 yazılırsa denetçi bunları "tarihi yok" diye gösterir.

## Yazım
- Karar gerekir: TDK Güncel Türkçe Sözlük bugün "ünvan" ve "isteka" yazıyor; uygulama ve sözleşme metinleri "unvan" ve "ıstaka" kullanıyor. Kanun metinlerinde de "unvan" geçtiği için hiçbir metin değiştirilmedi; ajan iki yazılışı da kabul eder.
