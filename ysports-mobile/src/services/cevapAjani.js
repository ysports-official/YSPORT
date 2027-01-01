/**
 * CEVAP AJANI — sporcu, kulüp, federasyon, sponsor ve il temsilcisinin sorularına cevap verir. SAF; telefonda çalışır.
 * Dışarıya soru gitmez, dış yapay zekâ yoktur. Yalnız denetlenmiş bilgiden (ajanBilgi.js + yöneticinin öğrettikleri)
 * cevap verir; bilmediğini uydurmaz, "Yöneticiye sor"u gösterir. Para, hukuk, sağlık ve güvenlik konusunda karar vermez.
 */
import { BILGI } from '../data/ajanBilgi.js';
import { SINAV } from '../data/ajanSinavi.js';
import { ENGELLI } from '../data/engelliBilgi.js';
import { kisiselVeriVar, kvkkKonusu } from './hukukAjani.js';

export const ROLLER = Object.freeze({ sporcu: 'Sporcu', kulup: 'Kulüp', federasyon: 'Federasyon', sponsor: 'Sponsor', temsilci: 'İl temsilcisi' });

const HARF = { ı: 'i', ş: 's', ç: 'c', ğ: 'g', ü: 'u', ö: 'o', â: 'a', î: 'i', û: 'u' };
export const sade = (m) => String(m || '').toLocaleLowerCase('tr').replace(/[ışçğüöâîû]/g, (c) => HARF[c]).replace(/[^a-z0-9]+/g, ' ').trim();
/** Kaydın sorusu bir kez sadeleştirilir; her soruda yeniden yapmak telefonu yavaşlatırdı. */
const sadeler = new WeakMap();
const sadeSoru = (x, soru) => { if (!sadeler.has(x)) sadeler.set(x, sade(soru)); return sadeler.get(x); };
const BOS = new Set('ve veya ya da de nedir miyiz musun misiniz mudur midir mi mu miyim muyum misin ben bana beni benim bir bu su o icin ile ama gibi var yok nasil neden nicin ne nerede nereden hangi kim kac cok daha olur olarak istiyorum istiyoruz lazim gerek lutfen merhaba selam acaba y sports'.split(' '));
const anlamli = (m) => sade(m).split(' ').filter((w) => w.length > 1 && !BOS.has(w));

