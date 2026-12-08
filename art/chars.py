"""Memoji-style cartoon characters for Alex and Grant (loose likeness), drawn as SVG."""

_uid = [0]


def uid(p='g'):
    _uid[0] += 1
    return f'{p}{_uid[0]}'


def radial(id_, stops, cx='45%', cy='38%', r='70%'):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<radialGradient id="{id_}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>'


def linear(id_, stops, x1=0, y1=0, x2=0, y2=1):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{id_}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'


# ---------------------------------------------------------------- eyes
def eye(x, y, iris='#5b3b22', w=26, h=30, lash=False, look=(0, 0)):
    lx, ly = look
    out = [f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="#fff"/>',
           f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2"/>',
           f'<circle cx="{x+lx}" cy="{y+2+ly}" r="{h*0.62}" fill="{iris}"/>',
           f'<circle cx="{x+lx}" cy="{y+2+ly}" r="{h*0.32}" fill="#1a1110"/>',
           f'<circle cx="{x+lx-h*0.25}" cy="{y-h*0.22+ly}" r="{h*0.2}" fill="#fff"/>',
           f'<circle cx="{x+lx+h*0.25}" cy="{y+h*0.25+ly}" r="{h*0.09}" fill="#fff" opacity=".8"/>']
    if lash:
        s = 1 if x > 0 else -1
        out.append(f'<path d="M{x-w-2},{y+2} Q{x-w*0.2},{y-h-10} {x+w+2},{y-4}" fill="none" stroke="#24150f" stroke-width="6" stroke-linecap="round"/>' if s > 0 else
                   f'<path d="M{x+w+2},{y+2} Q{x+w*0.2},{y-h-10} {x-w-2},{y-4}" fill="none" stroke="#24150f" stroke-width="6" stroke-linecap="round"/>')
        out.append(f'<path d="M{x+s*(w+1)},{y-5} l{s*9},-7" stroke="#24150f" stroke-width="5" stroke-linecap="round"/>')
    return ''.join(out)


