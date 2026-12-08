import os, sys
from scenes import *

os.makedirs(OUT, exist_ok=True)
W, H = 900, 1125
only = sys.argv[1:]


def want(n):
    return not only or n in only


# ------------------------------------------------------------------ heroes of Alex
heroes = {}
heroes['alex-1'] = (sky(W, H) + sun(760, 150) + cloud(200, 160, 1.3) + cloud(560, 230) + skyline(640, W) +
                    ground(640, W, H, '#d7cdbd') + f'<rect x="0" y="640" width="{W}" height="18" fill="#bfb3a0"/>' +
                    jeepney(560, 690, 1.35) + bandaritas(-20, 920, 70, 40, 18) +
                    f'<rect x="0" y="760" width="{W}" height="{H-760}" fill="#e9dfcf"/>' +
                    alex(400, 1085, 2.0, left='hip', right='wave', tilt=-6, outfit=dict(top='#ffd23f', bottom='#6f9bd1')))
heroes['alex-2'] = (sky(W, H, '#141c4a', '#3b3f8f') +
                    ''.join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#fff" opacity=".8"/>' for x, y in [(80, 90), (220, 160), (420, 70), (640, 130), (820, 60), (760, 240), (130, 300), (540, 300)]) +
                    f'<path d="M0,120 Q450,260 900,120" stroke="#ffe9a0" stroke-width="3" fill="none"/>' +
                    ''.join(f'<circle cx="{x}" cy="{120+ (1-((x-450)/450)**2)*70:.0f}" r="7" fill="{c}"/>' for x, c in zip(range(30, 900, 60), ['#ff4f6d', '#ffd23f', '#7bd46a', '#3ec1d3'] * 5)) +
                    parol(150, 330, 70) + parol(760, 330, 80, '#3ec1d3', '#fff3a0') + parol(470, 250, 50, '#7bd46a', '#ffd23f') +
                    ground(820, W, H, '#2a2f66') + f'<rect x="0" y="820" width="{W}" height="12" fill="#ffffff" opacity=".2"/>' +
                    alex(450, 1095, 2.0, mood='laugh', left='down', right='hold', item_r='parol_stick', tilt=4, outfit=dict(top='#e63946', bottom='#2d6a4f', kind='skirt', shoe='#2b2b2b', pattern='#ffd23f')))
heroes['alex-3'] = (sky(W, H, '#5ec8ff', '#d8f4ff') + sun(150, 150, 60) + cloud(640, 140, 1.2) +
                    sea(520, W, 300) + banca(640, 640, 1.1) + sand(780, W, H) + palm(790, 900, 520, 1.1) + palm(40, 950, 420, .9) +
                    alex(430, 1095, 2.0, mood='wink', left='hip', right='wave', tilt=6, outfit=dict(top='#ffffff', bottom='#f3e6cf', kind='skirt', shoe='#d9a066')))
heroes['alex-4'] = (sky(W, H, '#8fd3ff', '#e8f7ff') + cloud(160, 120) + cloud(720, 90, .9) +
                    sarisari(450, 820, 1.55) + ground(820, W, H, '#e3d3b8') + flowers(90, 860) + flowers(820, 880, 4, .9) +
                    alex(450, 1095, 1.95, left='cheer', right='hold', item_r='halohalo', outfit=dict(top='#c9b6f2', bottom='#6f9bd1')))
heroes['alex-5'] = (sky(W, H, '#a6dcff', '#effaff') + cloud(700, 140, 1.2) + cloud(170, 220) +
                    f'<path d="M0,420 Q200,300 420,400 T900,360 V600 H0Z" fill="#9dbfa0"/>' + rice_terraces(470, W, 655) +
                    alex(450, 1095, 2.0, left='hip', right='hold', item_r='book', tilt=-5, outfit=dict(top='#f4ead7', bottom='#7fa6d6')))

for n, body in heroes.items():
    if want(n):
        render(body, W, H, f'{OUT}/{n}.jpg')

# ------------------------------------------------------------------ Grant avatar
if want('grant'):
    d = uid('av')
    av = (f'<defs>{radial(d, [(0, "#8a8f99"), (1, "#3f434b")], cx="50%", cy="40%", r="65%")}</defs>'
          f'<rect width="300" height="300" fill="#2b2d33"/><circle cx="150" cy="150" r="146" fill="url(#{d})"/>'
          f'<g transform="translate(150,146) scale(1.05)">{grant_head()}</g>')
    render(av, 300, 300, f'{OUT}/grant.jpg')

# ------------------------------------------------------------------ posters (600x750) + crops (420x262)
PW, PH = 600, 750
S = 0.9  # character scale on posters


def couple(gx, ax, y, g=None, a=None, s=S):
    g = g or {}
    a = a or {}
    return grant(gx, y, s, **g) + alex(ax, y, s * 0.98, **a)


