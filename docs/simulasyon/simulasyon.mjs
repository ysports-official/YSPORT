// ESKİ (28.12.2026): sağlayıcının parayı böldüğü eski ödeme düzenini dener; artık çalıştırılmaz.
// Y SPORTS — 5 sporcu bot simülasyonu (sahte veri, gerçek para YOK)
// Çalıştır: node docs/simulasyon/simulasyon.mjs  → docs/simulasyon/rapor.html
import { odemeDagit, dagitilabilirMi, sponsorGorebilirMi, itirazYukseltilsinMi, uyariGonderilsinMi, gosterilecekHesaplar, kartLinki } from '../../ysports-mobile/src/services/odemeKurallari.js';
import { writeFileSync } from 'node:fs';

const GUN = 86400000;
const T0 = Date.UTC(2026, 11, 1); // sponsorlar 1 Aralık'ta öder
const TL = (k) => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';

const sporcular = [
  { id: 'omer',  ad: 'Ömer',  yas: 16, brans: 'Yüzme',     il: 'İstanbul', kulup: 'Boğaziçi Su Sporları', federasyon: 'Türkiye Yüzme Fed.',    temsilci: 'İstanbul Temsilcisi', sponsor: 'Mavi Dalga Mayo (kurgu)', insta: '@omer.yuzer', tiktok: '@omerkulac' },
  { id: 'eyup',  ad: 'Eyüp',  yas: 17, brans: 'Güreş',     il: 'Erzurum',  kulup: 'Palandöken Güreş İhtisas', federasyon: 'Türkiye Güreş Fed.', temsilci: 'Erzurum Temsilcisi',  sponsor: 'Dadaş Et Ürünleri (kurgu)', insta: '@eyup.gures' },
  { id: 'yusra', ad: 'Yusra', yas: 15, brans: 'Voleybol',  il: 'İzmir',    kulup: 'Ege Voleybol SK', federasyon: 'Türkiye Voleybol Fed.',     temsilci: 'İzmir Temsilcisi',    sponsor: 'Körfez Zeytinyağı (kurgu)', insta: '@yusra.smac', youtube: 'YusraVoleybol' },
  { id: 'eymen', ad: 'Eymen', yas: 14, brans: 'Atletizm',  il: 'Ankara',   kulup: null, federasyon: 'Türkiye Atletizm Fed.',                 temsilci: 'Ankara Temsilcisi',   sponsor: 'Başkent Spor Mağazaları (kurgu)', tiktok: '@eymenkosar' },
  { id: 'bugra', ad: 'Buğra', yas: 16, brans: 'Futbol',    il: 'Samsun',   kulup: 'Karadeniz Gençlik FK', federasyon: 'Türkiye Futbol Fed.', temsilci: 'Samsun Temsilcisi',   sponsor: 'Samsun Tütün & Fındık (kurgu)', insta: '@bugra10' },
];

// Eyüp'ün velisi henüz onay vermedi → kart sponsora gizli, sponsor yok.
const VELI_ONAYSIZ = new Set(['eyup']);
for (const s of sporcular) s.veliOnayli = !VELI_ONAYSIZ.has(s.id);
// Senaryolar: herkes 100.000 TL; Yusra'ya itiraz, Buğra'nın kulübünün IBAN'ı onaysız.
const ITIRAZ = new Set(['yusra']);
const IBAN_ONAYSIZ = { bugra: 'kulup' };

const defter = [];       // append-only: her satır bir para hareketi
const olaylar = [];      // gece görevi günlüğü
const islenen = new Set();
const uyarilar = new Set(); // aynı hata için tek uyarı
const yukseltilen = new Set(); // idempotency: aynı ödeme 2 kez dağıtılmaz

const odemeler = sporcular.filter((s) => sponsorGorebilirMi(s)).map((s) => ({ no: 'OD-' + s.id, s, tutar: 100_000_00, odemeMs: T0, durum: 'bekliyor' }));