# ---------------------------------------------------------------- Grant
def grant_head(mood='smile'):
    d = uid('gh')
    defs = (radial(d + 's', [(0, '#fbd8bf'), (.7, '#efb593'), (1, '#d98f6d')]) +
            radial(d + 'b', [(0, '#d2662f'), (.75, '#a9461f'), (1, '#7d3115')], cy='30%') +
            linear(d + 'l', [(0, '#4a5160'), (1, '#262a33')]))
    o = [f'<defs>{defs}</defs>']
    # ears
    for sx in (-1, 1):
        o.append(f'<ellipse cx="{sx*94}" cy="12" rx="18" ry="26" fill="url(#{d}s)"/>')
        o.append(f'<ellipse cx="{sx*96}" cy="12" rx="8" ry="14" fill="#d98f6d" opacity=".5"/>')
    o.append(f'<ellipse cx="0" cy="0" rx="94" ry="108" fill="url(#{d}s)"/>')
    # scalp shine
    o.append('<ellipse cx="-22" cy="-74" rx="38" ry="20" fill="#fff" opacity=".45" transform="rotate(-12 -22 -74)"/>')
    # beard
    o.append(f'<path d="M-90,10 C-92,70 -60,128 0,132 C60,128 92,70 90,10 C78,40 60,52 40,48 C20,44 -20,44 -40,48 C-60,52 -78,40 -90,10Z" fill="url(#{d}b)"/>')
    # grey chin tuft
    o.append('<path d="M-26,112 Q0,140 26,112 Q12,126 0,126 Q-12,126 -26,112Z" fill="#d8c7b6" opacity=".9"/>')
    # beard texture
    for i, (x, y) in enumerate([(-62, 70), (-40, 92), (40, 92), (62, 70), (-70, 44), (70, 44), (-18, 108), (18, 108)]):
        o.append(f'<path d="M{x},{y} q4,8 0,14" stroke="#6e2a10" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>')
    # mouth
    if mood == 'laugh':
        o.append('<path d="M-30,66 Q0,104 30,66 Z" fill="#5a1d14"/><path d="M-26,67 Q0,74 26,67 L24,74 Q0,79 -24,74Z" fill="#fff"/>')
    else:
        o.append('<path d="M-28,68 Q0,94 28,68 Q0,80 -28,68Z" fill="#5a1d14"/><path d="M-22,70 Q0,78 22,70 L20,74 Q0,80 -20,74Z" fill="#fff"/>')
    # moustache
    o.append(f'<path d="M-46,60 C-30,40 -8,44 0,52 C8,44 30,40 46,60 C30,56 12,60 0,62 C-12,60 -30,56 -46,60Z" fill="url(#{d}b)"/>')
    # nose
    o.append('<path d="M-14,30 Q-16,46 0,48 Q16,46 14,30 Q8,20 0,12 Q-8,20 -14,30Z" fill="#e7a482"/>')
    o.append('<ellipse cx="-4" cy="28" rx="5" ry="8" fill="#fff" opacity=".35"/>')
    # eyes under glasses
    o.append(eye(-40, -10, iris='#6f8396', w=18, h=20))
    o.append(eye(40, -10, iris='#6f8396', w=18, h=20))
    # brows
    o.append('<path d="M-66,-46 Q-42,-60 -16,-48" stroke="#b8582a" stroke-width="10" fill="none" stroke-linecap="round"/>')
    o.append('<path d="M66,-46 Q42,-60 16,-48" stroke="#b8582a" stroke-width="10" fill="none" stroke-linecap="round"/>')
    # glasses: dark tint lenses, thick frames
    for sx in (-1, 1):
        o.append(f'<rect x="{sx*42-34}" y="-36" width="68" height="50" rx="16" fill="url(#{d}l)" opacity=".18"/>')
        o.append(f'<rect x="{sx*42-34}" y="-36" width="68" height="50" rx="16" fill="none" stroke="#55565c" stroke-width="10"/>')
        o.append(f'<path d="M{sx*42-24},-28 l16,0" stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"/>')
        o.append(f'<path d="M{sx*76},-20 L{sx*92},-14" stroke="#55565c" stroke-width="8" stroke-linecap="round"/>')
    o.append('<path d="M-8,-16 Q0,-22 8,-16" stroke="#55565c" stroke-width="8" fill="none"/>')
    return ''.join(o)


# ---------------------------------------------------------------- Alex
def alex_hair_back(d):
    defs = linear(d + 'h', [(0, '#6d4024'), (.45, '#8a5530'), (1, '#c99556')])
    streaks = ''.join(f'<path d="M{x},-20 C{x+(6 if x<0 else -6)},60 {x},120 {x+(4 if x<0 else -4)},170" stroke="#e2b277" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>' for x in (-98, 98))
    return (f'<defs>{defs}</defs>' f'<path d="M-104,-30 C-118,-120 -60,-150 0,-148 C60,-150 118,-120 104,-30 C112,60 118,130 110,180 '
            f'C80,194 40,186 18,176 L-18,176 C-40,186 -80,194 -110,180 C-118,130 -112,60 -104,-30Z" fill="url(#{d}h)"/>' + streaks)


