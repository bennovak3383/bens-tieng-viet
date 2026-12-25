#!/usr/bin/env python3
# v114: the painted pictures, one level up. No new drawing and no cost: everything is made from the paintings in src/art/canva.
#   python3 src/art/pics116.py REPO WORKDIR
# 1. every painting goes to img/p/x-c-<name>.webp at 400 px (it was 256)
# 2. weather.py, crops.py, people116.py and time116.py make the extra pictures (WORKDIR), also saved as img/p/x-c-<name>.webp
# 3. src/art/pics116.txt says which words (word; word | picture), menu boxes (= title | picture) and menu icons (@ emoji | picture) use them; data/pics.json is updated
# 4. backs.py makes the soft painted backdrops (img/p/bg-*.webp) and says which one stands behind each single-object picture ('bg' in data/pics.json)
# Safe to run again. It never removes a word or a picture. After it: python3 src/readers/make_readers.py .  and  python3 src/tools/offline_list.py .
import sys, os, json, subprocess, unicodedata
from PIL import Image
repo, work = sys.argv[1], sys.argv[2]; here = os.path.join(repo, 'src/art'); out = os.path.join(repo, 'img/p'); os.makedirs(work, exist_ok=True)
def save(im, name):
    im.convert('RGB').resize((400, 400), Image.LANCZOS).save(os.path.join(out, 'x-c-%s.webp' % name), 'WEBP', quality=80, method=6)
n = 0
for f in sorted(os.listdir(os.path.join(here, 'canva'))):
    if f.endswith('.png'): save(Image.open(os.path.join(here, 'canva', f)), f[:-4]); n += 1
sky = os.path.join(work, 'sky')
if '--keep' not in sys.argv:
    subprocess.run([sys.executable, os.path.join(here, 'weather.py'), repo, sky], check=True)
    for s, a in (('crops.py', []), ('people116.py', []), ('time116.py', [sky])): subprocess.run([sys.executable, os.path.join(here, s), repo, os.path.join(work, 'new')] + a, check=True)
made = {}
for d in (sky, os.path.join(work, 'new')):
    for f in sorted(os.listdir(d)):
        if f.endswith('.png'): made[f[:-4]] = os.path.join(d, f)
p = json.load(open(os.path.join(repo, 'data/pics.json'), encoding='utf8')); nf = lambda s: unicodedata.normalize('NFC', s).strip().lower(); used = set(); add = chg = 0
for l in open(os.path.join(here, 'pics116.txt'), encoding='utf8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    a, name = [x.strip() for x in l.rsplit('|', 1)]; kind = 'map'
    if a[0] == '=': kind, a = 'tile', a[1:]
    elif a[0] == '@': kind, a = 'ico', a[1:]; p.setdefault('ico', {})
    assert name in made or os.path.exists(os.path.join(here, 'canva', name + '.png')), 'no picture: ' + l
    used.add(name)
    for w in (a.split(';') if kind != 'tile' else [a]):
        w = nf(w) if kind != 'ico' else w.strip().replace('\ufe0f', '')
        if w not in p[kind]: add += 1
        elif p[kind][w] != 'x-c-' + name: chg += 1
        p[kind][w] = 'x-c-' + name
extra = {'mualon'}
for k, f in made.items():
    if k in used or k in extra: save(Image.open(f), k)
p['v'] = 3
sys.path.insert(0, here); import backs
backs.repo = repo; backs.write(repo, out, p)
json.dump(p, open(os.path.join(repo, 'data/pics.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
pt = [f for f in os.listdir(out) if f.startswith('x-c-')]; sz = sum(os.path.getsize(os.path.join(out, f)) for f in pt)
print('paintings', n, '· made', len(made), '· used', len(used), '· not used:', ', '.join(sorted(set(made) - used - extra)) or 'none'); print('words added', add, 'changed', chg, '· painted files', len(pt), '%.1f MB' % (sz / 1e6))
m = p['map']; print('words with a painted picture', sum(v.startswith('x-c-') for v in m.values()), 'of', len(m))