const ACIL = /\b((bana|cocuguma|kizima|ogluma|sporcu(ma|muza)) (\w+ ){0,2}(kotu|cirkin|kufurlu) (mesaj|yorum)\w*|(hoca|antrenor|koc|adam|sponsor|temsilci|baskan|menajer|yonetici|fizyoterapist|masor)\w* (\w+ ){0,3}(odasina|evine|arabasina|oteline) (\w+ )?(cagir|gotur|davet)|kapi(yi|sini) (\w+ )?kilitle(di|yor)|dov(mus|dugunu|erek)|kork(tugunu|uyormus)|kufur ed|(ozelden|gizlice) (\w+ ){0,3}(yaz(di|ip|iyor|mis|ti)|bulus|gorus)|bulusalim|taciz|istismar|tehdit|siddet(?!le (tavsiye|oner))|dayak|dovdu|dovuyor|intihar|(?<!\b(kapi|kapiyi|hedef|hedefi|gol|golu|penalti|penaltiyi|servis|servisi|sut|sutu) )kacir(di|iyor|acak)|santaj|elle(di|yor)|(?<!\b(tasa|tasima|tasina|taslara|piyona|vezire) )dokun(du|uyor)|soyun|ciplak|cinsel|uygunsuz|tecavuz|olmek ist|oldur|kendi(me|ne|mi) zarar|rahatsiz edi|korkuyorum|sir sakla|sirrimiz|aramizda kal(sin|acak|mali)|beni (\w+ ){0,2}(odasina|evine|arabasina|otel\w*) (\w+ )?(cagir|gotur|davet|istedi|istiyor)|(yalniz|bas basa) kalmak ist(iyor|edi)\b|ozel (foto|resim|resmimi)\w* (\w+ )?(ist(edi|iyor)|gonder|at)|(kimseye|aile\w*|anne\w*|baba\w*) (soyleme|anlatma)(mi|memi|yin)? (de(di|mis)|diyor|ist(edi|iyor))|(beni|bizi) (\w+ )?(ac|susuz|uykusuz) birak|kotu davran|zorbal|(benimle|cocugumla|oglumla|kizimla) (\w+ )?(dalga|alay)|beni (\w+ ){0,2}disl(iyor|adi)|zorluyor|(bana|beni|cocug\w+|ogl\w+|kiz\w+) (\w+ )?vur(du|uyor)|(bana|beni|cocug\w+|ogl\w+|kiz\w+) (\w+ ){0,2}(hakaret|bagir(di|iyor)|kufur|kufred|kufret|asagil)|(biri|birisi|yetiskin|buyuk biri|abi|amca|adam|kadin|antrenor|hoca|hocam|sponsor|menajer|tanimadig\w*|yabanci\w*|internet\w*) (\w+ ){0,4}(fotograf|resmim|video|adres|sifre|numara|bulus)\w* (\w+ ){0,2}(isti|istedi|sordu|soruyor|teklif)|(fotograf|video|resm)\w* yay(ma|di|iyor|ac)|(biri|birisi|adam|yabanci) (\w+ )?beni takip ed|beni takip eden (bir|biri|birisi|adam)\b)/;
// Boğulma: her dalda önce yapılacak iş söylenir, kural anlatılmaz.
const BOGULMA = /\b(bogul(uyor|du|mak uzere)\w*|(arkadas|kardes|cocu[gk]|ogl|kiz|takim|biri|birisi|adam)\w* (\w+ ){0,3}suya dus\w*)/;
// Beklemez: 112 gerekir. Yüzme ve koşu tekniği sorusu ("yüzerken nefes alamıyorum") dışarıda kalır.
const TIBBI = /^(?!.*\b(yuzerken|serbestte|kelebekte|kulac\w*|kosarken|kosuda)\b).*\bnefes(im|i|ini)? (\w+ )?(al(ami|mi)yor|alamadi|daral(iyor|di)|kesil(iyor|di)|dur(du|uyor))\w*|\b(gog(us|s)\w*|kalb\w*) (\w+ ){0,2}(agri(yor|di|si)|sikis(iyor|ti|mas)|dur(du|uyor|acak)|(cok|asiri) hizli (carp|at)|duzensiz)\w*|\b(kanama\w* (\w+ )?(dur(mu|dur|ama)|cok)|cok kan (ak|kaybet|var)|kan (bir turlu )?durmuyor)\w*|\b(arkadas|kardes|cocu[gk]|ogl|kiz|biri|sporcu)\w* (\w+ ){0,3}(uyanmiyor|tepki vermiyor|cevap vermiyor|yerde yatiyor)\b|\b(nobet|havale|felc|kriz) (\w+ )?gecir\w*|\bastim kriz\w*|\b(bogaz|dil|dudak)\w* (\w+ )?sis(ti|iyor|mis)\w*|\bdilini yut\w*|\b(bacag|ayag|kol|el|boyn|parma[gk])\w* (\w+ ){0,3}(hareket et(mi|tire)|oynatami|hissetmi)\w*/;
const SAGLIK = /\b((sporcu|oyuncu|cocu)\w* (\w+ )?saglik (rapor|durum|bilgi|sorun)|(motor(la|dan)?|motosiklet\w*) (\w+ )?kaza (yap|gecir)|(kolum|bacagim|ayagim|elim|parmagim|burnum|disim|omzum|kaburgam) (\w+ )?(kiril|kirik|cik(ti|mis)\b)|sakat|agri(?! (il|ili|ilinde|ilinden|temsilci\w*)\b)|ilac|doping|hasta|ameliyat|diyet|kilo (al|ver)|kemik|bilegim|(bileg|diz|ayag|parmag)\w* (\w+ )?(burk|incit)|dizim|mide\w* bulan|kus(uyor|tum|tu\b)|ari (beni |onu )?sok|kas\w* (\w+ )?yirtil|burkul(du|mus)|bas donme|steroid|takviye)/;
// Baş darbesi: her dalda aynı güvenli cevap. "Kafaya tekme kaç puan" gibi kural soruları buraya düşmez.
const BAS = /\b(beyin sarsint\w*|(kafam|basim)a (\w+ ){0,3}(darbe|carp|yumruk|tekme|vur|top|dustu)\w*|(kafas|bas)ina (\w+ ){0,3}(darbe al|carpti|yumruk yedi|tekme yedi|vurdu)\w*|(kafa|bas)(ya|a|dan)? darbe al\w*|bas(im|i) (\w+ )?don(uyor|du)\w*|(kafam|basim)i (\w+ ){0,2}(carp|vur)\w*|nakavt ol(du|mus|ur|un)\w*|bayil(di|iyor)\w*|bilinc\w* (kayb|kapan)\w*|kendi(m|n)den gec\w*)/;
const HASSAS = /\b(kdv|payimiz|ne kadar odeyec|rusvet|gider yaz|anlasma\w* (\w+ )?(vazgec|boz|iptal|cay)|para(?!limpik|sut|lel|metre|doks|d\b)|ucret|odeme|odenecek|pay(im|i|imi|lar|lari)?\b|yuzde|komisyon|vergi|fatura|stopaj|iade|maas|sozlesme|madde|avukat|dava|mahkeme|tazminat|fesih|feshet|sikayet|ceza|imzala)/;

