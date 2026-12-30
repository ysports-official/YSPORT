/**
 * FEDERASYON İLİŞKİLERİ — her spor dalının federasyonuyla yazışma, cevaplama ve takip. SAF; yönetici ekranı açılınca çalışır.
 * Kimseye mesaj GÖNDERMEZ: taslağı yazar, gelen yazıyı tanıyıp cevap önerir, ne zaman hatırlatılacağını söyler; gönderen yönetici.
 * Her taslak Y SPORTS'un resmî kurum olmadığını söyler (Spor Kanunu m.47/6). Sporcu adı, pay oranı ve para sözü geçmez.
 */
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { DESTEK_EPOSTA, UNVAN } from '../data/iletisim.js';
import { sade } from './cevapAjani.js';

const GUN = 864e5;
const gunMs = (g) => { const [y, a, d] = String(g || '').split('-').map(Number); return y ? new Date(y, a - 1, d).getTime() : 0; };
const dur = (m) => { throw new Error(m); };

/** Dallar federasyona göre toplanır: 76 dalın tek tek değil, federasyon federasyon muhatabı var. */
export const FEDERASYONLAR = Object.freeze([...SPORTS_CATALOG.reduce((m, s) => {
  const f = s.federasyon || {}, ad = f.ad || '';
  if (!ad) return m;
  const id = sade(ad).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const x = m.get(id) || { id, ad, web: f.web || '', dallar: [] };
  x.dallar.push(s.name);
  return m.set(id, x);
}, new Map()).values()]);
export const FEDERASYONSUZ = Object.freeze(SPORTS_CATALOG.filter((s) => !s.federasyon?.ad).map((s) => ({ dal: s.name, not: s.federasyon?.not || '' })));

export const DURUMLAR = Object.freeze({
  yazilmadi: 'Yazılmadı', yazildi: 'Yazıldı, cevap bekleniyor', hatirlatildi: 'Hatırlatıldı', cevapladi: 'Cevap geldi, sıra bizde', cevaplandi: 'Cevapladık', isbirligi: 'Birlikte çalışıyoruz', olmadi: 'Şimdilik olmadı', istemiyor: 'Yazılmasını istemiyor',
});
export const SONRAKI = Object.freeze({
  yazilmadi: ['yazildi', 'cevapladi'], yazildi: ['cevapladi', 'hatirlatildi', 'olmadi', 'istemiyor'], hatirlatildi: ['cevapladi', 'olmadi', 'istemiyor'],
  cevapladi: ['cevaplandi', 'isbirligi', 'olmadi', 'istemiyor'], cevaplandi: ['cevapladi', 'yazildi', 'isbirligi', 'olmadi', 'istemiyor'],
  isbirligi: ['cevapladi', 'yazildi', 'olmadi', 'istemiyor'], olmadi: ['cevapladi', 'istemiyor'], istemiyor: [],
});
/** Her federasyondan öğrenilmesi gerekenler. Cevap kayda geçer. */
export const KONULAR = Object.freeze({
  menajer: ['Menajer ve temsilci kuralı', 'Sporcuyu sponsorla buluşturan kişi ya da firma için federasyonunuzun belge veya izin şartı var mı?'],
  reklam: ['Reklam ve forma kuralı', 'Sporcunun formasında ve sosyal medyasında sponsor adı kullanmasının kuralları nelerdir? Önceden izin gerekir mi?'],
  lisans: ['Lisans kontrolü', 'Bir sporcunun lisansının geçerli olduğunu nereden ve nasıl doğrulayabiliriz?'],
  yas: ['Yaş ve katılım', 'Lisans ve yarışmalar için en küçük yaş nedir, 18 yaşından küçükler için velilerden hangi belgeler istenir?'],
  takvim: ['Seçme ve yarışma takvimi', 'Seçme ve yarışma takvimini nereden takip edebiliriz? Uygulamada sizin sayfanıza bağlantı verebilir miyiz?'],
  kisi: ['Yetkili kişi', 'Bu konularda yazışabileceğimiz birimin adı ve kurumsal e-posta adresi nedir?'],
});

