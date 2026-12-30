/**
 * SPONSOR BULMA EKİBİ — beş ajan: Araştırmacı, Eleyici, Yazar, Takipçi, Denetçi. SAF; yönetici ekranı açılınca çalışır.
 * Ekip kimseye mesaj GÖNDERMEZ: firmayı nerede arayacağını, kimi önce arayacağını, ne yazacağını ve ne zaman hatırlatacağını söyler; gönderen yönetici.
 * Mesajda sporcu adı, para sözü, kazanç ya da pay oranı geçmez. "Yazmayın" diyen firmaya bir daha yazılmaz; kayıt silinmez.
 */
import { sakincaliSponsor } from './hukukKapisi.js';
import { sade } from './cevapAjani.js';
import { DESTEK_EPOSTA, TICARI_NO, UNVAN } from '../data/iletisim.js';
import { sponsoraGorunurMu } from './sponsorGorunum.js';
import { ILLER } from './kartKurallari.js';
import { listedenBul } from './aramaGecmisi.js';

const GUN = 864e5;
const gunMs = (g) => { const [y, a, d] = String(g || '').split('-').map(Number); return y ? new Date(y, a - 1, d).getTime() : 0; };
export const HAFTALIK = Object.freeze({ yeni: 5, yazilan: 5 });
export const SEKTORLER = Object.freeze({
  spor: 'Spor malzemesi', gida: 'Gıda ve içecek', okul: 'Özel okul ve kurs', oto: 'Otomotiv ve ulaşım', insaat: 'İnşaat ve yapı', giyim: 'Giyim', teknoloji: 'Teknoloji ve iletişim', finans: 'Banka ve sigorta', turizm: 'Otel ve turizm', diger: 'Diğer',
});
/** Haritada ne aranacak: sektörün işe yarayan arama sözü. Spora en yakın olan önce. */
const ARAMA = [['spor', 'spor malzemeleri mağazası'], ['gida', 'gıda toptancısı'], ['okul', 'özel okul'], ['oto', 'otomotiv bayi'], ['insaat', 'inşaat firması'], ['finans', 'sigorta acentesi'], ['turizm', 'otel']];
export const DURUMLAR = Object.freeze({
  yeni: 'Yeni', yazildi: 'Yazıldı', hatirlatildi: 'Hatırlatıldı', gorusme: 'Görüşülüyor', kayitli: 'Sponsor oldu', rapor: 'Sponsor, raporu gönderildi', olmadi: 'Olmadı', istemiyor: 'Yazılmasını istemiyor',
});
/** Bir durumdan sonra yapılabilecekler. istemiyor: çıkışı yok. */
export const SONRAKI = Object.freeze({
  yeni: ['yazildi', 'olmadi'], yazildi: ['gorusme', 'hatirlatildi', 'olmadi', 'istemiyor'], hatirlatildi: ['gorusme', 'olmadi', 'istemiyor'],
  gorusme: ['kayitli', 'olmadi', 'istemiyor'], kayitli: ['rapor', 'olmadi'], rapor: ['rapor', 'olmadi'], olmadi: ['gorusme', 'istemiyor'], istemiyor: [],
});
const SPONSOR = ['kayitli', 'rapor'];
export const RAPOR_GUN = 30;
/** Firmaların sponsorluk verdiği ve duyurduğu yerler: hazır sporcunun ili ve dalı için arama sözleri. */
export function kaynaklar(sporcular) {
  const { il, dal } = hazirlar(sporcular)[0] || {};
  if (!il) return [];
  return [
    ['Sponsorluk başvurusu alan firmalar', 'sponsorluk başvurusu kabul eden şirketler spor Türkiye'],
    [`${il} çevresinde spora destek veren firmalar`, `${il} ${dal} sponsor firma`],
    ['Bu dalda sponsor olan markalar', `${dal} turnuva sponsorları Türkiye`],
    [`${il} ticaret ve sanayi odası üyeleri`, `${il} ticaret ve sanayi odası üye firmalar`],
    [`${il} organize sanayi bölgesi firmaları`, `${il} organize sanayi bölgesi firma listesi`],
  ].map(([ad, soz]) => ({ ad, adres: `https://www.google.com/search?q=${encodeURIComponent(soz)}` }));
}
/** Görüşmeye hazırlık: firmalar sponsorluğu izleyici uyumu, maliyet ve ölçülebilir sonuçla tartar. Önce dinle, sonra öner. */
export const GORUSME = Object.freeze({
  'Önce sor': ['Kime ulaşmak istiyorsunuz: hangi il, hangi yaş, hangi aileler?', 'Daha önce sponsor oldunuz mu, ne işe yaradı?', 'Yıllık tanıtım bütçesi ne zaman planlanıyor, kararı kim veriyor?', 'Para yerine ürün ya da hizmet vermek daha mı kolay?'],
  'Sonra öner': ['Küçük bir başlangıç, orta ve geniş olmak üzere üç seçenek sun.', 'Verebileceklerini say: formada logo, sosyal medya paylaşımı, etkinlikte stant, firmada sporcu ziyareti. Federasyonun reklam kuralını önce kontrol et.', 'Ne zaman ve nasıl rapor vereceğini söyle.', 'Bakanlık onaylı sponsorluk vergi beyanında indirilebiliyor; şartını mali müşavirine sormasını söyle.'],
  'Yapma': ['Satış artışı ya da başarı sözü verme.', 'Sporcunun izni olmadan adını ve bilgisini verme.', 'Tutamayacağın bir şeyi yazma; konuşulanı yazılı hâle getir.'],
});
/** "ABC Gıda San. ve Tic. Ltd. Şti." ile "ABC Gıda" aynı firmadır: sondaki şirket türü sayılmaz. */
const anahtar = (a) => sade(a.ad || '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/( (a s|as|ltd|sti|limited|sirketi|anonim|san|sanayi|tic|ticaret|ve))+$/, '').replace(/ /g, '');
const adresler = (a) => [...String(a.iletisim || '').toLowerCase().matchAll(/[^\s,;]+@[^\s,;]+/g)].map((m) => m[0]).concat((String(a.iletisim || '').match(/\+?\d[\d ()-]{8,}\d/g) || []).map((t) => t.replace(/\D/g, '').slice(-10)).filter((t) => t.length === 10));
/** Adı ve ili ya da telefonu, e-postası aynı olan firma. */
const ayniFirma = (a, b) => (anahtar(a) === anahtar(b) && a.il === b.il) || adresler(a).some((x) => adresler(b).includes(x));
const dur = (m) => { throw new Error(m); };

export function adayOlustur(v, adaylar, gun) {
  const a = { ad: String(v.ad || '').trim().replace(/\s+/g, ' '), sektor: v.sektor, il: listedenBul(ILLER, v.il), iletisim: String(v.iletisim || '').trim(), durum: 'yeni', gecmis: [{ d: 'yeni', gun }] };
  if (a.ad.length < 2 || a.ad.length > 80 || !/\p{L}/u.test(a.ad)) dur('Firmanın adını yaz.');
  if (!Object.hasOwn(SEKTORLER, a.sektor)) dur('Firmanın ne iş yaptığını seç.');
  if (!a.il) dur('Firmanın ilini yaz.');
  if (a.iletisim && !/@|\.[a-z]{2}|(\d\D*){7}/i.test(a.iletisim)) dur('İletişime telefon, e-posta ya da internet adresi yaz. Bilmiyorsan boş bırak.');
  if (a.iletisim.length > 120) dur('İletişim bilgisi çok uzun.');
  if (sakincaliSponsor(a.ad)) dur('Bahis, alkol ya da tütünle ilgili firmalar avukata sorulmadan eklenemez.');
  const ayni = adaylar.filter((x) => ayniFirma(x, a)).sort((x, y) => (y.durum === 'istemiyor') - (x.durum === 'istemiyor'))[0];
  if (ayni) dur(ayni.durum === 'istemiyor' ? 'Bu firma kendisine yazılmasını istemedi. Yeniden eklenemez.' : 'Bu firma zaten listede.');
  return a;
}
export function ilerlet(a, d, gun) {
  if (!SONRAKI[a.durum]?.includes(d)) dur('Bu adım şu anda yapılamaz.');
  if (a.gecmis.length >= 40) dur('Bu firmanın geçmişi doldu. Yazılımcıya ilet.');
  if (d === 'yazildi' && !a.iletisim) dur('Önce firmanın telefonunu ya da e-postasını yaz.');
  if (d === 'yazildi' && sakincaliSponsor(a.ad)) dur('Bahis, alkol ya da tütünle ilgili firmaya avukata sorulmadan yazılamaz.');
  if (d === 'hatirlatildi' && gunMs(gun) - sonGun(a) < 7 * GUN) dur('İlk mesajın üstünden yedi gün geçmeden hatırlatma yapılmaz.');
  return { durum: d, gecmis: [...a.gecmis, { d, gun }] };
}
const sonGun = (a) => gunMs(a.gecmis?.at(-1)?.gun);

/** Sponsora hazır sporcular nerede ve hangi dalda? En kalabalık önce. */
export function hazirlar(sporcular) {
  const m = new Map();
  for (const s of sporcular) if (sponsoraGorunurMu(s) && s.sporDali && s.sehir) { const k = `${s.sehir}|${s.sporDali}`; m.set(k, (m.get(k) || 0) + 1); }
  return [...m].map(([k, n]) => { const [il, dal] = k.split('|'); return { il, dal, n }; }).sort((a, b) => b.n - a.n || a.il.localeCompare(b.il, 'tr') || a.dal.localeCompare(b.dal, 'tr'));
}
/** ARAŞTIRMACI: hazır sporcunun ilinde, listede en az firması olan sektörden başlar. Adreste yalnız il ve sektör geçer. */
export function arastir(sporcular, adaylar, kac = 3) {
  const iller = [...new Set(hazirlar(sporcular).map((h) => h.il))], l = [];
  for (const il of iller) for (const [sektor, soz] of ARAMA) l.push({ il, sektor, soz: `${soz} ${il}`, var_: adaylar.filter((a) => a.il === il && a.sektor === sektor).length, ilSira: iller.indexOf(il) });
  return l.sort((a, b) => a.var_ - b.var_ || a.ilSira - b.ilSira).slice(0, kac)
    .map(({ il, sektor, soz }) => ({ il, sektor, soz, adres: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(soz)}` }));
}
/** ELEYİCİ: 0-100 uygunluk ve nedeni. */
export function ele(a, sporcular) {
  if (sakincaliSponsor(a.ad)) return { puan: 0, neden: ['avukata sorulmadan olmaz'] };
  const h = hazirlar(sporcular), ilde = h.filter((x) => x.il === a.il).reduce((n, x) => n + x.n, 0), neden = [];
  let puan = 0;
  if (ilde) { puan += 50; neden.push(`ilinde ${ilde} hazır sporcu var`); } else neden.push('ilinde hazır sporcu yok');
  if (a.iletisim) { puan += 25; neden.push('iletişimi yazılı'); } else neden.push('iletişimi eksik');
  if (a.sektor === 'spor') { puan += 25; neden.push('işi doğrudan sporla ilgili'); } else if (['gida', 'okul', 'giyim'].includes(a.sektor)) { puan += 15; neden.push('ailelere ve gençlere sesleniyor'); } else puan += 5;
  return { puan, neden };
}
/** Ticari iletide kimin yazdığı ve nasıl ulaşılacağı yazmak zorunda (İleti Yönetmeliği m.8). */
const IMZA = `\n\nY SPORTS · ${[UNVAN, TICARI_NO].filter(Boolean).join(' · ')}\n${DESTEK_EPOSTA}`;
/** YAZAR: taslak. Sponsor adayına özel kısım il, dal ve sektör; sporcu adı yok, söz yok. */
export function mesaj(a, sporcular, tur = 'ilk') {
  const dallar = [...new Set(hazirlar(sporcular).filter((h) => h.il === a.il).map((h) => h.dal))].slice(0, 3);
  const son = '\n\nBu mesajları almak istemezseniz "istemiyorum" yazmanız yeterli; bir daha yazmayız.' + IMZA;
  if (tur === 'hatirlatma') return `Merhaba ${a.ad},\n\nGeçen hafta ${a.il} sporcuları için yazmıştım. Kısa bir görüşmeye uygun olduğunuz bir gün var mı? İlgilenmiyorsanız bunu yazmanız da yeterli.${son}`;
  if (tur === 'rapor') return `Merhaba ${a.ad},\n\nDesteğinizin son bir ayını özetliyorum:\n- Yapılan paylaşım ve etkinlikler: \n- Görülme ve etkileşim sayıları: \n- Sporcunun katıldığı yarışmalar: \n- Gelecek ay planı: \n\nEksik gördüğünüz ya da değiştirmek istediğiniz bir şey var mı?${IMZA}`;
  if (tur === 'yenileme') return `Merhaba ${a.ad},\n\nBirlikte geçirdiğimiz bir yılı değerlendirmek isterim. Neler işinize yaradı, neyi değiştirelim? Yeni dönem için kısa bir görüşmeye uygun olduğunuz bir gün var mı?${IMZA}`;
  return `Merhaba ${a.ad},\n\nY SPORTS, sporcuları ölçümleri ve gelişimleriyle tanıtan bir uygulama. ${dallar.length ? `${a.il} ilinde ${dallar.join(', ')} dalında sponsor arayan sporcularımız var.` : `${a.il} ilindeki sporcularla çalışmaya başlıyoruz.`} Firmanızın bölgenizdeki bir sporcuyu desteklemesi mümkün olur mu?\n\nUygulamada sponsor hesabı açıp ilgilendiğiniz dalı ve ili yazabilirsiniz; size uygun sporcular listelenir. İsterseniz 10 dakikalık bir görüşmede anlatayım.${son}`;
}
/** TAKİPÇİ: bugün yapılacaklar, en acil önce. */
export function takip(adaylar, sporcular, gun) {
  const l = [], simdi = gunMs(gun);
  for (const a of adaylar) {
    const g = Math.floor((simdi - sonGun(a)) / GUN);
    if (a.durum === 'gorusme' && g >= 7) l.push({ a, oncelik: 0, is: 'Görüşme bir haftadır ilerlemedi. Ara, sonucu işaretle.' });
    else if (a.durum === 'yazildi' && g >= 7) l.push({ a, oncelik: 1, is: 'Bir haftadır cevap yok. Bir kez hatırlat.', mesaj: 'hatirlatma', d: 'hatirlatildi' });
    else if (a.durum === 'hatirlatildi' && g >= 7) l.push({ a, oncelik: 2, is: 'Hatırlatmaya da cevap yok. "Olmadı" diye kapat, üçüncü kez yazma.' });
    else if (SPONSOR.includes(a.durum) && g >= RAPOR_GUN) {
      const yil = simdi - gunMs((a.gecmis || []).find((x) => x.d === 'kayitli')?.gun) >= 330 * GUN;
      l.push({ a, oncelik: 1.5, is: yil ? 'Destek bir yıla yaklaştı. Yenilemeyi konuş.' : 'Sponsorun aylık raporunu hazırla. Boşlukları doldur, sonra gönder.', mesaj: yil ? 'yenileme' : 'rapor', d: 'rapor' });
    } else if (a.durum === 'yeni' && sakincaliSponsor(a.ad)) l.push({ a, oncelik: 4, is: 'Yazma. Bahis, alkol ya da tütün firması; önce avukata sor.' });
    else if (a.durum === 'yeni') l.push(a.iletisim ? { a, oncelik: 3 - ele(a, sporcular).puan / 1000, is: 'İlk mesajı gönder.', mesaj: 'ilk', d: 'yazildi' } : { a, oncelik: 4, is: 'Telefonunu ya da e-postasını bul, yaz.' });
  }
  return l.sort((x, y) => x.oncelik - y.oncelik);
}
export function hafta(adaylar, gun) {
  const bas = gunMs(gun) - 6 * GUN, say = (d) => adaylar.filter((a) => (a.gecmis || []).some((x) => x.d === d && gunMs(x.gun) >= bas)).length;
  return { yeni: say('yeni'), yazilan: say('yazildi'), gorusme: adaylar.filter((a) => a.durum === 'gorusme').length, sponsor: adaylar.filter((a) => SPONSOR.includes(a.durum)).length };
}

export const KURALLAR = Object.freeze({
  ADAY_SAKINCALI: ['hata', 'Listede bahis, alkol ya da tütün firması var', 'Yazma. "Olmadı" diye kapat, avukata sor.'],
  ISTEMEYENE_YAZILDI: ['hata', '"Yazmayın" diyen firmaya yeniden yazılmış', 'Firmadan özür dile ve bir daha yazma.'],
  COK_YAZILDI: ['hata', 'Aynı firmaya ikiden çok mesaj gitmiş', 'Artık yazma. Firma isterse kendisi döner.'],
  ISTEMEYEN_LISTEDE: ['hata', '"Yazmayın" diyen firma başka bir kayıtla yeniden listede', 'Yazma. Bu kaydı "Olmadı" diye kapat.'],
  KAYIT_BOZUK: ['uyari', 'Firma kaydı okunamıyor: adı, durumu ya da tarihi yanlış', 'Yazılımcıya ilet; düzelene kadar bu firmaya yazma.'],
  ERKEN_HATIRLATMA: ['uyari', 'Firmaya yedi gün dolmadan hatırlatma yapılmış', 'Bir daha yazma, cevabını bekle.'],
  TAKIP_DURDU: ['uyari', 'Üç haftadır cevapsız kalan firma kapatılmadı', 'Bir kez hatırlatıldıysa "Olmadı" diye kapat, hatırlatılmadıysa hatırlat.'],
  ADAY_CIFT: ['uyari', 'Aynı firma iki kez eklenmiş', 'Birini "Olmadı" diye kapat; firmaya iki kez yazılmasın.'],
  GORUSME_DURDU: ['uyari', 'İki haftadır ilerlemeyen görüşme var', 'Firmayı ara, sonucu işaretle.'],
  RAPOR_GECIKTI: ['uyari', 'Sponsora bir buçuk aydır rapor verilmedi', 'Sponsor bulma ekranından raporu hazırla. Haber alamayan sponsor yenilemez.'],
  ARAMA_DURDU: ['uyari', 'Bu hafta sponsor aranmadı', `Sponsor bulma ekranını aç: haftada ${HAFTALIK.yeni} yeni firma ekle, ${HAFTALIK.yazilan} firmaya yaz.`],
});
/** DENETÇİ: ekibin işini kontrol eder. */
export function ekipDenetle({ adaylar: butun = [], sporcular = [], gun }) {
  const b = [], ekle = (kod, nerede) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede }); };
  const saglam = (a) => !!anahtar(a) && Object.hasOwn(DURUMLAR, a.durum || '') && !!a.gecmis?.length && a.gecmis.every((x) => gunMs(x.gun) > 0 && gunMs(x.gun) <= gunMs(gun));
  const adaylar = butun.filter((a) => saglam(a) || ekle('KAYIT_BOZUK', a.ad || `Kayıt ${a.id || '?'}`));
  const acik = adaylar.filter((a) => !['olmadi', 'istemiyor'].includes(a.durum)), istemeyen = adaylar.filter((a) => a.durum === 'istemiyor');
  for (const a of adaylar) {
    const g = a.gecmis || [], red = g.findIndex((x) => x.d === 'istemiyor');
    if (red >= 0 && red < g.length - 1) ekle('ISTEMEYENE_YAZILDI', a.ad);
    if (g.filter((x) => ['yazildi', 'hatirlatildi'].includes(x.d)).length > 2) ekle('COK_YAZILDI', a.ad);
    if (g.some((x, i) => i && x.d === 'hatirlatildi' && g[i - 1].d === 'yazildi' && gunMs(x.gun) - gunMs(g[i - 1].gun) < 7 * GUN)) ekle('ERKEN_HATIRLATMA', a.ad);
  }
  acik.forEach((a, i) => {
    if (sakincaliSponsor(a.ad)) ekle('ADAY_SAKINCALI', a.ad);
    if (istemeyen.some((x) => ayniFirma(x, a))) ekle('ISTEMEYEN_LISTEDE', `${a.ad} · ${a.il}`);
    if (acik.slice(0, i).some((x) => ayniFirma(x, a))) ekle('ADAY_CIFT', `${a.ad} · ${a.il}`);
    if (['yazildi', 'hatirlatildi'].includes(a.durum) && gunMs(gun) - sonGun(a) >= 21 * GUN) ekle('TAKIP_DURDU', a.ad);
    if (a.durum === 'gorusme' && gunMs(gun) - sonGun(a) >= 14 * GUN) ekle('GORUSME_DURDU', a.ad);
    if (SPONSOR.includes(a.durum) && gunMs(gun) - sonGun(a) >= 45 * GUN) ekle('RAPOR_GECIKTI', a.ad);
  });
  const h = hafta(adaylar, gun);
  if (hazirlar(sporcular).length && !h.yeni && !h.yazilan && !h.gorusme) ekle('ARAMA_DURDU', `${hazirlar(sporcular).reduce((n, x) => n + x.n, 0)} hazır sporcu sponsor bekliyor`);
  const s = { hata: 0, uyari: 1 };
  return b.sort((x, y) => s[x.seviye] - s[y.seviye]);
}

/* ─── DENETÇİNİN SINAVI ─── */
const A = (ek) => ({ ad: 'ABC Gıda', il: 'Ordu', sektor: 'gida', iletisim: 'x', durum: 'yeni', gecmis: [{ d: 'yeni', gun: '2026-12-14' }], ...ek });
const G = (...l) => l.map(([d, gun]) => ({ d, gun }));
const SP = [{ id: 's', visibility: 'public', isMinor: false, sporDali: 'Judo', sehir: 'Ordu' }];
export const VAKALAR = [
  { ad: 'boş', beklenen: [] }, { ad: 'düzgün', sporcular: SP, adaylar: [A()], beklenen: [] },
  { ad: 'hazır sporcu var, arama yok', sporcular: SP, beklenen: ['ARAMA_DURDU'] },
  { ad: 'görüşme sürerken arama uyarısı yok', sporcular: SP, adaylar: [A({ durum: 'gorusme', gecmis: G(['yeni', '2026-11-01'], ['gorusme', '2026-12-05']) })], beklenen: [] },
  { ad: 'bahis firması', adaylar: [A({ ad: 'Süper Bahis' })], beklenen: ['ADAY_SAKINCALI'] },
  { ad: 'kapatılmış bahis firması', adaylar: [A({ ad: 'Süper Bahis', durum: 'olmadi' })], beklenen: [] },
  { ad: 'istemeyene yazılmış', adaylar: [A({ durum: 'yazildi', gecmis: G(['yeni', '2026-12-10'], ['istemiyor', '2026-12-12'], ['yazildi', '2026-12-14']) })], beklenen: ['ISTEMEYENE_YAZILDI'] },
  { ad: 'üç mesaj', adaylar: [A({ gecmis: G(['yazildi', '2026-12-10'], ['hatirlatildi', '2026-12-12'], ['yazildi', '2026-12-14']) })], beklenen: ['COK_YAZILDI', 'ERKEN_HATIRLATMA'] },
  { ad: 'aynı firma', adaylar: [A(), A({ ad: 'abc GIDA' })], beklenen: ['ADAY_CIFT'] },
  { ad: 'aynı ad başka il', adaylar: [A(), A({ il: 'Rize' })], beklenen: [] },
  { ad: 'sponsora rapor verilmemiş', adaylar: [A({ durum: 'kayitli', gecmis: G(['kayitli', '2026-10-20']) })], beklenen: ['RAPOR_GECIKTI'] },
  { ad: 'raporu yeni verilmiş sponsor', adaylar: [A({ durum: 'rapor', gecmis: G(['kayitli', '2026-09-01'], ['rapor', '2026-12-01']) })], beklenen: [] },
  { ad: 'aynı firma, şirket türü yazılmış', adaylar: [A(), A({ ad: 'ABC Gıda A.Ş.' })], beklenen: ['ADAY_CIFT'] },
  { ad: 'adı ve ili başka, telefonu aynı', adaylar: [A({ iletisim: '0555 444 33 22' }), A({ ad: 'Dağ Yapı', il: 'Van', iletisim: '+90 555 4443322' })], beklenen: ['ADAY_CIFT'] },
  { ad: 'iletişimi yazılmamış iki firma aynı sayılmaz', adaylar: [A({ iletisim: '' }), A({ ad: 'Dağ Yapı', iletisim: '' })], beklenen: [] },
  { ad: 'istemeyen firma yeniden eklenmiş', adaylar: [A({ durum: 'istemiyor' }), A({ ad: 'ABC Gıda A.Ş.' })], beklenen: ['ISTEMEYEN_LISTEDE'] },
  { ad: 'istemeyenin e-postası başka adla listede', adaylar: [A({ durum: 'istemiyor', iletisim: 'info@abc.com' }), A({ ad: 'Öteki', il: 'Rize', iletisim: 'INFO@abc.com' })], beklenen: ['ISTEMEYEN_LISTEDE'] },
  { ad: 'istemeyen, öteki kaydı da kapalı', adaylar: [A({ durum: 'istemiyor' }), A({ durum: 'olmadi' })], beklenen: [] },
  { ad: 'üç haftadır cevapsız', adaylar: [A({ durum: 'yazildi', gecmis: G(['yazildi', '2026-11-24']) })], beklenen: ['TAKIP_DURDU'] },
  { ad: 'yirmi gündür cevapsız', adaylar: [A({ durum: 'yazildi', gecmis: G(['yazildi', '2026-11-25']) })], beklenen: [] },
  { ad: 'ertesi gün hatırlatılmış', adaylar: [A({ durum: 'hatirlatildi', gecmis: G(['yazildi', '2026-12-10'], ['hatirlatildi', '2026-12-11']) })], beklenen: ['ERKEN_HATIRLATMA'] },
  { ad: 'tam yedi gün sonra hatırlatılmış', adaylar: [A({ durum: 'hatirlatildi', gecmis: G(['yazildi', '2026-12-01'], ['hatirlatildi', '2026-12-08']) })], beklenen: [] },
  { ad: 'geçmişi olmayan kayıt', adaylar: [A({ gecmis: undefined })], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'durumu tanınmayan kayıt', adaylar: [A({ durum: 'xx' })], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'ileri tarihli kayıt', adaylar: [A({ gecmis: G(['yeni', '2027-12-01']) })], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'adı olmayan kayıt', adaylar: [A({ ad: '' })], beklenen: ['KAYIT_BOZUK'] },
  { ad: 'duran görüşme', adaylar: [A({ durum: 'gorusme', gecmis: G(['gorusme', '2026-12-01']) })], beklenen: ['GORUSME_DURDU'] },
];
