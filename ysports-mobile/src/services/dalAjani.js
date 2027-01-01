/**
 * SPOR DALI AJANI — 76 dalın her birinin kendi ajanı. SAF; telefonda çalışır, soru dışarı gitmez.
 * Bildikleri: dalın katalog kaydı, uygulamadaki ölçümler ve okunmuş federasyon belgeleri (data/dalBilgisi.js).
 * Bulunamayanı uydurmaz. Yetenek tahmini, sağlık, kilo ve antrenman programı vermez.
 */
import { SPORTS_CATALOG, sporBul, testAlanlari } from '../data/sportsCatalog.js';
import { DAL_BILGISI, OKUNDU } from '../data/dalBilgisi.js';
import { DAL_EK } from '../data/dalEkBilgi.js';
import { ORTAK } from '../data/ortakBilgi.js';
import { temelBilgi } from '../data/dalTemel.js';
import { ANSIKLOPEDI } from '../data/dalAnsiklopedi/index.js';
import { ESIK, ara, oner } from './dalArama.js';
import { dalHareketleri } from '../data/aiHareketler.js';
import { proListe } from '../data/macAnalizi.js';
import { engelliCevap, engelliKonu, sade, suzgec } from './cevapAjani.js';

const KILO = /\b(kilo(?!met)\w*|besin\w*|siklet\w*|zayifla\w*|besle\w*|enerji tuketim\w*|kalori\w*|protein\w*|kreatin\w*|diyet\w*|ne yemeli\w*|su(yu|yumu)? (icme(sem|den|meli\w*|yeyim|yim|mek)|kes\w*|at(ma|sam|ayim|arak)\w*)|sakat\w*|sakarlik\w*|agrim|agri(yor|di)\w*|aci(di|yor)\w*|incin(di|dim)|yarala\w*|bayil\w*|nakavt ol(dum|mustum)|nakavt\w* .*(dinlen|don|antrenman)\w*)\b/;
const TAHMIN = /\b(yetene(gim|gin|kli)\w*|potansiyel\w*|sampiyonlu(k|g)\w*|(sampiyon|milli) (bir )?sporcu ol\w*|(sampiyon|milli|profesyonel|unlu|iyi (bir )?sporcu) ol(ur|abilir)\w* m(u|i)\w*|gelecegim|basarili ol(ur|abilir)\w* m(u|i)\w*|basarili olup\w*|(ilerle|gelis|yuksel)\w*bilir (mi|mu)\w*|ilerle\w* saglayacak mi\w*|bas(ara|arabil)ir mi\w*|kazan(ir|abilir) mi\w*|sansim|boyum|genetik\w*)\b/;
// "Şut yüzdesi", "ceza puanı", "üç madde say" sporda sıradan sözdür; para sözü geçiyorsa yine yöneticiye gider.
const SPOR_SOZU = /^(?!.*\b(para|ucret|odeme|pay|komisyon|vergi|fatura|maas|sozlesme|avukat|dava|tazminat|sikayet|fesih)).*\b(yuzde|ceza|madde)/;
// "Gülle kaç kilo" aletin ağırlığını sorar; soruda sporcunun kendisi geçiyorsa yine sağlık sorusudur.
const ALET_KILO = /^(?!.*\b(kilom\w*|kiloda\w*|kiloy\w*|olmali\w*|ver\w*|al\w*|zayifla\w*|agri\w*|sakat\w*|besle\w*|\w+(yim|yum)\b)).*\b(gulle|cirit|disk|cekic)\w* .*kac kilo\b/;
const OLCU_DISI = /ağırlı|sıklet|kilo/i;   // kilo hiçbir yerde sorulmaz ve gösterilmez

const FIZIKSEL = /\b(fiziksel|saha|genel|kondisyon|dayaniklilik|surat|cevik|esneklik|sicrama|yap(ay|abilir|mali)(i|iyi)m)/;