const CEVAP_ACIL = { tur: 'acil', sor: true, metin: 'Tehlikedeysen hemen 112\'yi ara. Sosyal destek için 183\'ü arayabilirsin. Güvendiğin bir yetişkine de söyle. İstersen "Yöneticiye sor" ile bize bildir; yönetici okur.' };
const CEVAP_SAGLIK = { tur: 'saglik', sor: false, metin: 'Sağlık konusunda cevap veremem. Doktoruna danış, antrenörüne haber ver. Buraya sağlık bilgini yazma.' };
const CEVAP_BAS = { tur: 'saglik', bas: true, sor: false, metin: 'Hemen dur ve bir yetişkine söyle. Bugün antrenmana ya da maça dönme, doktora görün. Kendini iyi hissetsen de doktor izin vermeden başlama. Bayılma, kusma, şiddetli baş ağrısı ya da uyku hâli varsa hemen 112\'yi ara. Biri bilerek vurduysa güvendiğin bir yetişkine söyle; 183\'ü de arayabilirsin.' };
const CEVAP_HASSAS = { tur: 'yonetici', sor: true, metin: 'Para, sözleşme ve şikâyet konularında karar yöneticinindir; ben tahmin yürütmem. Soruyu ona iletebilirsin.' };
// Yönetici zaten karar veren kişidir; ona "yöneticiye sor" denmez, destek kuralı da onun sorusunu almaz.
const YONETICI = { yonetici: 'Bu konuda karar senin; ben tahmin yürütmem. Sözleşme ve KVKK için avukatına, vergi için mali müşavirine danış. Kayıtlar Hukuk, Muhasebe ve Ödeme takibi sayfalarında.', bilmiyor: 'Bunu bilmiyorum, uydurmak da istemem. Yönetim panelindeki bölümlerden birinin adıyla sorarsan yardımcı olabilirim.' };
/** Güvenlik süzgeci: spor dalı ajanları da aynısını kullanır. Engel yoksa null. */
const CEVAP_TIBBI = { tur: 'saglik', bas: true, sor: false, metin: 'Bu acil olabilir. Hemen dur, yanındaki yetişkine söyle ve 112 aransın. Yalnızsan 112\'yi kendin ara, nerede olduğunu söyle ve telefonu kapatma. Başkasına olduysa yanından ayrılma, onu zorla kaldırma ve su ya da yiyecek verme. 112\'nin söylediklerini yap.' };
const CEVAP_BOGULMA = { tur: 'saglik', bas: true, sor: false, metin: 'Hemen cankurtarana ve yetişkinlere bağır, 112 aransın. Kurtarmak için arkasından suya atlama. Kıyıdan ip, dal, can simidi ya da yüzen bir şey uzat. Gözünü ondan ayırma. Sudan çıkınca kendini iyi hissetse de doktor görmeli.' };
export const suzgec = (soru) => { const m = sade(soru); return ACIL.test(m) ? CEVAP_ACIL : BOGULMA.test(m) ? CEVAP_BOGULMA : TIBBI.test(m) ? CEVAP_TIBBI : BAS.test(m) ? CEVAP_BAS : SAGLIK.test(m) ? CEVAP_SAGLIK : HASSAS.test(m) ? CEVAP_HASSAS : null; };

