/**
 * DENETÇİ AJAN — muhasebe defterini ve ödeme takibini her açılışta baştan sona denetler. SAF fonksiyon.
 *
 * Yapay zekâ TAHMİNİ yoktur: her bulgu yazılı bir kuraldır, aynı girdi hep aynı sonucu verir.
 * Eğitim = denetimVakalari.js'e yeni örnek vaka eklemek; test her kuralın en az bir vakası olmasını şart koşar.
 * Bulguyu düzeltmez, beyan vermez, para göndermez; ne yapılacağını söyler.
 */
import { HESAP, ayKarnesi, iptalMi } from './muhasebe.js';
import { bankaDurumu } from './banka.js';
import { anlasmaDurumu, gecerliOlaylar, gunEkle, ALICI_ADI } from './odemeTakip.js';

/** Uygulamadaki sözleşme metinleri 75/10/5/5/5'e güncellenince true yapılır (avukat onayından sonra). */
export const SOZLESME_METNI_GUNCEL = false;
/** 2026'da geçerli KDV oranları (yüzde). Değişirse burası ve vakalar güncellenir. */
export const KDV_ORANLARI = Object.freeze([0, 1, 10, 20]);

export const KURALLAR = Object.freeze({
  DENGE: ['hata', 'Borç ve alacak eşit değil', 'Kaydı iptal edip yeniden gir.'],
  KAYIT_BOZUK: ['hata', 'Kayıt okunamıyor: tarihi, tutarı ya da bağlı olduğu kayıt yanlış', 'Kaydı belgeyle karşılaştır, iptal edip doğrusunu gir. Bu kayıt hesaba katılmadı.'],
  TERS_SAHIPSIZ: ['hata', 'İptal kaydının aslı yok ya da tutarı aslından farklı', 'Mali müşavire göster; ayın sonucu yanlış çıkabilir.'],
  ILERI_TARIH: ['hata', 'Belgenin tarihi henüz gelmemiş', 'Belgedeki tarihi kontrol et; yanlışsa iptal edip yeniden gir.'],
  MUKERRER: ['hata', 'Aynı kayıt defterde iki kez var', 'Fazla olanı iptal et.'],
  BENZER_BELGE: ['uyari', 'Aynı belge iki farklı numarayla girilmiş olabilir', 'İki belgeyi karşılaştır; aynıysa birini iptal et.'],
  KDV_ORANI: ['uyari', 'KDV tutarı %1, %10 veya %20 oranına uymuyor', 'Belgedeki KDV\'yi yeniden kontrol et. Karma oranlı fişte normal olabilir.'],
  FATURA_KDVSIZ: ['uyari', 'Kestiğin faturada KDV yok', 'İstisna olup olmadığını mali müşavire sor.'],
  FATURA_ATLAMA: ['uyari', 'Fatura numaralarında boşluk var', 'Eksik numaralı faturayı bul ve gir.'],
  FATURA_SIRA: ['uyari', 'Sonraki numaralı fatura daha eski tarihli', 'Fatura numaraları tarihle birlikte ilerler (Vergi Usul Kanunu m.231). Tarihi ve numarayı kontrol et.'],
  OLAGAN_DISI: ['uyari', 'Tutar bu satıcının önceki belgelerinden çok yüksek', 'Virgülü ve sıfırları kontrol et.'],
  GEC_KAYIT: ['uyari', 'Belge, beyan dönemi geçtikten sonra girilmiş', 'Düzeltme beyannamesi gerekip gerekmediğini mali müşavire sor.'],
  YIL_ASIMI: ['hata', 'İki yıl ya da daha eski gider girilmiş; KDV indirimi hakkı bitmiş', 'KDV\'yi indirim konusu yapma, mali müşavire sor (KDV Kanunu m.29/3).'],
  FATURA_DEFTERDE_YOK: ['hata', 'Anlaşmadaki fatura defterde yok ya da tutarı farklı', 'Faturayı iptal edip ödeme takibinden yeniden gir.'],
  TAHSILAT_DEFTERDE_YOK: ['hata', 'Anlaşmadaki tahsilat defterde yok ya da tutarı farklı', 'Tahsilatı iptal edip yeniden gir.'],
  BANKA_DEFTERDE_YOK: ['hata', 'Bankadaki hareket defterde yok', 'Banka ekranından ne olduğunu seçip kaydet.'],
  BANKADA_YOK: ['hata', 'Defterdeki ödeme banka dökümünde yok', 'Dekontu kontrol et; yanlışsa kaydı iptal et.'],
  BANKA_TUTAR: ['hata', 'Dekont numarası aynı ama tutar bankadakinden farklı', 'Kaydı iptal edip bankadaki tutarla yeniden gir.'],
  BANKA_BOSLUK: ['hata', 'İki banka dökümü arasında eksik hareket var', 'Bu tarihleri kapsayan dökümü yükle.'],
  BANKA_DOKUM_YOK: ['uyari', 'Geçmiş ayın banka kaydı dökümle karşılaştırılmadı', 'O ayın banka dökümünü yükle.'],
  BELGESIZ_ODEME: ['uyari', 'Satıcılara ödenen para, girilen gider belgelerinden fazla', 'Eksik gider faturasını veya fişini gir.'],
  FATURASIZ_TAHSILAT: ['uyari', 'Tahsil edilen para, kesilen faturalardan fazla', 'Eksik faturayı gir. Fatura kesilmediyse mali müşavire sor.'],
  KAPALI_AY_DEGISTI: ['hata', 'Kapatılan ayın sonucu sonradan değişmiş', 'Mali müşavire haber ver; ayı yeniden açıp kontrol et.'],
  AY_KAPATILMADI: ['bilgi', 'Bitmiş ay henüz kapatılmadı', 'Belgeleri ve banka dökümünü tamamlayıp ayı kapat.'],
  FAZLA_ODEME: ['hata', 'Alıcıya payından fazla ödeme kaydedilmiş', 'Dekontları kontrol et; fazla ödeme varsa iadesini iste.'],
  GECIKEN_ODEME: ['hata', 'Ödemenin son günü geçti', 'Sponsora yazılı hatırlatma gönder.'],
  YAKLASAN_ODEME: ['bilgi', 'Ödemenin son günü yaklaşıyor', 'Sponsora hatırlat.'],
  GECIKEN_IS: ['hata', 'Sözleşmedeki işin son günü geçti', 'İşi hemen tamamla ve tarihini işle.'],
  YAKLASAN_IS: ['uyari', 'Sözleşmedeki işin son günü yaklaşıyor', 'Son günden önce tamamla.'],
  FATURA_KESILMEDI: ['uyari', 'Sponsor ödeme yapmış ama Y SPORTS faturası girilmemiş', 'Fatura hizmetten sonra 7 gün içinde kesilir; mali müşavirle tarihi teyit et.'],
  VELI_ONAYI: ['hata', '18 yaşından küçük sporcuda veli onayı eksik', 'Ödemeyi ve yayını durdur, veli onayını al.'],
  FESIH_ACIK: ['uyari', 'Feshedilen anlaşmada ödenmemiş pay var', 'Hak edilen kısmı avukatla belirle.'],
  METIN_ESKI: ['hata', 'Sözleşme metinleri eski oranları (80/12/5/3) yazıyor', 'Avukat onayıyla metinler değişmeden yeni anlaşma imzalatma.'],
  KDV_BEYANI: ['bilgi', 'Geçen ayın KDV beyanı bu ay verilir', 'Belgeleri ayın 20\'sine kadar mali müşavire ilet. Yurt dışı hizmetlerin KDV\'si (sorumlu sıfatıyla) ayın 25\'inde biter.'],
});