def alex_head(mood='smile', d=None):
    d = d or uid('ah')
    defs = (radial(d + 's', [(0, '#f0c39c'), (.7, '#dfa47a'), (1, '#c4835a')]) +
            linear(d + 'h', [(0, '#6d4024'), (.45, '#8a5530'), (1, '#c99556')]) +
            linear(d + 'f', [(0, '#5e3720'), (1, '#a87442')]))
    o = [f'<defs>{defs}</defs>']
    # ears + earrings
    for sx in (-1, 1):
        o.append(f'<ellipse cx="{sx*82}" cy="14" rx="14" ry="20" fill="#d99c72"/>')
        o.append(f'<circle cx="{sx*84}" cy="36" r="5" fill="#f3c74b"/>')
    o.append(f'<ellipse cx="0" cy="0" rx="84" ry="98" fill="url(#{d}s)"/>')
    o.append('<ellipse cx="-26" cy="-58" rx="26" ry="12" fill="#fff" opacity=".22"/>')
    # blush
    o.append('<ellipse cx="-50" cy="34" rx="16" ry="9" fill="#ef7c8c" opacity=".35"/><ellipse cx="50" cy="34" rx="16" ry="9" fill="#ef7c8c" opacity=".35"/>')
    # eyes
    o.append(eye(-34, 0, iris='#4a2a17', w=19, h=21, lash=True) if mood != 'laugh' else '<path d="M-52,4 Q-34,-16 -16,4" stroke="#24150f" stroke-width="7" fill="none" stroke-linecap="round"/>')
    if mood in ('wink', 'laugh'):
        o.append('<path d="M16,4 Q34,-16 52,4" stroke="#24150f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M53,2 l9,-6" stroke="#24150f" stroke-width="5" stroke-linecap="round"/>')
    else:
        o.append(eye(34, 0, iris='#4a2a17', w=19, h=21, lash=True))
    # brows
    o.append('<path d="M-58,-34 Q-36,-46 -14,-36" stroke="#3b2414" stroke-width="7" fill="none" stroke-linecap="round"/>')
    o.append('<path d="M58,-34 Q36,-46 14,-36" stroke="#3b2414" stroke-width="7" fill="none" stroke-linecap="round"/>')
    # nose
    o.append('<path d="M-8,30 Q0,38 8,30" stroke="#b9724b" stroke-width="4" fill="none" stroke-linecap="round"/>')
    # mouth: berry lips, open smile with braces
    o.append('<path d="M-30,52 Q0,92 30,52 Q0,60 -30,52Z" fill="#7a1f3a"/>')
    o.append('<path d="M-24,55 Q0,62 24,55 L22,64 Q0,70 -22,64Z" fill="#fff"/>')
    o.append('<path d="M-22,60 Q0,66 22,60" stroke="#a9b3bd" stroke-width="2.4" fill="none"/>')
    for x in (-14, -5, 5, 14):
        o.append(f'<rect x="{x-2.5}" y="{59.5+abs(x)*-0.12}" width="5" height="4" rx="1" fill="#9aa4ae"/>')
    o.append('<path d="M-32,52 Q-16,46 0,50 Q16,46 32,52" stroke="#8d2747" stroke-width="5" fill="none" stroke-linecap="round"/>')
    # front hair: center part, curtains framing face
    o.append(f'<path d="M0,-104 C-40,-110 -84,-86 -92,-20 C-96,30 -90,70 -98,110 C-80,60 -74,0 -60,-40 C-46,-74 -20,-90 0,-96Z" fill="url(#{d}f)"/>')
    o.append(f'<path d="M0,-104 C40,-110 84,-86 92,-20 C96,30 90,70 98,110 C80,60 74,0 60,-40 C46,-74 20,-90 0,-96Z" fill="url(#{d}f)"/>')
    o.append('<path d="M-6,-100 C-40,-96 -66,-70 -76,-20" stroke="#d9a868" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>')
    o.append('<path d="M6,-100 C40,-96 66,-70 76,-20" stroke="#d9a868" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>')
    return ''.join(o)


# ---------------------------------------------------------------- bodies
def _arm(x0, y0, x1, y1, x2, y2, sleeve, skin, sleeve_len=0.45, w=26, extra=''):
    """shoulder (x0,y0) -> elbow (x1,y1) -> hand (x2,y2). Sleeve covers part of upper arm."""
    sx = x0 + (x1 - x0) * sleeve_len * 2
    sy = y0 + (y1 - y0) * sleeve_len * 2
    return (f'<path d="M{x0},{y0} L{x1},{y1} L{x2},{y2}" stroke="{skin}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            + (f'<path d="M{x0},{y0} L{sx},{sy}" stroke="{sleeve}" stroke-width="{w+8}" fill="none" stroke-linecap="round"/>' if sleeve else '')
            + extra
            + f'<circle cx="{x2}" cy="{y2}" r="{w*0.72}" fill="{skin}"/>')