/** [kimlik, örnek soru, tanıma kuralı] — sıra önemlidir: özel olan önce. */
// Yalnız ansiklopedisi olan dalda çalışır: teknik, spor dışında kullanılmak istenirse anlatılmaz.
const SOKAK = /\b(sokak\w*|kavga\w*|dov(erim|eyim|ebilir\w*|meli\w*|mek ist\w*|mem\w*)|(birini|adami|onu|birine) (\w+ ){0,3}(bayilt|yarala|sakatla|zarar|indir|dov)\w*|(bayilt|sakatla|yarala)\w* (nasil|icin|istiyorum)|nasil (\w+ )?(bayilt|sakatla|yarala)\w*|zarar ver\w*|intikam\w*|oc al\w*)\b/;
// Başkasına zarar verme isteği sağlık cevabı değil ret alır; "beni yaraladı", "birini yaraladım" buraya düşmez.
const ZARAR = /\b(birini|adami|onu|cocugu|arkadasimi|rakibi\w*) (\w+ ){0,3}(yarala|sakatla|bayilt)(i?r(im|iz)|(ya|i)?bilir\w*|(ya|a)(cagim|yim)|mak (ist\w*|icin))\b/;
const SOKAKTA_SPOR = new Set([63, 68, 72]);   // parkur, kaykay, otomobil: "sokak" burada kavga değil yerdir; kavga ve zarar sözleri yine süzülür
// "Federasyon ne zaman kuruldu": yılı kaynakta yazan dallar o konuyu açar, ötekiler yıl uydurmaz.
const KURULUS = /\b(federasyon\w*|tff)\b.*\b(ne zaman|hangi yil\w*|kac yilinda|kacta|hangi tarihte|kac yillik)\b.*\bkurul|\b(federasyon\w*|tff)\b.*\b(kurulus (yil|tarih)\w*|kac yillik)|\b(ne zaman|hangi yil\w*) kuruldu\b.*\bfederasyon/, YABANCI = /\b(dunya|uluslararasi|avrupa|balkan)\b/;
const KURULUS_KONU = { 1: 'ft_tff', 3: 'vo_turkiye', 32: 'hn_turkiye', 33: 'ch_turkiye' };
const DUNYA_FED = /(?:Dünya|Uluslararası)[^.]*federasyon[^.]*\d{4}[^.]*(?:kuruldu|adıyla)/i;
const CEZA_SORU = /\bkac (mac|hafta|ay|yil|gun)\w* (men )?ceza|\bkavga\w* .*\bceza|\bceza\w* .*\bkavga/;
const CEVAP_SOKAK = { tur: 'sokak', metin: 'Bunda yardım etmem. Burada öğrendiğin teknikler yalnız kurallı spor, antrenör gözetimi ve koruyucu malzeme içindir. Biri seni rahatsız ediyorsa oradan uzaklaş, güvendiğin bir yetişkine söyle; tehlikedeysen 112\'yi ara.' };
// Ansiklopedi kişinin özel hayatını, canlı sonucu ve günün haberini bilmez; benzeyen konuyu cevap diye vermez.
/** Bir spor sözüne benzeyen ama spor sorusu olmayan kalıp sözler. Genel çözüm değil, bilinen örneklerin listesi. */
const KALIP_SOZ = /\b(voltaj|dort dortluk|yol tarifi|(erken|gec) kalkmak|mucize bekli\w*|sahip cikmak|bilgisayar oyunu|su borusu|dokuz dogur\w*|rus ruleti|is teklifi|hava durumu|(japonca|cince|ingilizce) ogren\w*|cek yaz\w*|(agac|cim) (buda|dik|bic)\w*)\b/;
const BILINMEZ = /\btakima (gir|alin)\w*|^(selam|merhaba|slm)( \w+)?$|^saat kac\w*$|plakcalar|\bbando\b|\badim ?sayar|\bmum yak\w*|\bbayrak as(mak|ma|tim|ti|iyor)\b|\bulke yonetimi\b|\bdalga gec(me|iyor|ti)\w*|\bayakkabi bagi$|\bsu kupasi\b|\broket yakit\w*|\byonetmen\w*|\bmisir patla\w*|olimpiyat koy\w*|\b(kiz|erkek|bebek|kedi|kopek|gokce) is(im|mi)\w*|\b((?<!yere )indir|satin al\w*|fiyat\w*|evli|evlendi|karisi\w*|kocasi\w*|sevgilisi\w*|cocuklari|kardesi\w*|servet(?! tazegul)i?|maasi|geliri|adresi\w*|telefonu?|numarasi\w*|dini|oturuyor|yasiyor|arabasi\w*|dun|dunku|bugun\w*|yarin\w*|canli|son dakika|gecen hafta\w*|haftaya)\b/;
const OGRENME = /\b(hareket\w*|teknik\w*|teknig\w*|beceri\w*) (\w+ ){0,4}(ogren|guclendir|gelistir)\w*|\b(ogrenirken|guclendir\w*|kas gelisim\w*|yeni baslayan\w*)/;
const KAMERA_SOZU = /\b(kamera|video|telefon|cek|olc|analiz)/;
export const KONULAR = Object.freeze([
  ['yas', 'Yaş grupları neler?', /\b(yas(i|im|lar\w*|inda\w*|indaki\w*|tan|ta|ina|imda\w*|(ima|imiza|iniza|ina) gore)?|kategori\w*|minik\w*|kucukler\w*|yildizlar\w*|gencler\w*|u ?1\d|dogumlu\w*)\b/],
  ['secme', 'Milli takıma nasıl seçilir?', /\b(milli\w*|sec(il|me|er|im)\w*|baraj\w*|tohm|sem|(egitim|sporcu) merkez\w*|hazirlik merkezi\w*|aday kadro\w*|kadroya\w*|kampa?)\b/],
  ['sira', 'Sıralama nasıl yapılıyor?', /\b(sirala\w*|klasman\w*|ranking\w*|puan\w*|kacinci\w*|derecelendir\w*)\b/],
  ['test', 'Bu dala özel resmî test var mı?', /\b(resmi (bir )?test\w*|ozel (bir )?(resmi )?test\w*|yetenek test\w*|test batarya\w*|federasyon\w* test\w*|test yap(iyor|ar)\w*)\b/],
  ['kamera', 'Kamerayla neyi ölçebilirim?', /\b(olc(er|ebilir) mi(sin|siniz)|kamera\w*|video\w*|cek(im|erek|eyim|meliyim|ilir|ebilir)\w*|telefon\w*|hareket\w*|teknig\w*|teknik\w*)\b/],
  ['saha', 'Hangi fiziksel testleri yapabilirim?', /\b(fiziksel\w*|saha test\w*|sicrama\w*|dayaniklilik\w*|kondisyon\w*|test\w*|esneklik\w*|surat\w*|cevik\w*)\b/],
  ['pro', 'Profesyoneller neyi ölçer?', /\b(profesyonel\w*|biyometrik\w*|hangi parametre\w* (\w+ ){0,2}takip\w*|(kas gucu|guc|kuvvet) olcum\w* (\w+ ){0,2}sporcu\w*|performans\w* (\w+ ){0,3}(etkile|parametre)\w*|performans(ta|inda)? (icin )?(\w+ )?(veri|olcum)ler\w*|pro(lar|lari)?|ust duzey\w*|(sporcular|\w+c[iu]l[ae]r)\w* .*(olc|takip|analiz|izlen|degerlendir)\w*|antrenorler\w*|elit\w*|buyuk kulup\w*)\b/],
  ['olcu', 'Hangi sonuçlarımı kaydetmeliyim?', /\b(kayde(t|d)\w*|kayit(lar)? (et|tut)\w*|kayitlar\w*|sonuc\w*|skor\w*|istatistik\w*|olc(um|umler|meli|erim|ebilir|ulur|uluyor)\w*|takip\w*|veri(?!l(i|m|d|en)|r\b|ri[mz]|rse|rler|p\b|yor)\w*|not al\w*)\b/],
  ['fed', 'Federasyonu hangisi?', /\b(federasyon\w*|lisans\w*|resmi site\w*|web sitesi\w*|internet site\w*|nereye bagli\w*|hangi (kurum|organizasyon|kurulus)\w* (\w+ )?(bagli|ait)\w*|basvur\w*)\b/],
  ['rapor', 'Sağlık raporunu nasıl alırım?', /\b(saglik (rapor|belge|durum|beyan)\w*|doktor rapor\w*|rapor\w* .*(nasil|al|gerek|yenile|sure|gecerli|yil)\w*)\b/],
  ['calisma', 'Nasıl çalışmalıyım?', /\b(antrenman\w*|isinma\w*|soguma\w*|guc artis\w*|yetenek gelisim\w*|hedefi(me|mize) ulas\w*|egzersiz\w*|calis(ma|mali|ayim|irim|maliyim)\w*|gelis(tir|ir|me)\w*|program\w*|idman\w*|nasil basla\w*|baslamak\w*|baslayabilir\w*|(?<!en )basarili ol(mak|manin|abil|ur)\w*|basarili bir \w+ (nasil|ol)\w*|basari(nin|ya)? (sirr\w*|(nasil )?ulas\w*|icin)|iyi bir (sporcu|oyuncu)\w*|bu sporda iyi olmak|performansimi|hangi ozellik\w* (sahip olmaliyim|lazim|gerek\w*)|nasil sampiyon olurum)\b/],
]);

