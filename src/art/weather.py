# Makes weather and time-of-day pictures out of paintings the app already has (no new drawing, no cost).
# Usage: python3 src/art/weather.py REPO OUTDIR   -> writes OUTDIR/<name>.png at 400 px
import sys, os, random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
load = lambda k: Image.open(repo + '/src/art/canva/%s.png' % k).convert('RGB').resize((400, 400), Image.LANCZOS)
def street():
    """the street painting without its big "go straight" arrow: road surface from beside the arrow, and the centre line goes on"""
    im = load('thang'); a = np.asarray(im).astype(float); box = np.zeros((400, 400), bool); box[214:392, 156:252] = True
    m = Image.fromarray(((box & (a.min(2) > 128)) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7)); b = np.roll(a, 92, 1)   # the road 92 px to the left
    for y in range(400):   # same brightness as the road right beside the arrow
        k = np.asarray(m)[y] > 0
        if k.any(): x0, x1 = np.where(k)[0][[0, -1]]; b[y] += (a[y, x0-9:x0-2].mean(0) + a[y, x1+3:x1+10].mean(0)) / 2 - b[y, x0:x1+1].mean(0)
    im = Image.composite(Image.fromarray(np.clip(b, 0, 255).astype('uint8')), im, m.filter(ImageFilter.GaussianBlur(1.1)))
    S = 4; ov = Image.new('L', (400*S, 400*S), 0); d = ImageDraw.Draw(ov)
    for y0, y1 in ((224, 250), (276, 318), (356, 402)):
        w = lambda y: 1.2 + (y - 128) * .049
        d.polygon([(203.6 - w(y0))*S, y0*S, (203.6 + w(y0))*S, y0*S, (203.6 + w(y1))*S, y1*S, (203.6 - w(y1))*S, y1*S], fill=255)
    return Image.composite(Image.new('RGB', (400, 400), (244, 244, 247)), im, ov.resize((400, 400), Image.LANCZOS))
src = lambda k: street() if k == 'duong' else load(k)
def sky(im, ymax=230, seeds=None, tol=60):
    """mask of the open sky: light blue or white cloud, connected to the top edge"""
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    ok = (b >= r - 4) & (b > 165) & (g > 130) & ((b - r) > -6) & (r > 60); ok[ymax:] = False
    lab = Image.fromarray((ok * 255).astype('uint8')); m = Image.new('L', im.size, 0); px = lab.load(); mp = m.load(); st = [(x, 0) for x in range(400) if px[x, 0]] + [s for s in (seeds or []) if px[s[0], s[1]]]
    for s in st: mp[s[0], s[1]] = 255
    while st:
        x, y = st.pop()
        for nx, ny in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= nx < 400 and 0 <= ny < 400 and px[nx, ny] and not mp[nx, ny]: mp[nx, ny] = 255; st.append((nx, ny))
    return m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
def grade(im, mul, add=(0, 0, 0), sat=1.0):
    im = ImageEnhance.Color(im).enhance(sat); a = np.asarray(im).astype(float); a = a * np.array(mul) + np.array(add); return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def grad(c1, c2, h=230):
    y = np.clip(np.arange(400) / h, 0, 1)[:, None, None]; a = np.array(c1)[None, None, :] * (1 - y) + np.array(c2)[None, None, :] * y; return Image.fromarray(np.repeat(a, 400, 1).astype('uint8'))
def rain(im, n=170, seed=3, ln=(18, 34), alpha=165):
    S = 2; ov = Image.new('RGBA', (400*S, 400*S), (0, 0, 0, 0)); d = ImageDraw.Draw(ov); rnd = random.Random(seed)
    for _ in range(n):
        x, y, l = rnd.uniform(-20, 420), rnd.uniform(-30, 400), rnd.uniform(*ln); w = rnd.choice([2, 3, 3, 4]); d.line([(x*S, y*S), ((x - l*.28)*S, (y + l)*S)], fill=(225, 240, 255, rnd.randint(alpha-60, alpha+40)), width=w)
    for _ in range(26):
        x, y = rnd.uniform(6, 394), rnd.uniform(300, 392); r = rnd.uniform(5, 11); d.arc([(x-r)*S, (y-r*.38)*S, (x+r)*S, (y+r*.38)*S], 0, 360, fill=(235, 246, 255, 200), width=3)
        for a in (-.5, 0, .5): d.line([(x*S, (y-2)*S), ((x+a*9)*S, (y-9)*S)], fill=(235, 246, 255, 190), width=3)
    return Image.alpha_composite(im.convert('RGBA'), ov.resize((400, 400), Image.LANCZOS)).convert('RGB')
