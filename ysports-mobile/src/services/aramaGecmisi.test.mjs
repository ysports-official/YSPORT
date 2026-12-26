import assert from 'node:assert';
import { aramaEkle } from './aramaGecmisi.js';
assert.deepStrictEqual(aramaEkle([], ' a '), []);
assert.deepStrictEqual(aramaEkle(['Futbol', 'Yüzme'], 'yüzme'), ['yüzme', 'Futbol']);
assert.strictEqual(aramaEkle(['1','2','3','4','5','6','7','8'].map(x=>'q'+x), 'yeni').length, 8);
assert.strictEqual(aramaEkle(['İzmir'], 'izmir').length, 1);
console.log('OK — aramaGecmisi');
import { sadelestir } from './aramaGecmisi.js';
assert.ok(sadelestir('Yüzme').includes(sadelestir('yuzme')));
assert.ok(sadelestir('Güreş').includes(sadelestir('GURES')));
assert.strictEqual(sadelestir('İzmir'), sadelestir('izmir'));
console.log('OK — sadelestir');

{
  const { listedenBul } = await import('./aramaGecmisi.js');
  const { default: a } = await import('node:assert');
  a.strictEqual(listedenBul(['İzmir', 'Samsun'], ' samsun '), 'Samsun');
  a.strictEqual(listedenBul(['İzmir'], 'IZMIR'), 'İzmir');
  a.strictEqual(listedenBul(['İzmir'], ''), '');
  a.strictEqual(listedenBul(['İzmir'], 'Paris'), '');
}
