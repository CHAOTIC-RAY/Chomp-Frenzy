import os, math
from lib import shadow, sparkle, star5, bubble, label_text, lin, NAVY, FONT
from fx import score_num, lgrad
from fish2 import clown, parrot, idol, puffer
from scene import doc
from scene2 import x_bubble2, background2
from render import render
OUT = os.path.abspath("..")
for d_ in ("backgrounds", "states", "growth"): os.makedirs(f"{OUT}/{d_}", exist_ok=True)
jobs = []
def save(path, svg, w, h, tr=False, pngpath=None):
    open(path, "w").write(svg); jobs.append((path, pngpath or path[:-4] + ".png", w, h, tr))
def place(body, x, y, s=1.0, flip=False, rot=0, sh=None):
    fl = -1 if flip else 1
    inner = f'<g filter="url(#{sh})">{body}</g>' if sh else body
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({fl*s},{s})">{inner}</g>'

# ---------- single fish
def fish_doc(name, fn, sc, dx=0, dy=0):
    d, b = fn()
    save(f"{OUT}/{name}.svg", doc(512, 512, d + shadow(f"{name}_sh"), f'<g transform="translate({256+dx},{256+dy}) scale({sc})"><g filter="url(#{name}_sh)">{b}</g></g>'), 512, 512, tr=True)
fish_doc("fish-clownfish", lambda: clown("c_", "sub"), 1.2, 40, 0)
fish_doc("fish-moorish-idol", lambda: idol("m_"), .78, -10, 40)
fish_doc("fish-porcupine-puffer", lambda: puffer("u_"), 1.05, 0, 0)
fish_doc("fish-parrotfish", lambda: parrot("p_"), 1.02, 30, 0)
for m in ("x2", "x3"):
    d, o = x_bubble2(f"x{m}_", m, 200)
    save(f"{OUT}/pickup-{m}-bubble.svg", doc(512, 512, d, f'<g transform="translate(256,256)">{o}</g>'), 512, 512, tr=True)
for nm in ("lagoon", "reef", "deep"):
    d, o = background2(nm, uid=f"{nm}_")
    save(f"{OUT}/backgrounds/bg-{nm}.svg", doc(640, 860, d, o), 640, 860)

# ---------- mockup
d_bg, o_bg = background2("reef", uid="mk_")
defs = d_bg + shadow("mk_sh"); body = o_bg
def add(fn, *a, **k):
    global defs, body
    d, b = fn(); defs += d
    body += place(b, *a, sh="mk_sh", **k)
# facing mix like the reference (many face left)
add(lambda: clown("mc_", "sub", tail_angle=8, mouth_kind="open", eye_kind="open"), 345, 540, .62)
add(lambda: clown("mj_", "juv", tail_angle=-10), 120, 470, .34, flip=True)
add(lambda: idol("mm_", tail_angle=6), 170, 250, .3, flip=True)
add(lambda: parrot("mp_", tail_angle=-8), 480, 300, .38, flip=True)
add(lambda: puffer("mu_", tail_angle=6), 470, 710, .32)
add(lambda: parrot("mq_", tail_angle=10), 135, 700, .24)
d, o = x_bubble2("mx_", "x2", 200); defs += d
body += f'<g transform="translate(250,150) scale(.30)">{o}</g>'
d, o = x_bubble2("mx3_", "x3", 200); defs += d
body += f'<g transform="translate(565,480) scale(.2)">{o}</g>'
body += score_num("540", 560, 650, 26) + score_num("201", 232, 232, 24) + score_num("98", 540, 240, 24) + score_num("30", 180, 640, 22) + score_num("12", 172, 414, 22)
body += score_num("+120", 345, 400, 34)
body += bubble(405, 440, 9) + bubble(425, 420, 5) + bubble(388, 408, 4)
body += '<rect x="14" y="14" width="190" height="52" rx="26" fill="#06204a" fill-opacity=".5" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>' + label_text("1,280", 109, 52, 34)
body += '<rect x="440" y="14" width="186" height="52" rx="26" fill="#06204a" fill-opacity=".5" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
body += f'<rect x="452" y="28" width="116" height="24" rx="12" fill="#fff" fill-opacity=".25"/><rect x="452" y="28" width="74" height="24" rx="12" fill="#6dff7a" stroke="{NAVY}" stroke-width="3"/>' + label_text("TIER 2", 595, 52, 18, anchor="end", sw=4)
save(f"{OUT}/mockup.svg", doc(640, 860, defs, body), 640, 860)