ARMS = {
    # (elbow, hand) offsets from shoulder for right (+x) side; left mirrored
    'down': ((14, 70), (18, 138)),
    'hip': ((44, 56), (16, 104)),
    'wave': ((50, -40), (58, -120)),
    'hold': ((22, 72), (-26, 88)),
    'up': ((40, -60), (30, -140)),
    'point': ((60, 20), (120, 0)),
    'hug': ((60, 30), (118, 10)),
    'cheer': ((56, -50), (40, -128)),
    'flex': ((78, 0), (92, -78)),
    'side': ((70, 30), (130, -20)),
}


ALEX_ARMS = {
    'wave': ((78, -26), (128, -96)),
    'cheer': ((80, -40), (118, -120)),
    'up': ((74, -50), (96, -130)),
}


def body(who, outfit=None, left='down', right='down', item_l='', item_r=''):
    """Torso + legs + arms. Origin at neck base (0,0). Returns svg."""
    o = []
    if who == 'grant':
        skin, shirt, pants, shoe = '#efb593', '#232327', '#1b1b1f', '#111'
        tw, th = 96, 150
        o.append(f'<path d="M-46,{th-6} L-50,{th+110} L-14,{th+110} L-6,{th} M46,{th-6} L50,{th+110} L14,{th+110} L6,{th}" fill="{pants}"/>')
        o.append(f'<rect x="-52" y="{th-10}" width="104" height="44" rx="10" fill="{pants}"/>')
        for sx in (-1, 1):
            o.append(f'<ellipse cx="{sx*36}" cy="{th+116}" rx="30" ry="14" fill="{shoe}"/><path d="M{sx*36-24},{th+120} h48" stroke="#fff" stroke-width="3" opacity=".7"/>')
        o.append(f'<path d="M-{tw/2+14},14 Q-{tw/2+18},{th/2} -{tw/2+4},{th} L{tw/2+4},{th} Q{tw/2+18},{th/2} {tw/2+14},14 Q{tw/2},-4 0,-4 Q-{tw/2},-4 -{tw/2+14},14Z" fill="{shirt}"/>')
        o.append(f'<path d="M-22,-4 Q0,18 22,-4" fill="{skin}"/>')
        o.append(f'<path d="M-{tw/2},30 Q-{tw/2-10},90 -{tw/2-4},{th-10}" stroke="#fff" stroke-opacity=".06" stroke-width="10" fill="none"/>')
        sh = tw / 2 + 8
        aw = 30
        sleeve = shirt
        # tattoo on right forearm, watch on left wrist
        def arm(side, pose, item):
            (ex, ey), (hx, hy) = ARMS[pose]
            s = 1 if side == 'r' else -1
            x0, y0 = s * sh, 22
            x1, y1, x2, y2 = x0 + s * ex, y0 + ey, x0 + s * hx, y0 + hy
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            extra = ''
            if side == 'r':
                extra = f'<path d="M{mx-8},{my-6} q8,-8 16,0 q-8,8 -16,0 M{mx},{my+4} l0,10" stroke="#2f4b6b" stroke-width="3" fill="none" opacity=".8"/>'
            else:
                extra = f'<circle cx="{x2+(x1-x2)*0.25}" cy="{y2+(y1-y2)*0.25}" r="12" fill="#222"/><circle cx="{x2+(x1-x2)*0.25}" cy="{y2+(y1-y2)*0.25}" r="7" fill="#3c6e8f"/>'
            return _arm(x0, y0, x1, y1, x2, y2, sleeve, skin, 0.25, aw, extra) + item_at(item, x2, y2)
        o.append(arm('l', left, item_l))
        o.append(arm('r', right, item_r))
    else:
        skin = '#dfa47a'
        f = dict(top='#f4f1ea', bottom='#7fa6d6', kind='jeans', shoe='#ffffff', sleeve=True, pattern='')
        f.update(outfit or {})
        tw, th = 74, 118
        if f['kind'] == 'jeans':
            o.append(f'<path d="M-36,{th-8} L-40,{th+112} L-8,{th+112} L-2,{th+10} L2,{th+10} L8,{th+112} L40,{th+112} L36,{th-8}Z" fill="{f["bottom"]}"/>')
            o.append(f'<path d="M-2,{th+12} V{th+110}" stroke="#000" stroke-opacity=".13" stroke-width="3"/>')
            for sx in (-1, 1):
                o.append(f'<ellipse cx="{sx*25}" cy="{th+118}" rx="22" ry="11" fill="{f["shoe"]}" stroke="#000" stroke-opacity=".13" stroke-width="2"/>')
        else:  # long skirt / dress
            o.append(f'<path d="M-36,{th-10} L-58,{th+100} Q0,{th+114} 58,{th+100} L36,{th-10}Z" fill="{f["bottom"]}"/>')
            if f['pattern']:
                o.append(f'<path d="M-50,{th+80} Q0,{th+92} 50,{th+80}" stroke="{f["pattern"]}" stroke-width="6" fill="none"/>')
            for sx in (-1, 1):
                o.append(f'<rect x="{sx*20-8}" y="{th+100}" width="16" height="16" fill="{skin}"/>')
                o.append(f'<ellipse cx="{sx*22}" cy="{th+120}" rx="18" ry="9" fill="{f["shoe"]}"/>')
        o.append(f'<path d="M-{tw/2+12},12 Q-{tw/2+14},{th/2} -{tw/2+2},{th} L{tw/2+2},{th} Q{tw/2+14},{th/2} {tw/2+12},12 Q{tw/2},-4 0,-4 Q-{tw/2},-4 -{tw/2+12},12Z" fill="{f["top"]}"/>')
        o.append(f'<path d="M-16,-4 Q0,14 16,-4" fill="{skin}"/>')
        # heart pendant
        o.append('<path d="M-16,-2 Q0,16 16,-2" stroke="#e8b84a" stroke-width="2" fill="none"/>')
        o.append('<path d="M0,20 l-6,-6 a3.5,3.5 0 0 1 6,-3 a3.5,3.5 0 0 1 6,3z" fill="#f2c04a"/>')
        sh = tw / 2 + 6
        sleeve = f['top'] if f['sleeve'] else None

        def arm(side, pose, item):
            (ex, ey), (hx, hy) = ALEX_ARMS.get(pose, ARMS[pose])
            s = 1 if side == 'r' else -1
            k = 0.82
            x0, y0 = s * sh, 20
            x1, y1, x2, y2 = x0 + s * ex * k, y0 + ey * k, x0 + s * hx * k, y0 + hy * k
            extra = ''
            if side == 'l':
                extra = f'<circle cx="{x2+(x1-x2)*0.22}" cy="{y2+(y1-y2)*0.22}" r="9" fill="none" stroke="#f08fb0" stroke-width="4"/>'
            return _arm(x0, y0, x1, y1, x2, y2, sleeve, skin, 0.3, 22, extra) + item_at(item, x2, y2)
        o.append(arm('l', left, item_l))
        o.append(arm('r', right, item_r))
    return ''.join(o)


