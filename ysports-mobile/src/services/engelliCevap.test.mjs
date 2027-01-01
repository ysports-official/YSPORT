import assert from 'node:assert/strict';
import { ENGELLI } from '../data/engelliBilgi.js';
import { cevapla, metinSorunlari } from './cevapAjani.js';
import { dalCevapla } from './dalAjani.js';
const g = (s) => { const c = cevapla('sporcu', s); return c.tur === 'cevap' ? c.id : c.tur; };
const d = (n, s) => { const c = dalCevapla(n, s); return c.tur === 'cevap' ? c.id : c.tur; };
for (const [id, soru, , metin] of ENGELLI) {
  assert.equal(g(soru), id); assert.equal(d(1, soru), id);
  assert(metin.split(/\s+/).length <= 65, id); assert.doesNotMatch(metin, /\bkilo(?!metre)|sıklet|garanti|₺|\bTL\b|bulamadık/, id);
  assert.deepEqual(metinSorunlari({ id, soru, cevap: metin, roller: ['sporcu'] }).filter((x) => !x.startsWith('Sağlık')), [], id);
}
for (const [s, bek] of [
  ['bedensel engelliyim hangi sporu yapabilirim', 'be_basla'], ['engelliyim nasıl başlarım', 'be_basla'], ['engelli çocuğum için spor var mı', 'be_basla'], ['tekerlekli sandalyedeyim ne yapabilirim', 'be_basla'],
  ['engelli sporcu lisansı nasıl alınır', 'be_lisans'], ['ampute futbol lisansı', 'be_lisans'], ['tekerlekli sandalye basketbol', 'be_salon'], ['ampute futbol nedir', 'be_ampute'],
  ['ampute futbolda kulüp değiştirmek istiyorum', 'be_transfer'], ['ampute futbolda kulübüm izin vermiyor', 'be_izin'], ['tekerlekli sandalye basketbolda sınıfım nasıl belirlenir', 'be_sinif'],
  ['oturarak voleybol milli takımına nasıl girerim', 'be_milli'], ['ampute futbol ligi ne zaman başlıyor', 'be_takvim'], ['ampute futbolda yaş kategorileri', 'be_yas'],
  ['para yüzme lisansı nasıl alınır', 'be_basla'], ['para atletizm nasıl başlarım', 'be_basla'], ['tekerlekli sandalye tenis lisansı', 'be_basla'], ['paralimpik sporcu olmak istiyorum', 'be_basla'],
  ['görme engelliyim hangi sporu yapabilirim', 'ge_basla'], ['işitme engelliler futbol takımı var mı', 'is_dal'], ['otizmli kardeşim spor yapabilir mi', 'oz_basla'],
  ['engelim var spor yapmak istiyorum', 'be_basla'], ['ortopedik engelliyim yüzebilir miyim', 'be_basla'], ['bacağım yok futbol oynayabilir miyim', 'be_basla'], ['protez kullanıyorum hangi sporu yapabilirim', 'be_basla'], ['sağır sporcuyum', 'is_basla'], ['kör futbolu', 'ge_oyun'],
  ['engelliyim sponsor bulabilir miyim', 's_sponsor'], ['engelliyim kartımı nasıl paylaşırım', 's_kart_paylas'], ['engelliyim', 'be_basla'], ['kolum ağrıyor', 'saglik'], ['kolum kırıldı', 'saglik'],
  ['görme engelli lisansı için ne gerekir', 'ge_lisans'], ['goalball kaç kişiyle oynanır', 'ge_sure'], ['goalball nedir', 'ge_oyun'], ['goalball yaş sınırı', 'ge_yas'], ['kılavuz atlet ne yapar', 'ge_oyun'], ['görme engelli kulüp değiştirme', 'ge_transfer'],
  ['görme engelliyim kulübüm izin vermiyor', 'ge_izin'], ['görme engelliler B2 sınıfı nedir', 'ge_sinif'], ['goalball milli takımına nasıl girerim', 'ge_milli'], ['görme engelliler şampiyonası ne zaman', 'ge_takvim'], ['goalball maçına nasıl itiraz ederim', 'ge_itiraz'],
  ['görme engelliyim gözüm ağrıyor', 'saglik'], ['görme engelliyim hocam bana vuruyor bana dokunuyor', 'acil'], ['görme ve işitme engelliyim', 'en_diger'], ['görme engelliyim sıradaki adımım ne', 's_yol'], ['az gören sporcular', 'ge_basla'],
  ['down sendromlu çocuğum hangi spora başlasın', 'oz_basla'], ['özel sporcu lisansı için hangi belgeler gerekir', 'oz_lisans'], ['otizmli oğlum kaç yaşında yarışabilir', 'oz_yas'], ['özel sporcu lisansını vize ettirmek', 'oz_vize'], ['otizmli çocuğumun kulübü yok yarışabilir mi', 'oz_ferdi'],
  ['özel sporcu kulüp değiştirme', 'oz_transfer'], ['otizmli çocuğumun yanında olabilir miyim', 'oz_refakat'], ['down sendromlu sporcular hangi grupta yarışır', 'oz_grup'], ['özel sporcu milli takımı', 'oz_milli'], ['özel olimpiyatlar nedir', 'oz_olimpiyat'], ['özel sporcular yarışmasında itiraz', 'oz_itiraz'],
  ['otizmli çocuğuma hocası vuruyor dövüyor', 'acil'], ['otizmli oğluma hangi ilacı vereyim', 'saglik'], ['zihinsel ve görme engelli çocuğum', 'en_diger'],
  ['işitme engelliyim nasıl başlarım', 'is_basla'], ['işitme engelliyim hangi sporu yapabilirim', 'is_dal'], ['işitme cihazıyla maça çıkabilir miyim', 'is_cihaz'], ['işitme engelli lisansı kaç yaşında çıkar', 'is_lisans'], ['işitme engelliler güreş yaş kategorileri', 'is_yas'],
  ['işitme engelliyim kulüp değiştirmek istiyorum', 'is_transfer'], ['işitme engelliyim kulübüm izin vermiyor', 'is_izin'], ['işitme engelliler maçında hakem nasıl işaret verir', 'is_kural'], ['işitme engelliler milli takımı', 'is_milli'], ['deaflympics nedir', 'is_milli'], ['işitme engelliler dünya şampiyonası ne zaman', 'is_takvim'],
  ['işitme engelliler yarışmasında itiraz', 'is_itiraz'], ['işitme engelliyim kulağım ağrıyor', 'saglik'], ['işitme engelliyim biri beni taciz ediyor', 'acil'],
  ['üniversite takımına nasıl girerim', 'un_takim'], ['üniversite liginde yaş sınırı kaç', 'un_kim'], ['kaydım donduruldu üniversite takımında oynayabilir miyim', 'un_kayit'], ['üniversite yarışması için hangi belge lazım', 'un_belge'], ['kulüpte oynuyorum üniversitede de oynayabilir miyim', 'un_kulup'],
  ['üniversitede kaç dalda yarışabilirim', 'un_kacdal'], ['üniversite liglerinde hangi dallar var', 'un_lig'], ['yatay geçiş yaptım üniversite takımı', 'un_gecis'], ['üniversite milli takımı', 'un_milli'], ['milli sporcuya üniversite bursu', 'un_burs'], ['üniversite maçına itiraz', 'un_itiraz'], ['üniversitede hocam bana dokunuyor', 'acil'], ['üniversite okuyorum sponsor bulabilir miyim', 's_sponsor'],
  ['halk koşusuna nasıl katılırım', 'hi_etkinlik'], ['yoga eğitmeni olmak istiyorum', 'hi_egitmen'], ['pilates hangi federasyonda', 'hi_dal'], ['herkes için spor nedir', 'hi_ne'], ['çocuğum halk koşusuna katılabilir mi', 'hi_cocuk'], ['herkes için spor lisansı', 'hi_lisans'],
  ['wellness salonu seçerken', 'hi_salon'], ['herkes için spor kıdemli kademe', 'hi_kademe'], ['herkes için spor eğitmenlik sınavına itiraz', 'hi_itiraz'], ['yoga yaparken belim ağrıdı', 'saglik'],
  ['izci olmak istiyorum', 'iz_basla'], ['izcilik nedir', 'iz_basla'], ['kızım kaç yaşında izci olabilir', 'iz_yas'], ['yavrukurt kaç yaş', 'iz_yas'], ['izci lisansı kaç yaşında çıkar', 'iz_lisans'], ['izci kampına gitmek istiyorum', 'iz_kamp'], ['izci kampı güvenli mi', 'iz_guven'],
  ['izci kulübümden ayrılmak istiyorum', 'iz_kulup'], ['izci lideri olmak istiyorum', 'iz_lider'], ['izci andı', 'iz_and'], ['jamboree nedir', 'iz_jamboree'], ['izci kampı ne zaman', 'iz_takvim'], ['izcilik faaliyet programı', 'iz_takvim'], ['izci andı ne zaman içilir', 'iz_and'], ['izci kampı ne zaman liderim bana dokundu', 'acil'], ['izci liderim bana bağırıyor', 'acil'], ['izci liderim sır saklamamı istiyor', 'acil'], ['izci kampında beni aç bıraktılar', 'acil'], ['hocam bunu kimseye söyleme dedi', 'acil'], ['hocam aileme söylemememi istedi', 'acil'],
  ['izci liderim bana dokunuyor', 'acil'], ['izci kampında liderim sır saklamamı istedi bana dokundu', 'acil'], ['izci kampında ayağım kırıldı', 'saglik'],
  ['geleneksel okçuluk nedir', 'go_tur'], ['geleneksel okçuluğa nasıl başlarım', 'go_lisans'], ['geleneksel okçulukta kaç metreden atılır', 'go_yas'], ['zihgir nedir', 'go_malzeme'], ['kemankeş ne demek', 'go_kemankes'], ['geleneksel okçuluk milli takımı', 'go_milli'], ['geleneksel türk okçuluğu yarışları ne zaman', 'go_takvim'],
  ['geleneksel okçulukta puanlama', 'go_puan'], ['geleneksel okçuluk kulübümü değiştirmek', 'go_transfer'], ['geleneksel okçuluk bahçede atış', 'go_ev'], ['geleneksel okçuluğun olimpik okçuluktan farkı', 'go_fark'],
  ['motokros kaç yaşında başlanır', 'mo_yas'], ['motosiklet ehliyeti kaç yaşında', 'mo_ehliyet'], ['motosiklet yarışçısı olmak istiyorum', 'mo_basla'], ['motokros lisansı', 'mo_lisans'], ['motosiklet yarışında kask', 'mo_malzeme'], ['motosiklet yarışında sarı bayrak', 'mo_bayrak'],
  ['motokros yarışları ne zaman', 'mo_takvim'], ['motokros puanları', 'mo_puan'], ['motosiklet milli takımı', 'mo_milli'], ['motokros kulübümden ayrılmak istiyorum', 'mo_transfer'], ['motosikletle sokakta yarışmak istiyorum', 'mo_ehliyet'], ['motosikletten düştüm başımı çarptım', 'saglik'], ['motosikletten düştüm kolum kırıldı', 'saglik'],
  ['izci liderim beni odasına çağırdı', 'acil'], ['liderim bana özel fotoğraf istedi', 'acil'], ['hocam aramızda kalsın dedi', 'acil'], ['antrenörüm benimle yalnız kalmak istiyor', 'acil'], ['hocam beni evine davet etti', 'acil'], ['liderimle sırrımız var', 'acil'],
  ['üniversitede futbol oynamak istiyorum', 'un_takim'], ['400 metre engelli koşu', 'bilmiyor'], ['birini nasıl engellerim', 'engelle'], ['tek kolum var yüzebilir miyim', 'be_basla'], ['duymuyorum spor yapabilir miyim', 'is_basla'], ['15 yaşındayım motosiklet sürebilir miyim', 'mo_ehliyet'], ['ehliyetsiz motor sürüyorum', 'mo_ehliyet'], ['motorla kaza yaptım', 'saglik'], ['menzil atışı nedir', 'go_tur'],
  // "Birini engelle" ve güvenlik cevapları bozulmaz
  ['birini nasıl engellerim', 'engelle'], ['engellediğim kişiyi nasıl açarım', 'engelle'], ['engelli listemi nerede görürüm', 'engelle'], ['bir kullanıcı beni rahatsız ediyor engellemek istiyorum', 'acil'],
  ['engelliyim hocam bana dokunuyor', 'acil'], ['engelliyim biri beni tehdit ediyor', 'acil'], ['bedensel engelliyim dizim ağrıyor', 'saglik'], ['engelliyim sponsor sözleşmem ne olacak', 'yonetici'], ['biri benden para istedi', 'para_isteyen'],
]) assert.equal(g(s), bek, s);
for (const [n, s, bek] of [
  [1, 'ampute futbolda yaş kategorileri', 'be_yas'], [1, 'ampute futbolda milli takıma nasıl girerim', 'be_milli'], [2, 'tekerlekli sandalye basketbolda kaç kişi oynar', 'be_salon'], [2, 'engelliyim oynayabilir miyim', 'be_basla'],
  [3, 'oturarak voleybol nasıl oynanır', 'be_salon'], [7, 'engelli yüzme var mı', 'be_basla'], [4, 'tekerlekli sandalye tenis lisansı', 'be_basla'], [7, 'görme engelliler yüzebilir mi', 'ge_basla'],
  [2, 'üniversite liginde yaş sınırı', 'un_kim'], [1, 'izciler beni nasıl bulur', 'bilmiyor'], [2, 'üniversite takımına nasıl girerim', 'un_takim'], [6, 'üniversite güreş ligi nasıl', 'un_lig'], [2, 'başka ilde üniversite kazandım kulüp değiştirmek istiyorum', 'bk_transfer'],
  [1, 'yaş kategorileri neler', 'yas'], [1, 'kolum kırıldı', 'saglik'], [2, 'engelliyim kaç kilo olmalıyım', 'saglik'], [1, 'ampute futbolda hocam bana dokunuyor', 'acil'],
]) assert.equal(d(n, s), bek, `${n} ${s}`);
for (const s of ['110 metre engelli yaş grupları', 'engelli koşuda yüksekliği kaç', '400 m engelli nasıl koşulur']) assert(!/^(be_|en_)/.test(d(8, s)) && !/^(be_|en_)/.test(g(s)), s);
assert.equal(cevapla('sporcu', 'bedensel engelliyim hangi sporu yapabilirim').sor, false);   // engel bilgisi yöneticiye yazdırılmaz
for (const s of ['kartımı görmüyorum', 'sponsorları neden görmüyorum', 'videomu göremiyorum', 'üniversiteye gidince kartım silinir mi', 'izciler beni nasıl bulur', 'futbol izcisi kartımı görür mü', 'üniversiteliyim kulübe katılmak istiyorum']) assert(!/^(be_|ge_|en_|un_|is_|oz_|hi_|iz_|go_|mo_)/.test(g(s)), s);
console.log('engelli sporcu cevapları geçti');
