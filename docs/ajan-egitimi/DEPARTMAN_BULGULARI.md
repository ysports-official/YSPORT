# Departman eğitiminde çıkan bulgular

Kural, oran ve son gün değiştirilmedi. "Karar gerekir" yazanlar yöneticinin ya da avukat ve mali müşavirin kararını bekler.

## Ekranda eksik olanlar (cevap ajanları eğitilirken görüldü)
- Çözüldü: İl temsilcisi panelinde artık "Sosyal Hesap Onayı" bölümü var; ajanın cevabı da buna göre düzeltildi.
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
