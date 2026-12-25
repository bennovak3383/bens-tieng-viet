# Calendar and clock pictures, inked like the paintings and set in front of a painted (softly blurred) background.
# Usage: python3 src/art/time116.py REPO OUTDIR SKYDIR [name,name]   (SKYDIR = output folder of weather.py)
import sys, os, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
repo, out, skyd = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
S = 4; INK = (30, 24, 30, 255); RED = (232, 62, 56, 255); FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def back(k, r=7, box=None):
    p = '%s/%s.png' % (skyd, k); p = p if os.path.exists(p) else repo + '/src/art/canva/%s.png' % k
    im = Image.open(p).convert('RGB').resize((400, 400), Image.LANCZOS)
    if box: im = im.crop(box).resize((400, 400), Image.LANCZOS)
    return im.filter(ImageFilter.GaussianBlur(r))
def layer(im, fn, blur=0):
    ov = Image.new('RGBA', (400*S, 400*S), (0, 0, 0, 0)); fn(ImageDraw.Draw(ov)); ov = ov.resize((400, 400), Image.LANCZOS)
    if blur: ov = ov.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(im.convert('RGBA'), ov)
q = lambda *a: [v*S for v in a]
def text(d, x, y, t, size, fill):
    f = ImageFont.truetype(FONT, int(size*S)); b = d.textbbox((0, 0), t, font=f); d.text((x*S-(b[0]+b[2])/2, y*S-(b[1]+b[3])/2), t, font=f, fill=fill)
X0, X1, Y0, Y1, HY = 50, 350, 58, 354, 124; NC, NR = 7, 5
def cell(c, r): CW = (X1-X0-28)/NC; RH = (Y1-HY-28)/NR; return (X0+14+c*CW, HY+12+r*RH, X0+14+(c+1)*CW, HY+12+(r+1)*RH)
def cal(big='', on=(), dim=(), arrow=None, grid=True, bg='rong', bigsize=128, n=(7, 5), month=0):
    global NC, NR; NC, NR = n; w = 1 if n[0] == 7 else 1.7
    im = layer(back(bg, 7, (236, 0, 400, 164) if bg == 'rong' else None), lambda d: d.rounded_rectangle(q(X0+6, Y0+14, X1+10, Y1+14), 20*S, fill=(40, 30, 40, 110)), 7)
    def f(d):
        d.rounded_rectangle(q(X0, Y0, X1, Y1), 20*S, fill=(255, 254, 250, 255), outline=INK, width=6*S); d.rounded_rectangle(q(X0+3, Y0+3, X1-3, HY+14), 17*S, fill=RED); d.rectangle(q(X0+3, HY-6, X1-3, HY+16), fill=(255, 254, 250, 255)); d.rectangle(q(X0+3, HY-12, X1-3, HY), fill=RED)
        d.rounded_rectangle(q(X0+12, Y0+10, X1-12, Y0+18), 4*S, fill=(255, 146, 134, 200)); d.line(q(X0+3, HY, X1-3, HY), fill=INK, width=5*S); d.rectangle(q(X0+6, Y1-13, X1-6, Y1-8), fill=(226, 222, 226, 255))
        for x in (118, 282): d.ellipse(q(x-11, Y0+14, x+11, Y0+36), fill=(150, 30, 34, 255)); d.rounded_rectangle(q(x-7, Y0-24, x+7, Y0+27), 7*S, fill=(196, 204, 214, 255), outline=INK, width=int(4.4*S)); d.rounded_rectangle(q(x-3, Y0-18, x, Y0+16), 2*S, fill=(246, 249, 252, 255))
        if grid:
            for c, r in dim: a = cell(c, r); d.rounded_rectangle(q(a[0]+2, a[1]+2, a[2]-2, a[3]-2), 6*S, fill=(206, 212, 224, 255))
            for c, r in on: a = cell(c, r); d.rounded_rectangle(q(a[0]+1, a[1]+1, a[2]-1, a[3]-1), 7*S, fill=(255, 198, 44, 255), outline=INK, width=3*S)
            for r in range(NR):
                for c in range(NC):
                    a = cell(c, r)
                    if (c, r) in on: continue
                    d.rounded_rectangle(q(a[0]+2, a[1]+2, a[2]-2, a[3]-2), 6*S, outline=(116, 134, 172, 255), width=int(2.4*S))
        if big: text(d, 200, (HY+Y1)/2-2-(16 if month else 0), big, bigsize, INK)
        for i in range(12 if month else 0): x = X0+27+i*20.6; d.rounded_rectangle(q(x, Y1-52, x+16, Y1-34), 4*S, fill=(255, 176, 32, 255) if i+1 == month else (222, 227, 236, 255), outline=INK if i+1 == month else (150, 160, 184, 255), width=int((3 if i+1 == month else 1.6)*S))
        if arrow:
            (c0, r0), (c1, r1) = arrow; a, b = cell(c0, r0), cell(c1, r1); x0, y0, x1, y1 = (a[0]+a[2])/2, a[1]-4, (b[0]+b[2])/2, b[1]-4
            if r0 == r1:
                m = min(y0, y1)-26*w-8; pts = []
                for i in range(25): t = i/24; pts.append((x0*(1-t)**2+2*(x0+x1)/2*t*(1-t)+x1*t*t, y0*(1-t)**2+2*m*t*(1-t)+y1*t*t))
            else:
                e = X1-6 if c0 > 3 else X0+6; s = 26 if c0 > 3 else -26; y0, y1 = (a[1]+a[3])/2, (b[1]+b[3])/2; x0 = x1 = (a[2]+4 if c0 > 3 else a[0]-4); pts = [(x0+s*math.sin(math.pi*i/24), y0+(y1-y0)*i/24) for i in range(25)]
            for col, z in ((INK, 15*w), ((255, 124, 30, 255), 15*w-7)):
                d.line([(x*S, y*S) for x, y in pts], fill=col, width=int(z*S), joint='curve'); (x, y), (u, v) = pts[-1], pts[-4]; g = math.atan2(y-v, x-u); L = 19*w if col == INK else 19*w-7; o = 4 if col == INK else 0
                tip = (x+math.cos(g)*(L*.55+o), y+math.sin(g)*(L*.55+o)); d.polygon([(tip[0]*S, tip[1]*S)]+[((x+math.cos(g+s)*L*1.05)*S, (y+math.sin(g+s)*L*1.05)*S) for s in (2.0, -2.0)], fill=col)
    return layer(im, f).convert('RGB')
