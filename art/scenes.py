import cairosvg, io, math, random
from PIL import Image
from chars import *

OUT = '/home/claude/art/out'


def sky(w, h, top='#7fc8ff', bot='#dff3ff'):
    d = uid('sky')
    return f'<defs>{linear(d, [(0, top), (1, bot)])}</defs><rect width="{w}" height="{h}" fill="url(#{d})"/>'


def sun(x, y, r=60, c='#ffd23f'):
    return f'<circle cx="{x}" cy="{y}" r="{r*1.5}" fill="{c}" opacity=".25"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'


def cloud(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#fff" opacity=".92">'
            '<ellipse cx="0" cy="0" rx="60" ry="26"/><circle cx="-24" cy="-14" r="26"/><circle cx="16" cy="-22" r="32"/></g>')


def skyline(y, w, col='#b9d4ea'):
    random.seed(4)
    o = []
    x = 0
    while x < w:
        bw = random.randint(40, 90)
        bh = random.randint(80, 240)
        o.append(f'<rect x="{x}" y="{y-bh}" width="{bw}" height="{bh}" fill="{col}"/>')
        for wy in range(int(y - bh + 14), int(y - 10), 22):
            for wx in range(x + 8, x + bw - 10, 16):
                o.append(f'<rect x="{wx}" y="{wy}" width="7" height="10" fill="#fff" opacity=".45"/>')
        x += bw + random.randint(2, 10)
    return ''.join(o)


def ground(y, w, h, col='#c9b79c', top=None):
    return f'<rect x="0" y="{y}" width="{w}" height="{h-y}" fill="{col}"/>' + (f'<rect x="0" y="{y}" width="{w}" height="10" fill="{top}"/>' if top else '')


def sea(y, w, h):
    d = uid('sea')
    return (f'<defs>{linear(d, [(0, "#2bb3d9"), (1, "#7fe0f0")])}</defs><rect x="0" y="{y}" width="{w}" height="{h}" fill="url(#{d})"/>'
            + ''.join(f'<path d="M{x},{y+20+i*24} q20,-8 40,0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>' for i in range(3) for x in range(30 + i * 37, w, 140)))


def sand(y, w, h):
    return f'<path d="M0,{y} Q{w/2},{y-30} {w},{y} V{h} H0Z" fill="#f6dfa6"/>'


def banca(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            '<path d="M-90,0 Q0,30 90,0 L80,-14 H-80Z" fill="#ff4f6d"/><path d="M-80,-14 H80" stroke="#fff" stroke-width="5"/>'
            '<path d="M-120,10 H120" stroke="#7a5230" stroke-width="5"/><path d="M-110,4 v12 M110,4 v12" stroke="#7a5230" stroke-width="5"/>'
            '<path d="M0,-14 V-110 L56,-30Z" fill="#fff"/></g>')


def heart(x, y, r, c='#ff4f6d'):
    return f'<path transform="translate({x},{y}) scale({r/10})" d="M0,8 C-14,-2 -10,-14 0,-7 C10,-14 14,-2 0,8Z" fill="{c}"/>'


def bubble(x, y, r, inner):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#ffd1dc" stroke-width="6"/><g>{inner}</g>'


