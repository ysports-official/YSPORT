/**
 * YAZIM AJANI — Türkçe yazım denetçisi. SAF; hiçbir yazıyı kendisi değiştirmez, yanlışı ve doğrusunu gösterir.
 *  - Her gün: scripts/yazimDenetle.mjs uygulamadaki ve sitedeki BÜTÜN yazılara bakar (bilinen sözcük + aşağıdaki kurallar).
 *  - Uygulamada: yönetici paneli açılınca duyurulara ve ajana öğretilen cevaplara bakar.
 * Sporcunun, velinin ve destek yazan kişinin yazısı DENETLENMEZ.
 */
import { SOZCUKLER } from '../data/yazimSozlugu.js';

const kucuk = (s) => s.toLocaleLowerCase('tr');
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const sade = (s) => s.replace(/[çğıöşü]/g, (c) => HARF[c]);
/** Yan yana harf, rakam, nokta, / ya da @ varsa kimlik, adres ya da dosya adıdır; } ya da kapanan tırnaktan sonrası ektir. Sözcük sayılmaz. */
export const SOZCUK = /(?<![\p{L}\d_./@#}'’-]|\p{L}["”])\p{L}+(?:['’]\p{L}+)?(?![\p{L}\d_/@]|[.-]\p{L})/gu;

/** Sık yapılan yanlışlar: [yanlış, doğrusu]. Sonuna ek gelebilenlerde yanlış, sözcüğün başıdır (…*). */
export const SIK_YANLIS = Object.freeze([
  ['yanlız', 'yalnız'], ['yanlızca', 'yalnızca'], ['yalnış*', 'yanlış'], ['herkez*', 'herkes'], ['herşey*', 'her şey'], ['birşey*', 'bir şey'], ['hiçbirşey*', 'hiçbir şey'],
  ['hergün', 'her gün'], ['herzaman', 'her zaman'], ['heryer*', 'her yer'], ['pekçok', 'pek çok'], ['şuan', 'şu an'], ['şuanda', 'şu anda'], ['yada', 'ya da'], ['hiç bir', 'hiçbir'], ['her hangi*', 'herhangi'],
  ['bir çok', 'birçok'], ['bir kaç', 'birkaç'], ['bir az', 'biraz'], ['tabi ki', 'tabii ki'], ['tabiki', 'tabii ki'], ['oysa ki', 'oysaki'], ['hal bu ki', 'hâlbuki'], ['çünki', 'çünkü'],
  ['malesef', 'maalesef'], ['orjinal*', 'orijinal'], ['süpriz*', 'sürpriz'], ['şöför*', 'şoför'], ['makina*', 'makine'], ['egzersis*', 'egzersiz'], ['antreman*', 'antrenman'], ['antremen*', 'antrenman'], ['antranman*', 'antrenman'],
  ['antranör*', 'antrenör'], ['antremör*', 'antrenör'], ['klüp*', 'kulüp'], ['klüb*', 'kulüb'], ['fedarasyon*', 'federasyon'], ['fedorasyon*', 'federasyon'], ['temsilçi*', 'temsilci'], ['sponsör*', 'sponsor'], ['isponsor*', 'sponsor'],
  ['şarz*', 'şarj'], ['eşortman*', 'eşofman'], ['döküman*', 'doküman'], ['insiyatif*', 'inisiyatif'], ['laboratuar*', 'laboratuvar'], ['labratuvar*', 'laboratuvar'],
  ['farket*', 'fark et'], ['farked*', 'fark ed'], ['terket*', 'terk et'], ['terked*', 'terk ed'], ['redet*', 'reddet'], ['red et*', 'reddet'], ['red ed*', 'redded'], ['kayıd ol*', 'kaydol'], ['mahfet*', 'mahvet'], ['hakket*', 'hak et'], ['arzet*', 'arz et'],
  ['müsade*', 'müsaade'], ['mütevazi', 'mütevazı'], ['muhattap*', 'muhatap'], ['mahsül*', 'mahsul'], ['karekter*', 'karakter'], ['gurup*', 'grup'], ['proğram*', 'program'],
  ['başvuru da bulun*', 'başvuruda bulun'], ['e posta*', 'e-posta'], ['eposta*', 'e-posta'],
  ['kiprik*', 'kirpik'], ['hoşgeldin*', 'hoş geldin'], ['hoşbulduk', 'hoş bulduk'], ['hoşçakal*', 'hoşça kal'], ['arasıra', 'ara sıra'], ['ardarda', 'art arda'], ['başbaşa', 'baş başa'], ['herbiri*', 'her biri'], ['birdaha', 'bir daha'], ['hiçkimse*', 'hiç kimse'], ['sağol', 'sağ ol'],
  ['mahçup*', 'mahcup'], ['ultrasyon*', 'ultrason'], ['stajer*', 'stajyer'], ['kollej*', 'kolej'], ['ambülans*', 'ambulans'], ['traş*', 'tıraş'], ['klavuz*', 'kılavuz'], ['ilkyardım*', 'ilk yardım'], ['önsöz*', 'ön söz'], ['müteahit*', 'müteahhit'], ['profosyonel*', 'profesyonel'], ['performas*', 'performans'], ['o de', 'o da'],
  ['smörör*', 'smaçör'], ['kondüsyon*', 'kondisyon'], ['kondüsyön*', 'kondisyon'],
]);

const SIK = SIK_YANLIS.map(([y, d]) => [new RegExp(`(?<![\\p{L}\\d])${y.replace('*', '')}${y.endsWith('*') ? '\\p{L}*' : ''}(?![\\p{L}\\d])`, 'u'), d]);

/** Türkçe harfi unutulmuş yazılış → doğrusu. Listede yalnız harfsiz hâli Türkçe OLMAYAN sözcükler var ("on/ön" gibi çiftler yok). */
const TURKCESI = new Map(SOZCUKLER.split(' ').map((w) => [sade(w), w]));

/** Son ünlüye göre soru eki ve "de": geldi mi, oldu mu, o da, ben de. */
const EK = { a: ['mı', 'da'], ı: ['mı', 'da'], o: ['mu', 'da'], u: ['mu', 'da'], e: ['mi', 'de'], i: ['mi', 'de'], ö: ['mü', 'de'], ü: ['mü', 'de'] };
// Yazılışı kalın, okunuşu ince biten alıntı sözcükler (kabul mü, saat de).
const INCE = /(kabul|saat|gol|rol|hal|kontrol|futbol|basketbol|voleybol|hentbol|alkol|sembol|petrol|meşgul|dikkat|sıhhat|şefkat|hakikat|menfaat|festival|santral|ideal|normal|spiral|harf|usul|protokol|parol|terminal|final|sosyal|moral|metal|emsal)$/;
const sonUnlu = (s) => [...s].reverse().find((c) => EK[c]);
const KISALTMA = /(?:^|[\s(])(?:vb|vs|örn|ör|dk|sn|sa|no|bkz|m|md|s|t\.c|a\.ş|şti|ltd|cad|sok|mah|av|dr|prof|doç|tel|yy|maks|min|ort|yön|fed|\p{L}|\d+)$/iu;

/** Bitişik yazılmış soru eki. Yalnız başka anlamı olamayacak biçimler: "adımı", "hanımısın" gibi doğru sözcüklere dokunmaz. */
const SORU_BITISIK = /(?<!\p{L})(\p{L}*(?:yor|[ae]ca[kğ]|[ae]ce[kğ])|var|yok|hazır|değil)(m[ıiuü](?:s[ıiuü]n(?:[ıiuü]z)?|y[ıiuü][mz]|yd[ıiuü])?)(?!\p{L})/gu;

/** Tek bir yazıdaki yanlışlar: [{ kod, yanlis, dogru }] */
export function yazimBul(metin) {
  const l = [], m = kucuk(metin), ekle = (kod, yanlis, dogru) => l.push({ kod, yanlis, dogru });
  for (const [r, d] of SIK) { const x = m.match(r); if (x) ekle('SIK_YANLIS', x[0], d); }
  for (const [w] of m.matchAll(SOZCUK)) { const d = TURKCESI.get(w); if (d) ekle('TURKCE_HARF', w, d); }
  for (const [, w, ek] of m.matchAll(/(\p{L}+) (mı|mi|mu|mü|da|de|ta|te)(?![\p{L}'’\d])/gu)) {
    const u = sonUnlu(w), soru = ek[0] === 'm', d = u && !INCE.test(w) && w.length > 1 && EK[u][soru ? 0 : 1];
    if (d && d !== ek) ekle('EK_UYUMU', `${w} ${ek}`, `${w} ${d}`);
  }
  for (const [x, w, ek] of m.matchAll(SORU_BITISIK)) ekle('SORU_EKI', x, `${w} ${ek}`);
  for (const [x, w] of m.matchAll(/(?<![\p{L}])(ve|ile|için|bu|bir|olan|veya|ama) \1(?![\p{L}])/gu)) ekle('IKI_KEZ', x, w);
  for (const [x, a, b] of metin.matchAll(/(\p{L}+) +([,.;:!?])(?=\s|$)/gu)) ekle('BOSLUK', x, a + b);
  for (const [x, a, b] of metin.matchAll(/(\p{Ll}{2,}),(\p{L}{2,})/gu)) ekle('BOSLUK', x, `${a}, ${b}`);
  for (const [x, a, b] of metin.matchAll(/([^\s.]+) {2,}(\p{L}+)/gu)) if (!/[·|:]$/.test(a)) ekle('BOSLUK', x, `${a} ${b}`);
  for (const [x, a, b] of metin.matchAll(/(\p{Ll}{3,}[.!?])(\p{Lu}\p{Ll}{2,})/gu)) ekle('BOSLUK', x, `${a} ${b}`);
  for (const [x, a] of metin.matchAll(/(\p{L}{2,})\.\.(?![.\p{L}\d/])/gu)) ekle('NOKTA', x, `${a}.`);
  for (const x of metin.matchAll(/(\p{L}{2,})[.!?] (\p{Ll}\p{L}+)/gu)) if (!KISALTMA.test(metin.slice(0, x.index + x[1].length))) ekle('BUYUK_HARF', x[0], `${x[0].slice(0, -x[2].length)}${x[2][0].toLocaleUpperCase('tr')}${x[2].slice(1)}`);
  return l;
}

export const KURALLAR = Object.freeze({
  SIK_YANLIS: 'Sık yapılan yazım yanlışı', TURKCE_HARF: 'Türkçe harf unutulmuş', EK_UYUMU: 'Ayrı yazılan ek uymuyor', IKI_KEZ: 'Sözcük iki kez yazılmış',
  SORU_EKI: 'Soru eki ayrı yazılır', NOKTA: 'İki nokta yan yana', BOSLUK: 'Boşluk yanlış', BUYUK_HARF: 'Cümle küçük harfle başlıyor',
});
/** Yönetici panelindeki denetim. yazilar: [{ yer, metin }] */
export function yazimDenetle({ yazilar = [] }) {
  return yazilar.flatMap(({ yer, metin }) => yazimBul(String(metin || '')).map((x) => ({
    kod: x.kod, seviye: 'uyari', baslik: KURALLAR[x.kod], nerede: `${yer}: "${x.yanlis}" yerine "${x.dogru}"`, yap: 'Yazıyı düzeltip yeniden yayınla.' })));
}

/* ─── AJANIN SINAVI ─── */
const Y = (metin, ...beklenen) => ({ ad: metin, yazilar: [{ yer: 'd', metin }], beklenen });
export const VAKALAR = [
  Y('Yarın seçme var, herkes gelsin.'), Y('Yanlız kartı olan gelsin.', 'SIK_YANLIS'), Y('Herşey hazır.', 'SIK_YANLIS'), Y('Şuan kayıt açık.', 'SIK_YANLIS'), Y('Veli yada antrenör gelsin.', 'SIK_YANLIS'),
  Y('Antremanlar başladı.', 'SIK_YANLIS'), Y('Bir çok kulüp katıldı.', 'SIK_YANLIS'), Y('Değişikliği farketmedim.', 'SIK_YANLIS'), Y('Klüpler başvurabilir.', 'SIK_YANLIS'),
  Y('Olcum gunu yarin.', 'TURKCE_HARF'), Y('Sporcularin listesi', 'TURKCE_HARF'), Y('Sözleşme imzalandi.', 'TURKCE_HARF'),
  Y('Geldin mı?', 'EK_UYUMU'), Y('Geldin mi, oldu mu, gördün mü, aldın mı?'), Y('Sen da gel.', 'EK_UYUMU'), Y('Sen de gel, o da gelsin.'), Y('Teklif kabul mü, futbol mü?'), Y('Kitap ta getir.', 'EK_UYUMU'),
  Y('Kulüp ve ve sporcu', 'IKI_KEZ'), Y('Yavaş yavaş ısın, tek tek gelin.'), Y('Saat onda , salonda.', 'BOSLUK'), Y('Boks,güreş ve judo', 'BOSLUK'), Y('İki  boşluk', 'BOSLUK'), Y('Ücret 1.500,50 TL'),
  Y('Seçme bitti. sonuçlar yarın.', 'BUYUK_HARF'), Y('Top, forma vb. malzemeyi getir.'), Y('Tüzük m. 5 uygulanır.'),
  Y('Yarın geliyormusun?', 'SORU_EKI'), Y('Hazırmısınız?', 'SORU_EKI'), Y('Kartın varmı?', 'SORU_EKI'), Y('Maça katılacakmısın?', 'SORU_EKI'), Y('Geliyor musun, hazır mısınız, kartın var mı?'), Y('Adımı ve yardımı unutma, varmış gibi yapma.'),
  Y('Kayıt bitti.. Sonuç yarın.', 'NOKTA'), Y('Koşu, yüzme ve bisiklet...'), Y('Kayıtlar açıldı.Herkes gelsin.', 'BOSLUK'), Y('Hoşgeldiniz!', 'SIK_YANLIS'), Y('Hoş geldiniz, her biri hazır, art arda koşun.'), Y('Birdaha dene.', 'SIK_YANLIS'), Y('Mahçup olma.', 'SIK_YANLIS'),
  Y('O de gelsin.', 'SIK_YANLIS'), Y('Ünvanı ve istekası var.'), Y('Vücuda iyi gelir, vücudun ısınsın.'), Y('Adres: ysports-31e37.web.app'), Y('Samsun karate seçmesi 15.30’da.'), Y('Ön kayıt on kişiyle başladı.'),
];