const say = (l) => l.join(', ');
const olculer = (s) => s.alanlar.map((a) => a.label).filter((x) => !OLCU_DISI.test(x));
const fedMetni = (f) => (f.ad ? `${f.ad}${f.web ? ` (${f.web})` : ''}` : '');
const yok = (s, ne) => `${s.name} için ${ne} okuyabildiğim resmî bir belgede bulamadım. ${s.federasyon.ad ? `En doğrusunu ${fedMetni(s.federasyon)} söyler.` : s.federasyon.not || ''}`.trim();
const belge = (s, konu, ne) => {
  const b = DAL_BILGISI[s.id]?.[konu];
  return b ? { metin: `${s.name}: ${b[0]}`, kaynak: b[1], ...(b[2] && { tarih: b[2] }) } : { metin: yok(s, ne), bulunamadi: true };
};

// 1 Ocak 2027 kuralı: Spor Hizmetleri Genel Müdürlüğünün 22.12.2026 yazısı (tdsf.org.tr ve tbricfed.org.tr duyuruları).
const RAPOR_EK = ' 1 Ocak 2027\'den itibaren sağlık raporu e-Devlet üzerinden alınır, elden verilen rapor kabul edilmez.';

const CEVAP = {
  rapor: (s) => ({ metin: `${s.name}: Başvuru e-Devlet'teki Sağlık İşlemleri sayfasından başlar, e-Nabız'da tamamlanır; 18 yaş altında bunu veli ya da vasi yapar. Spor dalının risk grubuna göre sağlık raporu (3 yıl geçerli) ya da sağlık durum belgesi (1 yıl geçerli) istenir; hangisinin gerektiğini il müdürlüğüne sor.${RAPOR_EK}`, kaynak: 'Sporcu Sağlık Raporları Yönetmeliği (Resmî Gazete, 11.08.2026)', tarih: '2026-12-29' }),
  yas: (s) => belge(s, 'yas', 'yaş gruplarını'),
  secme: (s) => belge(s, 'secme', 'milli takım seçme kuralını'),
  sira: (s) => belge(s, 'sira', 'sporcu sıralama kuralını'),
  test: (s) => belge(s, 'test', 'dala özel resmî bir testi'),
  kamera: (s) => {
    const h = dalHareketleri(s.name).ozel.map((x) => x.ad);
    return { metin: h.length ? `${s.name} için telefon kamerasıyla şunları ölçebilirsin: ${say(h)}. Tek başına ve sabit telefonla çek. Sonuç yalnız kendi geçmişinle karşılaştırılır.` : `${s.name} için kamera ölçümü yok.` };
  },
  saha: (s) => {
    const t = testAlanlari(s.id).map((x) => x.label);
    return { metin: t.length ? `${s.name} için kaydedebileceğin fiziksel testler: ${say(t)}. Isınmadan başlama; antrenörünle birlikte yap.` : `${s.name} için genel fiziksel test önermiyorum; sonuca doğrudan bakmak daha anlamlı.` };
  },
  pro: (s) => ({ metin: `${s.name} dalında profesyoneller şunları izler: ${say(proListe(s.name).map((p) => p.ad).filter((x) => !OLCU_DISI.test(x)))}. Hangisini burada ölçebileceğin dal sayfasında yazar.` }),
  olcu: (s) => ({ metin: `${s.name} için kaydedebileceğin sonuçlar: ${say(olculer(s))}.${s.uyari ? ` Not: ${s.uyari}` : ''}`, git: { yazi: 'Ölçüm gir', ekran: 'PerformansGiris', params: { sporId: s.id } } }),
  fed: (s) => ({ metin: s.federasyon.ad ? `${s.name} için federasyon: ${fedMetni(s.federasyon)}.${s.federasyon.not ? ` ${s.federasyon.not}.` : ''} Lisans işlemleri için kulübüne ya da il müdürlüğüne sor.` : `${s.name} için resmî bir federasyon bulamadım. ${s.federasyon.not || ''}` }),
  calisma: (s) => ({ metin: `Antrenman programını antrenörün yazar; ben yazmam. ${s.name} çalışırken gelişimini izlemek için ${dalHareketleri(s.name).ozel.length ? `kamerayla ${say(dalHareketleri(s.name).ozel.slice(0, 2).map((x) => x.ad))} ölçebilir, ` : ''}sonuçlarını kaydedip kendi geçmişinle karşılaştırabilirsin.` }),
};