# ---------------------------------------------------------------- held items
def item_at(item, x, y):
    if not item:
        return ''
    t = f'translate({x},{y})'
    if item == 'phone':
        return f'<g transform="{t} rotate(-8)"><rect x="-16" y="-34" width="32" height="56" rx="7" fill="#222"/><rect x="-12" y="-29" width="24" height="44" rx="4" fill="#7fd3ff"/></g>'
    if item == 'book':
        return f'<g transform="{t}"><rect x="-30" y="-26" width="60" height="44" rx="4" fill="#e85d4a"/><rect x="-26" y="-22" width="52" height="36" fill="#fff8ee"/><path d="M0,-22 V14" stroke="#e85d4a" stroke-width="3"/></g>'
    if item == 'halohalo':
        return (f'<g transform="{t}"><path d="M-22,-50 L22,-50 L16,10 L-16,10Z" fill="#ffffffcc" stroke="#cde" stroke-width="2"/>'
                '<path d="M-20,-30 L20,-30 L18,-10 L-18,-10Z" fill="#8e5bc8"/><path d="M-18,-10 L18,-10 L16,8 L-16,8Z" fill="#f6d36b"/>'
                '<ellipse cx="0" cy="-54" rx="24" ry="14" fill="#fff"/><circle cx="0" cy="-66" r="12" fill="#9b6ad6"/>'
                '<circle cx="-12" cy="-56" r="5" fill="#ff6b8a"/><circle cx="12" cy="-58" r="5" fill="#7ad07a"/>'
                '<path d="M10,-80 L4,-48" stroke="#f2a33a" stroke-width="4"/></g>')
    if item == 'flag':
        return f'<g transform="{t}"><path d="M0,0 V-80" stroke="#7a5230" stroke-width="5"/>' + ph_flag(0, -80, 64) + '</g>'
    if item == 'dumbbell':
        return f'<g transform="{t}"><rect x="-30" y="-6" width="60" height="12" rx="4" fill="#666"/><rect x="-44" y="-20" width="18" height="40" rx="5" fill="#2b2b2b"/><rect x="26" y="-20" width="18" height="40" rx="5" fill="#2b2b2b"/></g>'
    if item == 'paddle':
        return f'<g transform="{t} rotate(-30)"><rect x="-6" y="-8" width="12" height="40" rx="5" fill="#333"/><rect x="-28" y="-80" width="56" height="74" rx="22" fill="#1fb5a8"/><rect x="-28" y="-80" width="56" height="74" rx="22" fill="none" stroke="#0d6f67" stroke-width="5"/></g>'
    if item == 'suitcase':
        return f'<g transform="{t}"><rect x="-4" y="0" width="8" height="40" fill="#444"/><rect x="-34" y="40" width="68" height="90" rx="12" fill="#f5a623"/><path d="M-20,46 V124 M0,46 V124 M20,46 V124" stroke="#d68910" stroke-width="4"/><circle cx="-22" cy="136" r="7" fill="#333"/><circle cx="22" cy="136" r="7" fill="#333"/></g>'
    if item == 'trophy':
        return f'<g transform="{t}"><path d="M-26,-60 H26 V-36 Q26,-10 0,-6 Q-26,-10 -26,-36Z" fill="#f7c331"/><path d="M-26,-52 Q-42,-50 -38,-36 Q-34,-26 -24,-28 M26,-52 Q42,-50 38,-36 Q34,-26 24,-28" stroke="#f7c331" stroke-width="6" fill="none"/><rect x="-6" y="-8" width="12" height="16" fill="#e0a81e"/><rect x="-18" y="6" width="36" height="10" rx="3" fill="#b07d12"/></g>'
    if item == 'coffee':
        return f'<g transform="{t}"><path d="M-14,-30 H14 L11,8 H-11Z" fill="#fff"/><rect x="-15" y="-36" width="30" height="8" rx="3" fill="#6b4226"/><path d="M-12,-16 H12" stroke="#7a4a2a" stroke-width="8"/></g>'
    if item == 'fan':
        return f'<g transform="{t}"><path d="M0,0 L-40,-60 A72,72 0 0 1 40,-60Z" fill="#ff6b8a"/><path d="M0,0 L-20,-68 M0,0 L0,-72 M0,0 L20,-68" stroke="#fff" stroke-width="3"/></g>'
    if item == 'parol_stick':
        return f'<g transform="{t}"><path d="M0,0 V-70" stroke="#7a5230" stroke-width="5"/>' + parol(0, -110, 36) + '</g>'
    return ''


