// Gerçek videolardan çıkarılmış poz noktaları (görüntü yok). Kaynak ve gözle sayım: docs/ai_analiz/07_gercek_video_dogrulama.md
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { analizEt } from './motor.js';
import { HAREKETLER } from '../data/aiHareketler.js';

const veri = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('./gercekPoz.json.gz', import.meta.url))));
for (const [klip, { hareket, az, cok, kareler }] of Object.entries(veri)) {
  const r = analizEt(kareler, HAREKETLER[hareket]);
  assert.ok(r.gecerli && r.sayac >= az && r.sayac <= cok, `${klip} ${hareket}: ${r.sayac} (beklenen ${az}-${cok}) ${r.neden || ''}`);
}
console.log(`gerçek poz: ${Object.keys(veri).length} klip — tamam`);