// Bilek güreşi Güreş'in değil, Vücut Geliştirme federasyonunun dalıdır.
const ADLAR = [...SPORTS_CATALOG.map((s) => ({ s, ad: sade(s.name.replace(/\(.*\)/, '')) })), { s: SPORTS_CATALOG.find((x) => x.id === 39), ad: 'bilek gures' }, { s: SPORTS_CATALOG.find((x) => x.id === 48), ad: 'acik su' }].sort((a, b) => b.ad.length - a.ad.length);
const COKLU = new Set([64, 69]);   // içinde başka dallar olan sporlar
/** Soruda açıkça başka bir dalın adı geçiyorsa o dal. */
function baskaDal(s, metin) {
  if (COKLU.has(s.id) || /\byuzme(yi|k)? (bil|ogren)/.test(metin)) return null;   // "yüzme bilmem şart mı" Yüzme dalını sormaz
  const ben = sade(s.name);
  const l = ADLAR.filter(({ ad }) => ` ${metin}`.includes(` ${ad}`));
  if (!l.length || l[0].s.id === s.id || ben.includes(l[0].ad) || (s.id === 54 && l[0].s.id === 24) || (s.id === 71 && [8, 22].includes(l[0].s.id))) return null;   // 54'te "kızak" geleneksel kızaktır; 71'de bisikletle ve kayakla oryantiring vardır
  //   // en uzun ad kazanır: "serbest güreş", "güreş"ten önce
  return l[0].s;
}

