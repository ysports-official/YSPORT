// Yazdırılabilir sayfalar (site/sozlesme) uygulamadaki metinle AYNI sürümde olmalı.
// Biri güncellenip diğeri unutulursa kullanıcı A metnini imzalar, B metnini yazdırır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rolBelgeleri, imzaBelgesi } from './imzaBelgeleri.js';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'site', 'sozlesme');

test('her rolün belgesi var ve site sayfası aynı sürümde', () => {
  for (const rol of ['sporcu', 'sponsor', 'kulup', 'federasyon', 'temsilci', 'izleyici', 'admin']) {
    for (const b of rolBelgeleri(rol)) {
      const p = join(SITE, `${b.anahtar}.html`);
      assert.ok(existsSync(p), `${p} yok — python legal/build_legal.py calistir`);
      assert.ok(readFileSync(p, 'utf8').includes(`sürüm ${b.surum}`), `${b.anahtar}.html eski surumde`);
    }
  }
  assert.equal(rolBelgeleri('izleyici').length, 2);   // sözleşmesiz: yalnız KVKK
  assert.equal(imzaBelgesi('yok'), null);
});