posters = {
    'city': ('City Life', sky(PW, PH) + sun(500, 170, 40) + cloud(120, 190) + skyline(440, PW) + ground(440, PW, PH, '#d7cdbd') +
             jeepney(330, 500, 0.8) + f'<rect x="0" y="560" width="{PW}" height="{PH-560}" fill="#e9dfcf"/>' + bandaritas(-10, 610, 150, 24, 12) +
             couple(200, 400, 730, dict(right='hug'), dict(left='down', right='wave', outfit=dict(top='#ffd23f')))),
    'emo': ('Emotions', manila_bay(PW, PH) +
            bubble(110, 250, 52, f'<g transform="translate(110,252) scale(.36)">{alex_head("smile")}</g>') +
            bubble(490, 250, 52, f'<g transform="translate(490,250) scale(.33)">{grant_head("laugh")}</g>') +
            heart(300, 210, 30) + heart(250, 270, 14, '#ff9fb5') + heart(352, 280, 16, '#ff9fb5') +
            couple(195, 410, 735, dict(right='hug', tilt=6), dict(left='hug', right='down', tilt=-8, outfit=dict(top='#ff8fab', bottom='#f4ead7', kind='skirt', shoe='#c47a4a')))),
    'games': ('Games', sky(PW, PH, '#ffe08a', '#fff6d6') +
              ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" opacity=".5"/>' for x, y, r, c in [(80, 200, 30, '#ff4f6d'), (530, 220, 26, '#3ec1d3'), (470, 380, 18, '#7bd46a'), (110, 420, 20, '#a97fe0')]) +
              ground(560, PW, PH, '#ffcf6b') +
              couple(190, 410, 735, dict(left='cheer', right='hold', item_r='trophy', mood='laugh'), dict(left='hold', right='cheer', item_l='phone', outfit=dict(top='#3ec1d3')))),
    'gym': ('Gym', gym_bg(PW, PH) +
            couple(200, 410, 735, dict(left='flex', right='down', item_l='dumbbell'), dict(left='hold', right='hip', item_l='dumbbell', outfit=dict(top='#ff8fab', bottom='#2b2d42', shoe='#fff')))),
    'personal': ('Personal Life', sky(PW, PH, '#9fe0ff', '#effaff') + cloud(500, 160, .8) + sarisari(300, 560, 0.95) + ground(600, PW, PH, '#e3d3b8') +
                 couple(190, 410, 735, dict(right='hold', item_r='coffee'), dict(left='hip', right='hold', item_r='phone', outfit=dict(top='#c9b6f2')))),
    'pickle': ('Pickleball', sky(PW, PH, '#8fd3ff', '#e8f7ff') + cloud(470, 170, .8) + palm(40, 560, 300, .7) + court(560, PW, PH) +
               couple(190, 410, 735, dict(left='side', right='down', item_l='paddle', mood='laugh'), dict(left='down', right='cheer', outfit=dict(top='#ffffff', bottom='#1fb5a8', kind='skirt')))
               + '<circle cx="300" cy="200" r="16" fill="#e8f542" stroke="#c4cf2a" stroke-width="3"/>'),
    'rel': ('Relationships', sky(PW, PH, '#bfe8ff', '#fff2f6') + bandaritas(-10, 610, 150, 30, 12) + bandaritas(-10, 610, 230, 20, 10) +
            nipa_hut(470, 600, .9) + ground(600, PW, PH, '#bfe3a6') + flowers(80, 640, 5, .8) +
            heart(300, 300, 22) + heart(270, 340, 10, '#ff9fb5') + heart(334, 350, 12, '#ff9fb5') +
            couple(195, 410, 735, dict(right='hug', tilt=5), dict(left='hug', right='down', tilt=-6, outfit=dict(top='#ff4f6d', bottom='#f4ead7', kind='skirt', shoe='#c47a4a')))),
    'saigon': ('Pinoy Food', sky(PW, PH, '#ffd9a0', '#fff6e8') + bandaritas(-10, 610, 140, 26, 12) +
               f'<rect x="0" y="520" width="{PW}" height="{PH-520}" fill="#f1dfc2"/>' +
               couple(170, 430, 700, dict(right='hold', item_r='coffee'), dict(left='hold', item_l='halohalo', outfit=dict(top='#ffd23f'))) +
               table(300, 610, 300) + lechon(300, 596, .8) + rice_bowl(200, 606) + rice_bowl(400, 606)),
    'travel': ('Travel', sky(PW, PH, '#5ec8ff', '#d8f4ff') + sun(500, 170, 40) + sea(400, PW, 200) + banca(150, 470, .7) + sand(560, PW, PH) + palm(560, 640, 380, .75) +
               '<g transform="translate(110,230) rotate(-10)"><path d="M-40,0 H40 L60,-8 L40,8 H-40Z" fill="#fff"/><path d="M-6,0 L-26,-28 H-14 L14,0Z M-6,4 L-26,30 H-14 L14,4Z" fill="#e8eef5"/></g>' +
               couple(200, 410, 735, dict(right='hold', item_r='suitcase'), dict(left='hold', item_l='flag', right='wave', outfit=dict(top='#ffffff', bottom='#6f9bd1')))),
}

for k, (t, body) in posters.items():
    if want('p-' + k) or want('posters'):
        render(body + title(t, PW, 92, 64 if len(t) < 12 else 56), PW, PH, f'{OUT}/p-{k}.jpg')
        # crop: landscape window around the couple, no title
        render(body, PW, PH, f'{OUT}/c-{k}.jpg', vb=(0, 240, 600, 375), out_size=(420, 262))