def clock(h, m, bg='khinao', half=False, sweep=None):
    im = layer(back(bg, 5, (180, 0, 400, 220) if bg == 'khinao' else (130, 0, 400, 270) if bg in ('troinang', 'hoanghon') else None), lambda d: d.ellipse(q(56, 66, 356, 366), fill=(20, 16, 30, 120)), 8); cx, cy, R = 200, 200, 146
    def f(d):
        d.ellipse(q(cx-R, cy-R, cx+R, cy+R), fill=(122, 74, 48, 255), outline=INK, width=6*S); d.arc(q(cx-R+9, cy-R+9, cx+R-9, cy+R-9), 200, 290, fill=(186, 128, 90, 255), width=6*S); d.ellipse(q(cx-R+20, cy-R+20, cx+R-20, cy+R-20), fill=(255, 254, 248, 255), outline=INK, width=5*S)
        if half: d.pieslice(q(cx-112, cy-112, cx+112, cy+112), -90, 90, fill=(255, 214, 96, 255))
        if sweep: d.pieslice(q(cx-112, cy-112, cx+112, cy+112), -90, -90+sweep, fill=(255, 214, 96, 255))
        for i in range(60):
            a = i*math.pi/30; k = i % 5 == 0; r0 = 96 if k else 107
            if k or sweep: d.line(q(cx+math.sin(a)*r0, cy-math.cos(a)*r0, cx+math.sin(a)*114, cy-math.cos(a)*114), fill=INK, width=int((6 if k else 2.2)*S))
        for n, a in ((12, 0), (3, 90), (6, 180), (9, 270)): t = math.radians(a); text(d, cx+math.sin(t)*78, cy-math.cos(t)*78, str(n), 27, INK)
        for ang, L, w, col in ((h % 12*30+m*.5, 58, 13, INK), (m*6, 92, 9, (214, 48, 48, 255) if sweep else INK)):
            t = math.radians(ang); x, y = cx+math.sin(t)*L, cy-math.cos(t)*L; d.line(q(cx-math.sin(t)*14, cy+math.cos(t)*14, x, y), fill=col, width=w*S); d.ellipse(q(x-w/2, y-w/2, x+w/2, y+w/2), fill=col)
        d.ellipse(q(cx-11, cy-11, cx+11, cy+11), fill=(232, 62, 56, 255), outline=INK, width=4*S)
    return layer(im, f).convert('RGB')