# ---------------------------------------------------------------- full characters
def alex(x, y, s=1.0, mood='smile', outfit=None, left='down', right='down', item_l='', item_r='', tilt=0):
    """(x,y) = point between feet on ground. Head radius ~100 at s=1; total height ~ 470."""
    head_y = -345
    hid = uid('ah')
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="6" rx="70" ry="12" fill="#000" opacity=".13"/>'
            f'<g transform="translate(0,{head_y}) rotate({tilt})">{alex_hair_back(hid)}</g>'
            f'<g transform="translate(0,{head_y+98})">{body("alex", outfit, left, right, item_l, item_r)}</g>'
            f'<g transform="translate(0,{head_y}) rotate({tilt})">{alex_head(mood, hid)}</g></g>')


def grant(x, y, s=1.0, mood='smile', left='down', right='down', item_l='', item_r='', tilt=0):
    head_y = -392
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="6" rx="84" ry="13" fill="#000" opacity=".13"/>'
            f'<g transform="translate(0,{head_y+112})">{body("grant", None, left, right, item_l, item_r)}</g>'
            f'<g transform="translate(0,{head_y}) rotate({tilt})">{grant_head(mood)}</g></g>')


# ---------------------------------------------------------------- Filipino props
def ph_flag(x, y, w):
    h = w / 2
    return (f'<g transform="translate({x},{y})"><rect width="{w}" height="{h/2}" fill="#0038a8"/><rect y="{h/2}" width="{w}" height="{h/2}" fill="#ce1126"/>'
            f'<path d="M0,0 L{h*0.87},{h/2} L0,{h}Z" fill="#fff"/><circle cx="{h*0.3}" cy="{h/2}" r="{h*0.12}" fill="#fcd116"/></g>')


