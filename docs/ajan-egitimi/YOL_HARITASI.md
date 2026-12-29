# Dal ajanları yol haritası (30.12.2026)

Hedef: 76 dalın her ajanı kendi sporunu tarihinden efsanelerine, tekniğinden antrenman düzenine kadar bilsin; bilmediğini uydurmasın.

## Bugünkü durum (ölçüldü)
- 76 ajan, 653 dala özel konu, dal başına ortalama 8,6. Çoğu kural, lisans, yaş, malzeme.
- En dolu ajan Muay Thai (17 konu). "Muay Thai tarihi", "Buakaw kimdir", "Dirsek vuruşları neler" sorularına yine de "bilmiyorum" diyor.
- Dala özel konusu hiç olmayan 7 dal: Futbol, Kızak, MMA, Ritmik Jimnastik, Trampolin, Kılıç Oyunları, Powerlifting.
- Sorular kelime kuralıyla (regex) eşleşiyor. Konu sayısı 40'a çıkınca kurallar birbirine karışır; arama yöntemi gerekir.

## Her ajanın öğreneceği 10 bölüm (dal başına 25-35 konu)
1. Tarih: doğuşu, dönüm noktaları, olimpiyat durumu
2. Türkiye'deki tarihi ve bugünü
3. Efsaneler: dünyadan 4-6, Türkiye'den 2-4 isim; yalnız herkese açık spor başarısı
4. Teknikler ve hareketler: adı, ne işe yarar, sık yapılan hata
5. Kurallar, puan, hakem (çoğu var)
6. Malzeme ve güvenlik
7. Antrenmanın düzeni: ısınma, teknik, kondisyon, soğuma; örnek bir antrenman nasıl geçer
8. Yeni başlayan rehberi: kulüp seçimi, ilk ay, kuşak ya da seviye
9. Büyük yarışmalar ve ünlü maçlar
10. Sözlük ve kültür

## Değişmeyen sınırlar
- Kişiye özel antrenman programı, kilo, sıklet düşme, beslenme, ilaç, sakatlık tedavisi YOK. Genel bilgi verilir, "programını antrenörün yazar" denir.
- Dövüş dallarında teknik, spor kuralı ve güvenlik içinde anlatılır; sokakta kullanım, birine zarar verme anlatılmaz.
- 18 yaş altı, veli, ACİL ve sağlık süzgeçleri önce çalışır, gevşetilmez.
- Kaynaksız bilgi yazılmaz; kendi cümlemizle özetlenir. Yaşayan kişinin özel hayatı, sağlığı, davası yazılmaz.

## Üç denetçi
1. Kaynak denetçisi: her cümleyi kaynağında arar. Tarih, sayı, unvan için iki bağımsız kaynak; bulamazsa konu çıkar.
2. Güvenlik denetçisi: çocuk, sağlık, kilo, şiddet, tehlikeli öğüt arar.
3. Sınav denetçisi: her konu için sporcu ağzıyla en az 3 farklı soru, 1 tuzak soru sorar. Geçme: doğru cevap en az %90, uydurma cevap 0, süzgeç hatası 0.

## Sıra
- 0. Muay Thai pilotu + arama yöntemi. Süre ve kullanım payı ölçülür, kullanıcıya bildirilir.
- 1. Boş 7 dal ve en çok lisanslı sporcusu olan dallar (LISANSLI_SPORCU_SAYILARI.md)
- 2. Öteki dövüş ve bireysel dallar
- 3. Takım, su, kış, geleneksel, zihinsel dallar
- 4. Altı ayda bir tazeleme: kural, takvim, yeni şampiyonlar

## Teknik kararlar
- Yeni bilgi dal başına ayrı dosya (`src/data/dalAnsiklopedi/<id>.js`); günlük eğitim göreviyle çakışmaz.
- Arama: telefonda, çevrimdışı, ücretsiz; Türkçe ekleri ve yazım yanlışını tanıyan puanlı arama. Yeterince benzemeyen soruya "bilmiyorum" der, en yakın 3 konuyu gösterir.
- Yayın, push ve main'e alma kullanıcı onayıyla.