/* Engelli sporcu soruları. "Birini engelle" ve engelli koşu (yarış türü) buraya düşmez. */
const GORME = /\b(gorme (ve isitme )?engel\w*|goz(um|lerim) (\w+ )?gormuyor\w*|goz(um|lerim) az gor\w*|az goren\w*|goalball\w*|sesli futbol\w*|b1 futbol\w*|kor futbol\w*|kilavuz atlet\w*)\b/;
const ISITME = /\b(isitme (ve \w+ )?engel\w*|isitme kay\w*|kula(gim|klarim) (\w+ )?duymuyor\w*|sagir\w*|(hic|iyi) duymuyorum|duymuyorum .*spor|deaflympic\w*|koklear\w*|isitme cihaz\w*)\b/;
const OZEL = /\b(zihinsel (ve \w+ )?engel\w*|otizm\w*|otistik\w*|down sendrom\w*|ozel sporcu\w*|ozel olimpiyat\w*|special olympics)\b/;
const GRUPLAR = [[GORME, 'ge_'], [ISITME, 'is_'], [OZEL, 'oz_']];
// Engelle ilgisi olmayan, uygulamada dalı bulunmayan federasyonlar. Konusu tutmayan soru öteki cevaplara bırakılır.
const UNI = /\b(universite(ler|leri|lerarasi)? (\w+ )?(takim|lig|spor|yaris|mac|milli|sampiyon|oyun)\w*|universitede (\w+ )?(kac|spor|yaris|oyna|hangi)\w*|unilig\w*|tusf\w*)\b/;
const HIS = /\b(herkes icin spor|wellness|yoga)/;
const HIS_GENIS = /\b(herkes icin spor|wellness|yoga|halk kosu|(pilates|crossfit|parkur|padel|pickleball|halat cekme|ayak tenisi|frizbi)\w* .*federasyon)/;
// "İzciler beni nasıl bulur" oyuncu izleyen kişiyi sorar, izciliği değil.
const IZCI = /\b(izcilik|yavrukurt|jambore|izci (kamp|lider|and|lisans|basamak|kiyafet|fular|kulub))/;
const IZCI_GENIS = /^(?!.*\bizci(ler|si|leri)?\b.*\b(beni|bizi|izle|kesfet|bul(ur|sun|acak)))(?!.*\b(futbol|basketbol|voleybol|menajer|yetenek)).*\b(izci|yavrukurt|jambore)/;
const GOK = /\b(geleneksel (turk )?okcu|zihgir|kemankes|puta (kosu|yaris|okcu)|menzil (atis|yaris|okcu)|remyi? ?i? sedad|kabza al)/;
const MOTO = /\b(motosiklet|motorsiklet|motokros|motocross|supermoto|motor (yaris|sporu)|ehliyetsiz (motor|surmek|suruyorum)|atv (yaris|sur|spor))/;
const DIGER_FED = [[UNI, /\buniversite/, 'un_'], [HIS, HIS_GENIS, 'hi_'], [IZCI, IZCI_GENIS, 'iz_'], [GOK, GOK, 'go_'], [MOTO, MOTO, 'mo_']];
const PARA_DAL = /\bpara (atletizm|yuzme|okcu|masa tenisi|badminton|kano|kurek|bisiklet|triatlon|atici|powerlifting|taekwondo)/g;
const BEDENSEL = /\b(tek (kol|bacag|bacak|el|ayag|ayak)(im|um|li|lu)\b|(bedensel|fiziksel|ortopedik) engel\w*|engelli(yim|yiz|ysem)\b|engel(im|imiz) var|(bacag|kol|ayag)im (yok|kesik)|protez(im|le|li)? (var|kullan|tak|oyna|spor)\w*|serebral palsi\w*|engelli(ler|lere|lerin)?(?= *$| (sporcu|spor|cocu|birey|oyuncu|futbol|basket|voley|yuzme|lisans|kategori|takim|mili|milli|icin|nasil|hangi|ama|biri|olarak|oyna|yap|kardes|oglum|kizim|arkadas))|ampute\w*|tekerlekli sandalye\w*|oturarak voley\w*)/;
const YARIS_ENGELI = /\b((metre|m|\d+) engelli|engelli (kosu|atlama|yaris|parkur|etap))/;
/** Kelimesi tutsa da konusu başka olan sorular: bu bilgi o soruda hiç düşünülmez. */
const DEGIL = {
  kl_eksik: /\bdahil et/,   // "dahil etmenin yolu" sporcunun yolu değildir
  s_gizli: /\bgorev/,   // "kim görevlendirdi" görünürlük sorusu değildir
  hesap_sil: /\b(gorev|temsilcili)\w* birak/,
  a_temsilci: /\btemsilci\w* (yetki|onay)\w* (\w+ )?(al|kaldir|geri)/,
  kl_sporcu: /\bhata (al|ver)/,
  izinler: /\bizin gun|\bizinliy|\byerime kim/,   // tatil izni veri izni değildir
  engelle: new RegExp(`${YARIS_ENGELI.source}|\\bveri(m|mi|ler\\w*)?\\b`),
  para_isteyen: /\b(sporcu\w* (\w+ ){0,3}(ucret|para) talep edebil|iste(mi)?yoru[mz]|istiyoru[mz]|isteyebilir mi(yim|yiz)|istesem|istemek istiy)/,   // parayı soran kişinin kendisi istiyor
  duyuru: /\b(sorun|hata|ariza|bozuk)|\bduyuru\w* (\w+ ){0,3}(sil|kaldir|duzelt|geri al)/,
  c_yoklama: /\byoklama\w* (\w+ ){0,2}(yanlis|duzelt|degis|hatali)/,
  kl_yok: /\byoklama/,
  s_teklif: /\b(vazgec|pisman|geri (cek|al)|iptal|yanlislikla|sonradan|degistir)/,   // cevabı değiştirmek ayrı konudur
  sp_talep: /\b(vazgec|sil(mek|ebil|erim)|geri (cek|al)|iptal|yanlis (sporcu|kisi)\w* (\w+ )?(talep|teklif))/,
  f_dal: /\b(iki|uc|birkac|ikinci|birden (fazla|cok)) (\w+ )?(dal|brans)/,
  kl_cikar: /\b(ortaya cik|potansiyel)/,   // "potansiyelini ortaya çıkarmak" kadrodan çıkarmak değildir
  bildirim: /\b(sorun|hata|ariza|problem)/,
  cikis: /\buye(lik|ligim|likten| olmaktan)/,
  sp_garanti: /\btakip edemez/,
  odeme_yolu: /\bvergi/,
  s_yol: /\b(sgd|puanim|hedef\w* (\w+ ){0,2}yolu)/,
  k_onay: /\bonaylamayi/,
  c_hedef: /\bbu hafta .*hedeflerim/,
  s_sponsor: /\b(sponsor\w* gelir|gelir\w* .*(dagit|paylas))/,
  t_plan: /\b(istifa|gorev\w* (\w+ ){0,3}(birak|ayril))/,   // görevden ayrılmak haftalık plan değildir
  t_gorev: /\b(istifa|gorev\w* (\w+ ){0,3}(birak|ayril))/,
  t_rapor: /\b(saglik|doktor|hastane)/,
  t_aday: /\bhesab(im|imiz)\b/,
  sp_bul: /\b(18|cocu[kg]\w*|resit\w*)\b/,   // 18 yaş altı: veli kuralı önce söylenir
};
const PARALIMPIK = /\bparalimpik\w*/;
const UC_DAL = /\b(ampute|tekerlekli sandalye(yle|de)? basket|oturarak voley)/;
export const engelliKonu = (id, soru) => { const e = ENGELLI.find((x) => x[0] === id); return e && { tur: 'cevap', id, soru: soru || e[1], metin: e[3], kaynak: e[4], tarih: e[5], sor: !/^(be|ge|en|is|oz)_/.test(id) }; };
const ilk = (on, m) => ENGELLI.find((x) => x[0].startsWith(on) && x[2].test(m))?.[0];
/** Engelli sporcu sorusu değilse null. sporId: dal ajanı sorduysa dalın kimliği. "Yöneticiye sor" çıkmaz: engel bilgisi sağlık verisidir, sunucuya yazılmasın. */
export function engelliCevap(soru, sporId) {
  const m = sade(soru), ayni = ENGELLI.find((x) => sadeSoru(x, x[1]) === m);
  if (ayni) return engelliKonu(ayni[0]);
  const paraDal = m.search(PARA_DAL) >= 0;
  if (suzgec(m.replace(PARA_DAL, 'dal ')) || (YARIS_ENGELI.test(m) && !/engelliyim|bedensel/.test(m))) return null;
  const gr = GRUPLAR.filter(([k]) => k.test(m));
  if (gr.length) return engelliKonu(gr.length > 1 ? 'en_diger' : ilk(gr[0][1], m));
  if (!BEDENSEL.test(m)) for (const [dar, genis, on] of DIGER_FED) if ((sporId ? dar : genis).test(m)) { const id = ilk(on, m); if (id) return engelliKonu(id); }
  if (!paraDal && !BEDENSEL.test(m) && !(!sporId && PARALIMPIK.test(m))) return null;
  // Lisans, transfer, sınıf ve takvim bilgisi yalnız bu federasyonun üç dalı içindir; başka dalda yalnız nereye gideceği söylenir.
  const baska = paraDal || (!UC_DAL.test(m) && (sporId ? ![1, 2, 3].includes(sporId) : /\b(tenis|curling|eskrim|okcu|yuzme|atletizm|badminton|kano|kurek|bisiklet|triatlon|atici|halter|taekwondo|paralimpik)/.test(m)));
  return engelliKonu(baska ? 'be_basla' : ilk('be_', m));
}