const IMZA = `\n\nSaygılarımızla,\nY SPORTS · ${UNVAN}\n${DESTEK_EPOSTA}`;
const KIMIZ = 'Y SPORTS, sporcuların ölçüm ve gelişimlerini kaydettiği, kulüp ve sponsorlarla tanıştığı özel bir uygulamadır. Resmî bir kurum değiliz ve federasyonunuz adına hareket etmiyoruz.';
export const eksikKonular = (k) => Object.keys(KONULAR).filter((x) => !String(k?.cevaplar?.[x] || '').trim());
/** tur: ilk | hatirlatma | bilgi (eksik kalan soruları yeniden sorar) */
export function mesaj(f, k, tur = 'ilk') {
  const sorular = eksikKonular(k).map((x, i) => `${i + 1}. ${KONULAR[x][1]}`).join('\n');
  const bas = `Sayın ${f.ad} yetkilisi,\n\n`;
  if (tur === 'hatirlatma') return `${bas}Kısa süre önce ${f.dallar.join(', ')} sporcularıyla ilgili birkaç soru göndermiştik. Yoğunluğunuzu biliyoruz; uygun olduğunuzda cevabınızı ya da doğru birimi yazmanız bize yeter.\n\n${KIMIZ}${IMZA}`;
  if (tur === 'bilgi') return `${bas}Desteğiniz için teşekkür ederiz. ${sorular ? `Kurallarınıza uygun çalışmak için şu konularda da bilginizi rica ediyoruz:\n\n${sorular}` : 'Kurallarınızda bir değişiklik olduysa bize yazmanızı rica ediyoruz.'}\n\n${KIMIZ}${IMZA}`;
  return `${bas}${KIMIZ} Uygulamamızda ${f.dallar.join(', ')} için de yer var.\n\nKurallarınıza aykırı bir iş yapmamak için şu soruların cevabını rica ediyoruz:\n\n${sorular}\n\nDilerseniz uygulamayı kısa bir görüşmede gösterebiliriz.${IMZA}`;
}

