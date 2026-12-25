# Family and people pictures made from the painted cast: same painting, new shirt colour, grey hair, glasses, a moustache.
# Usage: python3 src/art/people116.py REPO OUTDIR [name,name]   -> OUTDIR/<name>.png at 400 px
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
load = lambda k: Image.open(repo + '/src/art/canva/%s.png' % k).convert('RGB').resize((400, 400), Image.LANCZOS)
def hsv(im):
    a = np.asarray(im).astype(float) / 255; mx = a.max(-1); mn = a.min(-1); d = mx - mn + 1e-9; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; return h, np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0), mx
def soft(m, r=.7): return np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)[..., None] / 255
def flood(m, seeds):
    H, W = m.shape; seen = np.zeros_like(m); st = [(x, y) for x, y in seeds if m[y, x]]
    for x, y in st: seen[y, x] = True
    while st:
        x, y = st.pop()
        for nx, ny in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= nx < W and 0 <= ny < H and m[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; st.append((nx, ny))
    return seen
morph = lambda m, f: np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(f)) > 127
def shirt(im, kind, rgb, box=None):
    """kind 'blue' = the man's polo, 'yellow' = the woman's blouse, 'red' = the boy's T-shirt, 'purple' = the older woman's jacket"""
    h, s, v = hsv(im); R = {'blue': (208, 238, .62, .14, .92), 'yellow': (36, 56, .52, .45, 1.01), 'red': (350, 374, .55, .35, 1.01), 'purple': (262, 300, .3, .2, .8)}[kind]
    hh = np.where(h < 20, h + 360, h) if kind == 'red' else h; m = (hh >= R[0]) & (hh <= R[1]) & (s >= R[2]) & (v >= R[3]) & (v <= R[4])
    if box: k = np.zeros_like(m); k[box[1]:box[3], box[0]:box[2]] = True; m &= k
    a = np.asarray(im).astype(float); lum = a.max(-1); ref = np.median(lum[m]) if m.any() else 1; t = np.array(rgb, float); f = (lum / ref)[..., None]
    new = np.where(f <= 1, t * f, t + (255 - t) * np.clip((f - 1) * 1.2, 0, 1)); w = soft(m); return Image.fromarray(np.clip(a * (1 - w) + new * w, 0, 255).astype('uint8'))
def hair(im, seeds, lo=(128, 134, 146), hi=(226, 230, 238), box=None, dark=.36, edge=5):
    h, s, v = hsv(im); m = v < dark
    if box: k = np.zeros_like(m); k[box[1]:box[3], box[0]:box[2]] = True; m &= k
    core = flood(morph(m, ImageFilter.MinFilter(edge)), seeds); full = morph(core, ImageFilter.MaxFilter(edge)) & m; inner = morph(full, ImageFilter.MinFilter(3))
    a = np.asarray(im).astype(float); L = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(.6))).astype(float); x = L[inner]; p0, p1 = np.percentile(x, 4), np.percentile(x, 96); t = np.clip((L - p0) / (p1 - p0 + 1e-6), 0, 1)[..., None] ** .8
    new = np.array(lo) * (1 - t) + np.array(hi) * t; w = soft(inner, .6); return Image.fromarray(np.clip(a * (1 - w) + new * w, 0, 255).astype('uint8')), inner
def ink(im, fn, S=4):
    """draw at 4x and shrink, so the added lines look inked"""
    ov = Image.new('RGBA', (im.size[0]*S, im.size[1]*S), (0, 0, 0, 0)); fn(ImageDraw.Draw(ov), S); return Image.alpha_composite(im.convert('RGBA'), ov.resize(im.size, Image.LANCZOS)).convert('RGB')
def crop(im, x, y, z):
    from crops import up
    a, b, c = round(x*400), round(y*400), round(z*400); c = min(c, 400-a, 400-b); return up(im.crop((a, b, a+c, b+c)))
G = (150, 156, 166, 255); K = (38, 30, 34, 255)
def brows(im, boxes, rgb=(150, 154, 162)):
    """eyebrows (dark strokes inside the boxes) turn grey"""
    a = np.asarray(im).astype(float); L = a.max(-1); m = np.zeros(L.shape, bool)
    for x0, y0, x1, y1 in boxes: m[y0:y1, x0:x1] = L[y0:y1, x0:x1] < 120
    w = soft(m, .5); return Image.fromarray(np.clip(a * (1 - w) + np.array(rgb, float) * w, 0, 255).astype('uint8'))
def ong():
    a = shirt(load('thich'), 'blue', (120, 92, 66)); a, m = hair(a, [(180, 40), (200, 30), (160, 60), (120, 80), (110, 100)], box=(80, 0, 262, 140), dark=.50); a = brows(a, [(160, 48, 196, 74), (205, 40, 250, 66)])
    def d(D, S):
        P = lambda pts: [(x*S, y*S) for x, y in pts]
        D.arc([163*S, 40*S, 193*S, 58*S], 215, 325, fill=(176, 118, 84, 150), width=5); D.arc([206*S, 34*S, 236*S, 52*S], 215, 325, fill=(176, 118, 84, 150), width=5)
    a = ink(a, d); return crop(a, .12, .0, .80)