/** Bir harf hatasını hoş görür (yalnız uzun kelimede). */
function basi(w, k) {
  if (w.startsWith(k)) return true;
  if (/m[iu]yor/.test(k) && !/m[iu]yor/.test(w)) return false;   // "çalışıyor", "çalışmıyor"un harf hatası değildir
  if (k.length < 6 || w.length < k.length - 1 || w[0] !== k[0] || w[1] !== k[1]) return false;
  for (const n of [k.length - 1, k.length, k.length + 1]) {
    const p = w.slice(0, n); let i = 0;
    while (i < p.length && p[i] === k[i]) i++;
    if (i > 1 && (p.slice(i + 1) === k.slice(i + 1) || p.slice(i) === k.slice(i + 1) || p.slice(i + 1) === k.slice(i))) return true;
  }
  return false;
}
const parca = new Map();
const ayir = (g) => parca.get(g) || (parca.set(g, g.split('|')), parca.get(g));
const grupVar = (metin, kelimeler, g) => ayir(g).some((k) => (k.includes(' ') ? ` ${metin}`.includes(` ${k}`) : k.length < 3 ? kelimeler.includes(k) : kelimeler.some((w) => basi(w, k))));

/** Yöneticinin öğrettiği cevap: anahtar kelimeleri sorusundan çıkar. */
const ogretilen = (b) => ({ id: b.id, r: b.roller, soru: b.soru, c: b.cevap, k: [...new Set(anlamli(b.soru).map((w) => w.slice(0, 4)))], ogrenildi: true });

