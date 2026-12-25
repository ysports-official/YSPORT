// node src/services/sosyalRules.test.mjs
import assert from 'node:assert';
import { baglantiyiDenetle } from './sosyalRules.js';

// — kabul edilenler —
const ig = baglantiyiDenetle('https://www.instagram.com/p/Cx1y2z3/');
assert.equal(ig.ok, true, 'instagram gönderisi kabul edilmeli');
assert.equal(ig.platform, 'instagram');
assert.equal(ig.url, 'https://www.instagram.com/p/Cx1y2z3', 'sondaki bölü atılmalı');

const tt = baglantiyiDenetle('https://vm.tiktok.com/ZM123abc/');
assert.equal(tt.ok, true, 'tiktok kısa bağlantısı kabul edilmeli');
assert.equal(tt.platform, 'tiktok');

assert.equal(baglantiyiDenetle('  https://www.tiktok.com/@sporcu/video/7312  '.trim()).ok, true,
  'boşluklu yapıştırma kabul edilmeli');

// — takip parametreleri saklanmamalı —
const izli = baglantiyiDenetle('https://www.instagram.com/reel/AbC/?igsh=TAKIP123&utm_source=x');
assert.equal(izli.ok, true);
assert.equal(izli.url.includes('igsh'), false, 'takip kimliği temizlenmeli');
assert.equal(izli.url.includes('?'), false, 'sorgu dizesi tamamen atılmalı');

// — reddedilenler —
assert.equal(baglantiyiDenetle('').ok, false, 'boş reddedilmeli');
assert.equal(baglantiyiDenetle(null).ok, false, 'null reddedilmeli');
assert.match(baglantiyiDenetle('sadece yazi').hata, /bağlantı değil/);
assert.match(baglantiyiDenetle('http://www.instagram.com/p/Ab/').hata, /https/, 'http reddedilmeli');
assert.match(baglantiyiDenetle('https://facebook.com/p/Ab/').hata, /Instagram ve TikTok/);
assert.match(baglantiyiDenetle('https://www.instagram.com/').hata, /gönderinin kendi linkini/i,
  'anasayfa bağlantısı reddedilmeli');
assert.match(baglantiyiDenetle('https://instagram.com').hata, /gönderinin kendi linkini/i);

// — taklit alan adı geçmemeli —
assert.equal(baglantiyiDenetle('https://instagram.com.kotu.site/p/Ab/').ok, false,
  'taklit alan adı reddedilmeli');
assert.equal(baglantiyiDenetle('https://notinstagram.com/p/Ab/').ok, false);

console.log('✓ sosyalRules');
