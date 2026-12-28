/**
 * AVUKATA VE MALİ MÜŞAVİRE AÇIK SORULAR — uygulamadaki tek liste (ayrıntı: docs/MUHASEBE_mali_musavir_sorulari.md).
 * kimlik DEĞİŞMEZ: verilen cevaplar ona bağlıdır. Soru değişirse yeni kimlikle ekle.
 * bulgu: resmî metinde kendi okuduğumuz; cevap değildir, soruyu kısaltır. (28.12.2026)
 * once: gerçek anlaşma imzalanmadan cevabı gereken soru.
 */
export const SORULAR = [
  { id: 'a1', kime: 'avukat', once: true, soru: 'Federasyona sponsorluktan %5 pay verilebilir mi? Verilemezse kime geçer? Yeni oranlarla (75/10/5/5/5) metinler uygun mu?' },
  { id: 'a2', kime: 'avukat', once: true, soru: 'Sözleşmelerin dayandığı Sponsorluk Yönetmeliği maddeleri (m.8, m.12) bugün yürürlükte mi, numaraları doğru mu?', bulgu: 'mevzuat.gov.tr\'de yürürlükte görünüyor, iki madde numarası da doğru (RG 16.6.2004/25494, son değişiklik 12.2.2009).' },
  { id: 'a3', kime: 'avukat', once: true, soru: 'Kulüp ve il temsilcisi payını kim öder: sponsor mu, Y SPORTS mu?' },
  { id: 'a4', kime: 'avukat', once: true, soru: 'Sponsor sporcuya, kulübe, federasyona ve temsilciye kaç gün içinde ödeme yapmalı? Sözleşmelerde gün yazmıyor.' },
  { id: 'a5', kime: 'avukat', once: false, soru: 'Veriler yurt dışındaki Google Cloud\'da tutuluyor. 2024\'te değişen KVKK m.9\'a göre açık rıza yeterli mi, standart sözleşme ve Kurum\'a bildirim gerekir mi?', bulgu: 'Eski açık rıza yolu 1.9.2024\'te bitti. Standart sözleşme imzadan sonra 5 iş günü içinde Kurum\'a bildirilir.' },
  { id: 'a6', kime: 'avukat', once: false, soru: 'Veli onayını 24 saatten sonra yalnız e-postayla geri alabiliyor. Metinler "her zaman" diyor; bu yol yeterli mi?' },
  { id: 'a7', kime: 'avukat', once: false, soru: 'Sporcu 18 yaşına girince yeni onay nasıl alınmalı, eski veli onayıyla yayınlanan içerik ne olmalı?' },
  { id: 'a8', kime: 'avukat', once: false, soru: 'VERBİS kaydı ile saklama ve imha politikası bizim için zorunlu mu?' },
  { id: 'a9', kime: 'avukat', once: true, soru: '5651 sayılı Kanun\'un ek 4. maddesinin 7. fıkrası (yürürlük 1.11.2026) sosyal ağların 15 yaşından küçüklere hizmet vermesini yasaklıyor. Y SPORTS bu kapsama girer mi? Girerse 13-14 yaşındaki mevcut hesaplar ne olmalı, yaş nasıl doğrulanmalı? Cevap gelene kadar 15 yaş altı yeni hesap açılmıyor.', bulgu: 'Yönetmelik 10.10.2026\'da çıktı (RG 33396). Kullanıcı sayısı sınırı yok, tanımı geniş. Mevcut hesaplar 31.3.2027\'ye kadar doğrulanmalı.' },
  { id: 'a10', kime: 'avukat', once: false, soru: 'Bahis, alkol ya da tütünle ilgili firmalar sporcuya sponsor olabilir mi? Cevap gelene kadar bu teklifler durduruluyor.' },
  { id: 'a11', kime: 'avukat', once: true, soru: '18 yaşından küçük sporcunun sponsorluk sözleşmesinde kim imza atmalı: tek veli yeterli mi, anne ve baba birlikte mi (Medeni Kanun m.336)? Medeni Kanun m.345\'e göre kayyım ve hâkim onayı gerekir mi?' },
  { id: 'a12', kime: 'avukat', once: true, soru: '"İl temsilcisi" unvanı Spor Kanunu m.37\'de federasyonun Bakanlık onaylı görevlisi için kullanılıyor. m.47/6\'daki suç yüzünden uygulamadaki unvanı değiştirmeli miyiz?' },
  { id: 'a13', kime: 'avukat', once: true, soru: 'Uygulamadaki imza basit elektronik imza (çizim, sunucu saati, değişmezlik özeti). Sözleşmeler için yeterli mi, yoksa güvenli elektronik imza ya da mobil imza şart mı?' },
  { id: 'a14', kime: 'avukat', once: false, soru: 'Sporcu bulma ve sponsorla eşleştirme işi, spor dallarındaki menajerlik ya da sporcu temsilciliği kurallarına göre izin ya da belge gerektirir mi?', bulgu: 'Bütün dallar için tek kural bulamadık. Futbolda lisanslı menajer kuralı var. Her federasyona Federasyon ilişkileri ekranından ayrı ayrı soruluyor.' },
  { id: 'a15', kime: 'avukat', once: true, soru: 'İl temsilcisi, kulüp ve federasyon kendi sporcularının adını, yolunun hangi adımında olduğunu ve ölçümünü görüyor, listeden seçilmiş hedef gönderiyor; kulüp antrenman yoklaması tutuyor. KVKK metninde ise il temsilcisinin yalnız toplu sayı gördüğü yazıyor. Metin nasıl düzeltilmeli, veliden ayrı izin gerekir mi?' },
  { id: 'a16', kime: 'avukat', once: false, soru: 'Sponsor adayı firmaya e-posta ya da WhatsApp ile ilk tanıtım mesajı atarken İleti Yönetim Sistemi (İYS) kaydı ya da önceden izin gerekir mi (6563 sayılı Kanun)?', bulgu: 'Yönetmelik m.6\'ya göre tacir ve esnafa önceden onay gerekmiyor, ama adres önce İYS\'ye kaydedilip ret olup olmadığına bakılmalı.' },
  { id: 'a17', kime: 'avukat', once: true, soru: '3289 sayılı Kanun ek m.3 ve Sponsorluk Yönetmeliği m.12, nakit desteğin desteklenen kişinin banka hesabına yatırılacağını söylüyor. Bedelin sponsor tarafından sporcu, Y SPORTS, kulüp, federasyon ve temsilciye ayrı ayrı ödenmesi buna uygun mu? Sponsorun vergi indirimi bundan etkilenir mi?' },
  { id: 'a18', kime: 'avukat', once: false, soru: 'Sosyal ağ yönetmeliği m.8, 15-17 yaşındaki hesapların gizli olmasını ve herkese açılamamasını istiyor. Kapsamdaysak, veli onayıyla herkese açılan sporcu kartları gizlenmeli mi, sponsor ve kulüpler bu yaştaki sporcuyu nasıl görebilir?' },
  { id: 'm1', kime: 'musavir', once: true, soru: 'Her alıcı (sporcu, kulüp, federasyon, temsilci) için belge türü, KDV ve stopaj oranı nedir, stopajı kim beyan eder?' },
  { id: 'm2', kime: 'musavir', once: true, soru: 'Y SPORTS hizmet faturasında KDV oranı nedir, tevkifat var mı? Fatura hangi gün kesilmeli?' },
  { id: 'm3', kime: 'musavir', once: false, soru: '%1 e-ticaret stopajı ve bildirim yükümlülüğü bize uygulanır mı?' },
  { id: 'm4', kime: 'musavir', once: false, soru: 'Yurt dışı giderlerde (Google, Apple, Expo) KDV ve stopaj nasıl beyan edilir?' },
  { id: 'm5', kime: 'musavir', once: false, soru: 'KDV beyannamesinin son günü ayın 26\'sı mı, 28\'i mi?', bulgu: 'VUK 149 sayılı sirkülerle ayın 28\'i; sorumlu sıfatıyla verilen beyanda VUK 164 sayılı sirkülerle ayın 25\'i. Uygulama buna göre çalışıyor.' },
  { id: 'm6', kime: 'musavir', once: false, soru: 'Geçen yılın faturasındaki KDV bu yıl indirilebilir mi, hangi şartla?', bulgu: 'KDV Kanunu m.29/3: izleyen takvim yılının sonuna kadar indirilebilir. Uygulama buna göre çalışıyor.' },
  { id: 'm7', kime: 'musavir', once: false, soru: 'Banka masrafı 770, ödenen vergi ve SGK 360, ortak parası 331 hesabına yazılıyor. Şirket türümüze uygun mu?' },
  { id: 'm8', kime: 'musavir', once: false, soru: 'Ay sonunda KDV\'nin 360 hesabına devri hangi fişle ve kim tarafından yapılacak?' },
  { id: 'm9', kime: 'musavir', once: false, soru: 'Defter türümüz ne (işletme hesabı mı, bilanço mu)? 1.1.2027\'den sonra her fatura e-Arşiv olarak mı kesilecek, e-Defter gerekir mi?', bulgu: 'İkinci el kaynaklar 2027 başından itibaren tutar sınırı olmadan e-Arşiv diyor; Resmî Gazete metnini okuyamadık. Yılbaşından önce sor.' },
  { id: 'm10', kime: 'musavir', once: true, soru: 'Sporcunun sponsorluk geliri hangi gelir türüne girer? Gelir Vergisi Kanunu geçici m.72 (31.12.2028\'e kadar sporcu ücretinde özel kesinti) uygulanır mı, sporcu beyanname verir mi?' },
];