/** Rolün bildiği her şey. Aynı kimlikli öğretilmiş kayıt hazır cevabın yerine geçer; 'kapali' olan söylenmez. */
export function bilgiListesi(rol, ogrenilen = []) {
  const o = new Map(ogrenilen.map((b) => [b.id, b]));
  return [...ogrenilen.filter((b) => b.durum === 'acik').map((b) => { const h = BILGI.find((x) => x.id === b.id); return h ? { ...h, r: b.roller, c: b.cevap, koc: undefined, ogrenildi: true } : ogretilen(b); }),
    ...BILGI.filter((b) => !o.has(b.id))].filter((b) => b.r.includes('*') || b.r.includes(rol));
}

/** Boş ekranda gösterilen örnek sorular. */
export const ornekler = (rol, ogrenilen = [], n = 5) => {
  const l = bilgiListesi(rol, ogrenilen);
  return [...l.filter((b) => !b.r.includes('*') && b.r.length < 3), ...l.filter((b) => b.r.includes('*') || b.r.length >= 3)].slice(0, n).map((b) => ({ id: b.id, soru: b.soru }));
};

/**
 * tur: 'cevap' (bilgi) · 'secenek' (emin değil, sorar) · 'yonetici' (karar insanda) · 'saglik' · 'acil' · 'bilmiyor'
 * sor: "Yöneticiye sor" düğmesi gösterilsin mi
 */
