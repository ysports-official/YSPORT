/**
 * BANKA DÖKÜMÜ — okur, sağlamasını yapar, defterle karşılaştırır. SAF fonksiyonlar; bankaya bağlanmaz.
 *
 * Güvence: dökümde "Bakiye" sütunu ZORUNLU. Her satırda önceki bakiye + tutar = bakiye tutmalı; tek kuruş ya da
 * tek satır eksikse döküm hiç alınmaz. Böylece yanlış okunan tutar ya da işaret deftere ulaşamaz.
 * ponytail: tek TL hesabı varsayılır; ikinci hesap açılırsa döküme hesap adı eklenir.
 */
import { HESAP, bankaMasrafi, giderOdemesi, iptalMi, kurusOku, ortakHareketi, tahsilat, vergiOdemesi } from './muhasebe.js';
import { anlasmaDurumu, gecerliOlaylar } from './odemeTakip.js';

export const EN_COK_SATIR = 500;
const dur = (m) => { throw new Error(m); };
const sade = (m) => String(m).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

/** Dosya baytları → metin. Bankalar UTF-8, Windows-1254 ya da UTF-16 verir. */
export function metneCevir(b) {
  if (b[0] === 0x50 && b[1] === 0x4b) dur('Bu bir Excel dosyası. Excel\'de açıp CSV olarak kaydet ya da satırları kopyalayıp yapıştır.');
  if (b[0] === 0x25 && b[1] === 0x50) dur('PDF okunamaz. Bankadan Excel ya da CSV dökümü al.');
  if (b[0] === 0xd0 && b[1] === 0xcf) dur('Bu eski bir Excel dosyası. Excel\'de açıp CSV olarak kaydet ya da satırları kopyalayıp yapıştır.');
  const harf = (n, f) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(f(i)); return s; };
  if (b[0] === 0xff && b[1] === 0xfe) return harf((b.length - 2) >> 1, (i) => b[2 * i + 2] | (b[2 * i + 3] << 8));
  const ham = harf(b.length, (i) => b[i]);
  try { return decodeURIComponent(escape(ham)).replace(/^\uFEFF/, ''); } catch {
    return ham.replace(/[\xd0\xdd\xde\xf0\xfd\xfe]/g, (h) => ({ '\xd0': 'Ğ', '\xdd': 'İ', '\xde': 'Ş', '\xf0': 'ğ', '\xfd': 'ı', '\xfe': 'ş' })[h]);
  }
}

/** Tırnaklı hücreleri (içinde ayraç ya da satır sonu olabilir) doğru böler. */
function tablo(metin, ayrac) {
  const l = [[]]; let h = '', tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (tirnak) { if (c !== '"') h += c; else if (metin[i + 1] === '"') { h += '"'; i++; } else tirnak = false; }
    else if (c === '"' && !h.trim()) { tirnak = true; h = ''; }
    else if (c === ayrac) { l[l.length - 1].push(h.trim()); h = ''; }
    else if (c === '\n') { l[l.length - 1].push(h.trim()); h = ''; l.push([]); }
    else if (c !== '\r') h += c;
  }
  l[l.length - 1].push(h.trim());
  return l;
}

function basliklar(satir) {
  const s = satir.map(sade), bul = (...r) => { for (const x of r) { const i = s.findIndex((h) => x.test(h)); if (i >= 0) return i; } return -1; };
  const k = { tarih: bul(/^islem tarihi/, /^tarih/, /tarih/), bakiye: bul(/bakiye/), tutar: bul(/tutar/), borc: bul(/^borc/, /cikan/), alacak: bul(/^alacak/, /giren/), no: bul(/dekont/, /^fis/, /islem no/, /referans/, /^ref/), aciklama: bul(/aciklama/), yon: bul(/^(b a|a b|borc alacak|alacak borc|yon|islem yonu)$/) };
  return k.tarih >= 0 && k.bakiye >= 0 && k.tarih !== k.bakiye && (k.tutar >= 0 || (k.borc >= 0 && k.alacak >= 0)) ? k : null;
}