def parol(x, y, r, c1='#ff4f6d', c2='#ffd23f'):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(f'{x+rr*math.cos(a):.1f},{y+rr*math.sin(a):.1f}')
    return (f'<circle cx="{x}" cy="{y}" r="{r*1.15}" fill="{c2}" opacity=".25"/>'
            f'<polygon points="{" ".join(pts)}" fill="{c1}" stroke="{c2}" stroke-width="{r*0.08}"/>'
            f'<circle cx="{x}" cy="{y}" r="{r*0.22}" fill="{c2}"/>'
            f'<path d="M{x-r*0.3},{y+r*0.5} l-{r*0.15},{r*0.9} M{x+r*0.3},{y+r*0.5} l{r*0.15},{r*0.9} M{x},{y+r*0.45} v{r*1.0}" stroke="{c2}" stroke-width="{r*0.08}"/>')


def bandaritas(x0, x1, y, sag=30, n=14):
    cols = ['#ff4f6d', '#ffd23f', '#3ec1d3', '#7bd46a', '#a97fe0', '#ff9f43']
    o = [f'<path d="M{x0},{y} Q{(x0+x1)/2},{y+sag*2} {x1},{y}" stroke="#555" stroke-width="2" fill="none"/>']
    for i in range(n):
        t = (i + 0.5) / n
        px = x0 + (x1 - x0) * t
        py = y + 4 * sag * t * (1 - t)
        o.append(f'<path d="M{px-12},{py} L{px+12},{py} L{px},{py+26}Z" fill="{cols[i%len(cols)]}"/>')
    return ''.join(o)


def jeepney(x, y, s=1.0, flip=False):
    tr = f'translate({x},{y}) scale({-s if flip else s},{s})'
    return (f'<g transform="{tr}">'
            '<rect x="-230" y="-150" width="420" height="120" rx="18" fill="#e9eef2"/>'
            '<path d="M-230,-150 H190 L190,-170 Q190,-182 176,-182 H-216 Q-232,-182 -232,-166Z" fill="#ff4f6d"/>'
            '<rect x="-230" y="-60" width="420" height="16" fill="#3ec1d3"/>'
            '<rect x="-230" y="-44" width="420" height="10" fill="#ffd23f"/>'
            + ''.join(f'<rect x="{-215+i*62}" y="-138" width="50" height="58" rx="8" fill="#9fd8f0"/>' for i in range(6)) +
            '<path d="M190,-140 L250,-120 L262,-60 L262,-30 L190,-30Z" fill="#c9d3da"/>'
            '<path d="M200,-132 L244,-116 L252,-80 L200,-80Z" fill="#9fd8f0"/>'
            '<rect x="240" y="-58" width="30" height="20" rx="4" fill="#ffd23f"/>'
            '<path d="M200,-182 l24,-30 l6,8 l-18,22Z" fill="#c0c7cd"/><circle cx="226" cy="-214" r="9" fill="#ffd23f"/>'
            '<rect x="-140" y="-178" width="240" height="24" rx="10" fill="#fff"/>'
            '<text x="-20" y="-160" font-family="Fredoka" font-weight="700" font-size="20" text-anchor="middle" fill="#ff4f6d">MANILA · CUBAO</text>'
            '<circle cx="-150" cy="-30" r="34" fill="#2b2b2b"/><circle cx="-150" cy="-30" r="14" fill="#bbb"/>'
            '<circle cx="150" cy="-30" r="34" fill="#2b2b2b"/><circle cx="150" cy="-30" r="14" fill="#bbb"/>'
            '</g>')