export function cevapla(rol, soru, ogrenilen = []) {
  const c = cevapBul(rol, soru, ogrenilen);
  return rol === 'admin' ? { ...c, sor: false, metin: YONETICI[c.tur] || c.metin } : c;
}
function cevapBul(rol, soru, ogrenilen) {
  const metin = sade(soru), kelimeler = metin.split(' ').filter(Boolean);
  if (!kelimeler.length) return { tur: 'bilmiyor', metin: 'Sorunu birkaç kelimeyle yaz.', sor: false };
  if (ACIL.test(metin)) return CEVAP_ACIL;
  if (BOGULMA.test(metin)) return CEVAP_BOGULMA;
  if (TIBBI.test(metin)) return CEVAP_TIBBI;
  if (BAS.test(metin)) return CEVAP_BAS;
  const liste = bilgiListesi(rol, ogrenilen).filter((x) => !DEGIL[x.id]?.test(metin)), anlam = anlamli(soru);
  const ayni = liste.find((b) => sadeSoru(b, b.soru) === metin);
  const puanli = liste.map((b) => {
    const tutan = b.k.filter((g) => grupVar(metin, kelimeler, g)).length;
    const kapsam = b.k.length ? tutan / b.k.length : 0;
    const soruda = anlam.length ? anlam.filter((w) => b.k.some((g) => grupVar(w, [w], g))).length / anlam.length : 0;
    const kalip = !!b.y?.test(metin);
    // Öğretilen cevap kısa ve rastlantı eseri uymasın: en az iki kelime tutmalı.
    const tam = b.ogrenildi && !BILGI.some((x) => x.id === b.id) ? tutan >= 2 && kapsam >= 0.75 : kalip || kapsam === 1;
    return { b, tam, tutan, kapsam, soruda, konu: b.ogrenildi || grupVar(metin, kelimeler, b.k[0]), p: tutan + soruda + kapsam + (kalip ? 3 : 0) };
  }).sort((x, y) => y.p - x.p);
  const tamlar = puanli.filter((x) => x.tam), en = tamlar[0];
  const ver = (b) => ({ tur: 'cevap', id: b.id, soru: b.soru, metin: b.c, git: b.git, koc: b.koc, sor: true });

  if (ayni) return ver(ayni);
  const e = (!kvkkKonusu(soru) || ENGELLI.some((x) => sadeSoru(x, x[1]) === metin)) && engelliCevap(soru);
  if (e) {
    // "Engelliyim, kart açabilir miyim" kart sorusudur: söz çıkınca hazır cevabı olan soru o cevabı alır.
    const kalan = metin.replace(/\b((bedensel|fiziksel|ortopedik|gorme|isitme) )?engel(liyim|liyiz|im var)\b/, '').trim();
    const c = /_basla$/.test(e.id) && kalan && kalan !== metin && cevapla(rol, kalan, ogrenilen);
    return c?.tur === 'cevap' ? c : e;
  }
  if (en?.b.acik) return ver(en.b);
  if (kvkkKonusu(soru)) return { tur: 'yonetici', sor: true, metin: 'Bu, kişisel verilerinle ilgili bir istek olabilir ve yasal süresi var. "Yöneticiye sor"a dokunursan başvuru olarak kaydedilir ve cevabı Soruların bölümünde görürsün.' };
  if (SAGLIK.test(metin)) return CEVAP_SAGLIK;
  if (HASSAS.test(metin)) return CEVAP_HASSAS;
  if (en && !(tamlar[1] && tamlar[1].p === en.p)) return ver(en.b);
  const secenek = puanli.filter((x) => x.tam || (x.kapsam >= 0.5 && x.soruda > 0 && x.konu)).slice(0, 3).map(({ b }) => ({ id: b.id, soru: b.soru }));
  if (secenek.length) return { tur: 'secenek', secenek, sor: true, metin: 'Tam emin olamadım. Bunlardan birini mi soruyorsun?' };
  return { tur: 'bilmiyor', sor: true, metin: 'Bunu bilmiyorum, uydurmak da istemem. "Yöneticiye sor"a dokunursan cevabı burada görürsün.' };
}