/** CEVAPLAYICI: gelen yazının konusunu tanır, cevap taslağı önerir. Emin değilse "bilmiyorum" der. [konu, desen, cevap, elle] — elle: yönetici ya da avukat görmeden gönderilmez. */
const CEVAPLAR = [
  ['istemiyor', /yazmayin|(?<!(ucret|bedel|para|odeme|belge|izin|evrak|sart) )istemiyoruz|ilgilenmiyoruz|iletisime gecmeyin|rahatsiz etmeyin|liste\w* cikar|(mesaj|posta|ileti|yazi) gondermeyin/, 'Bildiriminiz için teşekkür ederiz. Size bir daha yazmayacağız.'],
  ['otomatik', /otomatik (olarak|yanit|cevap|ileti|mesaj)|ofis disinda|izinde(yim|dir)|yanitlamayin/, '', 'Bu, otomatik bir ileti; gerçek cevap değil. "Cevap geldi" diye işaretleme, bekle.'],
  ['hukuk', /izinsiz|hukuki|ihtar|yasal (yol|islem|hak)|noter|haksiz kullan|marka\w* \w*kullan|dava|avukat|savcilik|suc duyurusu|kaldir(in|man|ilma)|(adini|adimizi|armamiz|amblem)\w*( \w+)? kullan|aykiri|yetkiniz|logomuz|unvan/, 'Uyarınız için teşekkür ederiz. Konuyu hemen inceliyoruz. Federasyonunuz adına hareket etmiyoruz. Hangi sayfa ya da ifadeden söz ettiğinizi yazarsanız önceliğimiz onu düzeltmek olacak.', 'Göndermeden önce avukata göster. Sözü edilen içeriği hemen kontrol et.'],
  ['ret', /uygun (gorulme|bulunma|bulmu|degil)|mumkun (degil|gorunmu|olma)|calismamakta|calismiyoruz|(cevap|yanit) veremiyoruz|kabul ed(ilme|emi)|reddedil|dusunmuyoruz|sicak bakm/, 'Cevabınız için teşekkür ederiz. Kararınıza saygı duyuyoruz. Kurallarınıza uygun çalışmayı sürdüreceğiz; ileride görüşmek isterseniz bize yazabilirsiniz.', 'Oku: gerçekten hayır mı, yoksa yalnız bir gün ya da konu mu uymadı? Hayırsa "Şimdilik olmadı" diye işaretle.'],
  ['veri', /kvkk|kisisel veri|veri gizlilig|cocuk\w* (\w+ )?(veri|bilgi)|saglik veri|(veri|bilgi)\w* kim(ler)?le paylas|(veri|bilgi)\w* tutuyor|verilerin korunmasi|veli\w* (izn|izin|onay|riza)|(veri|bilgi)\w* (guvende|nasil sakla|nerede sakla)/, 'Sporcu bilgileri KVKK\'ya göre işlenir. 18 yaşından küçük sporcunun profili veli onayı olmadan görünmez. Kişi verisini öğrenebilir, düzelttirebilir ve sildirebilir. Aydınlatma metnimizi ayrıca iletebiliriz.', 'KVKK metnini ekle.'],
  ['para', /ucret|bedel|odeme|\bpay\b|\bpayi|komisyon|katki pay|\bgelir(i|imiz|inden|den)?\b|kazanc|aidat|\byuzde\b/, 'Mali konular sözleşmeyle ve hukuk danışmanımızın görüşüyle belirlenir. Beklentinizi yazılı iletirseniz değerlendirip size dönelim.', 'Oran ya da tutar yazma. Karar senin; önce avukat ve mali müşavir.'],
  ['resmi', /resmi yazi|dilekce|kep\b|evrak|ust yazi|antetli|islak imza/, 'Bilgilendirme için teşekkür ederiz. Talebimizi resmî yazıyla iletiyoruz. Yazının hangi birime ve hangi adrese gönderileceğini belirtir misiniz?', 'Dilekçeyi sen imzala.'],
  ['gorusme', /toplanti|gorusme|gorusel|randevu|telefonla|arayin|\bara(yabilir|yalim|risiniz|rsaniz|manizi)|konusalim|zoom|cevrim ici|ziyaret|yuz yuze|(pazartesi|sali|carsamba|persembe|cuma) .*uygun mu|konusmak iste|ofisimiz|bekleriz|misafir/, 'Görüşme öneriniz için teşekkür ederiz. Size uygun birkaç gün ve saat yazarsanız birine göre plan yapalım.'],
  ['menajer', /menajer|temsilci|aracilik|sporcu ajan/, 'Menajerlik ve temsilcilik kuralınızı bildirdiğiniz için teşekkür ederiz. Gereken belge ve başvuru yolunu paylaşırsanız ona göre hareket edeceğiz.', 'Cevabı "Menajer ve temsilci kuralı" bölümüne yaz ve avukata ilet.'],
  ['bekle', /(birim|kurul|baskan|genel sekreter)\w* (iletil|yonlendiril|sunul|aktaril)|degerlendirmeye alin|incelemeye alin|inceleniyor|degerlendiriliyor|donus (yapilacak|yapacag|saglanacak)|size donecegiz|(kurul|toplanti)\w* (gorusulecek|ele alinacak|degerlendirilecek)/, 'Bilgilendirmeniz için teşekkür ederiz. Cevabınızı bekliyoruz.', 'Asıl cevap daha gelmedi. İki hafta içinde gelmezse nazikçe sor.'],
  ['tanitim', /kimsiniz|ne ise yar|uygulamaniz(i|dan)? (nasil|nedir|hakkinda|ne )|nasil indir|kac sporcu|hangi (dal|il)|uygulama\w* hakkinda|daha (fazla|ayrintili) bilgi|tanitim\w* (gonder|dosya)/, `${KIMIZ} İsterseniz kısa bir görüşmede gösterebiliriz.`, 'Sayı sorulduysa bugünkü gerçek sayıyı kendin yaz; tahmin yazma.'],
  ['bilgi', /talimat|yonetmelik|web site|internet site|sayfamiz|sitemiz|web sayfa|on izin|yonerge|faaliyet program|takvim|ilgili birim|yetkili kisi|en kucuk yas|ekte|ektedir|linkte|lisans/, 'Paylaştığınız bilgi için teşekkür ederiz. Kurallarınızı inceleyip uygulamamızı ona göre düzenleyeceğiz.', 'Bilgiyi ilgili konuya yaz.'],
  ['olumlu', /memnun|isbirlig|olumlu|destekl|basarilar|tesekkur|begen|mutluluk|memnuniyet|tebrik|kolaylik\w* dile|destek olu|guzel/, 'Olumlu yaklaşımınız için teşekkür ederiz. Bir sonraki adım olarak uygulamayı kısa bir görüşmede gösterebiliriz. Hangi gün uygun olursunuz?'],
];
export function cevapOner(metin) {
  const m = sade(metin);
  if (m.trim().length < 5) return null;
  const x = CEVAPLAR.find(([, r]) => r.test(m));
  if (!x) return { konu: 'bilinmiyor', metin: '', not: 'Bu yazının konusunu tanıyamadım. Cevabı sen yaz.' };
  return { konu: x[0], metin: x[2] && `Sayın Yetkili,\n\n${x[2]}${IMZA}`, not: x[3] || '' };
}