function geceGorevi(gun) {
  const simdi = T0 + gun * GUN;
  for (const o of odemeler) {
    if (islenen.has(o.no)) continue;
    if (!dagitilabilirMi({ odemeMs: o.odemeMs, itirazVar: ITIRAZ.has(o.s.id), simdiMs: simdi })) {
      if (ITIRAZ.has(o.s.id) && gun >= 10) {
        if (o.durum !== 'itirazda') olaylar.push(`Gün ${gun}: ${o.no} itirazda → bekletildi`);
        o.durum = 'itirazda';
        if (!yukseltilen.has(o.no) && itirazYukseltilsinMi({ itirazMs: T0 + 10 * GUN, cozuldu: false, simdiMs: simdi })) { yukseltilen.add(o.no); olaylar.push(`Gün ${gun}: ${o.no} itirazı 14 gündür çözülmedi → admin'e yükseltildi`); }
      }
      continue;
    }
    const iban = (r) => ({ id: r, ibanOnayli: IBAN_ONAYSIZ[o.s.id] !== r });
    const al = { sporcu: iban('sporcu'), kulup: o.s.kulup ? iban('kulup') : null, federasyon: iban('federasyon'), temsilci: iban('temsilci') };
    const r = odemeDagit(o.tutar, al);
    if (!r.ok) { o.durum = 'hata'; if (uyariGonderilsinMi(uyarilar, o.no, r.hata)) olaylar.push(`Gün ${gun}: ${o.no} DURDU → ${r.hata} (admin'e bildirim)`); continue; }
    const kime = { sporcu: o.s.yas < 18 ? `${o.s.ad} (veli IBAN)` : o.s.ad, kulup: o.s.kulup, federasyon: o.s.federasyon, temsilci: o.s.temsilci, platform: 'Y SPORTS' };
    for (const [rol, k] of Object.entries(r.paylar)) if (k > 0) defter.push({ gun, odeme: o.no, rol, kime: kime[rol], kurus: k });
    islenen.add(o.no); o.durum = 'dağıtıldı';
    olaylar.push(`Gün ${gun}: ${o.no} bölündü (${Object.values(r.paylar).filter(Boolean).length} satır deftere)`);
  }
}
// 1..12. günleri çalıştır; 10. gün iki kez çalıştır (çift ödeme testi)
for (let g = 1; g <= 25; g++) { geceGorevi(g); if (g === 10) geceGorevi(10); }

// Kontroller
const toplamDefter = defter.reduce((a, r) => a + r.kurus, 0);
const dagitilanOdeme = odemeler.filter((o) => o.durum === 'dağıtıldı').reduce((a, o) => a + o.tutar, 0);
const kontroller = [
  ['Defter toplamı = dağıtılan ödemeler (mutabakat)', toplamDefter === dagitilanOdeme],
  ['Gece görevi 10. gün 2 kez çalıştı, çift ödeme yok', defter.length === new Set(defter.map((r) => r.odeme + r.rol)).size],
  ['10. günden önce kimseye para gitmedi', defter.every((r) => r.gun >= 10)],
  ['İtirazlı ödeme (Yusra) dağıtılmadı', !defter.some((r) => r.odeme === 'OD-yusra')],
  ['IBAN onaysız (Buğra kulübü) → dağıtım durdu', odemeler.find((o) => o.s.id === 'bugra').durum === 'hata'],
  ['Veli onayı olmayan (Eyüp) sponsora gizli, ödeme yok', !odemeler.some((o) => o.s.id === 'eyup')],
  ['Buğra hatası için admin\'e tek uyarı gitti', olaylar.filter((x) => x.includes('OD-bugra DURDU')).length === 1],
  ['Yusra itirazı 24. gün admin\'e yükseltildi', olaylar.some((x) => x.startsWith('Gün 24: OD-yusra itirazı'))],
  ['Doğrulanmamış hesap (Eymen TikTok) kartta yok', !kart(sporcular.find((x) => x.id === 'eymen')).includes('TikTok')],
  ['Kulüpsüz sporcu (Eymen) %80 aldı', defter.find((r) => r.odeme === 'OD-eymen' && r.rol === 'sporcu')?.kurus === 80_000_00],
];

const grupla = (rol) => {
  const m = {};
  for (const r of defter.filter((x) => x.rol === rol)) (m[r.kime] ??= []).push(r);
  return m;
};
const tablo = (rol, baslik) => {
  const g = grupla(rol);
  const satir = Object.entries(g).map(([k, rs]) => `<tr><td>${k}</td><td>${rs.map((r) => r.odeme).join(', ')}</td><td class=r>${TL(rs.reduce((a, r) => a + r.kurus, 0))}</td></tr>`).join('');
  return `<h3>${baslik}</h3><table><tr><th>Kim</th><th>Ödeme</th><th>Aldığı</th></tr>${satir || '<tr><td colspan=3>—</td></tr>'}</table>`;
};