D = 5, 3   # few, big squares for the day words
J = {'t-homnay': lambda: cal(on=[(2, 1)], n=D), 't-mai': lambda: cal(on=[(3, 1)], dim=[(2, 1)], arrow=((2, 1), (3, 1)), n=D), 't-homqua': lambda: cal(on=[(1, 1)], dim=[(2, 1)], arrow=((2, 1), (1, 1)), n=D), 't-mot': lambda: cal(on=[(4, 1)], dim=[(2, 1), (3, 1)], arrow=((2, 1), (4, 1)), n=D), 't-homkia': lambda: cal(on=[(0, 1)], dim=[(2, 1), (1, 1)], arrow=((2, 1), (0, 1)), n=D),
 't-tuan': lambda: cal(on=[(c, 2) for c in range(7)]), 't-tuansau': lambda: cal(on=[(c, 3) for c in range(7)], dim=[(c, 2) for c in range(7)], arrow=((6, 2), (6, 3))), 't-tuanroi': lambda: cal(on=[(c, 1) for c in range(7)], dim=[(c, 2) for c in range(7)], arrow=((0, 2), (0, 1))), 't-cuoituan': lambda: cal(on=[(c, r) for c in (5, 6) for r in range(5)]),
 't-lich': lambda: cal(), 't-thang': lambda: cal(on=[(c, r) for c in range(7) for r in range(5)]), 't-gio': lambda: clock(10, 10), 't-ruoi': lambda: clock(2, 30, half=True), 't-phut': lambda: clock(12, 5, sweep=30)}
for i, n in enumerate('JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split()): J['t-m%d' % (i+1)] = (lambda n=n, i=i: cal(big=n, grid=False, bigsize=88, month=i+1))
for n in (10, 12, 15, 18, 20, 21, 25, 30): J['t-d%d' % n] = (lambda n=n: cal(big=str(n), grid=False))
for k, n in (('hai', 'MON'), ('ba', 'TUE'), ('tu', 'WED'), ('nam', 'THU'), ('sau', 'FRI'), ('bay', 'SAT'), ('cn', 'SUN')): J['t-thu'+k] = (lambda n=n: cal(big=n, grid=False, bigsize=92))
for k, h, m, b in (('6s', 6, 0, 'binhminh'), ('730s', 7, 30, 'binhminh'), ('9s', 9, 0, 'troinang'), ('12t', 12, 0, 'troinang'), ('1c', 1, 0, 'troinang'), ('330c', 3, 30, 'troinang'), ('5c', 5, 0, 'hoanghon'), ('7t', 7, 0, 'dem'), ('830t', 8, 30, 'dem'), ('10t', 10, 0, 'demduong')): J['t-g'+k] = (lambda h=h, m=m, b=b: clock(h, m, b))
def blocks(ts, cols, bg='rong'):
    """three toy blocks with a number on each, for the number games"""
    P = [(112, 262, 0), (288, 262, 1), (200, 122, 2)]; W = 78
    im = layer(back(bg, 6, (236, 0, 400, 164)), lambda d: d.ellipse(q(30, 322, 384, 372), fill=(40, 28, 30, 120)), 9)
    def f(d):
        for x, y, i in P:
            c = cols[i]; dark = tuple(int(v*.72) for v in c); e = 17
            d.polygon(q(x+W-3, y-W+8, x+W+e, y-W-e+8, x+W+e, y+W-e, x+W-3, y+W-4), fill=dark+(255,), outline=INK, width=5*S); d.polygon(q(x-W+8, y-W+3, x-W+e+8, y-W-e, x+W+e, y-W-e, x+W, y-W+3), fill=tuple(min(255, int(v*1.0+(255-v)*.42)) for v in c)+(255,), outline=INK, width=5*S)
            d.rounded_rectangle(q(x-W, y-W, x+W, y+W), 14*S, fill=c+(255,), outline=INK, width=6*S); d.rounded_rectangle(q(x-W+15, y-W+15, x+W-15, y+W-15), 10*S, fill=(255, 253, 244, 255), outline=INK, width=int(3.4*S)); text(d, x, y, ts[i], 84, INK)
    return layer(im, f).convert('RGB')
J['t-so'] = lambda: blocks('123', ((232, 62, 56), (46, 122, 246), (255, 184, 28)))
only = sys.argv[4].split(',') if len(sys.argv) > 4 else list(J)
for k in only: J[k]().save(out + '/%s.png' % k)
print('time', len(only))