const bosKayit = Object.freeze({ durum: 'yazilmadi', gecmis: [], iletisim: '', cevaplar: {} });
export const kaydi = (kayitlar, id) => ({ ...bosKayit, id, ...kayitlar.find((k) => k.id === id) });
export function ilerlet(k, d, gun) {
  if (!SONRAKI[k.durum]?.includes(d)) dur('Bu adım şu anda yapılamaz.');
  if (d === 'yazildi' && !k.iletisim) dur('Önce federasyonun kurumsal e-postasını ya da telefonunu yaz.');
  return { durum: d, gecmis: [...k.gecmis, { d, gun }].slice(-40) };
}
const sonGun = (k) => gunMs(k.gecmis.at(-1)?.gun);

/** Hangi federasyon önce: uygulamada en çok sporcusu görünen dal. */
export function sirala(kayitlar, sporcular) {
  const say = new Map();
  for (const s of sporcular) say.set(s.sporDali, (say.get(s.sporDali) || 0) + 1);
  return FEDERASYONLAR.map((f) => ({ f, k: kaydi(kayitlar, f.id), n: f.dallar.reduce((t, x) => t + (say.get(x) || 0), 0) })).sort((a, b) => b.n - a.n || a.f.ad.localeCompare(b.f.ad, 'tr'));
}
export const HAFTALIK = 3;
/** Bugün yapılacaklar, en acil önce. */
export function takip(kayitlar, sporcular, gun) {
  const l = [], simdi = gunMs(gun);
  let yeni = HAFTALIK - kayitlar.filter((k) => (k.gecmis || []).some((x, i) => x.d === 'yazildi' && i === 0 && simdi - gunMs(x.gun) < 7 * GUN)).length;
  for (const { f, k, n } of sirala(kayitlar, sporcular)) {
    const g = Math.floor((simdi - sonGun(k)) / GUN);
    if (k.durum === 'cevapladi') l.push({ f, k, oncelik: 0, is: 'Federasyon cevap yazdı. Cevabını hazırla.', cevap: true });
    else if (k.durum === 'yazildi' && g >= 14) l.push({ f, k, oncelik: 1, is: 'İki haftadır cevap yok. Bir kez hatırlat.', mesaj: 'hatirlatma', d: 'hatirlatildi' });
    else if (k.durum === 'hatirlatildi' && g >= 21) l.push({ f, k, oncelik: 2, is: 'Hatırlatmaya cevap yok. Telefonla ara; olmazsa "Şimdilik olmadı" diye kapat.' });
    else if (k.durum === 'cevaplandi' && g >= 30 && eksikKonular(k).length) l.push({ f, k, oncelik: 3, is: `${eksikKonular(k).length} konuda cevap eksik. Yeniden sor.`, mesaj: 'bilgi', d: 'yazildi' });
    else if (k.durum === 'isbirligi' && g >= 90) l.push({ f, k, oncelik: 3, is: 'Üç aydır konuşulmadı. Kurallar değişti mi, sor.', mesaj: 'bilgi', d: 'yazildi' });
    else if (k.durum === 'yazilmadi' && yeni > 0) { yeni--; l.push({ f, k, oncelik: 4, is: `${n ? `Uygulamada ${n} sporcusu görünüyor. ` : ''}${k.iletisim ? 'İlk yazıyı gönder.' : 'Sitesinden kurumsal e-postasını bul, yaz.'}`, ...(k.iletisim && { mesaj: 'ilk', d: 'yazildi' }) }); }
  }
  return l.sort((a, b) => a.oncelik - b.oncelik);
}
export const ozet = (kayitlar) => ({
  toplam: FEDERASYONLAR.length, yazilan: kayitlar.filter((k) => (k.gecmis || []).length).length, isbirligi: kayitlar.filter((k) => k.durum === 'isbirligi').length,
  cevap: kayitlar.reduce((n, k) => n + Object.keys(KONULAR).length - eksikKonular(k).length, 0), soru: FEDERASYONLAR.length * Object.keys(KONULAR).length,
});

