/** Kullanım: node scripts/dalBilgisiDenetle.mjs <araştırma klasörü> — ajan bilgisindeki her sayı ve kaynak, dalın kendi araştırma dosyasında var mı? */
import { readFileSync, readdirSync } from 'node:fs';
import { DAL_BILGISI } from '../src/data/dalBilgisi.js';
const K = process.argv[2] + '/', dosyalar = readdirSync(K); let hata = 0, n = 0;
for (const [id, b] of Object.entries(DAL_BILGISI)) {
  const no = id === '76' ? '25' : id;
  const f = dosyalar.filter((d) => d.startsWith(no + '_') && (no !== '25' || d.includes(id === '76' ? 'Artistik' : 'Surat')));
  const m = f.map((d) => readFileSync(K + d, 'utf8')).join('\n');
  for (const [konu, [metin, kaynak]] of Object.entries(b)) {
    n++;
    if (!m.includes(kaynak)) { hata++; console.log('KAYNAK YOK', id, konu, kaynak); }
    for (const s of metin.match(/\d+/g) || []) if (!new RegExp(`(?<!\\d)0?${s}(?!\\d)`).test(m)) { hata++; console.log('SAYI YOK', id, konu, s); }
  }
}
console.log(`${n} bilgi, ${Object.keys(DAL_BILGISI).length} dal, ${hata} sorun`); process.exit(hata ? 1 : 0);
