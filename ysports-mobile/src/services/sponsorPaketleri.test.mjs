import assert from 'node:assert';
import { PAKETLER, onerilenFiyat, paketUygunMu, talepMetni, talepMi } from './sponsorPaketleri.js';
const bronz = PAKETLER.find((p) => p.id === 'bronz');
const icerik = PAKETLER.find((p) => p.id === 'icerik');
// Bilgisi az sporcu: taban fiyat
assert.deepStrictEqual(onerilenFiyat(bronz, { sporDali: 'Okçuluk', sehir: 'Kars' }), { alt: 2000, ust: 4000, gerekce: ['başlangıç fiyatı'] });
// Futbol + İstanbul + 2 sosyal + 3 video daha yüksek
const y = onerilenFiyat(bronz, { sporDali: 'Futbol', sehir: 'İstanbul', sosyal: { ig: 'a', tt: 'b' } }, 3);
assert.ok(y.alt > 2000 && y.ust > 4000 && y.gerekce.length === 4, JSON.stringify(y));
// 18 yaş altına İçerik paketi önerilmez
assert.strictEqual(paketUygunMu(icerik, { cocuk: true }), false);
assert.strictEqual(paketUygunMu(bronz, { cocuk: true }), true);
// Hesap izinli alan dışına bakmaz: kilo/puan fiyatı değiştirmez
assert.deepStrictEqual(onerilenFiyat(bronz, { kilo: 90, puan: 99 }), onerilenFiyat(bronz, {}));
// Talep: yetişkinin adı, çocuğun yalnız kodu gider
const tm = talepMetni({ id: 'u1', ad: 'Ali Veli', sporDali: 'Judo', sehir: 'Rize' }, bronz, 'Çay AŞ');
assert.ok(talepMi(tm) && /Ali Veli/.test(tm) && /Judo · Rize/.test(tm) && /Çay AŞ/.test(tm) && tm.includes(bronz.ad), tm);
const tc = talepMetni({ id: 'u2', ad: 'Küçük Ad', cocuk: true });
assert.ok(talepMi(tc) && !/Küçük Ad/.test(tc) && /u2/.test(tc) && /veli/.test(tc) && /seçilmedi/.test(tc), tc);
assert.strictEqual(talepMi('Sponsor nasıl bulurum?'), false);
console.log('OK — sponsorPaketleri');