export const KURALLAR = Object.freeze({
  ISTEMEYENE_YAZILDI: ['hata', '"Yazmayın" diyen federasyona yeniden yazılmış', 'Özür dile ve bir daha yazma.'],
  CEVAP_BEKLIYOR: ['hata', 'Federasyonun yazısı üç gündür cevap bekliyor', 'Federasyon ilişkileri ekranından cevabı hazırla ve gönder.'],
  KAYIT_BOZUK: ['uyari', 'Federasyon kaydı okunamıyor: durumu ya da tarihi yanlış', 'Yazılımcıya ilet; düzelene kadar bu federasyona yazma.'],
  ERKEN_HATIRLATMA: ['uyari', 'Federasyona iki hafta dolmadan hatırlatma yapılmış', 'Bir daha yazma, cevabını bekle.'],
  TAKIP_DURDU: ['uyari', 'Altı haftadır cevapsız kalan yazı izlenmedi', 'Bir kez hatırlat ya da telefonla ara; olmazsa "Şimdilik olmadı" diye kapat.'],
  COK_YAZILDI: ['uyari', 'Cevap gelmeden üst üste üçten çok yazılmış', 'Yazmayı bırak, telefonla ara.'],
  ILISKI_YOK: ['uyari', 'Bu ay hiçbir federasyonla yazışılmadı', `Haftada ${HAFTALIK} federasyona yaz. En çok sporcusu olan dal listede önce gelir.`],
  TANINMIYOR: ['uyari', 'Listede olmayan bir federasyon kaydı var', 'Yazılımcıya ilet: spor dalı listesi değişmiş olabilir.'],
  KURAL_SORULMADI: ['bilgi', 'Sponsor görüşmesi olan dalda reklam ve menajer kuralı öğrenilmedi', 'Sponsorla anlaşmadan önce federasyona sor, cevabı yaz.'],
});
/** kayitlar: federasyonIliskileri · sporcular: herkese açık kartlar · teklifDallari: sponsorluk teklifi alan sporcuların dalları */
export function federasyonDenetle({ kayitlar = [], sporcular = [], teklifDallari = [], gun }) {
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };
  const ad = new Map(FEDERASYONLAR.map((f) => [f.id, f.ad])), simdi = gunMs(gun);
  for (const k of kayitlar) {
    if (!ad.has(k.id)) { ekle('TANINMIYOR', k.id); continue; }
    if (k.durum && (!Object.hasOwn(DURUMLAR, k.durum) || (k.durum !== 'yazilmadi' && !k.gecmis?.length) || (k.gecmis || []).some((x) => !gunMs(x.gun) || gunMs(x.gun) > simdi))) { ekle('KAYIT_BOZUK', ad.get(k.id)); continue; }
    const g = k.gecmis || [], red = g.findIndex((x) => x.d === 'istemiyor');
    if (red >= 0 && red < g.length - 1) ekle('ISTEMEYENE_YAZILDI', ad.get(k.id));
    if (k.durum === 'cevapladi' && simdi - sonGun(k) >= 3 * GUN) ekle('CEVAP_BEKLIYOR', ad.get(k.id));
    if (['yazildi', 'hatirlatildi'].includes(k.durum) && simdi - sonGun(k) >= 42 * GUN) ekle('TAKIP_DURDU', ad.get(k.id));
    if (g.some((x, i) => i && x.d === 'hatirlatildi' && g[i - 1].d === 'yazildi' && gunMs(x.gun) - gunMs(g[i - 1].gun) < 14 * GUN)) ekle('ERKEN_HATIRLATMA', ad.get(k.id));
    let n = 0;
    for (const x of g) n = ['yazildi', 'hatirlatildi'].includes(x.d) ? n + 1 : 0;
    if (n > 3) ekle('COK_YAZILDI', ad.get(k.id));
  }
  if (sporcular.length && !kayitlar.some((k) => (k.gecmis || []).some((x) => simdi - gunMs(x.gun) < 30 * GUN))) ekle('ILISKI_YOK', `${FEDERASYONLAR.length} federasyon`);
  for (const f of FEDERASYONLAR) if (f.dallar.some((x) => teklifDallari.includes(x)) && eksikKonular(kaydi(kayitlar, f.id)).some((x) => ['menajer', 'reklam'].includes(x))) ekle('KURAL_SORULMADI', f.ad);
  const s = { hata: 0, uyari: 1, bilgi: 2 };
  return b.sort((x, y) => s[x.seviye] - s[y.seviye]);
}