/** TR: 1.234,56 · EN: 1,234.56. Hangisi olduğu dosyanın tümünden anlaşılır, bakiye sağlaması doğrular. */
function sayi(metin, en) {
  const m = /^([+-]?)\s*([\d.,]+)\s*(-?)$/.exec(String(metin).replace(/^\s*\(([^()-]+)\)\s*$/, '-$1').replace(/[\u00a0\s]*(TL|TRY|₺)[\u00a0\s]*/i, '').replace(/\u2212/g, '-').trim());
  if (!m || (m[1] && m[3])) return null;
  const k = kurusOku(en ? m[2].replace(/[.,]/g, (c) => (c === '.' ? ',' : '.')) : m[2]);
  return k === null ? null : m[1] === '-' || m[3] ? 0 - k : k;
}
function tarihBul(metin) {
  const a = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})\b/.exec(metin), b = /^(\d{4})-(\d{2})-(\d{2})/.exec(metin);
  const t = a ? `${a[3].length === 2 ? '20' : ''}${a[3]}-${a[2].padStart(2, '0')}-${a[1].padStart(2, '0')}` : b ? b[0] : '';
  return t && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t ? t : null;
}
const zincir = (l) => l.every((x, i) => !i || l[i - 1].bakiye + x.kurus === x.bakiye);
/** Hesap ve kimlik numaraları saklanmaz (KVKK): yalnız son 4 hane kalır. */
const gizle = (m) => m.replace(/\bTR[\d ]{20,32}|\d[\d*]{9,}/gi, (n) => `…${n.replace(/\s/g, '').slice(-4)}`);

/** Metin → { bas, son, acilis, kapanis, satirlar: [{ tarih, no, kurus, bakiye, aciklama }] } (eskiden yeniye) */
export function dokumOku(metin, bugun) {
  const m = String(metin || '');
  if (!m.trim()) dur('Banka dökümünü seç ya da yapıştır.');
  let t, bi = -1, k = null;
  for (const ayrac of ['\t', ';', ',', '|']) {
    t = tablo(m, ayrac);
    bi = t.findIndex((s) => (k = basliklar(s)));
    if (bi >= 0) break;
  }
  if (bi < 0) dur('Başlık satırı bulunamadı. Dökümde Tarih, Tutar ve Bakiye başlıkları olmalı; başlığı da kopyala.');
  const govde = t.slice(bi + 1).filter((s) => s.some(Boolean));
  const cek = (s, i) => (i >= 0 && s[i]) || '';
  if (govde.some((s) => s.some((h) => /^(USD|EUR|GBP|CHF)$/i.test(h)) || /\b(USD|EUR|GBP|CHF)\b/i.test(cek(s, k.bakiye)))) dur('Yalnız TL hesabı yüklenebilir.');

  let sonHata = '', ilkHata = '';
  for (const en of [false, true]) {
    const l = []; sonHata = '';
    for (const s of govde) {
      const tarih = tarihBul(cek(s, k.tarih)), bakiye = sayi(cek(s, k.bakiye), en);
      let kurus;
      if (k.tutar >= 0) {
        kurus = sayi(cek(s, k.tutar), en);
        // Yönü ayrı sütunda (B/A) yazan döküm: bakiye sağlaması ilk satırın yönünü yakalayamaz, sütundan okunur.
        const y = k.yon >= 0 && kurus !== null ? /^(b|borc|cikan)$|^(a|alacak|giren)$/.exec(sade(cek(s, k.yon))) : 0;
        if (y !== 0) kurus = y ? Math.abs(kurus) * (y[1] ? -1 : 1) : null;
      }
      else {
        const b = cek(s, k.borc) ? sayi(cek(s, k.borc), en) : 0, a = cek(s, k.alacak) ? sayi(cek(s, k.alacak), en) : 0;
        kurus = a === null || b === null || (a && b) ? null : Math.abs(a) - Math.abs(b);
      }
      if (!tarih && (!cek(s, k.bakiye) || !cek(s, k.tarih))) continue;                 // alt toplam, dipnot
      if (!tarih || bakiye === null || kurus === null) { sonHata = `Satır okunamadı: ${s.filter(Boolean).join(' · ').slice(0, 90)}`; break; }
      if (tarih > bugun) { sonHata = 'Dökümde ileri tarihli satır var. Tarihler gün.ay.yıl olmalı.'; break; }
      if (kurus) l.push({ tarih, no: cek(s, k.no).slice(0, 40), kurus, bakiye, aciklama: gizle(cek(s, k.aciklama).replace(/\s+/g, ' ')).slice(0, 120) });
    }
    if (sonHata) { ilkHata ||= sonHata; continue; }
    if (!l.length) dur('Dökümde hareket satırı yok.');
    if (l.length > EN_COK_SATIR) dur(`Döküm çok uzun. En çok ${EN_COK_SATIR} satır yükle; ay ay böl.`);
    const ters = [...l].reverse();
    const d = l.length > 1 && l[0].tarih > l[l.length - 1].tarih ? [ters, l] : [l, ters];
    const dogru = d.find(zincir);
    if (!dogru) { sonHata = 'Bakiyeler tutmuyor: dökümde eksik satır ya da yanlış tutar var. Dökümü bankadan yeniden al, satır silme.'; ilkHata = sonHata; continue; }
    const gunler = dogru.map((x) => x.tarih).sort();
    return { bas: gunler[0], son: gunler[gunler.length - 1], acilis: dogru[0].bakiye - dogru[0].kurus, kapanis: dogru[dogru.length - 1].bakiye, satirlar: dogru };
  }
  return dur(ilkHata);
}