# ---------- growth stages
G = [("juv", "Tier 1 · Fry", "big head, huge eyes, round and cute", 1.0), ("sub", "Tier 2 · Juvenile", "body stretches, eyes shrink, fins grow", 1.0), ("adult", "Tier 3 · Adult", "long body, small eye ratio, long fins, bold bands", .94)]
EXT = {"juv": (100, 52), "sub": (128, 74), "adult": (156, 104)}
gdefs = lin("gbg", [(0, "#3fd7d0"), (1, "#0f8ec0")]) + shadow("g_sh")
gbody = '<rect width="1536" height="640" fill="url(#gbg)"/>'
for i, (st, ttl, sub, sc) in enumerate(G):
    a, tl = EXT[st]
    off = ((.83 * a + tl) - a) / 2 * sc
    d, b = clown(f"g{i}_", st, tail_angle=6 - i * 4)
    save(f"{OUT}/growth/growth-{i+1}-{st}.svg", doc(512, 512, d + shadow(f"g{i}_sh"), f'<g transform="translate({256+off},256) scale({sc})"><g filter="url(#g{i}_sh)">{b}</g></g>'), 512, 512, tr=True)
    gdefs += d
    gbody += f'<g transform="translate({256+i*512+off},290) scale({sc})"><g filter="url(#g_sh)">{b}</g></g>'
    gbody += label_text(ttl, 256 + i * 512, 530, 38) + f'<text x="{256+i*512}" y="578" font-family="{FONT}" font-weight="700" font-size="22" text-anchor="middle" fill="#fff" fill-opacity=".92">{sub}</text>'
save(f"{OUT}/growth-stages.svg", doc(1536, 640, gdefs, gbody), 1536, 640)