function kart(s) {
  const o = odemeler.find((x) => x.s.id === s.id);
  if (!o) return `<div class=kart style="opacity:.5"><img src="img/${s.id}.png"><b>${s.ad}</b> · ${s.yas} yaş<br>${s.brans} — ${s.il}<hr><small class=d-x>Veli onayı bekleniyor → sponsora GİZLİ</small></div>`;
  const ham = [{ ag: 'Instagram', kullanici: s.insta }, { ag: 'TikTok', kullanici: s.tiktok }, { ag: 'YouTube', kullanici: s.youtube }]
    .map((h) => ({ ...h, dogrulandi: !(s.id === 'eymen' && h.ag === 'TikTok') }));
  const sm = gosterilecekHesaplar(ham).map((h) => `${h.ag} ${h.kullanici} ✔`).join(' · ') || '<i>doğrulanmış hesap yok</i>';
  return `<div class=kart><img src="img/${s.id}.png"><b>${s.ad}</b> · ${s.yas} yaş<br>${s.brans} — ${s.il}<br><small>Kulüp: ${s.kulup ?? '<i>yok</i>'}</small><br><small>${sm}</small><br><small>▶ 1 tanıtım videosu · 6 foto</small><br><small><a style=color:#93c5fd>${kartLinki(s.ad, s.id + 'x1y2z3')}</a></small><hr><small>Sponsor: ${s.sponsor}<br>100.000 TL → <b class="d-${o.durum === 'dağıtıldı' ? 'ok' : 'x'}">${o.durum}</b></small></div>`;
};

const html = `<!doctype html><meta charset=utf-8><title>Y SPORTS bot simülasyonu</title>
<style>body{font-family:system-ui;max-width:1100px;margin:auto;padding:16px;background:#0b1220;color:#e5e7eb}h1,h2{color:#facc15}
.kartlar{display:flex;gap:12px;flex-wrap:wrap}.kart{background:#111a2e;border-radius:12px;padding:10px;width:190px}.kart img{width:100%;border-radius:8px;aspect-ratio:1;object-fit:cover;object-position:top}
table{border-collapse:collapse;width:100%;margin-bottom:12px}td,th{border-bottom:1px solid #243049;padding:6px;text-align:left}.r{text-align:right}
.d-ok{color:#4ade80}.d-x{color:#f87171}.ok{color:#4ade80}.no{color:#f87171}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}</style>
<h1>Y SPORTS — 5 sporcu bot simülasyonu</h1><p>Sahte veri. 18 altı kart sponsora yalnızca veli onayıyla görünür; parası veli IBAN'ına gider. Onaylı her sporcuya 100.000 TL sponsor, 1 Aralık 2026'da ödeme. Dağıtım: sporcu %75 · kulüp %5 · federasyon %5 · temsilci %5 · Y SPORTS %10, 10 gün sonra.</p>
<h2>Sporcu kartları (sponsorun gördüğü)</h2><div class=kartlar>${sporcular.map(kart).join('')}</div>
<h2>Otomatik kontroller</h2><ul>${kontroller.map(([a, ok]) => `<li class=${ok ? 'ok' : 'no'}>${ok ? '✔' : '✘'} ${a}</li>`).join('')}</ul>
<h2>Gece görevi günlüğü</h2><ul>${olaylar.map((x) => `<li>${x}</li>`).join('')}</ul>
<h2>Her rol ne görüyor ("Gelirlerim")</h2><div class=grid>
${tablo('sporcu', 'Sporcu')}${tablo('kulup', 'Kulüp')}${tablo('federasyon', 'Federasyon')}${tablo('temsilci', 'İl temsilcisi')}${tablo('platform', 'Y SPORTS (CEO paneli)')}</div>
<h2>Defter (append-only, ${defter.length} satır)</h2><table><tr><th>Gün</th><th>Ödeme</th><th>Rol</th><th>Kime</th><th>Tutar</th></tr>
${defter.map((r) => `<tr><td>${r.gun}</td><td>${r.odeme}</td><td>${r.rol}</td><td>${r.kime}</td><td class=r>${TL(r.kurus)}</td></tr>`).join('')}</table>`;

writeFileSync(new URL('./rapor.html', import.meta.url), html);
console.log(olaylar.join('\n'));
console.log(kontroller.map(([a, ok]) => (ok ? 'PASS ' : 'FAIL ') + a).join('\n'));
console.log('Defter toplam:', TL(toplamDefter));
if (kontroller.some(([, ok]) => !ok)) process.exit(1);
