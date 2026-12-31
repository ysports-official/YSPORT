/** node src/ai/sayfa.test.mjs — her hareketin ölçüm sayfası yazım hatasız mı? (Sayfa metin olarak üretildiği için derleyici görmez.) */
import assert from 'node:assert/strict';
import { sayfaHtml } from './sayfa.js';
import { HAREKETLER } from '../data/aiHareketler.js';

const Kod = Object.getPrototypeOf(async () => {}).constructor;
for (const [key, h] of Object.entries(HAREKETLER)) {
  const html = sayfaHtml({ key, ...h }, { zemin: '#000', metin: '#fff' }), kod = /<script type="module">([^]*)<\/script>/.exec(html)[1];
  assert.doesNotThrow(() => new Kod(kod), `${key}: sayfanın kodu bozuk`);
  for (const [, id] of kod.matchAll(/\$\('(\w+)'\)/g)) assert(html.includes(`id="${id}"`), `${key}: ${id} sayfada yok`);
}
console.log(`ölçüm sayfası: ${Object.keys(HAREKETLER).length} hareketin kodu sağlam`);
