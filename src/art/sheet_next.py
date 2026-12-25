#!/usr/bin/env python3
# The next pictures: 3x3 sheets that Ben makes in ChatGPT (src/art/sheets-next.txt says what is on them). See the top of that file for the three ways to run this.
import sys, os, json, unicodedata
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.join(here, '../..'); nf = lambda s: unicodedata.normalize('NFC', s).strip().lower()
sheets = []
for l in open(os.path.join(here, 'sheets-next.txt'), encoding='utf8'):
    l = l.strip()
    if l.startswith('## '): n, t = l[3:].split('|'); sheets.append({'n': int(n), 't': t, 'sq': []})
    elif l and l[0] != '#': k, w, d = l.split('|'); sheets[-1]['sq'].append((k, [nf(x) for x in w.split(';')], d))
assert all(len(s['sq']) == 9 for s in sheets), [(s['n'], len(s['sq'])) for s in sheets if len(s['sq']) != 9]
LOOK = '''Make ONE square picture: a grid of 3 x 3 separate square scenes, all the same size, with clear white gaps between them and a white border around the outside.

Style: exactly like the attached picture. Clean dark outlines, soft shading, bright friendly colours. Every scene has its own simple background, a little blurred, never plain white. One clear idea per scene, drawn large, so it is still easy to understand when the picture is very small.

People: adults in Ho Chi Minh City today, most of them Vietnamese. Three people come back again and again and always look the same: THE MAN (about 30, short black hair, blue polo shirt), THE WOMAN (about 30, long black hair, yellow blouse), GRANDMA (grey hair in a bun, purple blouse).

No words, letters or numbers anywhere in the picture.

The nine scenes, from left to right and from top to bottom:'''
a = sys.argv[1] if len(sys.argv) > 1 else 'check'
if a == 'check':
    p = json.load(open(os.path.join(repo, 'data/pics.json'), encoding='utf8')); m = p['map']; seen = {}; have = {f[:-4] for f in os.listdir(os.path.join(here, 'canva'))}
    for s in sheets:
        for k, ws, d in s['sq']:
            if k in have: print('sheet', s['n'], '· the file name is taken:', k)
            for w in ws:
                if w in seen: print('sheet', s['n'], '· twice:', w)
                seen[w] = k
                if w not in m: print('sheet', s['n'], '· no such word in the picture list:', w)
                elif m[w].startswith('x-c-'): print('sheet', s['n'], '· already painted:', w, m[w])
    print(len(sheets), 'sheets,', sum(len(s['sq']) for s in sheets), 'pictures,', len(seen), 'words'); sys.exit()
if a == 'prompts':
    o = ['# Pictures to make in ChatGPT', '', '%d sheets with nine pictures each. For every sheet: open a new chat, attach `look.png`, paste the text in the box, and save the picture it makes. Send the pictures here in any order, with the sheet number. I cut them and put them in the app.' % len(sheets), '', 'If a sheet has writing in it, or fewer than nine squares, just ask ChatGPT to make it again. Start with sheets 1 to 4 if you only want to do a few: those are the words you meet most.', '']
    for s in sheets:
        o += ['## Sheet %d: %s' % (s['n'], s['t']), '', '```', LOOK] + ['%d. %s' % (i + 1, d) for i, (k, w, d) in enumerate(s['sq'])] + ['```', '', 'For the words: ' + ' · '.join(', '.join(w) for k, w, d in s['sq']), '']
    o += ['## One extra picture: Thầy Tâm says hello', '', 'His greeting card is still a simple drawing. Ask him for a photo he is happy to use, attach it together with `look.png`, and paste this:', '', '```', 'Draw the man in the photo in exactly the style of the other attached picture (clean dark outlines, soft shading, bright friendly colours). Keep his face, hair and glasses the way they are in the photo. He is a friendly Vietnamese teacher in a white shirt, seen from the waist up, smiling and waving hello with one hand. A softly blurred bright classroom behind him. One square picture. No words, letters or numbers.', '```', '']
    open(sys.argv[2], 'w', encoding='utf8').write('\n'.join(o)); print(len(sheets), 'prompts written to', sys.argv[2]); sys.exit()
from PIL import Image
s = next(x for x in sheets if x['n'] == int(a)); im = Image.open(sys.argv[2]).convert('RGB'); W, H = im.size; px = im.convert('L').load()
def bands(n, on):     # runs of lines that are not white = the squares
    out = []; st = None
    for i, v in enumerate([on(i) for i in range(n)] + [False]):
        if v and st is None: st = i
        if not v and st is not None:
            if i - st > n * 0.2: out.append((st, i))
            st = None
    return out
cols = bands(W, lambda x: sum(px[x, y] < 244 for y in range(0, H, 7)) > H / 7 * 0.25); rows = bands(H, lambda y: sum(px[x, y] < 244 for x in range(0, W, 7)) > W / 7 * 0.25)
assert len(cols) == 3 and len(rows) == 3, ('I do not see 3 x 3 squares', cols, rows)
out = ['', '# --- sheet %d: %s (cut by sheet_next.py)' % (s['n'], s['t'])]
for i, (k, ws, d) in enumerate(s['sq']):
    (x0, x1), (y0, y1) = cols[i % 3], rows[i // 3]; im.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2)).save(os.path.join(here, 'canva', k + '.png')); out.append('; '.join(ws) + ' | ' + k)
open(os.path.join(here, 'pics116.txt'), 'a', encoding='utf8').write('\n'.join(out) + '\n'); print('sheet', s['n'], 'cut into 9 pictures. Next: pics116.py, make_readers.py, offline_list.py')
