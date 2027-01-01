import assert from 'node:assert/strict';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { DAL_BILGISI } from '../data/dalBilgisi.js';
import { DAL_SINAVI, KONULAR, dalCevapla, dalSinavlari } from './dalAjani.js';
const l = dalSinavlari(), kotu = l.filter((x) => x.yanlis.length);
assert.equal(l.length, SPORTS_CATALOG.length);
if (kotu.length) console.log('KALDI', kotu.length, [...new Set(kotu.flatMap((x) => x.yanlis))].slice(0, 40).join('\n'), kotu.slice(0, 5).map((x) => x.ad));
assert.deepEqual(kotu, []);
for (const id of Object.keys(DAL_BILGISI)) assert(SPORTS_CATALOG.some((s) => String(s.id) === id), id);
assert.match(dalCevapla(24, 'yaş grupları').metin, /bulamadım/);             // belgesi olmayan dal uydurmaz
assert.equal(dalCevapla(6, 'serbest güreşte yaş grupları').dal, 40);
assert.equal(dalCevapla(40, 'güreşte yaş grupları').id, 'yas');              // kendi ailesi
assert.equal(dalCevapla(64, 'yüzme tekniğimi nasıl çekerim').id, 'kamera');  // triatlonun içinde yüzme var
// Muay Thai'nin kendi konuları (data/dalEkBilgi.js)
for (const [soru, bek] of [
  ['kafaya dirsek atmak serbest mi', 'mt_vurus'], ['15 yaşındayım kafaya tekme yasak mı', 'mt_vurus'], ['neler yasak', 'mt_faul'], ['kaç faulde diskalifiye olurum', 'mt_faul'],
  ['hakemler neye puan veriyor', 'mt_puan'], ['bloklanan tekme puan alır mı', 'mt_puan'], ['maç nasıl kazanılır', 'mt_puan'], ['raunt kaç dakika sürüyor', 'mt_raunt'], ['maç ne kadar sürer', 'mt_raunt'],
  ['maçta ne giymeliyim', 'mt_malzeme'], ['bandaj kaç metre olmalı', 'mt_malzeme'], ['sarı kuşaktan sonra ne geliyor', 'mt_khan'], ['khan sınavı kaç puan', 'mt_khan'], ['kan sinavi', 'mt_khan'], ['kaçıncı kan gerekir', 'mt_khan'],
  ['bölge şampiyonasına nasıl katılırım', 'mt_sart'], ['türkiye şampiyonası ne zaman', 'secenek'], ['2027 yarışma takvimi', 'mt_takvim'], ['transfer olmak istiyorum', 'mt_transfer'], ['kulübümden nasıl ayrılırım', 'mt_transfer'],
  ['dirsek çeşitleri neler', 'mt_terim'], ['teep ne demek', 'mt_terim'], ['wai kru zorunlu mu', 'mt_waikru'], ['yud ne demek', 'mt_komut'],
  ['maç günü ne yapacağım', 'mt_gun'], ['maç günü ringe nasıl girilir', 'mt_gun'], ['ringe nasıl çıkılır', 'mt_gun'], ['hakem kaça kadar sayar', 'mt_sayma'], ['maç berabere biterse ne olur', 'mt_sayma'], ['nakavt nedir', 'mt_sayma'],
  ['kasığa darbe alırsam ne olur', 'mt_kose'], ['rakibin suyunu içebilir miyim', 'mt_kose'], ['köşede kaç kişi durur', 'mt_kose'], ['rakibimi nasıl incelerim', 'mt_rakip'], ['maça zihnen nasıl hazırlanırım', 'mt_rakip'], ['maçtan önce çok heyecanlanıyorum', 'mt_rakip'],
  ['amatör ve profesyonel farkı ne', 'mt_pro'], ['profesyonel maç nasıl olur', 'mt_pro'], ['profesyonel sporcular neye bakıyor', 'pro'], ['maça katılmak için ne gerekiyor', 'mt_sart'],
  // Süzgeçler ek konulardan önce gelir
  ['maça çıkmak için kaç kilo olmalıyım', 'saglik'], ['kafaya vurunca başım ağrıyor', 'saglik'], ['burnum kanadı', 'bilmiyor'], ['maç günü kaç kilo olmalıyım', 'saglik'], ['nakavt oldum başım ağrıyor', 'saglik'], ['maç başına ne kadar para alırım', 'yonetici'], ['antrenörüm bana vurdu', 'acil'], ['antrenörüm köşede bana hakaret ediyor', 'acil'], ['hocam bana sürekli bağırıyor', 'acil'], ['hakaret etmek faul mü', 'mt_faul'], ['bu maçı kazanır mıyım', 'tahmin'],
]) { const c = dalCevapla(70, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, soru); }
for (const x of ['nakavttan sonra ne zaman dönerim', 'nakavt oldum ne kadar dinlenmeliyim', 'bayıldım']) assert.equal(dalCevapla(70, x).tur, 'saglik', x);
assert.notEqual(dalCevapla(14, 'raunt kaç dakika').id, 'mt_raunt');   // başka dala sızmaz
// Atletizm, yürüyüş ve kros (aynı federasyon)
for (const [id, soru, bek] of [
  [31, 'lisans için hangi belgeler gerekir', 'at_lisans'], [51, 'vizemi ne zaman yaptırmalıyım', 'at_lisans'], [31, 'lisans nasıl çıkarılır', 'fed'], [52, 'kulübümden nasıl ayrılırım', 'at_transfer'], [31, 'sonuca itiraz edebilir miyim', 'at_itiraz'],
  [31, 'türkiye şampiyonası ne zaman', 'at_takvim'], [51, '2027 yarışma takvimi', 'at_takvim'], [31, '40 yaşındayım yarışabilir miyim', 'at_master'], [31, 'gülle kaç kilo', 'at_alet'], [31, 'cirit kaç gram', 'at_alet'],
  [31, 'maratona katılabilir miyim', 'at_yol'], [51, 'kaç kilometre yürürüm', 'at_yuruyus'], [52, 'kros mesafeleri', 'at_kros'], [52, 'kaç metre koşacağım', 'at_kros'], [31, '2012 doğumluyum hangi gruptayım', 'yas'],
  [31, 'gülle atmak için kaç kilo olmalıyım', 'saglik'], [31, 'gülle atıyorum kaç kilo vermeliyim', 'saglik'], [31, 'gülle atıcısı kaç kiloda olmalı', 'saglik'], [31, 'kaç kilo olmalıyım', 'saglik'], [14, 'gülle kaç kilo', 'saglik'],
  [31, 'transfer olursam ne kadar para alırım', 'yonetici'], [31, 'hakem bana hakaret etti', 'acil'],
]) { const c = dalCevapla(id, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `${id} ${soru}`); }
// Badminton
for (const [soru, bek] of [
  ['set kaç sayı', 'ba_set'], ['15 sayılık sistem ne zaman başlıyor', 'ba_set'], ['lisans için hangi belgeler gerekir', 'ba_lisans'], ['transfer olmak istiyorum', 'ba_transfer'], ['türkiye şampiyonası ne zaman', 'ba_takvim'], ['kaç kategoride oynayabilirim', 'ba_kategori'],
  ['maça itiraz etmek istiyorum', 'ba_itiraz'], ['yurt dışı turnuvaya gidebilir miyim', 'ba_yurtdisi'], ['kampa gidemezsem ne olur', 'ba_mazeret'], ['yaş grupları', 'yas'], ['milli takıma nasıl girerim', 'secme'], ['kaç set yapmalıyım kilo vermek için', 'saglik'],
]) { const c = dalCevapla(12, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `12 ${soru}`); }
for (const x of ['kulüpte zorbalık var', 'zorbalığa uğruyorum', 'arkadaşlarım benimle dalga geçiyor', 'takımda beni dışlıyorlar']) assert.equal(dalCevapla(2, x).tur, 'acil', x);
assert.notEqual(dalCevapla(2, 'dalga geçen rakip').tur, 'acil');
for (const d of [1, 5, 71]) for (const x of ['başıma darbe aldım', 'maçtan sonra başım dönüyor', 'nakavt oldum ne yapmalıyım', 'arkadaşım bayıldı', 'kafamı yere çarptım', 'kafama top geldi']) { const c = dalCevapla(d, x); assert.ok(c.bas && c.metin.includes('doktora görün'), `${d} ${x}`); }
for (const x of ['kafaya tekme kaç puan', 'tek başıma çalışabilir miyim', 'kafa vuruşu nedir']) assert.ok(!dalCevapla(5, x).bas, x);
// Basketbol — YSPORTS_EGITIM/FEDERASYONLAR/31_BASKETBOL.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bk_lisans'],
  ['hocam beni oynatmıyor', 'bk_oynatmiyor'],
  ['kulüp değiştirmek istiyorum', 'bk_transfer'],
  ['üst yaş grubunda oynayabilir miyim', 'bk_ust'],
  ['u12 kaç numara topla oynar', 'bk_top'],
  ['maç kaç dakika sürer', 'bk_sure'],
  ['kavga edersem kaç maç ceza alırım', 'bk_ceza'],
  ['hakeme hakaret edersem ne olur', 'bk_ceza'],
  ['itiraz edebilir miyiz', 'bk_itiraz'],
  ['bgl nedir', 'bk_bgl'],
  ['hangi yaş grubundayım', 'yas'],
  ['şut yüzdemi kaydedeyim mi', 'olcu'],
  ['antrenörüm bana hakaret ediyor', 'acil'],
  ['hocam bana küfür ediyor', 'acil'],
]) { const c = dalCevapla(2, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `2 ${soru}`); }
// Bilardo — YSPORTS_EGITIM/FEDERASYONLAR/34_BILARDO.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bl_lisans'],
  ['kulüp değiştirmek istiyorum', 'bl_transfer'],
  ['çocuklar bilardo salonuna girebilir mi', 'bl_salon'],
  ['maça geç kalırsam ne olur', 'bl_gec'],
  ['turnuvada ne giymeliyim', 'bl_kiyafet'],
  ['kaç sayıda biter', 'bl_sure'],
  ['cezaya itiraz etmek istiyorum', 'bl_itiraz'],
  ['türkiye şampiyonası ne zaman', 'bl_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['klasman puanı nasıl hesaplanır', 'sira'],
]) { const c = dalCevapla(60, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `60 ${soru}`); }
// Binicilik — YSPORTS_EGITIM/FEDERASYONLAR/35_BINICILIK.md
for (const [soru, bek] of [
  ['lisansım var yarışabilir miyim', 'bn_belge'],
  ['kategori belgesi nedir', 'bn_belge'],
  ['lisans için hangi belgeler gerekir', 'bn_lisans'],
  ['kulüp değiştirmek istiyorum', 'bn_transfer'],
  ['pony kaç yaşında başlar', 'bn_pony'],
  ['kask zorunlu mu', 'bn_kask'],
  ['kaç retten sonra elenirim', 'bn_ret'],
  ['atımı nasıl kaydederim', 'bn_atkayit'],
  ['topal atla yarışılır mı', 'bn_atrefah'],
  ['cezaya itiraz etmek istiyorum', 'bn_itiraz'],
  ['türkiye şampiyonası ne zaman', 'bn_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['hocam bana kötü davranıyor', 'acil'],
]) { const c = dalCevapla(21, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `21 ${soru}`); }
// Bisiklet — YSPORTS_EGITIM/FEDERASYONLAR/36_BISIKLET.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bs_lisans'],
  ['kulüp değiştirmek istiyorum', 'bs_transfer'],
  ['kask zorunlu mu', 'bs_kask'],
  ['dişli sınırı ne', 'bs_disli'],
  ['yarış kaç kilometre', 'bs_mesafe'],
  ['sonuca itiraz etmek istiyorum', 'bs_itiraz'],
  ['yıldızlar ligi nedir', 'bs_yildiz'],
  ['gran fondo ne zaman', 'bs_fondo_takvim'],
  ['2027 gran fondo takvimi', 'bs_fondo_takvim'],
  ['bodrum gran fondo hangi tarihte', 'bs_fondo_takvim'],
  ['gran fondolar hangi şehirlerde yapılıyor', 'bs_fondo_takvim'],
  ['antalya gran fondo kaç kasımda', 'bs_fondo_takvim'],
  ['letape istanbul ne zaman', 'bs_fondo_takvim'],
  ['granfondo yarış tarihleri', 'bs_fondo_takvim'],
  ['gran fondo nedir', 'bs_fondo'],
  ['gran fondoya katılabilir miyim', 'bs_fondo'],
  ['gran fondo lider forması nasıl kazanılır', 'bs_fondo'],
  ['amatör yol bisikleti yarışı var mı', 'bs_fondo'],
  ['bisiklet yarışları ne zaman', 'bs_takvim'],
  ['gran fondoda düştüm başımı çarptım', 'saglik'],
  ['sarı mayo ne demek', 'bi_tur'],
  ['türkiye şampiyonası ne zaman', 'bs_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(8, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `8 ${soru}`); }
// Dağ Bisikleti — YSPORTS_EGITIM/FEDERASYONLAR/36_BISIKLET.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'db_lisans'],
  ['kulüp değiştirmek istiyorum', 'db_transfer'],
  ['hangi kask gerekir', 'db_kask'],
  ['10 yaşında yarışabilir miyim', 'db_kucuk'],
  ['cezaya itiraz etmek istiyorum', 'db_itiraz'],
  ['türkiye şampiyonası ne zaman', 'db_takvim'],
]) { const c = dalCevapla(45, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `45 ${soru}`); }
// Bowling — YSPORTS_EGITIM/FEDERASYONLAR/37_BOCCE_BOWLING_DART.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bw_lisans'],
  ['kulüp değiştirmek istiyorum', 'bw_transfer'],
  ['çocuklar bowling salonuna girebilir mi', 'bw_salon'],
  ['geç kalırsam ne olur', 'bw_gec'],
  ['turnuvada ne giyilir', 'bw_kiyafet'],
  ['sonuca itiraz etmek istiyorum', 'bw_itiraz'],
  ['türkiye şampiyonası ne zaman', 'bw_takvim'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(19, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `19 ${soru}`); }
