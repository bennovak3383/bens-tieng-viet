# Close-ups cut out of paintings the app already has: one object fills the square (no new drawing, no cost).
# Usage: python3 src/art/crops.py REPO OUTDIR [name,name]   -> writes OUTDIR/<name>.png at 400 px
# C = name: (painting in src/art/canva, left, top, size)   all as a share of the painting (0..1)
import sys, os
from PIL import Image, ImageFilter
repo, out = (sys.argv + [".", "."])[1:3]; os.makedirs(out, exist_ok=True)
C = {
 'k-chuoi': ('ban2', .0, .485, .33), 'k-camqua': ('hon', .33, .10, .67), 'k-thanhlong': ('ban2', .60, .55, .40), 'k-nonla': ('ban2', .37, .03, .50),
 'k-cho': ('mua', .30, .0, .70), 'k-topho': ('an', .24, .36, .50), 'k-con': ('giadinh', .15, .42, .47), 'k-ba': ('giadinh', .36, .18, .46), 'k-khoa': ('quen', .66, .55, .33),
 'k-cua': ('gan', .55, .09, .45), 'k-ngu': ('mo', .05, .36, .62), 'k-bien': ('mo', .40, .045, .37), 'k-xoai': ('nay', .57, .19, .40), 'k-trung': ('thieu', .24, .50, .50),
 'k-trada': ('uong', .15, .22, .42), 'k-com': ('them', .69, .36, .31), 'k-xemay': ('canh', .0, .27, .72), 'k-xehoi': ('truoc', .40, .32, .60), 'k-cau': ('qua', .0, .30, .70), 'k-song': ('qua', .22, .58, .42),
 'k-cauthang': ('len', .36, .36, .64), 'k-dongho': ('dunggio', .62, .0, .38), 'k-lich': ('khinao', .32, .03, .39), 'k-tui': ('lammat', .22, .46, .66), 'k-balo': ('sansang', .04, .45, .53), 'k-vali': ('den', .0, .48, .48),
 'k-giay': ('moi', .14, .23, .77), 'k-ao': ('gia', .46, .22, .54), 'k-tien': ('mac', .40, .58, .42), 'k-hoang': ('mac', .08, .0, .56), 'k-hoa': ('dep', .45, .12, .55), 'k-banhkem': ('muon', .60, .24, .40),
 'k-sach': ('lay', .53, .40, .47), 'k-vo': ('viet', .22, .46, .54), 'k-lua': ('quanh', .27, .44, .50), 'k-que': ('xa', .42, .06, .58), 'k-duong': ('doidien', .30, .12, .70), 'k-tiemtraicay': ('doidien', .0, .10, .46), 'k-shop': ('doidien', .60, .12, .40),
 'k-daubep': ('het', .52, .06, .46), 'k-buon': ('motminh', .22, .10, .46), 'k-gian': ('khong', .16, .02, .56), 'k-traicay': ('tatca', .24, .20, .72), 'k-caphe': ('thich', .40, .28, .46), 'k-meo': ('tren', .18, .06, .62),
 'k-thung': ('trong', .08, .26, .72), 'k-banh': ('gapdoi', .02, .32, .44), 'k-tiembanh': ('muon', .40, .0, .60),
 'k-phong': ('rong', .34, .0, .66), 'k-nha': ('duoilau', .0, .0, 1), 'k-cuaso': ('trenlau', .34, .10, .60), 'k-cay': ('thang', .0, .0, .50), 'k-lo': ('hu', .10, .02, .66),
 'k-tao': ('it', .26, .20, .50),
 'k-noi': ('bep', .10, .14, .80),
 'k-bongden': ('hieu', .60, .0, .40),
 'k-hop': ('ngoai', .42, .36, .56),
 'k-denban': ('goi', .0, .12, .36),
 'k-ban': ('dat', .08, .44, .56),
 'k-laptop': ('hop', .38, .40, .38),
 'k-hinh': ('nho', .38, .42, .46),
 'k-qua': ('gi', .38, .30, .62),
 'k-congvien': ('kia', .36, .34, .64),
 'k-troi': ('thang', .36, .0, .28),
 'k-chayxe': ('quaylai', .14, .0, .66),
 'k-nonbaohiem': ('quaylai', .22, .0, .44),
 'k-tramxe': ('cho', .0, .0, .60),
 'k-ngoi': ('cho', .16, .12, .80),
 'k-tratien': ('mua', .22, .30, .42),
 'k-tinhtien': ('gia', .0, .0, .72),
 'k-khach': ('mua', .0, .0, .60),
 'k-vanphong': ('dunggio', .0, .0, .64),
 'k-lamviec': ('hop', .22, .10, .62),
 'k-cuonsach': ('doc', .42, .46, .52),
 'k-but': ('viet', .30, .46, .38),
 'k-dai': ('ngan', .38, .0, .62),
 'k-do': ('do', .22, .48, .52),
 'k-ngacnhien': ('do', .16, .0, .60),
 'k-cangthang': ('sai', .06, .0, .62),
 'k-cuoi': ('ban', .42, .04, .54),
 'k-ngon': ('an', .30, .0, .60),
 'k-dung': ('gan', .0, .16, .84),
 'k-dulich': ('den', .0, .04, .80),
 'k-quancaphe': ('noichuyen', .16, .48, .52),
 'k-tra': ('noichuyen', .60, .50, .38),
 'k-phucvu': ('them', .46, .0, .54),
 'k-cogiao': ('giaithich', .14, .08, .74),
 'k-thungan': ('gia', .02, .0, .56),
 'k-tay': ('gap', .46, .02, .54),
 'k-sep': ('khac', .44, .0, .52),
 'k-sinhvien': ('khac', .02, .12, .52),
 'k-dongnghiep': ('hop', .16, .06, .66),
 'k-goi': ('goi', .08, .24, .76),
 'k-chao': ('den', .16, .03, .50),
 'k-tambiet': ('o', .08, .18, .84),
 'k-nuabanh': ('chiadoi2', .12, .30, .70),
 'k-suada': ('uong', .15, .22, .42), 'k-denda': ('uong', .15, .22, .42),
 'k-lung': ('mo2', .02, .20, .52),
 'k-yuck': ('hong', .283, .01, .417),
}
def up(im, n=400):
    """enlarge in steps and re-sharpen the ink lines, so a small close-up stays crisp"""
    while im.size[0] < n:
        w = min(n, int(im.size[0] * 1.5)); im = im.resize((w, w), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.7, percent=85, threshold=2))
    return im.resize((n, n), Image.LANCZOS)
