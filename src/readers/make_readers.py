# Builds data/readers.json from src/readers/readers.txt (short picture readers) and the picture plan for the older stories below.
# Usage: python3 src/readers/make_readers.py REPO
# After it: python3 src/sent/make_sent.py REPO ; python3 src/voice/make_lines.py REPO ; python3 src/tools/offline_list.py REPO
import sys, json, unicodedata, os
repo = sys.argv[1]; N = lambda s: unicodedata.normalize('NFC', s.strip())
R = []; r = None; pic = None
def art(k, ln): assert os.path.exists(repo + '/img/p/x-c-%s.webp' % k), ('no such painting', k, ln); return k
for ln, raw in enumerate(open(repo + '/src/readers/readers.txt', encoding='utf-8'), 1):
    l = N(raw)
    if not l or (l[0] == '#' and not l.startswith('## ')): continue
    if l.startswith('## '):
        p = [x.strip() for x in l[3:].split('|')]; assert len(p) == 4, (ln, l)
        r = {'id': p[0], 't': p[1], 'en': p[2], 'lv': p[3], 'w': [], 'l': [], 'q': []}; R.append(r); pic = None; continue
    tag, p = l[0], [x.strip() for x in l[1:].split('|')]
    if tag == '+': assert len(p) == 2, (ln, l); r['w'].append(p)
    elif tag == '@': pic = art(p[0], ln)
    elif tag == '=':
        assert len(p) == 2, (ln, l); d = {'vi': p[0], 'en': p[1]}
        if pic: d['pic'] = pic; pic = None
        r['l'].append(d)
    elif tag == '?': assert len(p) == 4, (ln, l); r['q'].append({'q': p[0], 'a': p[1], 'en': p[2], 'aEn': p[3]})
    else: raise SystemExit('bad line %d %s' % (ln, l))
for r in R: assert r['l'][0].get('pic') and 8 <= len(r['l']) <= 20 and len(r['q']) == 3 and r['w'], r['id']
# covers for the stories that had none (or only an emoji), and pictures beside their paragraphs: {story: [cover paintings]} and {story: {line number: painting}}
COV = {'g1': ['gap'], 'g2': ['an'], 'g3': ['muaduong'], 'g4': ['ban2'], 'g5': ['dep'], 'g6': ['chon'], 'g7': ['o'], 'g8': ['trenlau'], 'g9': ['hong'],
       'muc': ['cho'], 'key': ['k-khoa'], 'tra': ['dem'], 'aomua': ['mualon'], 'pho': ['k-topho'], 'meo': ['tren'], 'xe': ['canh']}
PAR = {'g1': {5: 'dich', 12: 'an'}, 'g2': {3: 'an', 7: 'viet'}, 'g3': {1: 'mualon', 4: 'cho', 10: 'thich'}, 'g4': {0: 'bep', 2: 'mua', 9: 'them'}, 'g5': {4: 'dep', 7: 'quen'},
       'g6': {0: 'chon', 5: 'mac'}, 'g7': {2: 'giadinh', 11: 'mo'}, 'g8': {2: 'den'}, 'g9': {1: 'hong', 10: 'bep'}}
miss = sorted({k for v in list(COV.values()) + [list(x.values()) for x in PAR.values()] for k in v if not os.path.exists(repo + '/img/p/x-c-%s.webp' % k)})
if miss: print('pictures still missing:', miss)
out = {'v': 1, 'note': 'Written by Claude, not yet checked by a Vietnamese speaker.', 'r': R, 'cov': COV, 'par': {k: {str(a): b for a, b in v.items()} for k, v in PAR.items()}}
open(repo + '/data/readers.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print('readers', len(R), '| lines', [len(r['l']) for r in R])