/** Dökümler üst üste binebilir; aynı satır bir kez sayılır. */
export function satirlariBirlestir(dokumler) {
  const m = new Map();
  // Eskiden yeniye: aynı güne iki dökümde rastlanırsa gün içi sıra bozulmasın.
  for (const d of [...dokumler].sort((a, b) => a.bas.localeCompare(b.bas) || a.son.localeCompare(b.son))) {
    const gorulen = {};
    for (const s of d.satirlar) {
      const k = `${s.tarih}|${s.kurus}|${s.bakiye}|${s.no}`, n = (gorulen[k] = (gorulen[k] || 0) + 1);
      m.set(`${k}|${n}`, { ...s, id: `${k}|${n}` });
    }
  }
  return [...m.values()].sort((a, b) => a.tarih.localeCompare(b.tarih));
}

const bankaTutari = (f) => f.satirlar.reduce((t, s) => t + (s.hesap === HESAP.banka ? s.borc - s.alacak : 0), 0);

/**
 * Eşleşme iki yolla olur: kullanıcının bağladığı kayıt ya da aynı dekont no + aynı tutar. Tahminle eşleştirmez.
 * eslesmeler: [{ id: satır kimliği, anahtar }]
 */
export function bankaDurumu({ defter = [], dokumler = [], eslesmeler = [] }) {
  const acik = new Map(defter.filter((f) => !f.anahtar.startsWith('ters_') && !iptalMi(defter, f) && bankaTutari(f)).map((f) => [f.anahtar, f]));
  const satirlar = satirlariBirlestir(dokumler).map((s) => ({ ...s, fis: null }));
  const bagla = (s, f) => { s.fis = f; acik.delete(f.anahtar); };
  const secim = new Map(eslesmeler.map((e) => [e.satir, e.anahtar]));
  for (const s of satirlar) { const f = acik.get(secim.get(s.id)); if (f && bankaTutari(f) === s.kurus) bagla(s, f); }
  for (const s of satirlar) if (!s.fis && s.no) { const f = [...acik.values()].find((x) => x.belgeNo === s.no && bankaTutari(x) === s.kurus); if (f) bagla(s, f); }

  const tutarFarkli = [];
  for (const s of satirlar) if (!s.fis && s.no) { const f = [...acik.values()].find((x) => x.belgeNo === s.no); if (f) { s.farkli = f; tutarFarkli.push(f); acik.delete(f.anahtar); } }
  const kapsar = (t) => dokumler.some((d) => d.bas <= t && t <= d.son);
  const sirali = [...dokumler].sort((a, b) => a.bas.localeCompare(b.bas) || a.son.localeCompare(b.son)), bosluk = [];
  let on = null;
  for (const d of sirali) {
    if (on && d.bas > on.son && d.acilis !== on.kapanis) bosluk.push([on.son, d.bas]);
    if (!on || d.son >= on.son) on = d;
  }
  // Aynı günün ortasında eksik kalan hareket de yakalanır.
  satirlar.forEach((s, i) => { const o = satirlar[i - 1]; if (o && o.bakiye + s.kurus !== s.bakiye && !bosluk.some(([x, y]) => x === o.tarih && y === s.tarih)) bosluk.push([o.tarih, s.tarih]); });
  return {
    satirlar, eslesmeyen: satirlar.filter((s) => !s.fis), tutarFarkli, bosluk, son: on?.son || null,
    bankadaYok: [...acik.values()].filter((f) => kapsar(f.tarih)),
    dokumBekleyen: [...acik.values()].filter((f) => !kapsar(f.tarih)),
  };
}

