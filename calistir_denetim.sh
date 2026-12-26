#!/bin/bash
# TUM DENETIMLER — tek komut.  bash calistir_denetim.sh
#
# NEDEN VAR: 4 Eyl 2026'da testlerin BIR KISMI calistiriliyordu
# (src/services ve src/data). src/screens ve src/theme altindaki 4 test hic
# calismiyordu ve IKISI KIRIKTI. "13/13 yesil" raporlaniyordu, oysa 18 test
# vardi ve 2'si coküyordu. Testi calistirmayi hatirlamak bir surec degildir;
# tek komut olmali.
set -u
kok="$(cd "$(dirname "$0")" && pwd)"
hata=0

echo "=== BIRIM TESTLERI ==="
cd "$kok/ysports-mobile"
while IFS= read -r t; do
  printf "  %-38s " "${t#src/}"
  if node "$t" >/dev/null 2>&1; then echo ok; else echo COKTU; hata=1; fi
done < <(find src -name "*.test.mjs" | sort)

echo
echo "=== KATALOG URETIMI ==="
cd "$kok"
if python data/build_catalog.py >/dev/null 2>&1; then echo "  ok"; else echo "  COKTU"; hata=1; fi

echo
echo "=== SOZLESME TUTARLILIGI ==="
if python legal/tutarlilik_denetimi.py >/dev/null 2>&1; then echo "  ok"; else echo "  CELISKI VAR"; hata=1; fi

echo
echo "=== PROFIL / SISTEM DENETIMI ==="
cd "$kok/ysports-mobile"
if node src/services/sahneDenemesi.mjs >/dev/null 2>&1; then echo "  ok"; else echo "  HATA VAR"; hata=1; fi

echo
echo "=== SOZDIZIMI (tum kaynak) ==="
bozuk=0
for f in $(find src -name "*.js" -o -name "*.mjs"); do
  node --check "$f" >/dev/null 2>&1 || { echo "  COKTU: $f"; bozuk=1; hata=1; }
done
[ $bozuk -eq 0 ] && echo "  ok"

echo
if [ $hata -eq 0 ]; then echo "HEPSI TEMIZ."; else echo "SORUN VAR — yukariya bak."; fi
exit $hata
