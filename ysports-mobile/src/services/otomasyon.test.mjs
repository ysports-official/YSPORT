// Zamanlanmış işin sırası (scripts/otomasyon.mjs). İşlerin kendisi burada çalışmaz.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buTur, rapor, yayinKaydi, zamani } from '../../scripts/otomasyon.mjs';

const S = 36e5, simdi = 1000 * S, ok = (saatOnce) => ({ son: simdi - saatOnce * S, tamam: true }), kotu = (saatOnce) => ({ son: simdi - saatOnce * S, tamam: false });
test('ilk turda uzun işlerden yalnız biri yapılır, öteki sonraki tura kalır', () => {
  assert.deepEqual(buTur({}, simdi), ['yayın', 'saatlik', 'nobetci']);
  assert.deepEqual(buTur({ 'yayın': ok(1), saatlik: ok(1), nobetci: ok(1) }, simdi), ['saatlik', 'federasyon']);
});
test('günlük iş bir kez yapılır; kaçan iş ilk fırsatta tamamlanır', () => {
  const d = { 'yayın': ok(1), saatlik: ok(1), nobetci: ok(5), federasyon: ok(5) };
  assert.deepEqual(buTur(d, simdi), ['saatlik']);
  assert.deepEqual(buTur({ ...d, federasyon: ok(50), nobetci: ok(30) }, simdi), ['saatlik', 'federasyon']);
});
test('başarısız iş bir saat sonra yeniden denenir', () => {
  assert.equal(zamani({ saat: 20 }, kotu(1), simdi), true); assert.equal(zamani({ saat: 20 }, kotu(0.2), simdi), false);
});
test('yayındaki kayıt listeden okunur, bozuk çıktı uydurulmaz', () => {
  assert.equal(yayinKaydi('uyarı\n{"currentPage":[{"message":"\\"09ccc94 birleştirme\\" (7 hours ago)"}]}'), '09ccc94');
  assert.equal(yayinKaydi(''), null); assert.equal(yayinKaydi('{"currentPage":[{"message":"deneme"}]}'), null);
});
test('rapor bitmeyen işi gizlemez', () => {
  assert.match(rapor({ nobetci: { ...kotu(1), not: 'süre | doldu' } }, simdi), /1 iş son denemede bitmedi[^]*süre \/ doldu/);
  assert.match(rapor({}, simdi), /henüz çalışmadı/);
});
