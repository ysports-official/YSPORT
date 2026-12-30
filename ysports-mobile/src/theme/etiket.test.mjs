// node src/theme/etiket.test.mjs — yalnız simge taşıyan düğmenin ekran okuyucu için adı olmalı
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), kotu = [];
for (const f of fs.readdirSync(SRC, { recursive: true }).filter((x) => x.endsWith('.js'))) {
  const t = fs.readFileSync(path.join(SRC, f), 'utf8');
  // iç içe düğme yok sayılır: en içteki düğmeye bakılır
  for (const m of t.matchAll(/<TouchableOpacity\b((?:(?!<TouchableOpacity\b)[\s\S])*?)<\/TouchableOpacity>/g)) {
    const b = m[1];
    if (/<(Ikon|I|MaterialCommunityIcons)\b/.test(b) && !/<Text\b|accessibilityLabel|\{children\}/.test(b)) kotu.push(`${f}:${t.slice(0, m.index).split('\n').length}`);
  }
}
assert.deepEqual(kotu, [], 'accessibilityLabel eksik');
console.log('etiket testi geçti');