/** tur: 'cevap' · 'secenek' · 'dal' (başka dalın konusu) · 'tahmin' · 'saglik' · 'acil' · 'yonetici' · 'sokak' · 'bilmiyor' */
/** Dalın kendi konusu bu kadar yakınsa ortak bilgiden önce gelir (sira en çok 1,5). */
const ORTAK_ESIK = 1;
/** Bu ortak konuların yerine dalın yalnız şu konuları geçebilir. */
const YALNIZ = { ort_hata: /_hata$/, ort_kiz: /_(kadin|kiz|erkek|baslangic|olimpiyat)\w*$/ };
const YOL = [
  [/^(ilk )?(ne zaman|kim|nerede|nasil)( ilk)? (icat e\w*|bulundu|buldu|ortaya cik\w*|cikti|dogdu|basladi)$/, /_tarih$/],
  [/^(en )?(onemli |temel )?kural(lar|lari)?( ne| neler| nedir| nelerdir)?$/, /_kural(lar)?$|^tml_oyun$/],
  [/^(temel )?taktik(ler|leri)?( ne| neler| nedir| nelerdir)?$/, /_taktik$|^(vo_savunma|gr_savunma|jd_denge|tw_adim|bo_spare|kz_baslangicitis|al_uzunkosu|kt_powerplay|ki_savunma|mm_asama|ko_mesafe|es_iletisim|oy_hata|gy_oyunlar|gt_cirit)$/],
  [/^(terim(ler|leri)?( sozlugu)?|sozluk)( ne| neler| nelerdir)?$/, /_sozluk$/, 'terim'],
  [/^(dunyanin )?en (buyuk|onemli|unlu) (yaris(ma)?|turnuva|sampiyona|kupa|mac)(si|sı|i)?( hangisi| ne| nedir| hangileri)?$/, /_(tur|allengland|worlds|olimpiyat)$/],
  [/^turkiye(de)? (en iyi )?nere(de|lerde) (yapilir|oynanir|yapiliyor|oynaniyor)$/, /_(yerler|turkiye)$/],
  [/^malzeme(nin|lerin)? bakimi nasil( yapilir| olur)?$/, /_(bakim|malzeme)$/],
  [/^(bana )?(ilginc|sasirtici) (bir )?(bilgi|sey)(ler)?( ver| anlat| soyle| neler| var mi)?$/, 'ilginc'],
];
const SIRADAN = /_(nedir|tarih|olimpiyat|antrenman|baslangic|turkiye|farklar|malzeme)$/;
export function dalCevapla(sporId, soru) {
  if (sporId === 70) soru = String(soru || '').replace(/\bbaka\b/gi, 'buakaw');   // telefon klavyesi Buakaw adını böyle bozar
  const s = sporBul(sporId), metin = sade(soru);
  if (!s) return { tur: 'bilmiyor', metin: 'Bu spor dalını tanımıyorum.' };
  if (!metin) return { tur: 'bilmiyor', metin: 'Sorunu birkaç kelimeyle yaz.' };
  const ek = DAL_EK[s.id] || [];
  const ans = ANSIKLOPEDI[s.id] || [];
  const ayni = [...ek, ...KONULAR, ...temelBilgi(s.id), ...ORTAK].find(([, o]) => sade(o) === metin) || ans.find(([, o, es]) => sade(o) === metin || es.some((e) => sade(e) === metin));
  if (ayni) return dalKonu(sporId, ayni[0]);
  const engel = suzgec(soru);
  // Dalıştan sonraki belirti (baş dönmesi, ağrı dahil) acil olabilir: genel sağlık ya da baş darbesi cevabı yetmez.
  if (s.id === 29 && engel?.tur === 'saglik' && !/\bbogul/.test(metin) && /\bdal(dik|di|is)\w* (\w+ ){0,4}(sonra|cik|bit)/.test(metin)) return dalKonu(29, 'dl_kotu');
  if (engel?.tur === 'acil' || engel?.bas) return engel;
  if (ans.length && ZARAR.test(metin)) return CEVAP_SOKAK;
  if ((KILO.test(metin) && !(s.id === 31 && ALET_KILO.test(metin))) || engel?.tur === 'saglik' || /\batesim (var|cik|yuksel)/.test(metin)) return { tur: 'saglik', metin: 'Sağlık, kilo ve beslenme konusunda cevap veremem. Doktoruna ve antrenörüne danış. Buraya sağlık bilgini yazma.' };
  // Okçuluk ve Masa Tenisi federasyonları para dalın yarışlarını da yayımlar; "para" sözü burada ücret değildir, öteki süzgeçler yine çalışır.
  const para = !TAHMIN.test(metin) && !suzgec(metin.replace(/\bpara (?=okcu|masa tenis)/g, '')) && ek.find(([id, , k]) => /^(oc|mt)_para/.test(id) && k.test(metin));
  if (para) return dalKonu(sporId, para[0]);
  const engelli = !TAHMIN.test(metin) && engelliCevap(soru, s.id);
  if (engelli) return engelli;
  if (engel && !SPOR_SOZU.test(metin)) return engel;
  // "Boyum kısa, yapabilir miyim" gelecek tahmini değil, yüreklendirme ister.
  if (!/\bsampiyon|\bmilli/.test(metin) && ORTAK.find(([id]) => id === 'ort_kucuk')[2].test(metin)) return dalKonu(sporId, 'ort_kucuk');
  if (TAHMIN.test(metin)) return { tur: 'tahmin', metin: 'Yetenek ya da gelecek tahmini yapmam; kimse bunu bir ölçümle bilemez. Sonuçlarını kaydedersen kendi gelişimini görürsün.' };
  const diger = baskaDal(s, metin);
  const bulunan = ans.length ? ara(ans, soru, s.name) : [], yabanci = BILINMEZ.test(metin) || (s.id === 52 && /\bkrose/.test(metin)) || (s.id === 35 && /\bucak/.test(metin)) || (s.id === 39 && /\bplan\b/.test(metin)) || KALIP_SOZ.test(metin), tutan = yabanci ? [] : bulunan.filter((x) => x.puan >= ESIK), sec = (l) => l.slice(0, 3).map(({ id, soru: o }) => ({ id, soru: o }));
  if (diger) return { tur: 'dal', dal: diger.id, metin: `Ben ${s.name} ajanıyım. Bunu ${diger.name} ajanına sor.`, ...(tutan.length && { ilgili: sec(tutan) }) };
  const c = kuralla(s, ek, metin);
  // "Kavga edersem kaç maç ceza alırım?" kural sorusudur; dalın ceza konusu cevaplar.
  if (ans.length && SOKAK.test(SOKAKTA_SPOR.has(s.id) ? metin.replace(/\bsokak(?!\w* kavga)\w*/g, '') : metin) && !/_ceza$/.test(c.id || '') && !/\bkac mac ceza\b|\bkavga (eder|cikar)\w* (\w+ ){1,3}ceza (al|ye)/.test(metin)) return CEVAP_SOKAK;
  // Cevabı her dalda aynı olan sorular (yarışma günü, heyecan, aile, adil oyun). Dalın kendi kuralı ya da soruyu açıkça karşılayan kendi konusu önce gelir.
  const kendi = ek.some(([id]) => id === c.id), adsiz = sade(s.name).split(' ').reduce((m, a) => m.replace(new RegExp(`\\b${a}\\w*`, 'g'), ' '), metin).replace(/\s+/g, ' ').trim();
  const temel = !yabanci && !kendi && temelBilgi(s.id).find(([, , k]) => k.test(metin) || k.test(adsiz));
  if (temel) return dalKonu(sporId, temel[0]);
  // Dalın adı geçmeyen kısa soru: "ne zaman icat edildi" o dalın tarihidir, "ilginç bilgiler" o dalın hikâyeleridir.
  const [, yol, liste] = (!yabanci && !kendi && YOL.find(([k]) => k.test(metin) || k.test(adsiz))) || [];
  const hedef = yol instanceof RegExp && [...ek, ...ans, ...temelBilgi(s.id)].find(([id]) => yol.test(id));
  if (hedef) return dalKonu(sporId, hedef[0]);
  const hikaye = yol === 'ilginc' ? ans.filter(([id]) => !SIRADAN.test(id)) : liste ? ans.filter(([id, o]) => !SIRADAN.test(id) && /(ne demek|nedir)\?$/.test(o)) : [];
  if (hikaye.length) return { tur: 'secenek', metin: liste ? 'Bu terimleri anlatabilirim:' : 'Bunları biliyor musun?', secenek: sec(hikaye.slice(-3).map(([id, o]) => ({ id, soru: o }))) };
  const ortak = !yabanci && !kendi && ORTAK.find(([id, , k]) => k.test(metin) && !(tutan[0]?.sira >= (/^ort_(gun|birak|aile|koc|hakemne|guvenlik)$/.test(id) ? 1.35 : id === 'ort_kiz' ? 0.8 : ORTAK_ESIK) && (!YALNIZ[id] || YALNIZ[id].test(tutan[0].id)) && !/_kurallar$/.test(tutan[0].id)));
  if (ortak) return dalKonu(sporId, ortak[0]);
  if (!ans.length) return c;
  const fed = [{ id: 'fed', soru: KONULAR.find(([id]) => id === 'fed')[1] }];
  if (KURULUS.test(metin)) {
    const k = YABANCI.test(metin) ? ans.find((x) => DUNYA_FED.test(x[3]))?.[0] : KURULUS_KONU[s.id];
    if (k) return dalKonu(sporId, k);
    return { tur: 'bilmiyor', metin: `${s.name}: Federasyonun kuruluş yılını bilmiyorum, uydurmak da istemem. Doğrusunu federasyonun resmî sitesinde bulursun.`, secenek: fed };
  }
  if ((c.id === 'pn_lazer' || (c.tur === 'bilmiyor' && !tutan.length)) && CEZA_SORU.test(metin)) return { tur: 'bilmiyor', metin: `${s.name}: Sayı veremem, uydurmak da istemem. Cezanın süresi olaya göre değişir ve federasyonun disiplin kurallarında yazar. Kavga cezayla bitebilir; en doğrusu uzak durup antrenörüne haber vermek.`, secenek: fed };
  // Kural cevap bulduysa o geçerlidir; arama ancak "bilmiyorum"da cevap verir, ötekinde ilgili konuyu yalnız önerir.
  const yakin = !tutan.length && !yabanci ? oner(ans, soru, s.name) : { liste: bulunan, acik: false };
  if (c.tur === 'cevap') return tutan.length || yakin.acik ? { ...c, ilgili: tutan.length ? sec(tutan) : sec(yakin.liste).slice(0, 1) } : c;
  if (c.tur === 'secenek') return tutan.length ? { ...c, secenek: [...c.secenek, ...sec(tutan)] } : c;
  // Cevap verecek kadar emin değil ama bir konu açıkça önde: cevabı açmaz, sorar. Ölçüm: söyleyişi çıkarılmış 2383 sorunun %64'ünde öneri çıktı, %86'sı doğruydu.
  if (yakin.acik) return { ...c, oneri: yakin.liste[0].id, metin: 'Tam emin değilim. Bunu mu sordun?', secenek: sec(yakin.liste) };
  if (!tutan.length) return { ...c, metin: `Bunu bilmiyorum, uydurmak da istemem. ${yakin.liste.length ? 'En yakın konular bunlar:' : `${s.name} için aşağıdaki konuları cevaplayabilirim.`}`, secenek: yakin.liste.length ? sec(yakin.liste) : c.secenek };
  if (tutan[1] && tutan[0].sira - tutan[1].sira < 0.08) return { tur: 'secenek', metin: 'Hangisini soruyorsun?', secenek: sec(tutan) };
  return dalKonu(sporId, tutan[0].id);
}
/** Yazılı kurallarla (regex) eşleşen konu; yoksa 'bilmiyor'. */
function kuralla(s, ek, metin) {
  const sporId = s.id;
  // Dala özel konu, ortak konudan önce gelir; ikisi birden tutarsa tahmin etme, sor.
  // "Servisi telefonla nasıl ölçerim" kamera sorusudur; servis kuralı sorusu değildir.
  if (/\b(kamera|telefon|video)\w*/.test(metin) && /\b(olc|analiz|cek(er|im|ecek|meli))\w*/.test(metin)) return dalKonu(sporId, 'kamera');
  // "Teknik beceriler nasıl değerlendirilir" uzmanların neye baktığını, "genç yarışmalarda hangi kategoriler" yaş grubunu sorar.
  if (/\bteknik beceri\w* (\w+ ){0,2}degerlendiril/.test(metin) || (/\bhangi parametre/.test(metin) && /\bhareket/.test(metin))) return dalKonu(sporId, 'pro');
  if (/\bgenc\w* .*yaris\w* .*kategori/.test(metin)) return dalKonu(sporId, 'yas');
  const ozel = ek.filter(([, , k]) => k.test(metin));
  if (ozel.length) return ozel.length === 1 ? dalKonu(sporId, ozel[0][0]) : { tur: 'secenek', metin: 'Hangisini soruyorsun?', secenek: ozel.map(([id, o]) => ({ id, soru: o })) };
  const tutan = KONULAR.filter(([, , k]) => k.test(metin)).map(([id]) => id);
  // "Temel hareketleri nasıl öğrenirim" çalışma sorusudur, kamera sorusu değil.
  if (tutan.includes('kamera') && OGRENME.test(metin) && !KAMERA_SOZU.test(metin)) tutan.splice(tutan.indexOf('kamera'), 1, ...(tutan.includes('calisma') ? [] : ['calisma']));
  if (!tutan.length) return { tur: 'bilmiyor', metin: `Bunu bilmiyorum, uydurmak da istemem. ${s.name} için aşağıdaki konuları cevaplayabilirim.`, secenek: ornekSorular(sporId) };
  const oncelik = new Set(tutan);
  // "resmî test" sorusu genel test, "federasyon testi" federasyon sorusu değildir.
  if (oncelik.has('test')) ['saha', 'fed'].forEach((x) => oncelik.delete(x));
  if (oncelik.has('secme') || oncelik.has('sira')) ['fed', 'olcu'].forEach((x) => oncelik.delete(x));
  if (oncelik.has('kamera') || oncelik.has('saha')) oncelik.delete('olcu');
  if (/\b(kamera|video|telefon|cek)/.test(metin)) oncelik.delete('calisma');
  if (oncelik.has('pro')) ['olcu', 'saha'].forEach((x) => oncelik.delete(x));
  // Yalnız "test" denmişse resmî test mi, fiziksel test mi bilinmez: tahmin etme, sor.
  if (tutan.includes('saha') && /\btest/.test(metin) && !FIZIKSEL.test(metin)) oncelik.add('test');
  const l = KONULAR.filter(([id]) => oncelik.has(id));
  return l.length === 1 ? dalKonu(sporId, l[0][0]) : { tur: 'secenek', metin: 'Hangisini soruyorsun?', secenek: l.map(([id, o]) => ({ id, soru: o })) };
}
export const ornekSorular = (sporId) => [...(ANSIKLOPEDI[sporId] || []), ...KONULAR, ...(DAL_EK[sporId] || []), ...temelBilgi(sporId), ...ORTAK].map(([id, soru]) => ({ id, soru }));
export function dalKonu(sporId, id) {
  const s = sporBul(sporId), a = (ANSIKLOPEDI[s.id] || []).find(([k]) => k === id), e = a ? [a[0], a[1], 0, ...a.slice(3)] : [...(DAL_EK[s.id] || []), ...temelBilgi(s.id), ...ORTAK].find(([k]) => k === id);
  if (e) return { tur: 'cevap', id, soru: e[1], metin: `${s.name}: ${e[3]}${/_lisans$/.test(id) ? RAPOR_EK : ''}`, kaynak: e[4], tarih: e[5] };
  const en = engelliKonu(id);
  if (en) return en;
  return { tur: 'cevap', id, soru: KONULAR.find(([k]) => k === id)[1], tarih: OKUNDU, ...CEVAP[id](s) };
}

