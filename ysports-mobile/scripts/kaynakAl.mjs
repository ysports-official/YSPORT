/** Kaynak sayfalarını düz metne indirir. Kullanım: node scripts/kaynakAl.mjs <depo dışı klasör> ad=https://... ad2=wp:İngilizce Wikipedia başlığı */
import { writeFileSync, mkdirSync } from 'node:fs';
const [k, ...l] = process.argv.slice(2); mkdirSync(k, { recursive: true });
const coz = (h) => h.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&[a-z]+;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
for (const x of l) {
  const i = x.indexOf('='), ad = x.slice(0, i); let u = x.slice(i + 1), wp = u.startsWith('wp:');
  if (wp) u = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(u.slice(3))}`;
  for (let d = 0; d < 3; d++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) });
      if (r.status === 429) { await new Promise((z) => setTimeout(z, 15000)); continue; }
      const ham = Buffer.from(await r.arrayBuffer()), bas = (r.headers.get('content-type') || '') + ham.subarray(0, 2000).toString('latin1');
      const t = new TextDecoder(/8859-9|1254/i.test(bas) ? 'windows-1254' : 'utf-8').decode(ham), m = wp ? Object.values(JSON.parse(t).query.pages).map((p) => p.title + '\n' + (p.extract || 'YOK')).join('') : coz(t);
      writeFileSync(`${k}/${ad}.txt`, m); console.log(ad, r.status, m.length); break;
    } catch (e) { console.log(ad, 'HATA', e.message); }
  }
  await new Promise((z) => setTimeout(z, 1500));
}
