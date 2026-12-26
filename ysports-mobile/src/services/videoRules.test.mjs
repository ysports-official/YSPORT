// node src/services/videoRules.test.mjs
import assert from 'node:assert';
import { validateAsset, MAX_BYTES, dosyaUzantisi, icerikTuru } from './videoRules.js';

assert.equal(validateAsset({ fileSize: 5e6, durationMs: 30000 }), null, 'geçerli video kabul edilmeli');
assert.equal(validateAsset({ fileSize: null, durationMs: null }), null, 'bilgi yoksa engellenmemeli');
assert.match(validateAsset({ fileSize: MAX_BYTES + 1, durationMs: 30000 }), /200 MB/);
assert.match(validateAsset({ fileSize: 5e6, durationMs: 14400 }), /14 sn/);
assert.equal(validateAsset({ fileSize: 5e6, durationMs: 15000 }), null, '15 sn tam sınır geçmeli');

// ── dosyaUzantisi ────────────────────────────────────────────────────
// Depolama yoluna '/' girerse storage.rules'taki videos/{uid}/{file}
// kalıbı eşleşmez ve yükleme İZİN HATASI verir. Uzantı asla yol içermemeli.
assert.equal(dosyaUzantisi('file:///data/user/0/ImagePicker/abc.mp4'), 'mp4');
assert.equal(dosyaUzantisi('file:///x/y.MOV'), 'mov', 'büyük harf normalize edilmeli');
assert.equal(dosyaUzantisi('file:///x/y.mp4?token=abc123'), 'mp4', 'sorgu dizesi atılmalı');

// Noktasız Android content:// URI'si — eski kod TÜM URI'yi uzantı sanıyordu
assert.equal(dosyaUzantisi('content://media/external/video/media/123'), 'mp4');
// Nokta klasör adında, dosya adında değil
assert.equal(dosyaUzantisi('file:///a.b/video'), 'mp4');
assert.equal(dosyaUzantisi(''), 'mp4');
assert.equal(dosyaUzantisi(null), 'mp4');
assert.equal(dosyaUzantisi(undefined), 'mp4');
// Tanınmayan uzantı uydurulmaz
assert.equal(dosyaUzantisi('file:///x/y.exe'), 'mp4');
assert.equal(dosyaUzantisi('file:///x/y.verylongext'), 'mp4');

for (const uri of ['content://media/external/video/media/123', 'file:///a.b/video', 'x']) {
  assert.equal(dosyaUzantisi(uri).includes('/'), false, `uzantıda '/' olamaz: ${uri}`);
}

// ── icerikTuru ───────────────────────────────────────────────────────
// storage.rules contentType'ın video/.* kalıbına uymasını şart koşuyor.
assert.equal(icerikTuru('mov'), 'video/quicktime', 'video/mov geçerli MIME değil');
assert.equal(icerikTuru('mp4'), 'video/mp4');
assert.equal(icerikTuru('bilinmeyen'), 'video/mp4');
for (const e of ['mp4', 'mov', '3gp', 'mkv', 'webm', 'avi', 'yok']) {
  assert.match(icerikTuru(e), /^video\/.+/, 'storage.rules video/.* bekliyor');
}

console.log('✓ videoRules (+ uzanti/MIME)');
