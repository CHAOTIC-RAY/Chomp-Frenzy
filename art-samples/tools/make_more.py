import os, math
from lib import *; from species import *; from scene import *; from render import render
OUT = os.path.abspath("..")
os.makedirs(f"{OUT}/backgrounds", exist_ok=True); os.makedirs(f"{OUT}/states", exist_ok=True); os.makedirs(f"{OUT}/growth", exist_ok=True)
jobs = []
def save(path, svg, w, h, png=True, tr=False, pngpath=None):
    open(path, "w").write(svg)
    if png: jobs.append((path, pngpath or path[:-4] + ".png", w, h, tr))
def place(body, x, y, s=1.0, flip=False, rot=0, shadowid=None):
    fl = -1 if flip else 1
    inner = f'<g filter="url(#{shadowid})">{body}</g>' if shadowid else body
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({fl*s},{s})">{inner}</g>'

# ---------------- backgrounds
for nm in ("lagoon", "reef", "deep"):
    d, o = background(nm, uid=f"{nm}_")
    save(f"{OUT}/backgrounds/bg-{nm}.svg", doc(640, 860, d, o), 640, 860)

# ---------------- mockup
d_bg, o_bg = background("reef", uid="mk_")
defs = d_bg + shadow("mk_sh")
body = o_bg
d, b = clown("mc_", "sub", tail_angle=8, mouth_kind="open", eye_kind="open"); defs += d
body += place(b, 330, 520, .56, shadowid="mk_sh")
d, b = clown("mj_", "juv", tail_angle=-10); defs += d
body += place(b, 130, 470, .30, shadowid="mk_sh")
d, b = moorish("mm_", tail_angle=6); defs += d
body += place(b, 150, 250, .3, flip=True, shadowid="mk_sh")
d, b = parrot("mp_", tail_angle=-8); defs += d
body += place(b, 470, 300, .38, flip=True, shadowid="mk_sh")
d, b = puffer("mu_", tail_angle=6); defs += d
body += place(b, 470, 700, .32, shadowid="mk_sh")
d, b = parrot("mq_", tail_angle=10); defs += d
body += place(b, 130, 690, .22, shadowid="mk_sh")
d, o = x_bubble("mx_", "x2", 200); defs += d
body += f'<g transform="translate(250,160) scale(.30)">{o}</g>'
d, o = x_bubble("mx3_", "x3", 200); defs += d
body += f'<g transform="translate(560,500) scale(.2)" opacity=".95">{o}</g>'
body += label_text("+50", 460, 238, 34) + label_text("+120", 150, 170, 34) + label_text("+25", 135, 640, 26) + label_text("+75", 470, 652, 28)
body += label_text("x2", 330, 394, 40, fill="#ffe14a")
body += bubble(380, 410, 9) + bubble(398, 392, 5) + bubble(360, 380, 4)
# HUD
body += f'<rect x="14" y="14" width="190" height="52" rx="26" fill="#06204a" fill-opacity=".55" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
body += label_text("1,280", 109, 52, 34)
body += f'<rect x="440" y="14" width="186" height="52" rx="26" fill="#06204a" fill-opacity=".55" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
body += f'<rect x="452" y="28" width="116" height="24" rx="12" fill="#ffffff" fill-opacity=".25"/><rect x="452" y="28" width="74" height="24" rx="12" fill="#6dff7a" stroke="{NAVY}" stroke-width="3"/>'
body += label_text("TIER 2", 595, 52, 18, anchor="end", sw=4)
save(f"{OUT}/mockup.svg", doc(640, 860, defs, body), 640, 860)
jobs[-1] = (f"{OUT}/mockup.svg", f"{OUT}/mockup.png", 640, 860, False)

# ---------------- growth stages
G = [("juv", "Tier 1 · Fry", "big head, huge eyes, round and cute", .98, 0), ("sub", "Tier 2 · Juvenile", "body stretches, eyes shrink, fins grow", .98, 0), ("adult", "Tier 3 · Adult", "long body, small eye ratio, long fins, bold bands", .96, 0)]
gdefs = lin("gbg", [(0, "#3fd7d0"), (1, "#0f8ec0")]) + shadow("g_sh")
gbody = '<rect width="1536" height="640" fill="url(#gbg)"/>'
for i, (st, ttl, sub, sc, dy) in enumerate(G):
    d, b = clown(f"g{i}_", st, tail_angle=6 - i * 4)
    save(f"{OUT}/growth/growth-{i+1}-{st}.svg", doc(512, 512, d + shadow(f"g{i}_sh"), f'<g transform="translate(256,256) scale({sc})"><g filter="url(#g{i}_sh)">{b}</g></g>'), 512, 512, tr=True)
    gdefs += d
    gbody += f'<g transform="translate({256+i*512},290) scale({sc})"><g filter="url(#g_sh)">{b}</g></g>'
    gbody += label_text(ttl, 256 + i * 512, 530, 38) + f'<text x="{256+i*512}" y="578" font-family="{FONT}" font-weight="700" font-size="22" text-anchor="middle" fill="#fff" fill-opacity=".92">{sub}</text>'
