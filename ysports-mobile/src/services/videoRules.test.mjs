// node src/services/videoRules.test.mjs
import assert from 'node:assert';
import { validateAsset, MAX_BYTES } from './videoRules.js';

assert.equal(validateAsset({ fileSize: 5e6, durationMs: 30000 }), null, 'geçerli video kabul edilmeli');
assert.equal(validateAsset({ fileSize: null, durationMs: null }), null, 'bilgi yoksa engellenmemeli');
assert.match(validateAsset({ fileSize: MAX_BYTES + 1, durationMs: 30000 }), /200 MB/);
assert.match(validateAsset({ fileSize: 5e6, durationMs: 14400 }), /14 sn/);
assert.equal(validateAsset({ fileSize: 5e6, durationMs: 15000 }), null, '15 sn tam sınır geçmeli');

console.log('✓ videoRules');