# ---------- states sheet
ST = [
 ("idle-1", "IDLE · swim A", "tail +16°", dict(tail_angle=16)),
 ("idle-2", "IDLE · swim B", "tail 0°", dict(tail_angle=0)),
 ("idle-3", "IDLE · swim C", "tail −16°", dict(tail_angle=-16)),
 ("eat", "EAT", "p.mouth > 0", dict(tail_angle=8, mouth_kind="open", eye_kind="wide", mood="cute")),
 ("chomp", "CHOMP", "after bite · puffed cheeks", dict(tail_angle=-4, puff=True, mouth_kind="closed", eye_kind="happy")),
 ("dash", "DASH", "p.dash > 0 (+invuln)", dict(tail_angle=-22, mood="angry", mouth_kind="closed")),
 ("hurt", "HURT", "p.stung > 0", dict(tail_angle=10, eye_kind="squint", mouth_kind="ouch")),
 ("shocked", "SHOCKED", "jelly / shock hit", dict(tail_angle=0, eye_kind="wide", mouth_kind="o", mood="cute")),
 ("poisoned", "SICK", "p.sick > 0", dict(tail_angle=-6, eye_kind="swirl", mouth_kind="wavy")),
 ("happy", "LEVEL UP", "tier up / combo", dict(tail_angle=12, eye_kind="happy", mouth_kind="smile")),
 ("stunned", "STUNNED", "boss stun / dazed", dict(tail_angle=0, eye_kind="dizzy", mouth_kind="wavy")),
 ("dead", "KO", "p.dead > 0", dict(tail_angle=-8, eye_kind="x", mouth_kind="wavy")),
]
CW, CH = 400, 380
def state_cell(i, key, ttl, hook, kw):
    p = f"s{i}_"
    defs = shadow(f"{p}sh")
    defs += f'<filter id="{p}poison"><feColorMatrix type="matrix" values="0.55 0.35 0.1 0 -0.02  0.25 0.75 0.1 0 0.12  0.1 0.2 0.3 0 0  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}hurt"><feColorMatrix type="matrix" values="1 0.1 0.1 0 0.1  0 0.75 0 0 0  0 0 0.75 0 0  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}shock"><feColorMatrix type="matrix" values="1 0 0 0 0.1  0 1 0 0 0.1  0 0 0.95 0 0.02  0 0 0 1 0"/></filter>'
    defs += f'<filter id="{p}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>'
    d, b = clown(p, "sub", **kw); defs += d
    cx, cy, sc = 205, 168, .74
    rot, sx, sy, dx, dy = 0, 1, 1, 0, 0
    pre = post = ""; flt = None
    if key == "dash": rot, sx, sy, dx = -6, 1.1, .9, 38
    if key == "hurt": rot, dx, flt = 12, -8, f"{p}hurt"
    if key == "shocked": flt = f"{p}shock"
    if key == "poisoned": flt = f"{p}poison"; rot = 4
    if key == "happy": rot, sx, sy, dy = -10, 1.06, 1.06, -14
    if key == "stunned": rot, dy = 8, 6
    if key == "dead": rot, dy = 172, 14
    if key == "chomp": sx = 1.03
    if key == "eat": dx = -22
    dx += 24  # centre fish body (tail extends further than head)
    if key == "dash":
        for k, (yy, ln) in enumerate([(-70, 80), (-30, 110), (20, 95), (60, 75), (95, 60)]):
            x0 = 82 - k % 2 * 8
            pre += f'<line x1="{x0-ln}" y1="{cy+yy}" x2="{x0}" y2="{cy+yy}" stroke="#fff" stroke-width="{7 if k%2 else 9}" stroke-linecap="round" opacity="{.75-k*.05}"/>'
        pre += bubble(60, cy + 20, 8, .8) + bubble(30, cy - 40, 6, .8) + bubble(80, cy + 80, 5, .8)
    if key == "eat":
        pd, pb = clown(p + "pr_", "juv"); defs += pd
        pre += f'<g transform="translate(360,170) scale(-.26,.26)">{pb}</g>'
        post += label_text("NOM!", 320, 80, 34, fill="#ffe14a")
    if key == "chomp":
        post += label_text("CHOMP!", 205, 60, 44, fill="#ffe14a")
        for (x, y, r) in [(345, 150, 7), (360, 175, 5), (335, 192, 6)]:
            post += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb84a" stroke="{NAVY}" stroke-width="3"/>'
    if key == "hurt":
        pts = []
        for k in range(16):
            r = 62 if k % 2 == 0 else 34; t = k * math.pi / 8
            pts.append(f"{300+r*math.cos(t):.1f},{80+r*math.sin(t):.1f}")
        post += f'<polygon points="{" ".join(pts)}" fill="#fff36a" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>' + label_text("OUCH", 300, 92, 30, fill="#ff4a3a")
    if key == "shocked":
        pts = []; N = 34
        for k in range(N):
            t = k * 2 * math.pi / N; rr = 1.0 if k % 2 == 0 else 1.13
            pts.append(f"{cx-6+rr*215*math.cos(t)*.9:.1f},{cy+rr*118*math.sin(t):.1f}")
        poly = " ".join(pts)
        pre += f'<polygon points="{poly}" fill="none" stroke="#ffd400" stroke-width="16" stroke-linejoin="round" opacity=".8" filter="url(#{p}glow)"/>'
        post += f'<polygon points="{poly}" fill="none" stroke="#fffbb0" stroke-width="5" stroke-linejoin="miter" stroke-linecap="round"/>'
        for (x, y, s_) in [(60, 60, 1), (350, 70, -1), (345, 290, 1)]:
            post += f'<path d="M{x},{y} l{14*s_},22 l-12,2 l16,30 l-6,-24 l12,-3 Z" fill="#fff36a" stroke="{NAVY}" stroke-width="3.5" stroke-linejoin="round"/>'
    if key == "poisoned":
        for (x, y, r) in [(300, 110, 14), (326, 70, 9), (280, 62, 7), (170, 70, 10), (200, 40, 6)]:
            post += f'<g><circle cx="{x}" cy="{y}" r="{r}" fill="#8bf05a" fill-opacity=".55" stroke="#d8ffb0" stroke-width="2.5"/><circle cx="{x-r*.35:.1f}" cy="{y-r*.35:.1f}" r="{r*.28:.1f}" fill="#fff"/></g>'
        post += f'<path d="M332,218 q10,16 0,26 q-10,-10 0,-26 Z" fill="#7be04a" stroke="{NAVY}" stroke-width="3.5"/>' + label_text("BLEH", 100, 52, 26, fill="#b6ff6a")
    if key == "happy":
        for (x, y, r, rt) in [(60, 110, 26, 0), (350, 120, 20, 20), (330, 270, 24, 0), (70, 250, 17, 10)]:
            post += sparkle(x, y, r, "#fff3a0", rt)
        post += label_text("LEVEL UP!", 205, 52, 40, fill="#ffe14a")
    if key == "stunned":
        for k in range(4):
            t = k * math.pi / 2 + .5
            post += star5(260 + 78 * math.cos(t), 55 + 18 * math.sin(t), 17 if math.sin(t) < 0 else 22)
    if key == "dead":
        for (x, y, r) in [(330, 120, 10), (355, 80, 7), (310, 55, 6)]:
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
sbody = '<rect width="1600" height="1370" fill="url(#sbg)"/>' + label_text("CHOMP · player fish state sheet (anemonefish, tier 2)", 800, 84, 46, sw=10)
for i, (key, ttl, hook, kw) in enumerate(ST):
    defs, cell = state_cell(i, key, ttl, hook, kw)
    sdefs += defs
    sbody += f'<g transform="translate({(i%4)*CW},{130+(i//4)*CH})">{cell}</g>'
    save(f"{OUT}/states/state-{i+1:02d}-{key}.svg", doc(CW, CH, defs + lin("sbg", [(0, "#34d2d4"), (1, "#0b6aae")]), f'<rect width="{CW}" height="{CH}" fill="url(#sbg)"/>' + cell), CW, CH)
save(f"{OUT}/states-sheet.svg", doc(1600, 1370, sdefs, sbody), 1600, 1370)
render(jobs)
print("rendered", len(jobs))