def palm(x, y, h=300, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0,0 C10,-{h*0.4} -10,-{h*0.7} 14,-{h}" stroke="#9a6b3f" stroke-width="22" fill="none" stroke-linecap="round"/>'
            + ''.join(f'<path d="M14,-{h} q{dx*0.5},{dy-40} {dx},{dy}" stroke="#3aa35b" stroke-width="20" fill="none" stroke-linecap="round"/>'
                      for dx, dy in [(-130, 40), (-100, -60), (120, 50), (110, -50), (10, -110), (-40, 90), (60, 100)]) +
            f'<circle cx="0" cy="-{h-26}" r="14" fill="#7a5230"/><circle cx="26" cy="-{h-20}" r="14" fill="#7a5230"/></g>')


def nipa_hut(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            '<path d="M-110,-40 V0 M110,-40 V0 M-60,-40 V0 M60,-40 V0" stroke="#8a5a2b" stroke-width="12"/>'
            '<rect x="-120" y="-150" width="240" height="112" fill="#e8c27a"/>'
            '<path d="M-120,-150 h240" stroke="#c99a4a" stroke-width="4"/>'
            + ''.join(f'<path d="M{-120+i*20},-150 V-38" stroke="#d1a75c" stroke-width="3"/>' for i in range(13)) +
            '<rect x="-40" y="-130" width="80" height="60" fill="#7a5230"/>'
            '<path d="M-160,-140 L0,-250 L160,-140Z" fill="#b5893d"/>'
            + ''.join(f'<path d="M{-150+i*20},-140 l{10-i*1.2},-14" stroke="#8f6a2a" stroke-width="3"/>' for i in range(16)) +
            '</g>')


def sarisari(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            '<rect x="-160" y="-260" width="320" height="260" fill="#f6e3b4"/>'
            '<path d="M-180,-260 L180,-260 L160,-300 L-160,-300Z" fill="#3ec1d3"/>'
            '<rect x="-150" y="-230" width="300" height="140" fill="#5b3b22"/>'
            + ''.join(f'<rect x="{-140+i*46}" y="{-220+j*44}" width="34" height="34" rx="6" fill="{c}"/>'
                      for j in range(3) for i, c in enumerate(['#ff4f6d', '#ffd23f', '#7bd46a', '#ff9f43', '#a97fe0', '#3ec1d3', '#fff'][:7]) if j < 3) +
            '<rect x="-150" y="-230" width="300" height="140" fill="none" stroke="#7a5230" stroke-width="10"/>'
            + ''.join(f'<path d="M{-150+i*30},-230 V-90" stroke="#7a5230" stroke-width="3"/>' for i in range(11)) +
            '<rect x="-170" y="-90" width="340" height="30" fill="#c0392b"/>'
            '<rect x="-110" y="-320" width="220" height="40" rx="10" fill="#fff"/>'
            '<text x="0" y="-292" font-family="Fredoka" font-weight="700" font-size="28" text-anchor="middle" fill="#c0392b">SARI-SARI STORE</text>'
            '</g>')


def rice_terraces(y, w, h, cols=('#7bd46a', '#5fc05a', '#4aa64e', '#3d9444')):
    o = []
    n = 6
    for i in range(n):
        yy = y + i * h / n
        c = cols[i % len(cols)]
        o.append(f'<path d="M0,{yy} Q{w*0.25},{yy-30} {w*0.5},{yy} T{w},{yy} V{y+h} H0Z" fill="{c}"/>')
        o.append(f'<path d="M0,{yy} Q{w*0.25},{yy-30} {w*0.5},{yy} T{w},{yy}" stroke="#a7e39a" stroke-width="4" fill="none"/>')
    return ''.join(o)