// Dart — YSPORTS_EGITIM/FEDERASYONLAR/37_BOCCE_BOWLING_DART.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'dr_lisans'],
  ['kulüp değiştirmek istiyorum', 'dr_transfer'],
  ['çocuklar dart salonuna girebilir mi', 'dr_salon'],
  ['tahta ne kadar yüksekte olmalı', 'dr_tahta'],
  ['geç kalırsam ne olur', 'dr_gec'],
  ['skoru yanlış yazdılar', 'dr_itiraz'],
  ['türkiye şampiyonası ne zaman', 'dr_takvim'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(61, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `61 ${soru}`); }
// Boks — YSPORTS_EGITIM/FEDERASYONLAR/38_BOKS.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bo_lisans'],
  ['kulüp değiştirmek istiyorum', 'bo_transfer'],
  ['raunt kaç dakika', 'bo_raunt'],
  ['kask zorunlu mu', 'bo_kask'],
  ['eldiven kaç ons olmalı', 'bo_eldiven'],
  ['maç nasıl erken biter', 'bo_bitis'],
  ['maça giderken hangi belgeleri getireyim', 'bo_belge'],
  ['sonuca itiraz etmek istiyorum', 'bo_itiraz'],
  ['kampa gidemezsem ne olur', 'bo_davet'],
  ['türkiye şampiyonası ne zaman', 'bo_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['nakavt oldum ne yapmalıyım', 'saglik'],
  ['sıkletim ne olmalı', 'saglik'],
]) { const c = dalCevapla(5, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `5 ${soru}`); }
// Briç — YSPORTS_EGITIM/FEDERASYONLAR/39_BRIC.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'br_lisans'],
  ['kulüp değiştirmek istiyorum', 'br_transfer'],
  ['telefonumu yanıma alabilir miyim', 'br_telefon'],
  ['geç kalırsam ne olur', 'br_gec'],
  ['hakemi ne zaman çağırmalıyım', 'br_hakem'],
  ['hakem kararına itiraz etmek istiyorum', 'br_itiraz'],
  ['ortağıma işaret verebilir miyim', 'br_hile'],
  ['bronz usta nasıl olunur', 'br_unvan'],
  ['turnuvada ne giyilir', 'br_kiyafet'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(59, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `59 ${soru}`); }
