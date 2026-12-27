import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// functions/ içindeki kural dosyaları uygulamadakinin BİREBİR kopyası olmalı:
// biri değişip öteki unutulursa sunucu başka, uygulama başka kod çalıştırır.
for (const f of ['sosyalKontrol.js', 'kartKurallari.js', 'kesifKurallari.js', 'sponsorGorunum.js', 'yasKurallari.js', 'ajanKurallari.js', 'muhasebe.js', 'odemeTakip.js', 'banka.js', 'denetimAjani.js', 'hukukAjani.js']) {
  test(`functions/${f} uygulamadakiyle aynı`, () => {
    const a = readFileSync(new URL(`./${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    const b = readFileSync(new URL(`../../../functions/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(a, b, 'cp ysports-mobile/src/services/' + f + ' functions/');
  });
}