/** Eşleşmeyen satır için: elle bağlanabilecek kayıtlar (aynı tutar, en çok 5 gün fark). */
export const adaylar = (d, s) => [...d.bankadaYok, ...d.dokumBekleyen].filter((f) => bankaTutari(f) === s.kurus && Math.abs(Date.parse(f.tarih) - Date.parse(s.tarih)) <= 5 * 864e5);

export const TUR_ADI = Object.freeze({ anlasma: 'Anlaşma tahsilatı', tahsilat: 'Sponsordan tahsilat', gider: 'Girilmiş giderin ödemesi', masraf: 'Banka masrafı', vergi: 'Vergi veya SGK ödemesi', ortak: 'Ortak ya da kendi param' });

/** Faturası kesilmiş, tahsilatı tam bu tutar olan anlaşma. Birden çoksa hangisi olduğu bilinemez: hepsi döner. */
export function anlasmaAdaylari(s, anlasmalar, olaylar, bugun) {
  if (s.kurus <= 0) return [];
  return anlasmalar.flatMap((a) => {
    const f = gecerliOlaylar(olaylar, a.id).find((o) => o.tur === 'fatura'), d = anlasmaDurumu(a, olaylar, bugun);
    const p = d.kalemler.find((k) => k.alici === 'platform');
    return f && !d.fesih && p?.odenen === 0 && f.kurus + f.kdvKurus === s.kurus && s.tarih >= a.imza ? [{ a, kdvKurus: f.kdvKurus }] : [];
  });
}

/** Satırın ne olabileceği: [öneri, ...diğerleri]. Dayanak yoksa öneri null; kaydı her durumda kullanıcı onaylar. */
export function turler(s, { defter, anlasmalar, olaylar }, bugun) {
  const m = sade(s.aciklama);
  if (s.kurus > 0) return anlasmaAdaylari(s, anlasmalar, olaylar, bugun).length ? ['anlasma', 'ortak'] : [null, 'tahsilat', 'ortak'];
  const l = ['gider', 'masraf', 'vergi', 'ortak'];
  const giderVar = defter.some((f) => f.anahtar.startsWith('gider_') && !iptalMi(defter, f) && f.satirlar.some((x) => x.hesap === HESAP.saticilar && x.alacak === 0 - s.kurus));
  const ilk = giderVar ? 'gider' : /\b(vergi(si|ler|leri|lendirme)?|gib|sgk|sosyal guvenlik|\d[abc] prim|mtv|kdv ?\d|kdv (tahsil|odeme|beyan)\w*|muhtasar|bag ?kur|gelir idaresi|v d|stopaj)\b/.test(m) ? 'vergi' : /masraf|bsmv|kkdf|kart aidat|\b(havale|eft|fast|islem|isletim|hesap|kart|swift|pos|isyeri) (ucret|komisyon)/.test(m) ? 'masraf' : null;
  return [ilk, ...l.filter((x) => x !== ilk)];
}