def glasses(im, l, r, rad, col=(34, 34, 44, 255)):
    def d(D, S):
        for x, y in (l, r): D.ellipse([(x-rad)*S, (y-rad*.92)*S, (x+rad)*S, (y+rad*.92)*S], outline=col, width=int(3.1*S), fill=(255, 255, 255, 34))
        D.line([((l[0]+rad)*S, l[1]*S), ((r[0]-rad)*S, r[1]*S)], fill=col, width=int(2.8*S)); D.line([((l[0]-rad)*S, l[1]*S), ((l[0]-rad-22)*S, (l[1]+2)*S)], fill=col, width=int(2.6*S))
    return ink(im, d)
def coat(im, seeds, box):
    """dark suit -> white coat"""
    return hair(im, seeds, (188, 200, 214), (252, 253, 255), box=box, dark=.42)[0]
def bacsi():
    a = coat(load('khac'), [(225, 120), (300, 120), (222, 160), (306, 170)], (196, 58, 330, 204))
    def d(D, S):
        P = lambda pts: [(x*S, y*S) for x, y in pts]
        D.line(P([(245, 62), (240, 84), (246, 106), (258, 118)]), fill=(40, 52, 78, 255), width=int(3.4*S), joint='curve'); D.line(P([(286, 60), (293, 84), (284, 106), (272, 118)]), fill=(40, 52, 78, 255), width=int(3.4*S), joint='curve')
        D.line(P([(258, 118), (265, 122), (272, 118)]), fill=(40, 52, 78, 255), width=int(3.4*S)); D.line(P([(265, 122), (265, 146)]), fill=(40, 52, 78, 255), width=int(3.4*S)); D.ellipse([257*S, 144*S, 273*S, 160*S], fill=(206, 214, 226, 255), outline=(40, 52, 78, 255), width=int(2.6*S))
    return crop(ink(a, d), .455, .0, .44)
def bac(): a = shirt(load('uong'), 'blue', (74, 122, 78)); a = hair(a, [(200, 40), (240, 50), (180, 60)], (74, 78, 86), (166, 172, 182), box=(140, 0, 345, 160), dark=.50)[0]; return crop(a, .14, .0, .74)
J = {'p-ong': ong, 'p-bacsi': bacsi, 'p-bac': bac,
 'p-ma': lambda: crop(shirt(load('doc'), 'yellow', (226, 98, 126)), .10, .0, .68), 'p-ba': lambda: crop(load('giadinh'), .0, .04, .62), 'p-em': lambda: crop(shirt(load('giadinh'), 'red', (250, 186, 48), (60, 292, 230, 400)), .13, .42, .49),
 'p-emgai': lambda: crop(shirt(load('thieu'), 'yellow', (92, 190, 170), (0, 120, 190, 330)), .04, .0, .50),
 'p-be': lambda: crop(shirt(load('o'), 'red', (66, 160, 92), (120, 262, 240, 320)), .24, .40, .36), 'p-chau': lambda: crop(load('giadinh'), .16, .16, .62), 'p-chu': lambda: crop(shirt(load('noi'), 'blue', (232, 120, 46)), .0, .08, .58),
 'p-thay': lambda: crop(glasses(shirt(load('hieu'), 'blue', (52, 62, 118)), (193, 102), (238, 110), 18), .16, .0, .66), 'p-vo': lambda: crop(shirt(load('giua'), 'yellow', (240, 150, 170)), .60, .12, .40), 'p-chong': lambda: crop(shirt(load('giua'), 'blue', (120, 146, 176)), .02, .09, .42),
 'p-danong': lambda: crop(shirt(load('dongy'), 'blue', (44, 140, 112)), .06, .02, .46), 'p-phunu': lambda: crop(load('doi2'), .54, .05, .46), 'p-bangai': lambda: crop(shirt(load('muon'), 'yellow', (104, 168, 226)), .0, .06, .60), 'p-bantrai': lambda: crop(shirt(load('gap'), 'blue', (206, 74, 74)), .02, .09, .44),
 'p-sep': lambda: crop(load('khac'), .46, .0, .46), 'p-letan': lambda: crop(load('dongy'), .52, .08, .48), 'p-benhnhan': lambda: crop(shirt(load('hong'), 'blue', (150, 190, 222)), .16, .0, .74), 'p-nguoi': lambda: crop(load('xephang'), .0, .12, .66),
 'p-gia': lambda: crop(load('noichuyen'), .50, .08, .48), 'p-anh': lambda: crop(load('gap'), .02, .09, .44), 'p-chi': lambda: crop(load('toi'), .08, .02, .60)}
if __name__ == '__main__':
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else list(J)
    for k in only: J[k]().save(out + '/%s.png' % k)
    print('people', len(only))