def flowers(x, y, n=5, s=1.0):
    cols = ['#ff6b8a', '#ffd23f', '#ff9f43', '#e86ad0']
    o = [f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="0" rx="70" ry="30" fill="#4aa64e"/>']
    for i in range(n):
        a = i / n * math.pi * 2
        fx, fy = 42 * math.cos(a), -14 + 18 * math.sin(a)
        o.append(f'<circle cx="{fx:.0f}" cy="{fy:.0f}" r="12" fill="{cols[i%4]}"/><circle cx="{fx:.0f}" cy="{fy:.0f}" r="4" fill="#fff6"/>')
    o.append('</g>')
    return ''.join(o)


def table(x, y, w=260):
    return (f'<g transform="translate({x},{y})"><ellipse cx="0" cy="0" rx="{w/2}" ry="34" fill="#c98f5a"/><ellipse cx="0" cy="-6" rx="{w/2}" ry="30" fill="#e7b27c"/>'
            f'<rect x="-8" y="0" width="16" height="110" fill="#8a5a2b"/><ellipse cx="0" cy="110" rx="60" ry="12" fill="#8a5a2b"/></g>')


def lechon(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="10" rx="80" ry="16" fill="#9bd38f"/>'
            '<ellipse cx="0" cy="-12" rx="62" ry="30" fill="#c8641f"/><ellipse cx="-10" cy="-22" rx="40" ry="12" fill="#e8913f" opacity=".7"/>'
            '<circle cx="58" cy="-20" r="20" fill="#c8641f"/><circle cx="72" cy="-18" r="8" fill="#e74c3c"/><circle cx="58" cy="-28" r="3" fill="#2b1a10"/></g>')


def rice_bowl(x, y):
    return f'<g transform="translate({x},{y})"><path d="M-30,0 Q0,40 30,0Z" fill="#3ec1d3"/><ellipse cx="0" cy="-2" rx="30" ry="14" fill="#fff"/></g>'


def court(y, w, h):
    return (f'<rect x="0" y="{y}" width="{w}" height="{h-y}" fill="#3a8fd6"/><path d="M40,{y+20} H{w-40} V{h-10} H40Z" fill="#2f7fbf" stroke="#fff" stroke-width="5"/>'
            f'<path d="M{w/2},{y+20} V{h-10}" stroke="#fff" stroke-width="4"/><rect x="0" y="{y-70}" width="{w}" height="70" fill="#2b2b2b" opacity=".75"/>'
            + ''.join(f'<path d="M{x},{y-70} V{y}" stroke="#555" stroke-width="2"/>' for x in range(0, w, 24)))


def gym_bg(w, h):
    return (f'<rect width="{w}" height="{h}" fill="#f2efe9"/><rect x="0" y="{h*0.62}" width="{w}" height="{h*0.38}" fill="#b89b7a"/>'
            f'<rect x="30" y="80" width="{w-60}" height="{h*0.4}" rx="10" fill="#bfe3ff"/>'
            + ''.join(f'<path d="M{x},80 V{80+h*0.4}" stroke="#fff" stroke-width="8"/>' for x in range(120, w - 40, 140))
            + f'<g transform="translate({w-110},{h*0.6})"><rect x="-60" y="-10" width="120" height="14" fill="#444"/>'
            + ''.join(f'<rect x="{-56+i*28}" y="-34" width="18" height="24" rx="4" fill="#222"/>' for i in range(5)) + '</g>'
            + f'<path d="M30,{h*0.62} h{w-60}" stroke="#a5876a" stroke-width="4"/>')


def manila_bay(w, h):
    return (sky(w, h, '#ff9a5a', '#ffd6a0') + sun(w * 0.5, h * 0.46, 70, '#ffe27a') +
            f'<rect x="0" y="{h*0.5}" width="{w}" height="{h*0.5}" fill="#ff8f6b"/>'
            + ''.join(f'<path d="M{x},{h*0.52+i*18} h60" stroke="#ffd6a0" stroke-width="4" opacity=".7"/>' for i in range(5) for x in range(20 + i * 30, w, 150))
            + f'<rect x="0" y="{h*0.68}" width="{w}" height="{h*0.32}" fill="#d9c4a8"/>'
            + ''.join(f'<rect x="{x}" y="{h*0.64}" width="8" height="{h*0.04+4}" fill="#6b5a4a"/>' for x in range(0, w, 40))
            + f'<rect x="0" y="{h*0.64}" width="{w}" height="6" fill="#6b5a4a"/>')


def title(text, w, y=88, size=72):
    return (f'<text x="{w/2}" y="{y}" font-family="Pacifico" font-size="{size}" text-anchor="middle" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round">{text}</text>'
            f'<text x="{w/2}" y="{y}" font-family="Pacifico" font-size="{size}" text-anchor="middle" fill="#1d3557">{text}</text>'
            f'<path d="M{w/2-120},{y+18} Q{w/2},{y+6} {w/2+130},{y+16}" stroke="#ffb703" stroke-width="7" fill="none" stroke-linecap="round"/>')


def render(svg_body, w, h, path, vb=None, out_size=None, fmt='JPEG'):
    vb = vb or (0, 0, w, h)
    ow, oh = out_size or (w, h)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{ow*2}" height="{oh*2}" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" preserveAspectRatio="xMidYMid slice">{svg_body}</svg>'
    png = cairosvg.svg2png(bytestring=svg.encode())
    im = Image.open(io.BytesIO(png)).convert('RGB').resize((ow, oh), Image.LANCZOS)
    im.save(path, fmt, quality=86, optimize=True, progressive=True)
    return path