/**
 * Kullanıcıya sormadan kaydedilebilecek KESİN hareketler; şüphe varsa listeye girmez. Fiş iptal edilirse yeniden önerilmez.
 *  anlasma: faturası kesilmiş, tutarı kuruşuna tutan TEK anlaşma, TEK hareket
 *  gider: açıklamada satıcının adı geçiyor ve aynı tutarda gider belgesi var · masraf: bankanın kendi kesintisi, en çok 1.000 TL
 */
const BANKA_SOZU = /\b(bsmv|kkdf|hesap|isletim|masraf\w*|havale|eft|fast|islem\w*|ucret\w*|komisyon\w*|banka\w*|transfer\w*|giden|gelen|internet|mobil|sube\w*|atm|kart|aidat\w*|yillik|aylik|donem\w*|tarih\w*|ref\w*|swift|dekont|numara\w*|ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)\b/g;
export function otomatikler(veri, bugun) {
  const { defter, anlasmalar, olaylar, eslesmeler, kapanislar } = veri, d = bankaDurumu(veri);
  const canli = defter.filter((f) => f.anahtar.startsWith('gider_') && !iptalMi(defter, f));
  return d.eslesmeyen.flatMap((s) => {
    const ay = s.tarih.slice(0, 7);
    if (s.farkli || eslesmeler.some((e) => e.satir === s.id) || kapanislar.some((k) => k.durum === 'kapali' && k.ay >= ay) || adaylar(d, s).length) return [];
    if (s.kurus > 0) {
      const a = anlasmaAdaylari(s, anlasmalar, olaylar, bugun);
      return a.length === 1 && d.eslesmeyen.filter((x) => x.kurus === s.kurus).length === 1 ? [{ s, tur: 'anlasma', aday: a[0] }] : [];
    }
    const m = ` ${sade(s.aciklama)} `, ayni = canli.filter((f) => f.satirlar.some((x) => x.hesap === HESAP.saticilar && x.alacak === 0 - s.kurus));
    const adi = (f) => sade(f.aciklama.replace(/^Gider: /, '')).split(' ').filter((x) => x.length > 2).slice(0, 2);
    if (ayni.some((f) => adi(f).length && adi(f).every((x) => m.includes(` ${x} `)))) return [{ s, tur: 'gider' }];
    // Bankanın kendi sözleri dışında bir ad ya da iş geçiyorsa kişiye giden para olabilir: kullanıcıya sorulur.
    const yabanci = m.replace(BANKA_SOZU, ' ').split(' ').some((x) => /[a-z]{3}/.test(x));
    return !ayni.length && !yabanci && s.kurus >= -100000 && / (bsmv|hesap isletim|masraf|masrafi|(havale|eft|fast|islem) ucreti) /.test(m) ? [{ s, tur: 'masraf' }] : [];
  });
}

/** Banka satırından defter fişi. Dekont no yoksa ya da başka kayıtta kullanıldıysa satırdan benzersiz no üretilir. */
export function satirFisi(s, tur, defter) {
  const uret = `B${s.tarih.replace(/-/g, '')}-${Math.abs(s.kurus)}-${s.bakiye}`;
  const kullanildi = (n) => defter.some((f) => f.anahtar.startsWith('banka_') && f.belgeNo === n && !iptalMi(defter, f));
  const bankaNo = s.no && !kullanildi(s.no) ? s.no : kullanildi(uret) ? `${uret}-${s.id.split('|').pop()}` : uret;
  const v = { bankaNo, tarih: s.tarih, kurus: Math.abs(s.kurus) }, giris = s.kurus > 0;
  if (tur === 'ortak') return ortakHareketi({ ...v, giris });
  if (tur === 'tahsilat' || tur === 'anlasma') return giris ? tahsilat(v) : dur('Hesaptan çıkan para tahsilat olamaz.');
  if (giris) dur('Hesaba giren para gider ya da ödeme olamaz.');
  return ({ gider: giderOdemesi, masraf: bankaMasrafi, vergi: vergiOdemesi }[tur] || (() => dur('İşlem türü tanımsız.')))(v);
}