/* ─── DENETÇİNİN SINAVI ─── */
const J = 'turkiye_judo_federasyonu', K = (durum, gecmis, ek) => ({ id: J, durum, gecmis: gecmis.map(([d, g]) => ({ d, gun: g })), cevaplar: {}, ...ek });
export const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'sporcu var, hiç yazılmamış', sporcular: [{ sporDali: 'Judo' }], beklenen: ['ILISKI_YOK'] },
  { ad: 'yeni yazılmış', sporcular: [{ sporDali: 'Judo' }], kayitlar: [K('yazildi', [['yazildi', '2026-12-10']])], beklenen: [] },
  { ad: 'cevabı dört gündür bekliyor', kayitlar: [K('cevapladi', [['yazildi', '2026-12-01'], ['cevapladi', '2026-12-11']])], beklenen: ['CEVAP_BEKLIYOR'] },
  { ad: 'cevabı dün geldi', kayitlar: [K('cevapladi', [['cevapladi', '2026-12-14']])], beklenen: [] },
  { ad: 'istemeyene yazılmış', kayitlar: [K('yazildi', [['istemiyor', '2026-12-01'], ['yazildi', '2026-12-10']])], beklenen: ['ISTEMEYENE_YAZILDI'] },
  { ad: 'dört yazı, cevap yok', kayitlar: [K('yazildi', [['yazildi', '2026-09-01'], ['hatirlatildi', '2026-10-01'], ['yazildi', '2026-11-01'], ['yazildi', '2026-12-10']])], beklenen: ['COK_YAZILDI'] },
  { ad: 'araya cevap girmiş', kayitlar: [K('yazildi', [['yazildi', '2026-09-01'], ['hatirlatildi', '2026-10-01'], ['cevapladi', '2026-10-02'], ['yazildi', '2026-11-01'], ['yazildi', '2026-12-10']])], beklenen: [] },
  { ad: 'altı haftadır cevapsız', kayitlar: [K('yazildi', [['yazildi', '2026-11-01']])], beklenen: ['TAKIP_DURDU'] },
  { ad: 'hatırlatmaya da cevap yok', kayitlar: [K('hatirlatildi', [['yazildi', '2026-09-01'], ['hatirlatildi', '2026-10-01']])], beklenen: ['TAKIP_DURDU'] },
  { ad: 'üç haftadır cevapsız', kayitlar: [K('yazildi', [['yazildi', '2026-11-25']])], beklenen: [] },
  { ad: 'iki gün sonra hatırlatılmış', kayitlar: [K('hatirlatildi', [['yazildi', '2026-12-08'], ['hatirlatildi', '2026-12-10']])], beklenen: ['ERKEN_HATIRLATMA'] },
  { ad: 'tam iki hafta sonra hatırlatılmış', kayitlar: [K('hatirlatildi', [['yazildi', '2026-11-25'], ['hatirlatildi', '2026-12-09']])], beklenen: [] },
  { ad: 'durumu tanınmayan kayıt', kayitlar: [K('xx', [['yazildi', '2026-12-10']])], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'yazıldı ama geçmişi yok', kayitlar: [K('yazildi', [])], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'ileri tarihli kayıt', kayitlar: [K('yazildi', [['yazildi', '2027-12-10']])], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'yalnız e-postası yazılmış kayıt', kayitlar: [{ id: J, iletisim: 'x' }], beklenen: [] },
  { ad: 'reklam kuralı boş bırakılmış', teklifDallari: ['Judo'], kayitlar: [K('cevaplandi', [['cevaplandi', '2026-12-10']], { cevaplar: { menajer: 'yok', reklam: ' ' } })], beklenen: ['KURAL_SORULMADI'] },
  { ad: 'bilinmeyen federasyon', kayitlar: [K('yazildi', [], { id: 'yok' })], beklenen: ['TANINMIYOR'] },
  { ad: 'teklif var, kural sorulmamış', teklifDallari: ['Judo'], beklenen: ['KURAL_SORULMADI'] },
  { ad: 'teklif var, kural öğrenilmiş', teklifDallari: ['Judo'], kayitlar: [K('cevaplandi', [['cevaplandi', '2026-12-10']], { cevaplar: { menajer: 'yok', reklam: 'izinli' } })], beklenen: [] },
];