def cloud(d, x, y, s, c):
    for dx, dy, r in ((-34, 6, 24), (-10, -8, 32), (22, -2, 28), (44, 9, 20)): d.ellipse([(x+dx*s-r*s), (y+dy*s-r*s), (x+dx*s+r*s), (y+dy*s+r*s)], fill=c)
    d.rounded_rectangle([x-56*s, y+4*s, x+62*s, y+30*s], 14*s, fill=c)
def glow(im, x, y, r, c, a=210):
    g = Image.new('L', (400, 400), 0); ImageDraw.Draw(g).ellipse([x-r, y-r, x+r, y+r], fill=a); g = g.filter(ImageFilter.GaussianBlur(r*.5)); return Image.composite(ImageChops.screen(im, Image.new('RGB', (400, 400), c)), im, g)
def rainy(k, ym=230):
    im = src(k); m = sky(im, ym); s = grad((104, 122, 146), (158, 176, 196)); d = ImageDraw.Draw(s)
    for x, y, z, c in ((70, 34, 1.5, (120, 138, 160)), (230, 22, 1.7, (112, 130, 152)), (350, 52, 1.3, (126, 144, 166)), (150, 70, 1.0, (138, 156, 176))): cloud(d, x, y, z, c)
    im = Image.composite(s, grade(im, (.74, .8, .9), (0, 2, 10), .82), m); return rain(im)
def night(k, moon=(316, 62), lamp=None, ym=230, R=27):
    im = src(k); m = sky(im, ym); s = grad((16, 24, 66), (48, 64, 128)); d = ImageDraw.Draw(s); rnd = random.Random(5)
    for _ in range(46): x, y, r = rnd.uniform(0, 400), rnd.uniform(0, ym*.8), rnd.choice([.8, 1.1, 1.6]); d.ellipse([x-r, y-r, x+r, y+r], fill=(255, 250, 220))
    x, y = moon; d.ellipse([x-R, y-R, x+R, y+R], fill=(255, 240, 184)); d.ellipse([x-R*.5, y-R*1.2, x+R*1.4, y+R*.7], fill=(24, 33, 78))
    im = Image.composite(s, grade(im, (.42, .47, .74), (4, 6, 26), .85), m); im = glow(im, x-8, y+4, 44, (70, 66, 40), 120)
    if lamp: im = glow(im, lamp[0], lamp[1], 74, (255, 206, 110), 235); im = glow(im, lamp[0], lamp[1], 20, (255, 244, 200), 255)
    return im
def sunny(k, sun=(318, 66), warm=(1.07, 1.02, .9), ym=230):
    im = src(k); m = sky(im, ym); s = grad((86, 180, 246), (206, 236, 255)); d = ImageDraw.Draw(s, 'RGBA'); x, y = sun
    for i in range(14):
        a = i*math.pi/7; d.polygon([(x+math.cos(a-.09)*48, y+math.sin(a-.09)*48), (x+math.cos(a)*(78 if i % 2 else 66), y+math.sin(a)*(78 if i % 2 else 66)), (x+math.cos(a+.09)*48, y+math.sin(a+.09)*48)], fill=(255, 190, 40, 255))
    d.ellipse([x-40, y-40, x+40, y+40], fill=(255, 206, 60, 255), outline=(242, 158, 24, 255), width=4); return Image.composite(s, grade(im, warm, (8, 4, 0), 1.06), m)
def dawn(k, sun=(200, 168), top=(255, 168, 120), low=(255, 226, 160), mul=(1.04, .93, .84), add=(14, 4, 4), ym=230, clouds=((82, 60, 1.0), (300, 42, 1.2))):
    im = src(k); m = sky(im, ym); s = grad(top, low, 210); d = ImageDraw.Draw(s, 'RGBA'); x, y = sun
    d.ellipse([x-46, y-46, x+46, y+46], fill=(255, 236, 150, 255), outline=(255, 176, 60, 255), width=4)
    for cx, cy, z in clouds: cloud(d, cx, cy, z, (255, 206, 176, 255))
    return Image.composite(s, grade(im, mul, add, .96), m)
J = {'mualon': lambda: rainy('motminh', 160), 'muaduong': lambda: rainy('duong', 126), 'dem': lambda: night('motminh', (262, 42), (306, 34), 160, 21), 'demduong': lambda: night('duong', (224, 46), None, 126, 24), 'troinang': lambda: sunny('xa', (300, 74), ym=170), 'binhminh': lambda: dawn('duong', (226, 118), ym=128), 'hoanghon': lambda: dawn('xa', (300, 128), (238, 104, 92), (255, 190, 116), (1.0, .8, .74), (12, 0, 6), 170, ((210, 40, 1.1), (356, 26, .9)))}
only = sys.argv[3].split(',') if len(sys.argv) > 3 else list(J)
for k in only: J[k]().save(out + '/%s.png' % k)
print('made', only)