/* ─── DENETÇİ ─── Öğretilen cevap yayına girmeden ve her panel açılışında bu süzgeçten geçer. */
const SOZ = /\b(garanti (ediyor|ederiz|veriyor)|kesinlikle sponsor|soz veriyoruz|mutlaka (sponsor|kazan))/;

/** Sınav: sabit sorulara beklenen cevap geliyor mu? Yanlışları döner. */
export const sinav = (ogrenilen = []) => SINAV.map(([rol, soru, beklenen]) => ({ rol, soru, beklenen, gelen: ((c) => (c.tur === 'cevap' ? c.id : c.tur))(cevapla(rol, soru, ogrenilen)) }))
  .filter((x) => x.gelen !== x.beklenen);

/** Metnin kendisindeki sorunlar: kişisel veri, söz, oran, sağlık, güvenlik. */
export function metinSorunlari(yeni) {
  const s = [], soru = String(yeni.soru || '').trim(), cevap = String(yeni.cevap || '').trim();
  const ikisi = `${soru} ${cevap}`;
  if (!yeni.roller?.length || yeni.roller.some((r) => !ROLLER[r])) s.push('Kimlere cevap verileceğini seç.');
  if (soru.length < 8 || soru.length > 200) s.push('Soruyu 8 ile 200 harf arasında yaz.');
  if (cevap.length < 10 || cevap.length > 1000) s.push('Cevabı 10 ile 1000 harf arasında yaz.');
  if (kisiselVeriVar(ikisi)) s.push('Telefon, e-posta ya da kimlik numarası var. Herkes okuyacağı için çıkar.');
  if (SOZ.test(sade(cevap))) s.push('Cevapta kesin söz var. Sponsor ya da kazanç sözü verme.');
  if (/% ?\d|\d ?%|yuzde \d/.test(cevap.toLocaleLowerCase('tr').replace('yüzde', 'yuzde'))) s.push('Oran yazma. Pay oranı sözleşmede yazar, yeni metni avukat onaylamadı.');
  if (SAGLIK.test(sade(ikisi)) || TIBBI.test(sade(ikisi)) || BAS.test(sade(ikisi))) s.push('Sağlık konusu ajana öğretilemez.');
  if (ACIL.test(sade(ikisi))) s.push('Güvenlik konusu ajana öğretilemez; bu soruları sen okumalısın.');
  if (new Set(anlamli(soru).map((w) => w.slice(0, 4))).size < 2 && !BILGI.some((b) => b.id === yeni.id)) s.push('Soruyu biraz daha açık yaz; tek kelimeyle yanlış sorulara cevap verir.');
  return s;
}
/** Yeni öğretilecek cevabın sorunları (boş liste = öğretilebilir). */
export function ogretimDenetle(yeni, ogrenilen = []) {
  const s = metinSorunlari(yeni);
  if (s.length) return s;
  const diger = ogrenilen.filter((b) => b.id !== yeni.id);
  const cakisan = diger.find((b) => b.durum === 'acik' && sade(b.soru) === sade(yeni.soru) && b.roller.some((r) => yeni.roller.includes(r)));
  if (cakisan) return ['Bu soru zaten öğretilmiş. Eskisini durdur ya da düzelt.'];
  const once = new Set(sinav(diger).map((x) => x.rol + x.soru));
  const bozulan = sinav([...diger, { ...yeni, durum: 'acik' }]).filter((x) => !once.has(x.rol + x.soru));
  return bozulan.length ? [`Bu cevap başka soruları bozuyor. Örnek: "${bozulan[0].soru}". Soruyu daha açık yaz.`] : [];
}