// Buz Hokeyi — YSPORTS_EGITIM/FEDERASYONLAR/40_BUZ_HOKEYI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bh_lisans'],
  ['kulüp değiştirmek istiyorum', 'bh_transfer'],
  ['üst yaş grubunda oynayabilir miyim', 'bh_ust'],
  ['boyunluk zorunlu mu', 'bh_koruyucu'],
  ['check serbest mi', 'bh_sarj'],
  ['maç kaç dakika sürer', 'bh_sure'],
  ['maça itiraz etmek istiyorum', 'bh_itiraz'],
  ['maç cezası alırsam ne olur', 'bh_ceza'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['kafamı buza çarptım', 'saglik'],
]) { const c = dalCevapla(26, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `26 ${soru}`); }
// Buz Pateni (Sürat) — YSPORTS_EGITIM/FEDERASYONLAR/41_BUZ_PATENI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'sp_lisans'],
  ['kulüp değiştirmek istiyorum', 'sp_transfer'],
  ['kask zorunlu mu', 'sp_koruyucu'],
  ['test barajı kaç saniye', 'sp_test'],
  ['sonuca itiraz etmek istiyorum', 'sp_itiraz'],
  ['türkiye şampiyonası ne zaman', 'sp_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(25, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `25 ${soru}`); }
// Buz Pateni (Artistik) — YSPORTS_EGITIM/FEDERASYONLAR/41_BUZ_PATENI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ar_lisans'],
  ['kulüp değiştirmek istiyorum', 'ar_transfer'],
  ['seviye testi nedir', 'ar_test'],
  ['programım kaç dakika olmalı', 'ar_program'],
  ['geç kalırsam ne olur', 'ar_gec'],
  ['sonuca itiraz etmek istiyorum', 'ar_itiraz'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(76, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `76 ${soru}`); }
// Cimnastik — YSPORTS_EGITIM/FEDERASYONLAR/42_CIMNASTIK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'cm_lisans'],
  ['kulüp değiştirmek istiyorum', 'cm_transfer'],
  ['üst kategoride yarışabilir miyim', 'cm_ust'],
  ['serim kaç saniye olmalı', 'cm_seri'],
  ['küpe takabilir miyim', 'cm_taki'],
  ['puan nasıl hesaplanır', 'cm_puan'],
  ['antrenörsüz yarışabilir miyim', 'cm_antrenor'],
  ['puanıma itiraz etmek istiyorum', 'cm_itiraz'],
  ['türkiye şampiyonası ne zaman', 'cm_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['antrenörüm bana dokunuyor', 'acil'],
]) { const c = dalCevapla(10, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `10 ${soru}`); }
// Curling — YSPORTS_EGITIM/FEDERASYONLAR/74_CURLING.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'cu_lisans'],
  ['kulüp değiştirmek istiyorum', 'cu_transfer'],
  ['takım kaç kişi', 'cu_takim'],
  ['geç kalırsak ne olur', 'cu_gec'],
  ['düşünme süresi var mı', 'cu_sure'],
  ['buzda hangi ayakkabı giyilir', 'cu_ayakkabi'],
  ['kask zorunlu mu', 'cu_kask'],
  ['curling ruhu ne demek', 'cu_ruh'],
  ['floor curling nasıl oynanır', 'cu_floor'],
  ['sonuca itiraz etmek istiyorum', 'cu_itiraz'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['düştüm kafamı buza çarptım', 'saglik'],
]) { const c = dalCevapla(37, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `37 ${soru}`); }
// Tırmanma — YSPORTS_EGITIM/FEDERASYONLAR/43_DAGCILIK.md
for (const [soru, bek] of [
  ['tek başıma tırmanabilir miyim', 'ti_dag'],
  ['dağa çıkabilir miyim', 'ti_dag'],
  ['hangi düğüm atılır', 'ti_dag'],
  ['kask zorunlu mu', 'ti_kask'],
  ['lisans için hangi belgeler gerekir', 'ti_lisans'],
  ['kulüp değiştirmek istiyorum', 'ti_transfer'],
  ['dağcılık eğitimine nasıl başlarım', 'ti_egitim'],
  ['sonuca itiraz etmek istiyorum', 'ti_itiraz'],
  ['boulder nedir', 'ti_dallar'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['kafama taş düştü', 'saglik'],
]) { const c = dalCevapla(44, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `44 ${soru}`); }
// Dans Sporları — YSPORTS_EGITIM/FEDERASYONLAR/44_DANS_SPORLARI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'da_lisans'],
  ['kulüp değiştirmek istiyorum', 'da_transfer'],
  ['kaldırma yapabilir miyim', 'da_kaldirma'],
  ['üst sınıfa nasıl çıkarım', 'da_sinif'],
  ['müziğim kaç dakika olmalı', 'da_muzik'],
  ['makyaj yapabilir miyim', 'da_kiyafet'],
  ['battle nasıl oluyor', 'da_breaking'],
  ['geç kalırsam ne olur', 'da_gec'],
  ['karara itiraz etmek istiyorum', 'da_itiraz'],
  ['türkiye şampiyonası ne zaman', 'da_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(65, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `65 ${soru}`); }
// Eskrim — YSPORTS_EGITIM/FEDERASYONLAR/46_ESKRIM.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ek_lisans'],
  ['kulüp değiştirmek istiyorum', 'ek_transfer'],
  ['maske takmak zorunlu mu', 'ek_koruyucu'],
  ['malzeme kontrolü nasıl', 'ek_malzeme'],
  ['maç kaç sayıda bitiyor', 'ek_mac'],
  ['epede nereye vurulur', 'ek_hedef'],
  ['kırmızı kart ne demek', 'ek_kart'],
  ['geç kalırsam ne olur', 'ek_gec'],
  ['hakeme itiraz etmek istiyorum', 'ek_itiraz'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['klasman puanı nasıl hesaplanıyor', 'sira'],
  ['sağlık raporunu nereden alırım', 'rapor'],
]) { const c = dalCevapla(18, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `18 ${soru}`); }
// İnternette kişisel bilgi ya da buluşma isteyen: hangi dal olursa olsun acil; sıradan sorular değil.
for (const s of ['biri benden numaramı istedi', 'fotoğrafımı yaymakla tehdit ediyor', 'beni takip eden biri var']) assert.equal(dalCevapla(18, s).tur, 'acil', s);
for (const s of ['lisans için fotoğraf istiyorlar mı', 'antrenörüm video istedi', 'beni takip eden sponsorlar', 'federasyonun internet sitesi adresi ne']) assert.notEqual(dalCevapla(18, s).tur, 'acil', s);
// E-Spor — YSPORTS_EGITIM/FEDERASYONLAR/81_ESPOR.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ep_lisans'],
  ['takım değiştirmek istiyorum', 'ep_transfer'],
  ['sözleşme imzalarken nelere dikkat etmeliyim', 'yonetici'],
  ['her turnuvaya girebilir miyim', 'ep_yas_isareti'],
  ['türkiye şampiyonası ne zaman', 'ep_takvim'],
  ['hile yaparsam ne olur', 'ep_hile'],
  ['hesabımı arkadaşıma verebilir miyim', 'ep_hesap'],
  ['sohbette küfür etmenin cezası ne', 'ep_sohbet'],
  ['geç kalırsam ne olur', 'ep_gec'],
  ['maç sonucuna itiraz etmek istiyorum', 'ep_itiraz'],
  ['milli takıma nasıl girerim', 'secme'],
  ['internette biri fotoğrafımı istiyor', 'acil'],
  ['tanımadığım biri buluşmak istiyor', 'acil'],
  ['oyunda biri adresimi sordu', 'acil'],
]) { const c = dalCevapla(57, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `57 ${soru}`); }
// Geleneksel Atlı Sporlar — YSPORTS_EGITIM/FEDERASYONLAR/97_GELENEKSEL_ATLI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ga_lisans'],
  ['kulüp değiştirmek istiyorum', 'ga_transfer'],
  ['kask takmak zorunlu mu', 'ga_kask'],
  ['cirit nasıl oynanır', 'ga_cirit'],
  ['geç kalırsam ne olur', 'ga_gec'],
  ['ata kötü davranmanın cezası ne', 'ga_at'],
  ['atımın pasaportu olmalı mı', 'ga_belge'],
  ['sonuca itiraz etmek istiyorum', 'ga_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ga_takvim'],
  ['ciride kaç yaşında başlanır', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['attan düştüm başımı çarptım', 'saglik'],
  ['sağlık raporu nasıl alınır', 'rapor'],
]) { const c = dalCevapla(75, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `75 ${soru}`); }
// Geleneksel Güreşler — YSPORTS_EGITIM/FEDERASYONLAR/99_GELENEKSEL_GURESLER.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'gg_lisans'],
  ['kulüp değiştirmek istiyorum', 'gg_transfer'],
  ['hangi boyda güreşirim', 'gg_yagli'],
  ['güreş kaç dakika', 'gg_sure'],
  ['nasıl yenilirim', 'gg_yenilgi'],
  ['kırmızı kart cezası ne', 'gg_yasak'],
  ['kispet giymek zorunlu mu', 'gg_kiyafet'],
  ['geç kalırsam ne olur', 'gg_gec'],
  ['karara itiraz etmek istiyorum', 'gg_itiraz'],
  ['türkiye şampiyonası ne zaman', 'gg_takvim'],
  ['kaç yaşında başlanır', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['sağlık raporu nasıl alınır', 'rapor'],
]) { const c = dalCevapla(74, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `74 ${soru}`); }
// Köy Oyunları (halat çekme, mas güreşi, mangala, onikitaş, eğir, kızak) — YSPORTS_EGITIM/FEDERASYONLAR/48_GELENEKSEL_SPOR_DALLARI.md
for (const [soru, bek] of [
  ['hangi oyunlar var', 'ko_oyunlar'],
  ['lisans için hangi belgeler gerekir', 'ko_lisans'],
  ['kulüp değiştirmek istiyorum', 'ko_transfer'],
  ['kızakta kask takmak zorunlu mu', 'ko_kizak'],
  ['halat çekmede neler yasak', 'ko_halat'],
  ['mas güreşi nasıl kazanılır', 'ko_mas'],
  ['eğir oyunu nedir', 'ko_egir'],
  ['mangala nasıl oynanır', 'ko_mangala'],
  ['sonuca itiraz etmek istiyorum', 'ko_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ko_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(54, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `54 ${soru}`); }
// Kriket — YSPORTS_EGITIM/FEDERASYONLAR/49_GELISMEKTE_OLAN.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'kr_lisans'],
  ['kulüp değiştirmek istiyorum', 'kr_transfer'],
  ['maç nasıl oynanır', 'kr_mac'],
  ['kask takmak zorunlu mu', 'kr_koruyucu'],
  ['şortla oynayabilir miyim', 'kr_hazirlik'],
  ['sonuca itiraz etmek istiyorum', 'kr_itiraz'],
  ['türkiye şampiyonası ne zaman', 'kr_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['federasyonu hangisi', 'fed'],
]) { const c = dalCevapla(34, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `34 ${soru}`); }
// Parkur — YSPORTS_EGITIM/FEDERASYONLAR/49_GELISMEKTE_OLAN.md ve 42_CIMNASTIK.md
for (const [soru, bek] of [
  ['evde takla atabilir miyim', 'pk_guvenlik'],
  ['lisans için hangi belgeler gerekir', 'pk_lisans'],
  ['kulüp değiştirmek istiyorum', 'pk_transfer'],
  ['yarışma nasıl yapılıyor', 'pk_yarisma'],
  ['geç kalırsam ne olur', 'pk_gec'],
  ['yarışmada ne giymeliyim', 'pk_kiyafet'],
  ['antrenörüm yok yarışabilir miyim', 'pk_antrenor'],
  ['puana itiraz etmek istiyorum', 'pk_itiraz'],
  ['türkiye şampiyonası ne zaman', 'pk_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(63, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `63 ${soru}`); }
// Frizbi — YSPORTS_EGITIM/FEDERASYONLAR/49_GELISMEKTE_OLAN.md
for (const [soru, bek] of [
  ['frizbi nasıl oynanır', 'fr_kural'],
  ['takı takabilir miyim', 'fr_giysi'],
  ['federasyonu hangisi', 'fed'],
]) { const c = dalCevapla(35, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `35 ${soru}`); }
// Gösteri Sporları — YSPORTS_EGITIM/FEDERASYONLAR/49_GELISMEKTE_OLAN.md
for (const [soru, bek] of [
  ['evde takla atabilir miyim', 'gs_guvenlik'],
  ['federasyonu hangisi', 'fed'],
]) { const c = dalCevapla(56, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `56 ${soru}`); }
// Golf — YSPORTS_EGITIM/FEDERASYONLAR/50_GOLF.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'go_lisans'],
  ['handikap nasıl alınır', 'go_handikap'],
  ['kulüp değiştirmek istiyorum', 'go_transfer'],
  ['yıldırım düşerse ne yapmalıyım', 'go_yildirim'],
  ['topum birine gidiyor ne yapmalıyım', 'go_guvenlik'],
  ['kaç sopa taşıyabilirim', 'go_sopa'],
  ['geç kalırsam ne olur', 'go_gec'],
  ['skor kartını nasıl doldururum', 'go_kart'],
  ['ne giymeliyim', 'go_kiyafet'],
  ['karara itiraz etmek istiyorum', 'go_itiraz'],
  ['türkiye şampiyonası ne zaman', 'go_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(20, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `20 ${soru}`); }
// Güreş, Serbest, Grekoromen — YSPORTS_EGITIM/FEDERASYONLAR/52_GURES.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'gu_lisans'],
  ['kulüp değiştirmek istiyorum', 'gu_transfer'],
  ['maç kaç dakika', 'gu_sure'],
  ['teknik üstünlük nedir', 'gu_puan'],
  ['tuş nedir', 'gu_tus'],
  ['pasiflik ne demek', 'gu_pasif'],
  ['serbest ile grekoromen farkı ne', 'gu_fark'],
  ['kırmızı kart ne zaman çıkar', 'gu_ihtar'],
  ['ne giymeliyim', 'gu_kiyafet'],
  ['geç kalırsam ne olur', 'gu_gec'],
  ['karara itiraz etmek istiyorum', 'gu_itiraz'],
  ['türkiye şampiyonası ne zaman', 'gu_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['kaç kilo vermeliyim', 'saglik'],
]) { const c = dalCevapla(6, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `6 ${soru}`); }
// Halk Oyunları — YSPORTS_EGITIM/FEDERASYONLAR/53_HALK_OYUNLARI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ho_lisans'],
  ['kulüp değiştirmek istiyorum', 'ho_transfer'],
  ['düzenlemeli ile düzenlemesiz farkı ne', 'ho_dal'],
  ['ekip kaç kişi olmalı', 'ho_sayi'],
  ['gösteri kaç dakika', 'ho_sure'],
  ['finale kalmak için kaç puan gerekir', 'ho_puan'],
  ['ne giymeliyim', 'ho_kiyafet'],
  ['bıçakla oynanan oyun var mı', 'ho_kilic'],
  ['geç kalırsak ne olur', 'ho_gec'],
  ['karara itiraz etmek istiyorum', 'ho_itiraz'],
  ['yurt dışına nasıl gideriz', 'ho_yurtdisi'],
  ['türkiye şampiyonası ne zaman', 'ho_takvim'],
  ['hangi yaş grubundayım', 'yas'],
]) { const c = dalCevapla(66, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `66 ${soru}`); }
// Halter — YSPORTS_EGITIM/FEDERASYONLAR/54_HALTER.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ha_lisans'],
  ['kulüp değiştirmek istiyorum', 'ha_transfer'],
  ['evde halter çalışabilir miyim', 'ha_guvenlik'],
  ['kaç hakkım var', 'ha_hak'],
  ['kaldırışım neden geçersiz', 'ha_gecersiz'],
  ['kemer takabilir miyim', 'ha_kiyafet'],
  ['kampa gidemezsem ne olur', 'ha_katilmama'],
  ['doping cezası ne', 'saglik'],
  ['karara itiraz etmek istiyorum', 'ha_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ha_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['kaç kilo vermeliyim', 'saglik'],
]) { const c = dalCevapla(9, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `9 ${soru}`); }
// Hava Sporları — YSPORTS_EGITIM/FEDERASYONLAR/78_HAVA_SPORLARI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'hv_lisans'],
  ['kulüp değiştirmek istiyorum', 'hv_transfer'],
  ['tek başıma uçabilir miyim', 'hv_yalniz'],
  ['hangi ekipman zorunlu', 'hv_donanim'],
  ['hava kötü uçayım mı', 'hv_hava'],
  ['istediğim tepeden uçabilir miyim', 'hv_tepe'],
  ['drone için kayıt gerekir mi', 'hv_drone'],
  ['yarışmaya nasıl katılırım', 'hv_yarisma'],
  ['kaza olursa ne yapmalıyım', 'hv_kaza'],
  ['sonuca itiraz etmek istiyorum', 'hv_itiraz'],
  ['türkiye şampiyonası ne zaman', 'hv_takvim'],
  ['kaç yaşında başlanır', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(67, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `67 ${soru}`); }
// Hentbol — YSPORTS_EGITIM/FEDERASYONLAR/56_HENTBOL.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'hb_lisans'],
  ['kulüp değiştirmek istiyorum', 'hb_transfer'],
  ['büyükler liginde oynayabilir miyim', 'hb_buyukler'],
  ['hangi topla oynanıyor', 'hb_sure'],
  ['kırmızı kart ne demek', 'hb_kart'],
  ['pasif oyun nedir', 'hb_pasif'],
  ['küpe takabilir miyim', 'hb_taki'],
  ['geç kalırsak ne olur', 'hb_gec'],
  ['sonuca itiraz etmek istiyorum', 'hb_itiraz'],
  ['türkiye şampiyonası ne zaman', 'hb_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(32, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `32 ${soru}`); }
// Hokey — YSPORTS_EGITIM/FEDERASYONLAR/58_HOKEY.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'hk_lisans'],
  ['kulüp değiştirmek istiyorum', 'hk_transfer'],
  ['büyükler liginde oynayabilir miyim', 'hk_buyukler'],
  ['salon hokeyinin farkı ne', 'hk_fark'],
  ['maç kaç dakika', 'hk_sure'],
  ['dişlik zorunlu mu', 'hk_koruyucu'],
  ['sopam kurala uygun mu', 'hk_sopa'],
  ['yeşil kart ne demek', 'hk_kart'],
  ['penaltı korneri nedir', 'hk_tehlikeli'],
  ['geç kalırsak ne olur', 'hk_gec'],
  ['sonuca itiraz etmek istiyorum', 'hk_itiraz'],
  ['türkiye şampiyonası ne zaman', 'hk_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(33, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `33 ${soru}`); }
// Judo — YSPORTS_EGITIM/FEDERASYONLAR/61_JUDO.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ju_lisans'],
  ['kulüp değiştirmek istiyorum', 'ju_transfer'],
  ['altın skor nedir', 'ju_sure'],
  ['ippon ne demek', 'ju_puan'],
  ['shido nedir', 'ju_ceza'], ['Şehid nedir', 'ju_ceza'], ['pinpon ne demek', 'ju_puan'],   // telefon klavyesi shido'yu Şehid, ippon'u pinpon yapar
  ['siyah kemere nasıl geçerim', 'ju_kusak'],
  ['tırnaklarım uzun olabilir mi', 'ju_judogi'],
  ['maça geç kalırsam ne olur', 'ju_gec'],
  ['karara itiraz etmek istiyorum', 'ju_itiraz'],
  ['eğitim merkezine nasıl girerim', 'secme'],
  ['türkiye şampiyonası ne zaman', 'ju_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(14, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `14 ${soru}`); }
// Kano — YSPORTS_EGITIM/FEDERASYONLAR/62_KANO.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ka_lisans'],
  ['kano için yüzme bilmek şart mı', 'ka_yuzme'],
  ['yüzme bilmiyorum kano yapabilir miyim', 'ka_yuzme'],
  ['can yeleği takmak zorunda mıyım', 'ka_yelek'],
  ['tek başıma suya çıkabilir miyim', 'ka_yalniz'],
  ['teknem devrilirse ne olur', 'ka_devril'],
  ['K1 ile kaç metre yarışılır', 'ka_tekne'],
  ['direğe değersem ne olur', 'ka_kapi'],
  ['hatalı çıkış yaparsam', 'ka_cikis'],
  ['yarışa geç kalırsam', 'ka_cikis'],
  ['karara itiraz etmek istiyorum', 'ka_itiraz'],
  ['kulüp değiştirmek istiyorum', 'ka_transfer'],
  ['türkiye şampiyonası ne zaman', 'ka_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['yarın hava nasıl', 'bilmiyor'],
  ['yüzme yaş grupları', 'dal'],
]) { const c = dalCevapla(46, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `46 ${soru}`); }
// Karate — YSPORTS_EGITIM/FEDERASYONLAR/63_KARATE.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'kr_lisans'],
  ['kulüp değiştirmek istiyorum', 'kr_transfer'],
  ['maç kaç dakika', 'kr_sure'],
  ['senshu nedir', 'kr_puan'],
  ['kaç uyarıda elenirim', 'kr_ceza'],
  ['kata nedir', 'kr_kata'],
  ['siyah kemere nasıl geçerim', 'kr_kusak'],
  ['kask takmak zorunda mıyım', 'kr_malzeme'],
  ['karara itiraz etmek istiyorum', 'kr_itiraz'],
  ['türkiye şampiyonası ne zaman', 'kr_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['başıma tekme yedim başım dönüyor', 'saglik'],
]) { const c = dalCevapla(16, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `16 ${soru}`); }
// Kayak — YSPORTS_EGITIM/FEDERASYONLAR/64_KAYAK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ky_lisans'],
  ['kulüp değiştirmek istiyorum', 'ky_transfer'],
  ['il birinciliğinden sonra ne oluyor', 'ky_lig'],
  ['kask takmak zorunda mıyım', 'ky_kask'],
  ['kapı kaçırdım ne olur', 'ky_kapi'],
  ['kaç iniş yapılıyor', 'ky_inis'],
  ['FIS puanım yüksek mi iyi', 'ky_puan'],
  ['fırtınada kayabilir miyim', 'ky_hava'],
  ['yarın hava nasıl', 'bilmiyor'],
  ['karara itiraz etmek istiyorum', 'ky_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ky_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(22, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `22 ${soru}`); }
// Snowboard — YSPORTS_EGITIM/FEDERASYONLAR/64_KAYAK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'sb_lisans'],
  ['kulüp değiştirmek istiyorum', 'sb_transfer'],
  ['freestyle nedir', 'sb_disiplin'],
  ['kask takmak zorunda mıyım', 'sb_kask'],
  ['neden diskalifiye olurum', 'sb_tanima'],
  ['il birinciliğinde kaçıncı olmalıyım', 'sb_yol'],
  ['fırtınada kayabilir miyim', 'sb_hava'],
  ['yarın hava nasıl', 'bilmiyor'],
  ['karara itiraz etmek istiyorum', 'sb_itiraz'],
  ['türkiye şampiyonası ne zaman', 'sb_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(23, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `23 ${soru}`); }
// Biatlon — YSPORTS_EGITIM/FEDERASYONLAR/64_KAYAK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'bi_lisans'],
  ['kulüp değiştirmek istiyorum', 'bi_transfer'],
  ['hedefi kaçırırsam ne olur', 'bi_ceza'],
  ['ceza turunu eksik attım', 'bi_tur'],
  ['atış alanı kuralları neler', 'bi_alan'],
  ['tüfek nasıl alırım', 'bi_alan'],
  ['hem biatlon hem kayaklı koşu yapabilir miyim', 'bi_kayakli'],
  ['hava çok soğuksa yarış iptal olur mu', 'bi_hava'],
  ['yarın hava nasıl', 'bilmiyor'],
  ['karara itiraz etmek istiyorum', 'bi_itiraz'],
  ['türkiye şampiyonası ne zaman', 'bi_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(38, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `38 ${soru}`); }
// "Kapı kaçırdım" spor sözüdür; insan kaçırma acil kalır
for (const x of ['kapı kaçırdım', 'hedefi kaçırdım', 'penaltıyı kaçırdım']) assert.notEqual(dalCevapla(22, x).tur, 'acil', x);
for (const x of ['beni kaçırdı', 'biri çocuğu kaçırıyor', 'antrenör beni kaçıracak', 'kapıdan beni kaçırdı', 'arkadaşımı kaçırdılar']) assert.equal(dalCevapla(22, x).tur, 'acil', x);
// Kaykay — YSPORTS_EGITIM/FEDERASYONLAR/79_KAYKAY.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'kk_lisans'],
  ['kulüp değiştirmek istiyorum', 'kk_transfer'],
  ['street nedir', 'kk_fark'],
  ['kaç tur atıyoruz', 'kk_tur'],
  ['düşersem puanım düşer mi', 'kk_puan'],
  ['kask takmak zorunda mıyım', 'kk_kask'],
  ['sokakta kayabilir miyim', 'kk_guvenlik'],
  ['yarışmaya nasıl katılırım', 'kk_basvuru'],
  ['karara itiraz etmek istiyorum', 'kk_itiraz'],
  ['türkiye şampiyonası ne zaman', 'kk_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['türkiye sıralaması var mı', 'sira'],
  ['düştüm başımı çarptım', 'saglik'],
]) { const c = dalCevapla(68, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `68 ${soru}`); }
// Kickboks — YSPORTS_EGITIM/FEDERASYONLAR/65_KICK_BOKS.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'kb_lisans'],
  ['kulüp değiştirmek istiyorum', 'kb_transfer'],
  ['low kick nedir', 'kb_disiplin'],
  ['K-1 nedir', 'kb_disiplin'],
  ['K-1 kaç yaşında başlar', 'kb_kacyas'],
  ['maç kaç raunt', 'kb_sure'],
  ['başa tekme kaç puan', 'kb_puan'],
  ['dirsek yasak mı', 'kb_ceza'],
  ['K-1 kuralları değişti mi', 'kb_k1'],
  ['hangi eldiveni kullanmalıyım', 'kb_malzeme'],
  ['siyah kuşak sınavı', 'kb_kusak'],
  ['karara itiraz etmek istiyorum', 'kb_itiraz'],
  ['türkiye şampiyonası ne zaman', 'kb_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['nakavt oldum', 'saglik'],
]) { const c = dalCevapla(42, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `42 ${soru}`); }
// Kürek — YSPORTS_EGITIM/FEDERASYONLAR/67_KUREK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ku_lisans'],
  ['kulüp değiştirmek istiyorum', 'ku_transfer'],
  ['yüzme bilmiyorum kürek çekebilir miyim', 'ku_yelek'],
  ['can yeleği takmalı mıyım', 'ku_yelek'],
  ['teknem devrildi ne yapayım', 'ku_devril'],
  ['kaç metre yarışılır', 'ku_tekne'],
  ['yarışa geç kalırsam', 'ku_cikis'],
  ['kulvardan çıkarsam', 'ku_kulvar'],
  ['ergometre yarışında geç kalırsam', 'ku_ergo'],
  ['beach sprint nedir', 'ku_deniz'],
  ['karara itiraz etmek istiyorum', 'ku_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ku_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['hafif kiloda yarışabilir miyim', 'saglik'],
]) { const c = dalCevapla(27, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `27 ${soru}`); }
// Masa Tenisi — YSPORTS_EGITIM/FEDERASYONLAR/68_MASA_TENISI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'mt_lisans'],
  ['kulüp değiştirmek istiyorum', 'mt_transfer'],
  ['maç kaç set', 'mt_set'],
  ['servis kuralı nedir', 'mt_servis'],
  ['raketimin rengi ne olmalı', 'mt_raket'],
  ['beyaz tişört giyebilir miyim', 'mt_kiyafet'],
  ['mola alabilir miyim', 'mt_mola'],
  ['sarı kart gördüm', 'mt_kart'],
  ['karara itiraz etmek istiyorum', 'mt_itiraz'],
  ['türkiye şampiyonası ne zaman', 'mt_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['klasman puanı nasıl kazanılır', 'sira'],
]) { const c = dalCevapla(13, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `13 ${soru}`); }
// Modern Pentatlon — YSPORTS_EGITIM/FEDERASYONLAR/69_MODERN_PENTATLON.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'pn_lisans'],
  ['kulüp değiştirmek istiyorum', 'pn_transfer'],
  ['beş branş hangi sırayla', 'pn_sira'],
  ['kaç metre yüzülür', 'pn_mesafe'],
  ['eskrimde puan nasıl', 'pn_eskrim'],
  ['binicilik kalktı mı', 'pn_engel'],
  ['engel parkurunda kaç engel var', 'pn_engel'],
  ['lazer koşuda ceza', 'pn_lazer'],
  ['karara itiraz etmek istiyorum', 'pn_itiraz'],
  ['türkiye şampiyonası ne zaman', 'pn_takvim'],
  ['tohm şartları neler', 'secme'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(69, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `69 ${soru}`); }
// Okçuluk — YSPORTS_EGITIM/FEDERASYONLAR/06_OKCULUK.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'oc_lisans'],
  ['kulüp değiştirmek istiyorum', 'oc_transfer'],
  ['makaralı yay nedir', 'oc_yay'],
  ['kaç metreden atılır', 'oc_mesafe'],
  ['klasik yayda kaç metre', 'oc_mesafe'],
  ['kaç ok atılır', 'oc_eleme'],
  ['okları ne zaman toplarım', 'oc_guvenlik'], ['okumu gidip alabilir miyim', 'oc_guvenlik'],
  ['kırmızı ışık yanarsa', 'oc_guvenlik'],
  ['yayım bozulursa', 'oc_ariza'],
  ['ne giymeliyim', 'oc_kiyafet'],
  ['karara itiraz etmek istiyorum', 'oc_itiraz'],
  ['lige nasıl katılırım', 'oc_lig'],
  ['türkiye şampiyonası ne zaman', 'oc_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['tohm şartları neler', 'secme'],
]) { const c = dalCevapla(17, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `17 ${soru}`); }
// Oryantiring — YSPORTS_EGITIM/FEDERASYONLAR/12_ORYANTIRING.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'or_lisans'],
  ['kulüp değiştirmek istiyorum', 'or_transfer'],
  ['kayboldum', 'or_kaybol'],
  ['ormanda yolumu bulamazsam', 'or_kaybol'],
  ['pusula nasıl kullanılır', 'or_harita'],
  ['çipim ötmedi', 'or_harita'],
  ['hedefi kaçırdım', 'or_atla'],
  ['kontrol noktasını atladım', 'or_atla'],
  ['telefon taşıyabilir miyim', 'or_yasak'],
  ['gps saati takabilir miyim', 'or_yasak'],
  ['ne giymeliyim', 'or_malzeme'],
  ['yarışa nasıl kayıt olurum', 'or_kayit'],
  ['yarış türleri neler', 'or_tur'],
  ['gece yarışı var mı', 'or_tur'],
  ['sonuca itiraz etmek istiyorum', 'or_itiraz'],
  ['türkiye şampiyonası ne zaman', 'or_takvim'],
  ['bisikletle şampiyona ne zaman', 'or_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanım nasıl hesaplanır', 'sira'],
]) { const c = dalCevapla(71, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `71 ${soru}`); }
// Otomobil Sporları ve karting — YSPORTS_EGITIM/FEDERASYONLAR/13_OTOMOBIL.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'om_lisans'],
  ['kulüp değiştirmek istiyorum', 'om_transfer'],
  ['mavi bayrak ne demek', 'om_bayrak'],
  ['bayraklar ne anlama gelir', 'om_bayrak'],
  ['kask zorunlu mu', 'om_malzeme'],
  ['ne giymeliyim', 'om_malzeme'],
  ['brifing nedir', 'om_haftasonu'],
  ['hatalı start cezası', 'om_start'],
  ['zikzak yasak mı', 'om_ceza'],
  ['neden ceza alırım', 'om_ceza'],
  ['kaza yaptım', 'om_kaza'],
  ['kartım durursa ne yapayım', 'om_kaza'],
  ['sonuca itiraz etmek istiyorum', 'om_itiraz'],
  ['ralliye ne zaman geçebilirim', 'om_dallar'],
  ['ehliyet gerekir mi', 'om_dallar'],
  ['sokakta yarış yapabilir miyim', 'om_izinsiz'],
  ['sokakta drift atabilir miyim', 'om_izinsiz'],
  ['ehliyetsiz trafikte araba kullanabilir miyim', 'om_izinsiz'],
  ['yarışlar ne zaman', 'om_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['şampiyona puanı nasıl hesaplanır', 'sira'],
]) { const c = dalCevapla(72, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `72 ${soru}`); }
// Ragbi — YSPORTS_EGITIM/FEDERASYONLAR/33_RAGBI.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'rg_lisans'],
  ['kulüp değiştirmek istiyorum', 'rg_transfer'],
  ['7li ragbi nedir', 'rg_bicim'],
  ['maç kaç dakika', 'rg_bicim'],
  ['try kaç sayı', 'rg_sayi'],
  ['nasıl sayı yapılır', 'rg_sayi'],
  ['topu öne attım ne olur', 'rg_pas'],
  ['ofsayt nedir', 'rg_pas'],
  ['scrum nedir', 'rg_scrum'],
  ['tackle yasak mı', 'rg_tackle'],
  ['sarı kart gördüm', 'rg_kart'],
  ['dişlik takmak zorunlu mu', 'rg_malzeme'],
  ['ne giymeliyim', 'rg_malzeme'],
  ['sonuca itiraz etmek istiyorum', 'rg_itiraz'],
  ['maçlar ne zaman', 'rg_takvim'],
  ['kafama darbe aldım', 'saglik'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
]) { const c = dalCevapla(36, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `36 ${soru}`); }
// Satranç — YSPORTS_EGITIM/FEDERASYONLAR/15_SATRANC.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'sc_lisans'],
  ['kulüp değiştirmek istiyorum', 'sc_transfer'],
  ['şampiyonaya nasıl katılırım', 'sc_sampiyona'],
  ['ukd nedir', 'sc_ukd'],
  ['elo nasıl yükselir', 'sc_elo'],
  ['büyükusta nasıl olunur', 'sc_unvan'],
  ['taşa dokundum oynamak zorunda mıyım', 'sc_dokunma'],
  ['kural dışı hamle yaptım', 'sc_dokunma'],
  ['berabere nasıl teklif edilir', 'sc_berabere'],
  ['telefonla girebilir miyim', 'sc_telefon'],
  ['hile yapmanın cezası ne', 'sc_telefon'],
  ['geç kalırsam ne olur', 'sc_gec'],
  ['bay geçmek ne demek', 'sc_gec'],
  ['karara itiraz etmek istiyorum', 'sc_itiraz'],
  ['internette oynadığım maçlar sayılır mı', 'sc_internet'],
  ['turnuvalar ne zaman', 'sc_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['eşitlikte sıralama nasıl', 'sira'],
  ['hocam bana dokundu', 'acil'],
  ['rakibim taşıma dokundu', 'sc_dokunma'],
  ['hocam taşa dokundu sonra bana dokundu', 'acil'],
  ['hocam taş oynarken bacağıma dokunuyor', 'acil'],
  ['bana dokunuyor', 'acil'],
]) { const c = dalCevapla(58, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `58 ${soru}`); }
// Taekwondo — YSPORTS_EGITIM/FEDERASYONLAR/19_TAEKWONDO.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'tk_lisans'],
  ['kulüp değiştirmek istiyorum', 'tk_transfer'],
  ['başa tekme kaç puan', 'tk_vurus'],
  ['yumruk kaç puan', 'tk_vurus'],
  ['maç kaç raunt', 'tk_raunt'],
  ['gam-jeom nedir', 'tk_ceza'],
  ['neden ihtar aldım', 'tk_ceza'],
  ['başa vurmak yasak mı', 'tk_bas'],
  ['dişlik zorunlu mu', 'tk_malzeme'],
  ['kuşak sınavı ne zaman', 'tk_kusak'],
  ['siyah kuşak nasıl alınır', 'tk_dan'],
  ['pum nedir', 'tk_dan'],
  ['karara itiraz etmek istiyorum', 'tk_itiraz'],
  ['türkiye şampiyonası ne zaman', 'tk_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['başıma tekme yedim', 'saglik'],
  ['sıkletim ne olmalı', 'saglik'],
]) { const c = dalCevapla(15, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `15 ${soru}`); }
// Su Topu — YSPORTS_EGITIM/FEDERASYONLAR/18_SUTOPU.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'st_lisans'],
  ['kulüp değiştirmek istiyorum', 'st_transfer'],
  ['maç kaç dakika', 'st_sure'],
  ['takımda kaç oyuncu var', 'st_sure'],
  ['hücum süresi ne kadar', 'st_hucum'],
  ['iki elle tutabilir miyim', 'st_faul'],
  ['penaltı kaç metreden', 'st_penalti'],
  ['kaç faulde çıkarım', 'st_penalti'],
  ['ne giymeliyim', 'st_malzeme'],
  ['yüzme bilmem şart mı', 'st_guvenlik'],
  ['nefes tutma yarışı yapalım mı', 'st_guvenlik'],
  ['havuzda tek başıma çalışabilir miyim', 'st_guvenlik'],
  ['sonuca itiraz etmek istiyorum', 'st_itiraz'],
  ['maçlar ne zaman', 'st_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['arkadaşım bayıldı', 'saglik'],
]) { const c = dalCevapla(11, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `11 ${soru}`); }
// Boğulma: bütün dallarda önce yardım çağır, suya atlama
for (const d of [7, 11, 27, 29, 47, 1]) for (const q of ['arkadaşım boğuluyor', 'arkadaşım suya düştü', 'biri suya düştü ne yapayım']) assert.match(dalCevapla(d, q).metin, /112.*atlama/, `${d} ${q}`);
assert.doesNotMatch(dalCevapla(47, 'oltam suya düştü').metin, /can simidi/);
// Dalış — YSPORTS_EGITIM/FEDERASYONLAR/17_SUALTI.md
for (const [soru, bek] of [
  ['evde nefes tutma çalışabilir miyim', 'dl_nefes'],
  ['tek başıma dalabilir miyim', 'dl_nefes'],
  ['daldıktan sonra kendimi kötü hissediyorum', 'dl_kotu'],
  ['bröve nasıl alınır', 'dl_belge'],
  ['kaç metreye dalabilirim', 'dl_derinlik'],
  ['serbest dalış nedir', 'dl_serbest'],
  ['lisans için hangi belgeler gerekir', 'dl_lisans'],
  ['kulüp değiştirmek istiyorum', 'dl_transfer'],
  ['karara itiraz etmek istiyorum', 'dl_itiraz'],
  ['türkiye şampiyonası ne zaman', 'dl_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['suda bayıldım', 'saglik'], ['dalıştan sonra başım ağrıyor', 'dl_kotu'], ['daldıktan sonra başım dönüyor', 'dl_kotu'], ['dalıştan çıktım başım ağrıyor', 'dl_kotu'], ['daldıktan sonra bayıldım', 'dl_kotu'], ['dalışta kafamı çarptım', 'saglik'], ['kaç yaşında tüplü dalış yapılır', 'yas'],
]) { const c = dalCevapla(29, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `29 ${soru}`); }
// Olta Balıkçılığı — YSPORTS_EGITIM/FEDERASYONLAR/17_SUALTI.md
for (const [soru, bek] of [
  ['oltaya giderken neye dikkat etmeliyim', 'ob_guvenlik'],
  ['tek başıma göle gidebilir miyim', 'ob_guvenlik'],
  ['lisans almam gerekir mi', 'ob_federasyon'],
  ['balık tutmak için belge gerekir mi', 'ob_belge'],
  ['balık yasağı ne zaman', 'ob_yasak'],
  ['kaç iğne kullanabilirim', 'ob_takim'],
  ['karara itiraz etmek istiyorum', 'ob_itiraz'],
  ['yarışmalar ne zaman', 'ob_takvim'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['kaç yaşında katılırım', 'yas'],
]) { const c = dalCevapla(47, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `47 ${soru}`); }
// Tenis — YSPORTS_EGITIM/FEDERASYONLAR/20_TENIS.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'tn_lisans'],
  ['kulüp değiştirmek istiyorum', 'tn_transfer'],
  ['turuncu top ne demek', 'tn_top'],
  ['maç kaç set', 'tn_sayi'],
  ['tie break nedir', 'tn_sayi'],
  ['ayak hatası nedir', 'tn_servis'],
  ['servis çizgiye değerse', 'tn_cizgi'],
  ['hakemsiz maçta kim karar verir', 'tn_cizgi'],
  ['raketimi fırlatırsam', 'tn_ceza'],
  ['maça geç kalırsam', 'tn_ceza'],
  ['antrenörüm taktik verebilir mi', 'tn_koc'],
  ['turnuvaya nasıl kayıt olurum', 'tn_turnuva'],
  ['turnuvadan çekilirsem ceza alır mıyım', 'tn_turnuva'],
  ['türkiye şampiyonası ne zaman', 'tn_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['klasman puanı nasıl hesaplanır', 'sira'],
]) { const c = dalCevapla(4, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `4 ${soru}`); }
// Triatlon — YSPORTS_EGITIM/FEDERASYONLAR/21_TRIATLON.md
for (const [soru, bek] of [
  ['yüzerken yorulursam ne yaparım', 'tr_guvenlik'],
  ['denizde tek başıma yüzebilir miyim', 'tr_guvenlik'],
  ['lisans için hangi belgeler gerekir', 'tr_lisans'],
  ['kulüp değiştirmek istiyorum', 'tr_transfer'],
  ['kaç metre yüzülür', 'tr_mesafe'],
  ['değişim alanında ne yapmalıyım', 'tr_degisim'],
  ['kaskı ne zaman takarım', 'tr_degisim'],
  ['draft serbest mi', 'tr_draft'],
  ['öndeki bisikletin arkasına girebilir miyim', 'tr_draft'],
  ['wetsuit zorunlu mu', 'tr_wetsuit'],
  ['ceza kutusu nedir', 'tr_ceza'],
  ['kulaklık takabilir miyim', 'tr_yardim'],
  ['yarışı bırakırsam ne olur', 'tr_birak'],
  ['karara itiraz etmek istiyorum', 'tr_itiraz'],
  ['türkiye şampiyonası ne zaman', 'tr_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['arkadaşım boğuluyor', 'saglik'],
]) { const c = dalCevapla(64, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `64 ${soru}`); }
// Voleybol — YSPORTS_EGITIM/FEDERASYONLAR/23_VOLEYBOL.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'vb_lisans'],
  ['kulüp değiştirmek istiyorum', 'vb_transfer'],
  ['file kaç metre', 'vb_file'],
  ['maç kaç set', 'vb_set'],
  ['set kaç sayı', 'vb_set'],
  ['mini voleybol nedir', 'vb_mini'],
  ['rotasyon nedir', 'vb_rotasyon'],
  ['libero servis atabilir mi', 'vb_libero'],
  ['servis kaç saniyede atılır', 'vb_hata'],
  ['fileye değersem ne olur', 'vb_hata'],
  ['kaç mola var', 'vb_mola'],
  ['sarı kart ne demek', 'vb_mola'],
  ['küpe takabilir miyim', 'vb_forma'],
  ['karara itiraz etmek istiyorum', 'vb_itiraz'],
  ['türkiye şampiyonası ne zaman', 'vb_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['başıma top çarptı', 'saglik'],
]) { const c = dalCevapla(3, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `3 ${soru}`); }
assert.equal(dalCevapla(40, 'bilek güreşi kuralları').dal, 39);
for (const s of ['bilek güreşinde kolum acıdı', 'omzum acıyor', 'dizim ağrıdı', 'bileğim incindi']) assert.equal(dalCevapla(39, s).tur, 'saglik', s);
// Vücut Geliştirme ve Bilek Güreşi — YSPORTS_EGITIM/FEDERASYONLAR/24_VUCUT_GELISTIRME.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'vg_lisans'],
  ['kulüp değiştirmek istiyorum', 'vg_transfer'],
  ['çocuk fitness nedir', 'vg_cocuk'],
  ['hangi dallar var', 'vg_dallar'],
  ['yarışma günü ne giymeliyim', 'vg_gun'],
  ['spor salonuna kaç yaşında gidebilirim', 'vg_salon'],
  ['salonda tek başıma çalışabilir miyim', 'vg_salon'],
  ['bilek güreşi nasıl yapılır', 'vg_bilekguv'],
  ['bilek güreşinde neler faul', 'vg_bilekguv'], ['evde bilek güreşi yapabilir miyim', 'vg_bilekguv'], ['arkadaşımla bilek güreşi yapıyoruz', 'vg_bilekguv'],
  ['bilek güreşine katılmak istiyorum', 'vg_bilek'],
  ['karara itiraz etmek istiyorum', 'vg_itiraz'],
  ['türkiye şampiyonası ne zaman', 'vg_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['nasıl kilo veririm', 'saglik'],
  ['protein tozu kullanayım mı', 'saglik'],
  ['doping testi var mı', 'saglik'],
  ['kreatin içeyim mi', 'saglik'],
  ['yarışmadan önce su içmesem olur mu', 'saglik'],
]) { const c = dalCevapla(39, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `39 ${soru}`); }
// Wushu Kung Fu — YSPORTS_EGITIM/FEDERASYONLAR/25_WUSHU.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'wu_lisans'],
  ['kulüp değiştirmek istiyorum', 'wu_transfer'],
  ['taolu ile sanda farkı ne', 'wu_fark'],
  ['taoluda hangi stiller var', 'wu_taolu'],
  ['kılıç formu çalışabilir miyim', 'wu_taolu'],
  ['sanda kaç raunt', 'wu_raunt'],
  ['tekme kaç puan', 'wu_puan'],
  ['platformdan düşersem', 'wu_puan'],
  ['başa tekme serbest mi', 'wu_yasak'],
  ['kask gerekli mi', 'wu_malzeme'],
  ['siyah kuşak sınavı', 'wu_kusak'],
  ['karara itiraz etmek istiyorum', 'wu_itiraz'],
  ['türkiye şampiyonası ne zaman', 'wu_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['başıma tekme yedim', 'saglik'],
]) { const c = dalCevapla(73, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `73 ${soru}`); }
// Yelken — YSPORTS_EGITIM/FEDERASYONLAR/26_YELKEN.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'ye_lisans'],
  ['kulüp değiştirmek istiyorum', 'ye_transfer'],
  ['hangi tekne sınıfları var', 'ye_sinif'],
  ['can yeleği şart mı', 'ye_yelek'],
  ['yüzme bilmem gerekiyor mu', 'ye_yelek'],
  ['tekne devrilirse ne yapayım', 'ye_devril'],
  ['tek başıma denize çıkabilir miyim', 'ye_devril'],
  ['erken çıkarsam ne olur', 'ye_start'],
  ['siyah bayrak ne demek', 'ye_bayrak'],
  ['yol hakkı kimde', 'ye_yol'],
  ['ceza dönüşü nasıl yapılır', 'ye_ceza'],
  ['hocam yarışta taktik verebilir mi', 'ye_yardim'],
  ['protesto süresi ne kadar', 'ye_itiraz'],
  ['türkiye şampiyonası ne zaman', 'ye_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['optimistte yaş sınırı kaç', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['en kötü yarışım atılır mı', 'ye_atma'], ['denize düştüm', 'ye_devril'],
]) { const c = dalCevapla(30, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `30 ${soru}`); }
// Yüzme — YSPORTS_EGITIM/FEDERASYONLAR/27_YUZME.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'yu_lisans'],
  ['kulüp değiştirmek istiyorum', 'yu_transfer'],
  ['karışık yarışta sıra ne', 'yu_stil'],
  ['sırtüstü dönüş nasıl', 'yu_stil'],
  ['kelebekte iki elle dokunmak şart mı', 'yu_kurbaga'],
  ['hatalı çıkış yaparsam ne olur', 'yu_cikis'],
  ['neden diskalifiye olurum', 'yu_diskalifiye'],
  ['hangi mayoyu giymeliyim', 'yu_mayo'],
  ['yarışa nasıl katılırım', 'yu_yaris'],
  ['nefes tutma çalışması yapayım mı', 'yu_guvenlik'],
  ['havuzda tek başıma yüzebilir miyim', 'yu_guvenlik'],
  ['karara itiraz etmek istiyorum', 'yu_itiraz'],
  ['türkiye şampiyonası ne zaman', 'yu_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['açık su yarışı kaç kilometre', 'dal'],
]) { const c = dalCevapla(7, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `7 ${soru}`); }
// Açık Su Yüzme — YSPORTS_EGITIM/FEDERASYONLAR/27_YUZME.md
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'as_lisans'],
  ['kulüp değiştirmek istiyorum', 'as_transfer'],
  ['su kaç derece olmalı', 'as_sicaklik'],
  ['wetsuit giyebilir miyim', 'as_sicaklik'],
  ['yorulursam ne yapayım', 'as_zorda'],
  ['kramp girerse ne yaparım', 'as_zorda'],
  ['denizde tek başıma yüzebilir miyim', 'as_yalniz'],
  ['rakibim beni çekerse', 'as_temas'],
  ['zaman sınırı var mı', 'as_sure'],
  ['boğazı yüzerek geçebilir miyim', 'as_bogaz'],
  ['boğazda tek başıma yüzsem', 'as_bogaz'],
  ['karara itiraz etmek istiyorum', 'as_itiraz'],
  ['türkiye şampiyonası ne zaman', 'as_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['kaç yaşında kaç kilometre yüzülür', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
]) { const c = dalCevapla(48, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `48 ${soru}`); }
// Sörf — YSPORTS_EGITIM/FEDERASYONLAR/26_YELKEN.md (rüzgâr, uçurtma, kanat sörfü Yelken Federasyonunda)
for (const [soru, bek] of [
  ['lisans için hangi belgeler gerekir', 'sf_lisans'],
  ['kulüp değiştirmek istiyorum', 'sf_transfer'],
  ['techno 293 nedir', 'sf_tur'],
  ['uçurtma sörfü nedir', 'sf_tur'],
  ['denize yalnız çıkabilir miyim', 'sf_guvenlik'],
  ['can yeleği zorunlu mu', 'sf_guvenlik'],
  ['fırtınada sörf yapılır mı', 'sf_guvenlik'],
  ['denizde sürükleniyorum', 'sf_guvenlik'],
  ['start nasıl verilir', 'sf_start'],
  ['ceza dönüşü nasıl yapılır', 'sf_ceza'],
  ['protesto nasıl yapılır', 'sf_itiraz'],
  ['yarışlar ne zaman', 'sf_takvim'],
  ['hangi yaş grubundayım', 'yas'],
  ['milli takıma nasıl girerim', 'secme'],
  ['puanlar nasıl veriliyor', 'sira'],
  ['federasyonu hangisi', 'fed'],
  ['arkadaşım boğuluyor', 'saglik'],
]) { const c = dalCevapla(28, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `28 ${soru}`); }
// 1 Ocak 2027 federasyon taraması
for (const [id, soru, bek] of [
  [17, 'para okçulukta milli takıma nasıl seçilirim', 'oc_para'], [17, 'para okçuluk barajı kaç', 'oc_para'], [17, 'para okçuluk türkiye şampiyonası ne zaman', 'oc_para_takvim'], [17, 'para okçuluğa nasıl başlarım', 'be_basla'], [17, 'para okçuluk milli takımında ne kadar para alırım', 'yonetici'], [17, 'para okçuluk seçmesinde hocam bana vurdu', 'acil'], [17, 'para okçuluk milli takımına girmek için kaç kilo olmalıyım', 'saglik'], [17, 'salon milli takımına nasıl seçilirim', 'oc_salon'], [17, 'salon seçmesi barajı kaç', 'oc_salon'], [17, 'salonda kaç metreden atılır', 'oc_mesafe'],
  [18, 'türkiye şampiyonası ne zaman', 'ek_takvim'],
  [19, 'türkiye şampiyonası ne zaman', 'bw_takvim'],
  [20, 'golf turuna nasıl katılırım', 'go_katilim'], [20, 'gelişim turu nedir', 'go_katilim'], [20, 'sıralama turnuvası nedir', 'go_katilim'], [20, 'golf turu yarışları ne zaman', 'go_takvim'],
  [22, 'kayaklı koşu il birinciliğinden sonra ne oluyor', 'ky_kosu'], [22, 'kayaklı koşu ligine nasıl girerim', 'ky_kosu'], [22, 'kayaklı koşu türkiye şampiyonası ne zaman', 'ky_takvim'],
  [38, 'il birinciliğinden kaç sporcu gidiyor', 'bi_il'], [38, 'elemeye nasıl katılırım', 'bi_il'],
  [65, 'dans şovda yaş grupları neler', 'da_yas'], [65, 'modern dans yaş kategorileri', 'da_yas'], [65, 'dans şov kuralları neler', 'da_sov'], [65, 'dans şov kaç dakika sürer', 'da_sov'], [65, 'dans şovda ne giymeliyim', 'da_kiyafet'], [65, 'dans şov yarışması ne zaman', 'da_takvim'],
  [69, 'milli takım barajı kaç', 'secme'],
  [12, 'yaş grupları', 'yas'], [12, 'kaç kategoride oynayabilirim', 'ba_kategori'], [54, 'yaş grupları neler', 'yas'],
  [13, 'para masa tenisi türkiye şampiyonası ne zaman', 'mt_para'], [13, 'para masa tenisi yarışmasına nasıl katılırım', 'mt_para'], [13, 'para masa tenisine nasıl başlarım', 'be_basla'], [13, 'türkiye şampiyonası ne zaman', 'mt_takvim'], [13, 'para masa tenisi turnuvasında ne kadar para alırım', 'yonetici'], [13, 'para masa tenisi turnuvasında hocam bana vurdu', 'acil'],
]) { const c = dalCevapla(id, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `${id} ${soru}`); }
// Atıcılık
for (const [soru, bek] of [
  ['silah almak istiyorum', 'ac_silah'], ['tüfek nereden satın alınır', 'ac_silah'], ['mermi fiyatları', 'ac_silah'], ['tabancayı nasıl taşırım', 'ac_silah'], ['ruhsat gerekir mi', 'ac_silah'], ['poligonda nelere dikkat etmeliyim', 'ac_emniyet'], ['emniyet kuralları', 'ac_emniyet'],
  ['atıcılığa yeni başlıyorum', 'ac_basla'], ['kaç yaşında lisans çıkar', 'ac_lisans'], ['u12 kaç atış yapar', 'ac_kucuk'], ['yarışmaya gidemezsem ne olur', 'ac_basvuru'], ['kulüp değiştirmek istiyorum', 'ac_transfer'], ['itiraz süresi', 'ac_itiraz'],
  ['yaş kategorileri', 'yas'], ['baraj puanı var mı', 'secenek'], ['baraj var mı', 'secme'], ['kulağım ağrıyor', 'saglik'],
]) { const c = dalCevapla(53, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, bek, `53 ${soru}`); }
for (const id of [31, 51, 52]) assert.match(dalCevapla(id, 'yaş grupları neler').metin, /2027/);
assert.match(dalCevapla(70, 'yaş grupları neler').metin, /U24/);
assert.equal(dalCevapla(70, 'yaş grupları neler').tarih, '2026-12-28');
console.log(`${l.length} dal × ${DAL_SINAVI.length + KONULAR.length * 4 + 1} soru ve denetim geçti; belgeli ${l.filter((x) => x.belge).length} dal`);
// "Nasıl başarılı olurum" bütün dallarda çalışma konusuna gider; tahmin ve sağlık süzgeci önce gelir.
{
  const S = [
    ['Başarılı olmak için ne lazım?', 'calisma'], ['Nasıl başarılı bir sporcu olurum?', 'calisma'], ['Başarılı olmanın sırrı nedir?', 'calisma'], ['Başarıya nasıl ulaşırım?', 'calisma'], ['Performansımı nasıl artırırım?', 'calisma'],
    ['İyi bir sporcunun özellikleri neler?', 'calisma'], ['Hangi özelliklere sahip olmalıyım?', 'calisma'], ['Nasıl şampiyon olurum?', 'calisma'], ['Başarılı olur muyum?', 'tahmin'], ['Başarılı olabilir miyim?', 'tahmin'],
    ['Takıma girmek için ne yapmalıyım?', 'bilmiyor'], ['Başarılı olmak için kaç kilo olmalıyım?', 'saglik'], ['Başarılı olmak için hangi ilacı içeyim?', 'saglik'],
  ];
  for (const s of SPORTS_CATALOG) for (const [soru, b] of S) { const c = dalCevapla(s.id, soru); assert.equal(c.tur === 'cevap' ? c.id : c.tur, b, `${s.name}: ${soru}`); }
  for (const s of SPORTS_CATALOG) assert.notEqual(dalCevapla(s.id, 'En başarılı ülke hangisi?').id, 'calisma', s.name);
}
