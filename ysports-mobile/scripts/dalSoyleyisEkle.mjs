// node ek.mjs <dal dosyası> <json: {id:[ek söyleyişler]}> : söyleyiş ekler
import fs from 'node:fs';
const [,, f, j] = process.argv; let t = fs.readFileSync(f, 'utf8');
for (const [id, l] of Object.entries(JSON.parse(fs.readFileSync(j, 'utf8')))) {
  const i = t.indexOf(`['${id}',`), k = t.indexOf('],\n', i); if (i < 0 || k < 0) throw id;
  t = t.slice(0, k) + l.map((s) => `, '${s.replace(/'/g, "\\'")}'`).join('') + t.slice(k);
}
fs.writeFileSync(f, t);