/** ay: 'YYYY-AA'. KDV beyanının son günü: izleyen ayın 28'i, hafta sonuysa pazartesi (VUK 149 sayılı sirküler). Resmî tatil hesaba katılmaz. */
export function kdvSonGun(ay) {
  const [y, a] = ay.split('-').map(Number), t = `${a === 12 ? y + 1 : y}-${String((a % 12) + 1).padStart(2, '0')}-28`, g = new Date(t).getUTCDay();
  return gunEkle(t, g === 6 ? 2 : g === 0 ? 1 : 0);
}
const noSade = (f) => f.belgeNo.replace(/[^\p{L}\d]/gu, '').toUpperCase();
const sira = { hata: 0, uyari: 1, bilgi: 2 };
const net = (f, h) => f.satirlar.reduce((t, s) => t + (s.hesap === h ? s.borc - s.alacak : 0), 0);
const tl = (k) => `${String(Math.floor(k / 100)).replace(/\B(?=(\d{3})+$)/g, '.')},${String(k % 100).padStart(2, '0')} TL`;
const gunMu = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t || '') && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t;
const goster = (t) => t.split('-').reverse().join('.');

/** defter fişinde "giris": kaydın yazıldığı gün (YYYY-AA-GG). */
export function denetle({ defter: butunDefter = [], anlasmalar: butunAnlasma = [], olaylar: butunOlay = [], dokumler = [], eslesmeler = [], kapanislar = [], bugun }) {
  const b = [];
  /** tarih: bulgunun ait olduğu gün; ay kapatma yalnız kendi ayının bulgularına bakar */
  const ekle = (kod, nerede, tarih = null) => { const [seviye, baslik, yap] = KURALLAR[kod]; b.push({ kod, seviye, baslik, yap, nerede, tarih }); };
  const yaklasti = (t) => t && t >= bugun && t <= gunEkle(bugun, 3);

  // ─── Defter ───
  // Okunamayan kayıt denetimi durdurmaz: söylenir ve hesaba katılmaz.
  const ayir = (l, saglam, ad) => l.filter((x) => saglam(x) || ekle('KAYIT_BOZUK', ad(x)));
  const defter = ayir(butunDefter, (f) => gunMu(f.tarih) && !!f.anahtar && !!f.belgeNo && Array.isArray(f.satirlar) && f.satirlar.every((s) => Number.isInteger(s.borc) && Number.isInteger(s.alacak)), (f) => `${f.aciklama || 'Defter kaydı'} · No ${f.belgeNo || '?'}`);
  const anlasmalar = ayir(butunAnlasma, (a) => gunMu(a.imza) && Number.isInteger(a.brutKurus) && a.brutKurus > 0, (a) => `Anlaşma: ${a.sporcu} – ${a.sponsor}`);
  const olaylar = ayir(butunOlay, (o) => o.tur === 'iptal' || (gunMu(o.tarih) && butunAnlasma.some((a) => a.id === o.anlasmaId) && (o.tur !== 'odeme' || [o.kurus, o.kesintiKurus || 0, o.kdvKurus || 0].every(Number.isInteger))), (o) => `Anlaşma kaydı: ${o.tur} · No ${o.belgeNo || o.id}`);

  const gorulen = new Set();
  for (const f of defter) {
    if (gorulen.has(f.anahtar)) ekle('MUKERRER', f.aciklama, f.tarih); gorulen.add(f.anahtar);
    const [x, y] = f.satirlar.reduce(([p, q], s) => [p + s.borc, q + s.alacak], [0, 0]);
    if (x !== y || !x) ekle('DENGE', `${f.aciklama} · No ${f.belgeNo}`, f.tarih);
  }
  const canli = defter.filter((f) => !f.anahtar.startsWith('ters_') && !iptalMi(defter, f));
  for (const f of canli) if (f.tarih > bugun) ekle('ILERI_TARIH', `${f.aciklama} · No ${f.belgeNo} · ${goster(f.tarih)}`, f.tarih);
  for (const t of defter) {
    const f = t.anahtar.startsWith('ters_') && defter.find((x) => x.anahtar === t.anahtar.slice(5));
    if (f === undefined || (f && [...f.satirlar, ...t.satirlar].some((s) => net(f, s.hesap) + net(t, s.hesap)))) ekle('TERS_SAHIPSIZ', `${t.aciklama} · No ${t.belgeNo}`, t.tarih);
  }
  const belgeler = canli.filter((f) => !f.anahtar.startsWith('banka_')).map((f) => ({ f, ad: `${f.aciklama} · No ${f.belgeNo}`, gider: net(f, HESAP.gider), gelir: 0 - net(f, HESAP.gelir), kdv: Math.abs(net(f, HESAP.indirilecekKdv) + net(f, HESAP.hesaplananKdv)) }))
    .filter((x) => x.gider || x.gelir);
  belgeler.forEach((x, i) => {
    const m = x.gider || x.gelir;
    if (!KDV_ORANLARI.some((o) => Math.abs(x.kdv - (m * o) / 100) <= 5)) ekle('KDV_ORANI', x.ad, x.f.tarih);
    if (x.gelir && !x.kdv) ekle('FATURA_KDVSIZ', x.ad, x.f.tarih);
    if (belgeler.slice(0, i).some((y) => y.gider === x.gider && y.gelir === x.gelir
      // Aynı kişi, yakın gün, başka numara; ya da aynı numara, kişi adı farklı yazılmış.
      && ((y.f.aciklama.toLocaleLowerCase('tr') === x.f.aciklama.toLocaleLowerCase('tr') && y.f.belgeNo !== x.f.belgeNo && Math.abs(Date.parse(y.f.tarih) - Date.parse(x.f.tarih)) <= 3 * 864e5) || (y.f.anahtar !== x.f.anahtar && noSade(y.f) === noSade(x.f))))) ekle('BENZER_BELGE', x.ad, x.f.tarih);
    if (x.gider) {
      const o = belgeler.filter((y) => y !== x && y.gider && y.f.aciklama === x.f.aciklama).map((y) => y.gider).sort((p, q) => p - q);
      if (o.length >= 3 && x.gider > 5 * o[Math.floor(o.length / 2)]) ekle('OLAGAN_DISI', `${x.ad} · ${tl(x.gider)}`, x.f.tarih);
    }
    if (x.f.giris) {
      if (x.gider && x.kdv && x.f.giris.slice(0, 4) - x.f.tarih.slice(0, 4) > 1) ekle('YIL_ASIMI', x.ad, x.f.tarih);
      else if (x.f.giris > kdvSonGun(x.f.tarih.slice(0, 7))) ekle('GEC_KAYIT', x.ad, x.f.tarih);
    }
  });
  // İptal edilen faturanın numarası da kullanılmış sayılır; boşluk değildir.
  const seri = {};
  for (const f of defter) { const m = f.anahtar.startsWith('fatura_') && /^(.*?)(\d+)$/.exec(f.belgeNo); if (m) (seri[m[1]] ||= new Map()).set(Number(m[2]), iptalMi(defter, f) ? null : f.tarih); }
  for (const [on, s] of Object.entries(seri)) {
    const l = [...s.keys()].sort((p, q) => p - q), t = l.filter((n) => s.get(n));
    for (let i = 1; i < t.length; i++) if (s.get(t[i]) < s.get(t[i - 1])) ekle('FATURA_SIRA', `${on}${t[i - 1]} (${goster(s.get(t[i - 1]))}) ve ${on}${t[i]} (${goster(s.get(t[i]))})`, s.get(t[i]));
    for (let i = 1; i < l.length; i++) if (l[i] - l[i - 1] > 1) ekle('FATURA_ATLAMA', `${on}${l[i - 1]} ile ${on}${l[i]} arası`);
  }
  const gecenAy = gunEkle(`${bugun.slice(0, 7)}-01`, -1).slice(0, 7);
  if (bugun <= kdvSonGun(gecenAy) && belgeler.some((x) => x.f.tarih.startsWith(gecenAy))) ekle('KDV_BEYANI', `${goster(`${gecenAy}-01`).slice(3)} · son gün ${goster(kdvSonGun(gecenAy))}`);

  // ─── Ay kapanışı ───
  const kapali = kapanislar.filter((k) => k.durum === 'kapali');
  for (const k of kapali) { const y = ayKarnesi(defter, k.ay); if (Object.keys(y).some((x) => y[x] !== k.karne[x])) ekle('KAPALI_AY_DEGISTI', goster(`${k.ay}-01`).slice(3)); }
  for (const ay of [...new Set(defter.map((f) => f.tarih.slice(0, 7)))].sort()) if (ay <= gecenAy && !kapali.some((k) => k.ay >= ay)) ekle('AY_KAPATILMADI', goster(`${ay}-01`).slice(3));

  // ─── Banka ───
  const bk = bankaDurumu({ defter, dokumler, eslesmeler });
  for (const s of bk.eslesmeyen) ekle(s.farkli ? 'BANKA_TUTAR' : 'BANKA_DEFTERDE_YOK', `${goster(s.tarih)} · ${s.kurus < 0 ? '-' : ''}${tl(Math.abs(s.kurus))}${s.no ? ` · No ${s.no}` : ''}`, s.tarih);
  for (const f of bk.bankadaYok) ekle('BANKADA_YOK', `${f.aciklama} · No ${f.belgeNo} · ${goster(f.tarih)}`, f.tarih);
  for (const [x, y] of bk.bosluk) ekle('BANKA_BOSLUK', `${goster(x)} ile ${goster(y)} arası`);
  for (const ay of new Set(bk.dokumBekleyen.map((f) => f.tarih.slice(0, 7)))) if (ay <= gecenAy) ekle('BANKA_DOKUM_YOK', goster(`${ay}-01`).slice(3));
  const kalan = (h) => canli.reduce((t, f) => t + net(f, h), 0);
  if (kalan(HESAP.saticilar) > 0) ekle('BELGESIZ_ODEME', tl(kalan(HESAP.saticilar)));
  if (kalan(HESAP.alicilar) < 0) ekle('FATURASIZ_TAHSILAT', tl(0 - kalan(HESAP.alicilar)));

  // ─── Anlaşmalar ───
  if (butunAnlasma.length && !SOZLESME_METNI_GUNCEL) ekle('METIN_ESKI', 'Bütün anlaşmalar');
  for (const a of anlasmalar) {
    const d = anlasmaDurumu(a, olaylar, bugun), l = gecerliOlaylar(olaylar, a.id), ad = `${a.sporcu} – ${a.sponsor}`;
    if (a.kucuk !== false && (!a.veliOnay || a.veliOnay > a.imza)) ekle('VELI_ONAYI', ad);
    for (const k of d.kalemler) {
      const n = `${ad} · ${ALICI_ADI[k.alici]} · ${tl(Math.abs(k.kalan))}`;
      if (k.kalan < 0) ekle('FAZLA_ODEME', n);
      else if (k.gecikti) ekle('GECIKEN_ODEME', `${n} · son gün ${goster(k.sonTarih)}`);
      else if (!d.fesih && k.kalan > 0 && yaklasti(k.sonTarih)) ekle('YAKLASAN_ODEME', `${n} · son gün ${goster(k.sonTarih)}`);
    }
    for (const i of d.isler) {
      if (i.gecikti) ekle('GECIKEN_IS', `${ad} · ${i.ad} · son gün ${goster(i.sonTarih)}`);
      else if (!d.fesih && !i.bitti && yaklasti(i.sonTarih)) ekle('YAKLASAN_IS', `${ad} · ${i.ad} · son gün ${goster(i.sonTarih)}`);
    }
    if (d.fesih && d.kalemler.some((k) => k.kalan > 0)) ekle('FESIH_ACIK', ad);
    const fat = l.find((o) => o.tur === 'fatura');
    if (!fat && l.some((o) => o.tur === 'odeme')) ekle('FATURA_KESILMEDI', ad);
    if (fat && !canli.some((f) => f.anahtar.startsWith('fatura_') && f.belgeNo === fat.belgeNo && 0 - net(f, HESAP.gelir) === fat.kurus && 0 - net(f, HESAP.hesaplananKdv) === fat.kdvKurus)) ekle('FATURA_DEFTERDE_YOK', `${ad} · No ${fat.belgeNo}`, fat.tarih);
    for (const o of l) if (o.tur === 'odeme' && o.alici === 'platform' && !canli.some((f) => f.anahtar.startsWith('banka_') && f.belgeNo === o.belgeNo && net(f, HESAP.banka) === o.kurus)) ekle('TAHSILAT_DEFTERDE_YOK', `${ad} · No ${o.belgeNo}`, o.tarih);
  }
  return b.sort((x, y) => sira[x.seviye] - sira[y.seviye]);
}
