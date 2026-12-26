import assert from 'node:assert/strict';
import { piyasaDegeri, bantMetni } from './piyasaDegeri.js';
import { sporcuSiradakiAdim } from './sporcuAdim.js';

assert.equal(piyasaDegeri({}), null, 'SGD yoksa değer yok');
assert.equal(bantMetni(null), 'Değer için doğrulanmış ölçüm gerekli');
const yalniz = piyasaDegeri({ sgd: 70 });
assert.equal(yalniz.puan, 70, 'eksik parçalar uydurulmaz, ağırlık dağıtılır');
assert.equal(yalniz.eksik.length, 2);
const tam = piyasaDegeri({ sgd: 80, gelisim: 8, kocPuani: 5 });
assert.equal(tam.puan, 84); // 80*.5 + 70*.2 + 100*.3
assert.equal(tam.etiket, 'Yüksek');
assert.equal(bantMetni(tam), '₺60 bin–₺150 bin / yıl (tahmini)');
assert.equal(bantMetni(piyasaDegeri({ sgd: 100, gelisim: 20, kocPuani: 5 })), '₺150 bin+ / yıl (tahmini)');
assert.equal(piyasaDegeri({ sgd: 70, kocPuani: 9 }).eksik.length, 2, 'geçersiz koç puanı yok sayılır');

assert.equal(sporcuSiradakiAdim({}).ekran, 'MediaCenter');
assert.equal(sporcuSiradakiAdim({ videos: 1, olcum: 2 }).baslik, 'Ölçümlerini tamamla (2/4)');
assert.equal(sporcuSiradakiAdim({ videos: 1, olcum: 4 }).ekran, 'SporcuDashboard');
assert.equal(sporcuSiradakiAdim({ videos: 1, olcum: 4, sgd: 70 }).ekran, 'AICamera');
console.log('piyasaDegeri + sporcuAdim: OK');
