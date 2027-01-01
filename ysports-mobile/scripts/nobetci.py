"""NÖBETÇİ — bölümleri ve Huawei'yi tek tek denetler, her sorunu bir çözene bağlar. Ücretsiz; bu bilgisayarda çalışır.
  python -X utf8 scripts/nobetci.py <defter klasörü> [--telefonsuz]      python -X utf8 scripts/nobetci.py --sina
 Bulur:  birim testler, denetçilerin sınavı, saatlik eğitimin durması, değişen kanun, telefonda açılmayan sayfa, çökme,
         telefonda yönetici hesabı açıksa her bölümün kendi sonucu.
 Çözer:  geçici sorunu kendisi yeniden dener. Kalanı SORUNLAR.md'ye çözeniyle yazar; düzelen sorun kendiliğinden kapanır.
 YAPMAZ: kod değiştirmez, yayınlamaz, telefona yazı yazmaz, onay vermez, giriş yapmaz. Telefon başka işteyse dokunmaz."""
import glob, json, os, re, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEL, PAKET = os.environ.get('YS_TELEFON', ''), 'com.kaldirimmuhendisi.ysports'
COZEN = {'kod': 'Claude, onarım turu', 'bilgi': 'Claude, eğitim turu', 'karar': 'Yönetici', 'gecici': 'Nöbetçi, yeniden dener'}
# Dosya adı → bölüm. İlk tutan geçerli.
BOLUM = [('muhasebe|denetimAjani|banka|odeme|ayKapanis', 'Muhasebe'), ('hukuk|mevzuat|metinDurumu|legal|consent|yas|imza', 'Hukuk'), ('sponsor', 'Sponsor bulma'),
         ('federasyon', 'Federasyon ilişkileri'), ('temsilci|koc', 'İl temsilcisi desteği'), ('buyume', 'Büyüme'), ('yazim', 'Yazım'), ('dal|brans', 'Spor dalı ajanları'),
         ('ajan|cevap', 'Ajanlar'), ('screens|giris|departman|yol|rota|gezinti', 'Giriş ve sayfalar')]
bolum = lambda yol: next((ad for k, ad in BOLUM if re.search(k, yol, re.I)), 'Uygulama')

def isle(eski, bulgular, bakilan, an):
    """eski + yeni bulgu → liste. Bakılmayan yerin sorunu açık kalır; bakılıp görülmeyen kapanır."""
    l = {s['kimlik']: dict(s) for s in eski}; gor = set()
    for b in bulgular:
        k = f"{b['yer']}|{b['bolum']}|{b['ne']}"; gor.add(k); e = l.get(k, {})
        yeni = e.get('durum') != 'acik'
        l[k] = {**b, 'kimlik': k, 'durum': 'acik', 'ilk': an if yeni else e['ilk'], 'son': an, 'kez': 1 if yeni else e['kez'] + 1}
    for k, s in l.items():
        if s['durum'] == 'acik' and k not in gor and s['yer'] in bakilan: s.update(durum='cozuldu', son=an)
    return sorted(l.values(), key=lambda s: (s['durum'] != 'acik', s['tur'] != 'kod', s['ilk']))[:300]

def rapor(l, bakilan, atlanan, an):
    acik = [s for s in l if s['durum'] == 'acik']; r = [f'# Sorunlar, {an}', '', f"Bakılan: {', '.join(bakilan)}." + (f" Atlanan: {'; '.join(atlanan)}." if atlanan else ''), '']
    if not acik: r.append('Açık sorun yok.' if not atlanan else 'Bakılan yerlerde açık sorun yok.')
    for t, ad in COZEN.items():
        x = [s for s in acik if s['tur'] == t]
        if x: r += [f'## Çözecek: {ad}'] + [f"- {s['bolum']}: {s['ne']} ({s['kez']}. kez, ilk {s['ilk']})" for s in x] + ['']
    biten = [s for s in l if s['durum'] == 'cozuldu'][:10]
    if biten: r += ['## Çözülenler'] + [f"- {s['bolum']}: {s['ne']} ({s['son']})" for s in biten]
    return '\n'.join(r) + '\n'