def cut(k):
    s, x, y, z = C[k]; im = Image.open(repo + '/src/art/canva/%s.png' % s).convert('RGB').resize((400, 400), Image.LANCZOS); a, b, c = round(x*400), round(y*400), round(z*400); c = min(c, 400-a, 400-b); im = up(im.crop((a, b, a+c, b+c))); return glow(im, 172, 262) if k == 'k-lung' else suada(im, k == 'k-suada') if k in ('k-suada', 'k-denda') else im
def suada(im, milk_in=True):
    """cà phê sữa đá: the iced tea in the glass becomes dark coffee on a layer of milk (the glass, the ice and the hand stay). Without milk: cà phê đen đá"""
    import numpy as np
    from PIL import ImageDraw
    big = im.resize((1000, 1000), Image.LANCZOS); A = np.asarray(big).astype(float) / 255; m = Image.new('L', big.size, 0)
    ImageDraw.Draw(m).polygon([(418, 306), (480, 312), (712, 382), (514, 818), (440, 806), (360, 776), (278, 736), (296, 654), (350, 642), (354, 612), (408, 592), (410, 552), (420, 528), (444, 514), (444, 468), (430, 440), (446, 416), (444, 372), (410, 342)], fill=255)
    M = np.asarray(m.filter(ImageFilter.GaussianBlur(1.6))).astype(float)[..., None] / 255; mx, mn = A.max(2), A.min(2); L = (A @ np.array([.3, .59, .11])); S = (mx - mn) / np.maximum(mx, .01)
    y, x = np.mgrid[0:1000, 0:1000]; t = ((x - 560) * -.3636 + (y - 365) * .9318) / 440; st = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))[..., None]
    mix = lambda d, l, q: np.array(d) / 255 * (1 - q) + np.array(l) / 255 * q; q = np.clip((L - .16) / .62, 0, 1)[..., None]
    coffee, milk, ice = mix((62, 27, 9), (186, 108, 48), q), mix((240, 208, 166), (255, 249, 236), q), mix((186, 132, 84), (255, 245, 228), q); milky = st(.58, .78, t) * milk_in
    new = coffee * (1 - milky) + milk * milky; pale = st(.62, .40, S) * st(.45, .62, L); new = new * (1 - pale) + ice * pale; ink = st(.12, .06, L); new = new * (1 - ink) + A * ink
    return Image.fromarray(((A * (1 - M) + new * M) * 255).round().clip(0, 255).astype('uint8')).resize((400, 400), Image.LANCZOS)
def glow(im, x, y, r=92):
    """a warm spot and three small marks: 'here'"""
    from PIL import ImageDraw
    g = Image.radial_gradient('L').resize((2*r, 2*r)).point(lambda v: max(0, 190 - int(v*1.5))); im = im.copy(); im.paste(Image.new('RGB', g.size, (255, 92, 60)), (x-r, y-r), g)
    ov = Image.new('RGBA', (1600, 1600), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    import math
    for a in (150, 180, 210):
        t = math.radians(a); p = [((x+math.cos(t)*q)*4, (y+math.sin(t)*q)*4) for q in (r*.92, r*1.28)]
        for col, w in (((30, 24, 30, 255), 60), ((255, 196, 40, 255), 36)):
            d.line(p, fill=col, width=w)
            for u, v in p: d.ellipse((u-w/2, v-w/2, u+w/2, v+w/2), fill=col)
    im.paste(ov.resize((400, 400), Image.LANCZOS), (0, 0), ov.resize((400, 400), Image.LANCZOS)); return im
if __name__ == '__main__':
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else list(C)
    for k in only: cut(k).save(out + '/%s.png' % k)
    print('cut', len(only))
