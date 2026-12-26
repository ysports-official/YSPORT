// Futbol ölçüm doğrulaması: uygulama ↔ kronometre / şerit metre.
//   node scripts/futbolDogrulama.mjs olcumler.csv [cikti_klasoru]
// CSV başlığı: sporcu,test,deneme,uygulama,referans,fps,not  (Excel'in ';' ve ondalık virgülü de olur)
//   test: sprint_10 | sprint_20 | sprint_30 | cmj   (sprint sn, cmj cm)
// Çıktı: sonuc.md (tablo + özet) ve hata_<test>.svg (Bland–Altman: fark ↔ ortalama).
import fs from 'node:fs';
import path from 'node:path';

export function oku(metin) {
  const [bas, ...satir] = metin.replace(/\r/g, '').split('\n').filter((s) => s.trim() && !s.startsWith('#'));
  // Türkçe Excel ';' ile kaydeder (ondalık virgül); ikisi de okunur.
  const ay = bas.includes(';') ? ';' : ',', k = bas.split(ay).map((x) => x.trim());
  return satir.map((s) => { const d = s.split(ay); const o = Object.fromEntries(k.map((a, i) => [a, (d[i] ?? '').trim()]));
    return { ...o, uygulama: Number(o.uygulama.replace(',', '.')), referans: Number(o.referans.replace(',', '.')) }; })
    .filter((o) => Number.isFinite(o.uygulama) && Number.isFinite(o.referans));
}

export function ozet(l) {
  const f = l.map((o) => o.uygulama - o.referans), n = f.length;
  const ort = f.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(f.reduce((a, b) => a + (b - ort) ** 2, 0) / (n - 1)) : 0;
  const mae = f.reduce((a, b) => a + Math.abs(b), 0) / n;
  const yuzde = l.reduce((a, o) => a + Math.abs(o.uygulama - o.referans) / o.referans, 0) / n * 100;
  return { n, sapma: ort, sd, mae, yuzde, alt: ort - 1.96 * sd, ust: ort + 1.96 * sd };
}

// Tek renk, sade: noktalar, sıfır çizgisi, ortalama fark ve %95 sınırları (kesikli).
export function svg(l, test, birim) {
  const o = ozet(l), W = 640, H = 400, P = 56;
  const xs = l.map((q) => (q.uygulama + q.referans) / 2), ys = l.map((q) => q.uygulama - q.referans);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), yAbs = Math.max(...ys.map(Math.abs), Math.abs(o.alt), Math.abs(o.ust)) * 1.2 || 1;
  const X = (x) => P + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * P), Y = (y) => H / 2 - (y / yAbs) * (H / 2 - P);
  const yz = (v) => v.toFixed(birim === 'sn' ? 3 : 1).replace('.', ',');
  const cizgi = (y, ad, kesik) => `<line x1="${P}" x2="${W - P}" y1="${Y(y)}" y2="${Y(y)}" stroke="${kesik ? '#8a8f98' : '#3b4252'}" stroke-width="1" ${kesik ? 'stroke-dasharray="4 4"' : ''}/><text x="${W - P + 4}" y="${Y(y) + 4}" font-size="11" fill="#5e6470">${ad} ${yz(y)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W + 90} ${H}" font-family="system-ui,sans-serif">
<rect width="100%" height="100%" fill="#fff"/>
<text x="${P}" y="24" font-size="15" font-weight="600" fill="#1f2328">${test}: uygulama − referans (${birim})</text>
<text x="${P}" y="42" font-size="12" fill="#5e6470">n=${o.n} · ortalama hata ${yz(o.sapma)} · ortalama mutlak hata ${yz(o.mae)} · %${o.yuzde.toFixed(1).replace('.', ',')}</text>
<line x1="${P}" x2="${W - P}" y1="${Y(0)}" y2="${Y(0)}" stroke="#d0d7de"/>
${cizgi(o.sapma, 'ort.', false)}${cizgi(o.ust, '+%95', true)}${cizgi(o.alt, '−%95', true)}
${l.map((q, i) => `<circle cx="${X(xs[i])}" cy="${Y(ys[i])}" r="4.5" fill="#2f6feb" fill-opacity=".75"><title>${q.sporcu} #${q.deneme}: ${yz(q.uygulama)} / ${yz(q.referans)}</title></circle>`).join('')}
<text x="${W / 2}" y="${H - 12}" font-size="12" fill="#5e6470" text-anchor="middle">iki ölçümün ortalaması (${birim})</text>
<text x="${P - 40}" y="${H / 2 - 8}" font-size="11" fill="#5e6470">0</text>
</svg>`;
}

export function rapor(l) {
  const testler = [...new Set(l.map((o) => o.test))];
  const yz = (v, b) => v.toFixed(b === 'sn' ? 3 : 1).replace('.', ',');
  let md = '# Futbol ölçüm doğrulaması — sonuç\n\n| Sporcu | Test | Deneme | Uygulama | Referans | Fark | fps |\n|---|---|---|---|---|---|---|\n';
  for (const o of l) { const b = o.test === 'cmj' ? 'cm' : 'sn'; md += `| ${o.sporcu} | ${o.test} | ${o.deneme} | ${yz(o.uygulama, b)} | ${yz(o.referans, b)} | ${yz(o.uygulama - o.referans, b)} | ${o.fps || ''} |\n`; }
  md += '\n## Özet\n\n| Test | n | Ortalama hata | Ortalama mutlak hata | % hata | %95 uyum aralığı | Hedef | Geçti mi |\n|---|---|---|---|---|---|---|---|\n';
  const HEDEF = { sprint_10: 0.05, sprint_20: 0.06, sprint_30: 0.08, cmj: 2.5 };
  for (const t of testler) {
    const b = t === 'cmj' ? 'cm' : 'sn', s = ozet(l.filter((o) => o.test === t)), h = HEDEF[t];
    md += `| ${t} | ${s.n} | ${yz(s.sapma, b)} | ${yz(s.mae, b)} | %${s.yuzde.toFixed(1).replace('.', ',')} | ${yz(s.alt, b)} … ${yz(s.ust, b)} | ±${yz(h ?? NaN, b)} | ${s.n < 10 ? 'az deneme' : s.mae <= h ? 'evet' : 'hayır'} |\n`;
  }
  return { md, testler };
}

if (process.argv[1]?.endsWith('futbolDogrulama.mjs')) {
  const [dosya, klasor = path.dirname(process.argv[2] || '.')] = process.argv.slice(2);
  if (!dosya) { console.error('Kullanım: node scripts/futbolDogrulama.mjs olcumler.csv [klasor]'); process.exit(2); }
  const l = oku(fs.readFileSync(dosya, 'utf8'));
  const { md, testler } = rapor(l);
  fs.mkdirSync(klasor, { recursive: true });
  fs.writeFileSync(path.join(klasor, 'sonuc.md'), md);
  for (const t of testler) fs.writeFileSync(path.join(klasor, `hata_${t}.svg`), svg(l.filter((o) => o.test === t), t, t === 'cmj' ? 'cm' : 'sn'));
  console.log(md);
}
