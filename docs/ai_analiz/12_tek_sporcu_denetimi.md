# Tek sporcu denetimi (24 Aralık 2026)

**Sorun.** 75 dalın 1 dakikalık serbest lisanslı (Wikimedia Commons) videosunda AI ölç, 27 dalda maç, partner ya da kesmeli görüntüden güvenilmez sayı veriyordu.

**Kural** (`src/ai/motor.js`, `cekimSorunu`). Biri tutarsa sayı gösterilmez, neden yazılır:
- **Sahne kesmesi (yalnız video):** 32×18 gri karede fark ≥ 25 ve komşu karelerin ortancasının ≥ 4 katı. İlk ve son 0,5 sn sayılmaz (siyah kare). Zamanında gelmeyen kare kıyaslanmaz.
- **Birden çok kişi:** ayrı bir model videoda 1 sn'de, kamerada 2 sn'de bir en çok 3 kişi arar. Sporcunun en az 0,6 boyunda ve ayrı duran biri bakışların ≥ %25'inde varsa ret.
- **Takip atlaması:** iki kare arasında 1,2 gövde boyundan büyük sıçrama; en az 2 kez ve dakikada ≥ 2,5.

Ölçümü yapan tek kişilik takip değişmedi: denetim eklenince 75 videonun sayıları aynı kaldı, eski ölçümlerle kıyas bozulmaz.

## Sonuç: 75 video
| Önce | Sonra | Dal |
|---|---|---|
| Güvenilmez sayı (27) | hepsi reddedildi | 27 |
| Mantıklı (7) | sayı duruyor: Karate 16, Wushu 44, Artistik Patinaj 20 | 3 |
| Mantıklı (7) | reddedildi: Tenis, Golf (kesme), Bisiklet (kesme ve arkada ikinci bisikletçi), Cimnastik (takip atlaması) | 4 |
| Belirsiz (2) | Halter 4 duruyor, Masa Tenisi reddedildi | 2 |
| Ölçemedi (39) | yine ölçemedi | 39 |

## Bağımsız deneme: 81 stok klip (62 kabul, 11 "görünmüyor", 6 çok kişi, 2 kesme)
Eşikler seçilirken bakılmadı. Çok kişi diye reddedilen 6 klibin 5'inde gerçekten iki kişi vardı; 1'i yanlış ret (suda yüzücü ve şamandıra; dal zaten suda ölçülmüyor).
İki yanlış "kesme" reddi bulundu ve düzeltildi: siyah ilk kare, geç gelen kare. Bu iki klip düzeltmeden sonra yeniden denendi, öbür klipler denenmedi.

## Bilinen sınırlar
- Kısa kaynaklar 1 dakikaya tekrarlatıldığı için bazı "kesme"ler yapay. Kesmeli videoların yalnız en uzun kesintisiz parçası ölçülünce 8 dal hâlâ sayı veriyor: Futbol, Basketbol, Boks, Sürat Pateni, Grekoromen, Kickboks, MMA, Halk Oyunları. Uzaktaki küçük oyuncular ve iç içe geçmiş güreşçiler ayrı kişi olarak bulunamıyor.
- Denetim, kişinin DOĞRU hareketi yaptığını doğrulamaz.
- Kamerayla canlı ölçümde ve telefonda henüz denenmedi. İkinci model yavaş telefonda kare hızını düşürebilir.