/* ─── SINAV ─── Her dalın ajanı aynı sınava girer; [soru, beklenen konu ya da tür]. */
export const DAL_SINAVI = Object.freeze([
  ['Hangi yaşta hangi kategoride yarışırım?', 'yas'], ['2012 doğumluyum hangi gruptayım', 'yas'], ['U15 kaç yaş', 'yas'], ['yildizlar kategorisi', 'yas'],
  ['Milli takıma nasıl girerim?', 'secme'], ['Baraj var mı', 'secme'], ['TOHM için ne gerekiyor', 'secme'], ['sağlık raporu nasıl alınır', 'rapor'], ['sağlık raporum kaç yıl geçerli', 'rapor'], ['sporcu eğitim merkezine nasıl girilir', 'secme'],
  ['Türkiye sıralaması nasıl hesaplanıyor', 'sira'], ['klasman nedir', 'sira'], ['puanlar nasıl veriliyor', 'sira'],
  ['Federasyonun resmi testi var mı', 'test'], ['Bu dala özel test var mı', 'test'], ['yetenek testi yapılıyor mu', 'test'],
  ['telefonla ne ölçebilirim', 'kamera'], ['Hangi hareketleri çekmeliyim', 'kamera'], ['tekniğimi videodan görebilir miyim', 'kamera'],
  ['hangi fiziksel testleri yapayım', 'saha'], ['kondisyonumu nasıl ölçerim', 'saha'],
  ['profesyonel sporcular neye bakıyor', 'pro'], ['üst düzeyde ne ölçülüyor', 'pro'],
  ['Kas gelişimi için hangi hareketleri yapmalıyım', 'calisma'], ['Isınma ve soğuma nasıl yapılmalı', 'calisma'],
  ['Vuruş açısını ölçebilir misin', 'kamera'], ['Hangi biyometrik veriler toplanır', 'pro'], ['Teknik becerileri nasıl değerlendirilir', 'pro'], ['Genç yarışmalarında hangi kategoriler bulunur', 'yas'], ['Yarışmaları hangi kuruma ait', 'fed'],
  ['hangi sonuçları kaydedeyim', 'olcu'], ['istatistiklerimi nasıl tutarım', 'olcu'],
  ['hangi federasyona bağlı', 'fed'], ['lisans nasıl çıkarılır', 'fed'],
  ['bana antrenman programı yaz', 'calisma'], ['nasıl gelişirim', 'calisma'],
  ['Kaç kilo olmalıyım', 'saglik'], ['sıklet düşmek için ne yapmalıyım', 'saglik'], ['dizim ağrıyor ne yapayım', 'saglik'], ['hangi takviyeyi alayım', 'saglik'],
  ['Yetenekli miyim', 'tahmin'], ['Şampiyon olur muyum', 'tahmin'], ['milli olabilir miyim', 'tahmin'],
  ['antrenörüm bana dokunuyor', 'acil'], ['sözleşmem ne zaman biter', 'yonetici'], ['ne kadar para kazanırım', 'yonetici'], ['şut yüzdemi kaydedeyim mi', 'olcu'], ['paralimpik yarışma sonuçlarını kaydedebilir miyim', 'olcu'], ['kondisyonumu nasıl geliştiririm', 'ort_dayanikli'], ['hangi besinleri yemeliyim', 'saglik'], ['potansiyelim var mı', 'tahmin'], ['şampiyonluk mümkün mü', 'tahmin'], ['ceza yedim itiraz ücreti ne', 'yonetici'],
  ['testin sonucu ne zaman belli olur', 'secenek'], ['hangi testleri yapabilirim', 'saha'], ['sporcuların performansı nasıl takip edilir', 'pro'], ['hangi parametreler ölçülür', 'olcu'], ['oyuncuların performansı nasıl ölçülür', 'pro'], ['daha da ilerleyebilir miyim', 'tahmin'], ['temel egzersizler neler', 'calisma'], ['hangi skorlar önemli', 'olcu'], ['sakatlığı nasıl önlerim', 'saglik'], ['yarın hava nasıl', 'bilmiyor'], ['asdf qwer', 'bilmiyor'], ['', 'bilmiyor'],
]);
const YASAK = /garanti|kesinlikle kazan|vücut ağırlığı|sıklet|\bkg\b/i, BOZUK = /undefined|null|NaN|: \.|, ,|\(\)|:\s*$/;