# ── Bilgisayar ──
def node(*a, sure=170):
    try: return subprocess.run(['node', '--no-warnings', *a], cwd=KOK, capture_output=True, timeout=sure)
    except subprocess.TimeoutExpired: return None
def testler():
    d = [os.path.relpath(os.path.join(k, f), KOK).replace('\\', '/') for k, _, fs in os.walk(os.path.join(KOK, 'src')) for f in fs if f.endswith('.test.mjs')]
    if not d: return [dict(yer='test', bolum='Uygulama', tur='kod', ne='test dosyası bulunamadı')]
    kos = lambda f: (lambda p: p is not None and p.returncode == 0)(node(f))
    with ThreadPoolExecutor(4) as h: s = list(zip(d, h.map(kos, d)))
    return [dict(yer='test', bolum=bolum(f), tur='kod', ne=f'{f} geçmiyor') for f, ok in s if not ok and not kos(f)]   # yoğunluktan kalan test ikinci kez denenir
def sinavlar():
    p = node('--input-type=module', '-e', "const{sinavlar}=await import('./src/services/sinavlar.js');console.log(JSON.stringify(sinavlar().map(s=>[s.ad,s.soru,s.yanlis])))")
    try: l = json.loads(p.stdout)
    except Exception: return [dict(yer='sinav', bolum='Ajanlar', tur='kod', ne='denetçilerin sınavı çalışmadı')]
    return [dict(yer='sinav', bolum=ad, tur='kod', ne='denetçi sınavında kaldı' + (': ' + '; '.join(map(str, y[:3])) if y else ', sorusu yok')) for ad, n, y in l if y or not n]
def otomasyon(K, simdi=None):
    """Zamanlanmış işler (scripts/otomasyon.mjs) iki gündür bitmiyorsa sorun sayılır."""
    try: d = json.load(open(os.path.join(K, 'otomasyon.json'), encoding='utf8'))
    except FileNotFoundError: return []
    except Exception: return [dict(yer='defter', bolum='Otomasyon', tur='kod', ne='otomasyon.json okunamadı')]
    an = simdi or time.time()
    return [dict(yer='defter', bolum='Otomasyon', tur='kod', ne=f'"{ad}" işi iki gündür bitmiyor') for ad, x in d.items() if ad != 'nobetci' and an - (x.get('iyi') or 0) / 1000 > 48 * 3600 and not x.get('tamam')]
def defter(K):
    r = []
    try: yas = (time.time() - os.path.getmtime(os.path.join(K, 'saatlik.txt'))) / 3600
    except OSError: yas = 999
    if yas > 26: r.append(dict(yer='defter', bolum='Ajanlar', tur='kod', ne='saatlik eğitim bir günden uzun süredir çalışmadı'))   # bilgisayar gece kapalı olabilir
    try: q = json.load(open(os.path.join(K, 'kuyruk.json'), encoding='utf8'))
    except Exception: return r + [dict(yer='defter', bolum='Ajanlar', tur='kod', ne='kuyruk.json okunamadı')]
    if any(x.get('tur') == 'mevzuat' for x in q): r.append(dict(yer='defter', bolum='Hukuk', tur='bilgi', ne='dayandığımız bir kanun metni değişmiş'))
    if any(x.get('tur') == 'yanlis' for x in q): r.append(dict(yer='defter', bolum='Ajanlar', tur='bilgi', ne='ajanların yanlış cevapladığı sorular var'))
    if len(q) >= 580: r.append(dict(yer='defter', bolum='Ajanlar', tur='bilgi', ne='soru kuyruğu dolu, en eski sorular düşüyor; eğitim turu gerek'))
    return r + otomasyon(K)