save(f"{OUT}/growth-stages.svg", doc(1536, 640, gdefs, gbody), 1536, 640)

# ---------------- states sheet
ST = [
 ("idle-1", "IDLE · swim A", "tail +16°", dict(tail_angle=16)),
 ("idle-2", "IDLE · swim B", "tail 0°", dict(tail_angle=0)),
 ("idle-3", "IDLE · swim C", "tail −16°", dict(tail_angle=-16)),
 ("eat", "EAT", "p.mouth > 0", dict(tail_angle=8, mouth_kind="open", eye_kind="wide")),
 ("chomp", "CHOMP", "after bite · puffed cheeks", dict(tail_angle=-4, puff=True, mouth_kind="closed", eye_kind="happy")),
 ("dash", "DASH", "p.dash > 0 (+invuln)", dict(tail_angle=-22, lid=True, mouth_kind="closed")),
 ("hurt", "HURT", "p.stung > 0", dict(tail_angle=10, eye_kind="squint", mouth_kind="ouch")),
 ("shocked", "SHOCKED", "jelly / shock hit", dict(tail_angle=0, eye_kind="wide", mouth_kind="o")),
 ("poisoned", "SICK", "p.sick > 0", dict(tail_angle=-6, eye_kind="swirl", mouth_kind="wavy")),
 ("happy", "LEVEL UP", "tier up / combo", dict(tail_angle=12, eye_kind="happy", mouth_kind="smile")),
 ("stunned", "STUNNED", "boss stun / dazed", dict(tail_angle=0, eye_kind="dizzy", mouth_kind="wavy")),
 ("dead", "KO", "p.dead > 0", dict(tail_angle=-8, eye_kind="x", mouth_kind="wavy")),
]
CW, CH = 400, 380
fdefs = ""
def state_cell(i, key, ttl, hook, kw):
    p = f"s{i}_"
    defs = shadow(f"{p}sh")
    defs += f'<filter id="{p}poison"><feColorMatrix type="matrix" values="0.55 0.35 0.1 0 -0.02  0.25 0.75 0.1 0 0.12  0.1 0.2 0.3 0 0  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}hurt"><feColorMatrix type="matrix" values="1 0.1 0.1 0 0.1  0 0.75 0 0 0  0 0 0.75 0 0  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}shock"><feColorMatrix type="matrix" values="1 0 0 0 0.1  0 1 0 0 0.1  0 0 0.95 0 0.02  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>'
    d, b = clown(p, "sub", **kw)
    defs += d
    cx, cy, sc = 210, 170, .72
    rot, sx, sy, dx, dy = 0, 1, 1, 0, 0
    pre, post, flt = "", "", None
    if key == "dash": rot, sx, sy, dx = -6, 1.1, .9, 40
    if key == "hurt": rot, dx, flt = 12, -8, f"{p}hurt"
    if key == "shocked": flt = f"{p}shock"
    if key == "poisoned": flt = f"{p}poison"; rot = 4
    if key == "happy": rot, sx, sy, dy = -10, 1.06, 1.06, -14
    if key == "stunned": rot, dy = 8, 6
    if key == "dead": rot, dy = 172, 14
    if key == "chomp": sx, sy = 1.03, 1.0
    if key == "eat": dx = -22
    # extras
    if key == "dash":
        for k, (yy, ln) in enumerate([(-70, 80), (-30, 110), (20, 95), (60, 75), (95, 60)]):
            x0 = 82 - k % 2 * 8
            pre += f'<line x1="{x0-ln}" y1="{cy+yy}" x2="{x0}" y2="{cy+yy}" stroke="#fff" stroke-width="{7 if k%2 else 9}" stroke-linecap="round" opacity="{.75-k*.05}"/>'
        pre += bubble(60, cy + 20, 8, .8) + bubble(30, cy - 40, 6, .8) + bubble(80, cy + 80, 5, .8)
    if key == "eat":
        pre += f'<g transform="translate(352,168) scale(-.3,.3)">' + clown(p + "pr_", "juv")[1].replace("</g>", "</g>") + '</g>'
        defs += clown(p + "pr_", "juv")[0]
        post += label_text("NOM!", 320, 80, 34, fill="#ffe14a")
    if key == "chomp":
        post += label_text("CHOMP!", 205, 60, 44, fill="#ffe14a")
        for (x, y, r) in [(335, 150, 7), (350, 175, 5), (325, 190, 6)]:
            post += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb84a" stroke="{NAVY}" stroke-width="3"/>'
    if key == "hurt":
        pts = []
        for k in range(16):
            r = 62 if k % 2 == 0 else 34
            t = k * math.pi / 8
            pts.append(f"{300+r*math.cos(t):.1f},{80+r*math.sin(t):.1f}")
        post += f'<polygon points="{" ".join(pts)}" fill="#fff36a" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
        post += label_text("OUCH", 300, 92, 30, fill="#ff4a3a")
    if key == "shocked":
        pts = []
        N = 34
        for k in range(N):
            t = k * 2 * math.pi / N
            rr = 1.0 if k % 2 == 0 else 1.13
            pts.append(f"{cx-30+rr*215*math.cos(t)*.9:.1f},{cy+rr*118*math.sin(t):.1f}")
        poly = " ".join(pts)
        pre += f'<polygon points="{poly}" fill="none" stroke="#ffd400" stroke-width="16" stroke-linejoin="round" opacity=".8" filter="url(#{p}glow)"/>'
        post += f'<polygon points="{poly}" fill="none" stroke="#fffbb0" stroke-width="5" stroke-linejoin="miter" stroke-linecap="round"/>'
        for (x, y, s_) in [(60, 60, 1), (350, 70, -1), (345, 290, 1)]:
            post += f'<path d="M{x},{y} l{14*s_},22 l-12,2 l16,30 l-6,-24 l12,-3 Z" fill="#fff36a" stroke="{NAVY}" stroke-width="3.5" stroke-linejoin="round"/>'
    if key == "poisoned":
        for (x, y, r) in [(300, 110, 14), (326, 70, 9), (280, 62, 7), (170, 70, 10), (200, 40, 6)]:
            post += f'<g><circle cx="{x}" cy="{y}" r="{r}" fill="#8bf05a" fill-opacity=".55" stroke="#d8ffb0" stroke-width="2.5"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.35:.1f}" r="{r*.28:.1f}" fill="#fff"/></g>'
        post += f'<path d="M318,216 q10,16 0,26 q-10,-10 0,-26 Z" fill="#7be04a" stroke="{NAVY}" stroke-width="3.5"/>'
        post += label_text("BLEH", 100, 52, 26, fill="#b6ff6a")
    if key == "happy":
        for (x, y, r, rt) in [(60, 110, 26, 0), (350, 120, 20, 20), (330, 270, 24, 0), (70, 250, 17, 10)]:
            post += sparkle(x, y, r, "#fff3a0", rt)
        post += label_text("LEVEL UP!", 205, 52, 40, fill="#ffe14a")
    if key == "stunned":
        for k in range(4):
            t = k * math.pi / 2 + .5
            post += star5(250 + 78 * math.cos(t), 55 + 18 * math.sin(t), 17 if math.sin(t) < 0 else 22)
        post += label_text("★ ★ ★", 205, 345, 1, fill="none", sw=0)
    if key == "dead":
        for (x, y, r) in [(320, 120, 10), (345, 80, 7), (300, 55, 6)]:
            post += bubble(x, y, r, .85)
    fl = f' filter="url(#{flt})"' if flt else ""
    fish = f'<g transform="translate({cx+dx},{cy+dy}) rotate({rot}) scale({sc*sx},{sc*sy})"><g filter="url(#{p}sh)"><g{fl}>{b}</g></g></g>'
    defs += f'<clipPath id="{p}cc"><rect x="6" y="6" width="{CW-12}" height="{CH-12}" rx="26"/></clipPath>'
    cell = (f'<rect x="6" y="6" width="{CW-12}" height="{CH-12}" rx="26" fill="#0a5f95" fill-opacity=".38" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>'
            + f'<g clip-path="url(#{p}cc)">' + pre + fish + post + '</g>'
            + label_text(ttl, CW / 2, CH - 46, 34, sw=7)
            + f'<text x="{CW/2}" y="{CH-18}" font-family="{FONT}" font-weight="700" font-size="19" text-anchor="middle" fill="#d4f6ff">{hook}</text>')
    return defs, cell
sdefs = lin("sbg", [(0, "#34d2d4"), (.5, "#139fcc"), (1, "#0b6aae")])
sbody = '<rect width="1600" height="1650" fill="url(#sbg)"/>'
sbody += label_text("CHOMP · player fish state sheet (anemonefish, tier 2)", 800, 84, 46, sw=10)
for i, (key, ttl, hook, kw) in enumerate(ST):
    defs, cell = state_cell(i, key, ttl, hook, kw)
    sdefs += defs
    x, y = (i % 4) * CW, 130 + (i // 4) * CH
    sbody += f'<g transform="translate({x},{y})">{cell}</g>'
    save(f"{OUT}/states/state-{i+1:02d}-{key}.svg", doc(CW, CH, defs + lin("sbg", [(0, "#34d2d4"), (1, "#0b6aae")]), f'<rect width="{CW}" height="{CH}" fill="url(#sbg)"/>' + cell), CW, CH)
save(f"{OUT}/states-sheet.svg", doc(1600, 1370, sdefs, sbody), 1600, 1370)
render(jobs)
