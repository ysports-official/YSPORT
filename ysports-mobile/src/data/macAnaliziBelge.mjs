/** docs/ai_analiz/08 belgesinin dal tablosunu üretir: node src/data/macAnaliziBelge.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { PRO, KANAL, proListe } from './macAnalizi.js';

const yol = new URL('../../../docs/ai_analiz/08_profesyonel_analiz_karsilastirma.md', import.meta.url);
const BAS = '<!-- URETILEN TABLO -->';
const say = {};
const satir = Object.entries(PRO).map(([dal, p]) => {
  const l = proListe(dal), g = (k) => l.filter((x) => k.includes(x.kanal)).map((x) => x.ad).join(', ') || '–';
  l.forEach((x) => { say[x.kanal] = (say[x.kanal] || 0) + 1; });
  const kay = p.kaynak.length ? p.kaynak.map((u, i) => `[${i + 1}](${u})`).join(' ') : 'genel bilgi';
  return `| ${dal} | ${g('s')} | ${g('af')} | ${g('y')} | ${g('ck')} | ${kay} |`;
});
const top = Object.values(say).reduce((a, b) => a + b, 0);
const ozet = Object.keys(KANAL).map((k) => `| ${KANAL[k]} | ${say[k]} |`).join('\n');
const metin = `${BAS}\n\n## Özet\n\n${Object.keys(PRO).length} dalda ${top} ölçü. Yayın kaynağı olan dal: ${Object.values(PRO).filter((p) => p.kaynak.length).length}. Öbürlerinin listesi genel spor bilgisidir, yayınla doğrulanmadı.\n\n| Nasıl ölçülür | Ölçü sayısı |\n|---|---|\n${ozet}\n\n## Dal dal\n\n| Dal | Maç analizinde sayılır (yeni) | AI kamera ve form (vardı) | Yapılabilir, henüz yok | Cihaz ya da özel kamera gerekir | Kaynak |\n|---|---|---|---|---|---|\n${satir.join('\n')}\n`;
writeFileSync(yol, readFileSync(yol, 'utf8').split(BAS)[0] + metin);
console.log(ozet, top);
