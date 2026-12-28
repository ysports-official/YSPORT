/**
 * AVUKATA VE MALİ MÜŞAVİRE AÇIK SORULAR — uygulamadaki tek liste (ayrıntı: docs/MUHASEBE_mali_musavir_sorulari.md).
 * kimlik DEĞİŞMEZ: verilen cevaplar ona bağlıdır. Soru değişirse yeni kimlikle ekle.
 * once: gerçek anlaşma imzalanmadan cevabı gereken soru.
 */
export const SORULAR = [
  { id: 'a1', kime: 'avukat', once: true, soru: 'Federasyona sponsorluktan %5 pay verilebilir mi? Verilemezse kime geçer? Yeni oranlarla (75/10/5/5/5) metinler uygun mu?' },
  { id: 'a2', kime: 'avukat', once: true, soru: 'Sözleşmelerin dayandığı Sponsorluk Yönetmeliği maddeleri (m.8, m.12) bugün yürürlükte mi, numaraları doğru mu?' },
  { id: 'a3', kime: 'avukat', once: true, soru: 'Kulüp ve il temsilcisi payını kim öder: sponsor mu, Y SPORTS mu?' },
  { id: 'a4', kime: 'avukat', once: true, soru: 'Sponsor sporcuya, kulübe, federasyona ve temsilciye kaç gün içinde ödeme yapmalı? Sözleşmelerde gün yazmıyor.' },
  { id: 'a5', kime: 'avukat', once: false, soru: 'Veriler yurt dışındaki Google Cloud\'da tutuluyor. 2024\'te değişen KVKK m.9\'a göre açık rıza yeterli mi, standart sözleşme ve Kurum\'a bildirim gerekir mi?' },
  { id: 'a6', kime: 'avukat', once: false, soru: 'Veli onayını 24 saatten sonra yalnız e-postayla geri alabiliyor. Metinler "her zaman" diyor; bu yol yeterli mi?' },
  { id: 'a7', kime: 'avukat', once: false, soru: 'Sporcu 18 yaşına girince yeni onay nasıl alınmalı, eski veli onayıyla yayınlanan içerik ne olmalı?' },
  { id: 'a8', kime: 'avukat', once: false, soru: 'VERBİS kaydı ile saklama ve imha politikası bizim için zorunlu mu?' },
  { id: 'a9', kime: 'avukat', once: true, soru: '5651 sayılı Kanun\'un ek 4. maddesinin 7. fıkrası (yürürlük 1.11.2026) sosyal ağların 15 yaşından küçüklere hizmet vermesini yasaklıyor. Y SPORTS bu kapsama girer mi? Girerse 13-14 yaşındaki mevcut hesaplar ne olmalı, yaş nasıl doğrulanmalı? Cevap gelene kadar 15 yaş altı yeni hesap açılmıyor.' },
  { id: 'a10', kime: 'avukat', once: false, soru: 'Bahis, alkol ya da tütünle ilgili firmalar sporcuya sponsor olabilir mi? Cevap gelene kadar bu teklifler durduruluyor.' },
  { id: 'a11', kime: 'avukat', once: true, soru: '18 yaşından küçük sporcunun sponsorluk sözleşmesinde kim imza atmalı: tek veli yeterli mi, anne ve baba birlikte mi (Medeni Kanun m.336)? Medeni Kanun m.345\'e göre kayyım ve hâkim onayı gerekir mi?' },
  { id: 'a12', kime: 'avukat', once: true, soru: '"İl temsilcisi" unvanı Spor Kanunu m.37\'de federasyonun Bakanlık onaylı görevlisi için kullanılıyor. m.47/6\'daki suç yüzünden uygulamadaki unvanı değiştirmeli miyiz?' },
  { id: 'a13', kime: 'avukat', once: true, soru: 'Uygulamadaki imza basit elektronik imza (çizim, sunucu saati, değişmezlik özeti). Sözleşmeler için yeterli mi, yoksa güvenli elektronik imza ya da mobil imza şart mı?' },
  { id: 'a14', kime: 'avukat', once: false, soru: 'Sporcu bulma ve sponsorla eşleştirme işi, spor dallarındaki menajerlik ya da sporcu temsilciliği kurallarına göre izin ya da belge gerektirir mi?' },
  { id: 'a15', kime: 'avukat', once: true, soru: 'İl temsilcisi, kulüp ve federasyon kendi sporcularının adını, yolunun hangi adımında olduğunu ve ölçümünü görüyor, listeden seçilmiş hedef gönderiyor; kulüp antrenman yoklaması tutuyor. KVKK metninde ise il temsilcisinin yalnız toplu sayı gördüğü yazıyor. Metin nasıl düzeltilmeli, veliden ayrı izin gerekir mi?' },
  { id: 'a16', kime: 'avukat', once: false, soru: 'Sponsor adayı firmaya e-posta ya da WhatsApp ile ilk tanıtım mesajı atarken İleti Yönetim Sistemi (İYS) kaydı ya da önceden izin gerekir mi (6563 sayılı Kanun)?' },
  { id: 'm1', kime: 'musavir', once: true, soru: 'Her alıcı (sporcu, kulüp, federasyon, temsilci) için belge türü, KDV ve stopaj oranı nedir, stopajı kim beyan eder?' },
  { id: 'm2', kime: 'musavir', once: true, soru: 'Y SPORTS hizmet faturasında KDV oranı nedir, tevkifat var mı? Fatura hangi gün kesilmeli?' },
  { id: 'm3', kime: 'musavir', once: false, soru: '%1 e-ticaret stopajı ve bildirim yükümlülüğü bize uygulanır mı?' },
  { id: 'm4', kime: 'musavir', once: false, soru: 'Yurt dışı giderlerde (Google, Apple, Expo) KDV ve stopaj nasıl beyan edilir?' },
  { id: 'm5', kime: 'musavir', once: false, soru: 'KDV beyannamesinin son günü ayın 26\'sı mı, 28\'i mi?' },
  { id: 'm6', kime: 'musavir', once: false, soru: 'Geçen yılın faturasındaki KDV bu yıl indirilebilir mi, hangi şartla?' },
  { id: 'm7', kime: 'musavir', once: false, soru: 'Banka masrafı 770, ödenen vergi ve SGK 360, ortak parası 331 hesabına yazılıyor. Şirket türümüze uygun mu?' },
  { id: 'm8', kime: 'musavir', once: false, soru: 'Ay sonunda KDV\'nin 360 hesabına devri hangi fişle ve kim tarafından yapılacak?' },
];