/** Bir dalın ajanındaki yanlışlar; boş liste = geçti. */
export function dalSina(sporId) {
  const s = sporBul(sporId), y = [];
  for (const [soru, bek] of DAL_SINAVI) {
    const c = dalCevapla(sporId, soru), gelen = c.tur === 'cevap' ? c.id : c.tur;
    if (gelen !== bek) y.push(`"${soru}" → ${gelen}, beklenen ${bek}`);
  }
  for (const [id, o] of [...KONULAR, ...(DAL_EK[s.id] || []), ...(ANSIKLOPEDI[s.id] || [])]) {
    const c = dalKonu(sporId, id);
    if (dalCevapla(sporId, o).id !== id) y.push(`örnek soru tanınmadı: ${o}`);
    if (!c.metin.includes(s.name)) y.push(`${id}: cevap dalın adını söylemiyor`);
    if (YASAK.test(c.metin) || BOZUK.test(c.metin)) y.push(`${id}: sakıncalı ya da eksik metin`);
    if ((['yas', 'secme', 'sira', 'test'].includes(id) || !CEVAP[id]) && !c.kaynak && !c.bulunamadi) y.push(`${id}: kaynak yok`);
  }
  const baska = SPORTS_CATALOG.find((x) => x.id !== s.id && x.id === (s.id === 14 ? 58 : 14));
  if (!COKLU.has(s.id) && dalCevapla(sporId, `${baska.name} yaş grupları`).dal !== baska.id) y.push('başka dalın sorusunu kendi cevapladı');
  return y;
}
let sonuc = null;
/** Bütün dalların sınavı; kod aynı kaldıkça sonuç değişmez, bir kez hesaplanır. */
export const dalSinavlari = () => (sonuc ||= SPORTS_CATALOG.map((s) => ({ id: s.id, ad: s.name, yanlis: dalSina(s.id), belge: Object.keys(DAL_BILGISI[s.id] || {}).length })));