# ── Telefon ── yalnız sekmelere ve sayfa açan düğmelere basar
_adb = r'\Android\Sdk\platform-tools\adb.exe'   # Claude uygulamasından kurulan adb, Windows görevlerine yalnız paket klasöründe görünür
_yer = os.environ.get('LOCALAPPDATA', '')
A = shutil.which('adb') or next(iter(glob.glob(_yer + _adb) + glob.glob(_yer + r'\Packages\Claude*\LocalCache\Local' + _adb)), 'adb')
class Dur(Exception): pass
def sh(*a):
    try: return subprocess.run([A, '-s', TEL, *a], capture_output=True, timeout=40).stdout.decode('utf8', 'replace')
    except Exception: return ''
odak = lambda: sh('shell', 'dumpsys window | grep mCurrentFocus')
def on():
    if PAKET not in odak(): raise Dur('telefonu biri kullanmaya başladı')
def ekran():
    on(); sh('shell', 'uiautomator dump /sdcard/ys.xml'); x = sh('exec-out', 'cat', '/sdcard/ys.xml'); sh('shell', 'rm -f /sdcard/ys.xml'); r = []
    for m in re.finditer(r'<node [^>]*>', x):
        g = lambda k: (re.search(' ' + k + r'="([^"]*)"', m[0]) or [0, ''])[1]
        b = list(map(int, re.findall(r'\d+', g('bounds')))); t = g('text') or g('content-desc')
        if t and len(b) == 4 and b[2] > b[0] and b[3] > b[1]: r.append((t.strip(), (b[0] + b[2]) // 2, (b[1] + b[3]) // 2))
    return r
def dokun(z, bekle=2.5): on(); sh('shell', f'input tap {z[1]} {z[2]}'); time.sleep(bekle)
BOZUK = re.compile(r'Uygulama Hatası|[Yy]üklenemedi|Okunamadı|Hesabına ulaşılamadı|İnternet yok')
SEKME = {'Sporcularım': 'temsilci', 'Yönetim': 'admin', 'Panel': 'kurum', 'Ana Sayfa': 'sporcu', 'Piyasa': 'sponsor'}
BOLUMLER = ['Baş denetçi', 'Muhasebe', 'Hukuk', 'Ajanlar', 'Büyüme', 'Sponsor bulma', 'Federasyon ilişkileri', 'İl temsilcisi desteği']
CEVRIMDISI = re.compile('Hesabına ulaşılamadı|İnternet yok')
def ping_iyi(c):
    m = re.search(r'(\d+)% packet loss', c); return bool(m) and int(m[1]) <= 25
internet = lambda: ping_iyi(sh('shell', 'ping -c 4 -W 3 8.8.8.8'))
def kapi(metin):
    """Uygulamanın içine girilemiyorsa nedeni; girildiyse None."""
    for soz, ne in [('Devam etmeden önce', 'telefondaki hesap KVKK metnini onaylamamış; metni okuyup kendin onayla'), ('Sporcu Girişi', 'telefonda oturum kapalı; test hesabıyla kendin gir'),
                    ('Bir adım kaldı', 'telefondaki hesabın doğum tarihi eksik; kendin tamamla'), ('eli onayı bek', 'telefondaki hesap veli onayı bekliyor')]:
        if soz in metin: return ne
def bolum_satiri(t):
    """'Muhasebe: 2 sorun, 1 uyarı' → (Muhasebe, sonuç); sorun yoksa ya da başka yazıysa None."""
    m = re.search('(' + '|'.join(BOLUMLER[1:]) + r'): (.+)', t)
    return (m[1], m[2]) if m and re.search(r'\d+ sorun|Okunamadı', m[2]) else None
def telefon():
    global TEL
    try: bagli = re.findall(r'^(\S+)\tdevice$', subprocess.run([A, 'devices'], capture_output=True, text=True, timeout=30).stdout, re.M)
    except Exception: raise Dur('adb çalışmıyor')
    TEL = TEL or (bagli[0] if len(bagli) == 1 else '')   # birden çok telefon varsa YS_TELEFON ile seçilir
    if TEL not in bagli: raise Dur('Huawei bağlı değil')
    if not re.search('launcher', odak()): raise Dur('Huawei kullanımda ya da ekranı kilitli')
    if not internet(): raise Dur('telefonun interneti zayıf ya da yok; sonraki turda yeniden bakılır')
    r = []; ekle = lambda b, tur, ne: r.append(dict(yer='telefon', bolum=b, tur=tur, ne=ne))
    def ac():
        sh('shell', 'am', 'force-stop', PAKET); sh('shell', 'monkey', '-p', PAKET, '-c', 'android.intent.category.LAUNCHER', '1'); time.sleep(8)
        for _ in range(12):   # yavaş telefonda açılış uzun sürer: tanıdık bir sayfa gelene kadar bekle
            e = ekran(); m = ' '.join(z[0] for z in e)
            if 'Bana Özel' in m or kapi(m) or BOZUK.search(m): break
            time.sleep(3)
        return e, m
    try:
        sh('logcat', '-c'); a, metin = ac()
        if not kapi(metin) and 'Bana Özel' not in metin: a, metin = ac()
        if kapi(metin): ekle('Giriş ve sayfalar', 'karar', kapi(metin)); return r, 0
        if CEVRIMDISI.search(metin) or ('Bana Özel' not in metin and not internet()): raise Dur('telefonun interneti zayıf ya da yok; sonraki turda yeniden bakılır')
        if 'Bana Özel' not in metin: ekle('Giriş ve sayfalar', 'kod', 'uygulama telefonda ana sayfaya ulaşamadı'); return r, 0
        alt = max(z[2] for z in a if z[0] == 'Bana Özel'); sek = [z for z in a if abs(z[2] - alt) < 25 and z[0] != 'Ekle']; adlar = [z[0] for z in sek]
        rol = next((v for k, v in SEKME.items() if k in adlar), 'izleyici'); n = 0
        def bak(ad, ac_, ayni=None):
            for deneme in range(2):   # yavaş bağlantı sorun sayılmaz: ikinci kez bakılır
                ac_(); s = [z for z in ekran() if abs(z[2] - alt) > 60]; m = ' '.join(z[0] for z in s)
                if CEVRIMDISI.search(m): raise Dur('gezinirken telefonun interneti gitti')
                h = BOZUK.search(m); bos = len(s) < 2
                if not h and not bos: return s
                time.sleep(4)
            if not internet(): raise Dur('gezinirken telefonun interneti gitti')
            ekle(ayni or 'Giriş ve sayfalar', 'kod', f"{rol} hesabında {ad} sayfası {'boş açılıyor' if bos else 'hata veriyor: ' + h[0]}"); return s
        for z in sek: bak(z[0], lambda z=z: dokun(z)); n += 1
        if rol == 'admin':
            yon = next(z for z in sek if z[0] == 'Yönetim')
            def panel(): dokun(yon, 1); dokun(yon); p = [z for z in ekran() if 'Yönetici Paneli' in z[0]]; p and dokun(p[0], 6)
            panel(); gorulen = set()
            for ad in BOLUMLER:
                z = next((z for z in ekran() if re.search(re.escape(ad) + r': ', z[0])), None)
                for _ in range(3):
                    if z: break
                    on(); sh('shell', 'input swipe 500 1500 500 900 300'); time.sleep(1); z = next((z for z in ekran() if re.search(re.escape(ad) + r': ', z[0])), None)
                if not z: ekle(ad, 'kod', 'bölüm düğmesi yönetici panelinde görünmüyor'); continue
                s = bolum_satiri(z[0])
                if s and s[0] not in gorulen: gorulen.add(s[0]); ekle(s[0], 'karar', 'yönetici panelinde bekleyen iş var; bölümü aç, "yapılacak" satırına bak')
                bak(ad, lambda z=z: dokun(z, 5), ad); n += 1; on(); sh('shell', 'input keyevent 4'); time.sleep(2)
        log = sh('logcat', '-d')
        if re.search(r'FATAL EXCEPTION[\s\S]{0,300}' + re.escape(PAKET), log): ekle('Uygulama', 'kod', 'uygulama telefonda çöktü')
        for u in list(dict.fromkeys(re.findall(r'ReactNativeJS: (.*)', log)))[:20]:
            if not re.search(r'Running "main"|deprecated', u): ekle('Uygulama', 'kod', 'telefonda sessiz uyarı: ' + re.sub(r'\S+@\S+|\b[A-Za-z0-9]{20,}\b', '…', u)[:140])   # e-posta ve hesap kimliği yazılmaz
        return r, n
    finally:
        if PAKET in odak(): sh('shell', 'input keyevent 3')

def sina():
    b = dict(yer='test', bolum='Hukuk', tur='kod', ne='x'); l = isle([], [b], ['test'], '1'); assert l[0]['kez'] == 1
    l = isle(l, [b], ['test'], '2'); assert (l[0]['kez'], l[0]['ilk'], l[0]['son']) == (2, '1', '2')
    assert isle(l, [], ['sinav'], '3')[0]['durum'] == 'acik', 'bakılmayan yerin sorunu kapanmaz'
    l = isle(l, [], ['test'], '3'); assert l[0]['durum'] == 'cozuldu'
    l = isle(l, [b], ['test'], '4'); assert (l[0]['durum'], l[0]['kez'], l[0]['ilk']) == ('acik', 1, '4'), 'geri gelen sorun yeniden açılır'
    assert 'Çözecek: Claude, onarım turu' in rapor(l, ['test'], [], '4') and 'Açık sorun yok.' in rapor([], ['test'], [], '4') and 'Açık sorun yok.' not in rapor([], ['test'], ['telefon'], '4')
    assert (bolum('src/services/denetimAjani.test.mjs'), bolum('src/screens/rotalar.test.mjs'), bolum('src/services/sponsorEkibi.test.mjs')) == ('Muhasebe', 'Giriş ve sayfalar', 'Sponsor bulma')
    assert bolum_satiri('x Muhasebe: 2 sorun, 1 uyarı') == ('Muhasebe', '2 sorun, 1 uyarı') and not bolum_satiri('Hukuk: Sorun bulunmadı') and not bolum_satiri('Hukuk: 1 uyarı')
    assert kapi('Devam etmeden önce KVKK') and kapi('Sporcu Girişi') and not kapi('Bana Özel')
    assert ping_iyi('4 received, 0% packet loss') and not ping_iyi('1 received, 75% packet loss') and not ping_iyi('') and CEVRIMDISI.search('Hesabına ulaşılamadı')
    import tempfile
    with tempfile.TemporaryDirectory() as t:
        assert otomasyon(t) == []
        json.dump({'saatlik': {'iyi': 0, 'tamam': False}, 'federasyon': {'iyi': 0, 'tamam': True}}, open(os.path.join(t, 'otomasyon.json'), 'w'))
        assert [b['ne'] for b in otomasyon(t)] == ['"saatlik" işi iki gündür bitmiyor']
    print('OK, nöbetçi sınaması geçti')

def main():
    if '--sina' in sys.argv: return sina()
    K = sys.argv[1]; an = time.strftime('%Y-%m-%d %H:%M'); D = os.path.join(K, 'sorunlar.json')
    bakilan, atlanan, bulgu = ['test', 'sinav', 'defter'], [], []
    with ThreadPoolExecutor(3) as h:
        i = [h.submit(testler), h.submit(sinavlar), h.submit(defter, K)]; t = None if '--telefonsuz' in sys.argv else h.submit(telefon)
        for x in i: bulgu += x.result()
        try:
            if t: b, n = t.result(); bulgu += b; bakilan.append('telefon'); print('Telefonda bakılan sayfa:', n)
            else: atlanan.append('telefon istenmedi')
        except Dur as e: atlanan.append(str(e))
    eski = json.load(open(D, encoding='utf8')) if os.path.exists(D) else []
    l = isle(eski, bulgu, bakilan, an); y = rapor(l, bakilan, atlanan, an)
    for ad, v in [('sorunlar.json', json.dumps(l, ensure_ascii=False, indent=1)), ('SORUNLAR.md', y)]:
        with open(os.path.join(K, ad + '.yeni'), 'w', encoding='utf8') as f: f.write(v)
        os.replace(os.path.join(K, ad + '.yeni'), os.path.join(K, ad))
    print(y)
if __name__ == '__main__': main()
