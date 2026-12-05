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

def crumbs(x, y, n=7):
    import random
    r = random.Random(int(x * 7 + y))
    o = ""
    for k in range(n):
        cx, cy = x + r.uniform(-26, 28), y + r.uniform(-34, 34)
        sz = r.uniform(4, 8)
        pts = " ".join(f"{cx+sz*math.cos(t+r.uniform(-.3,.3)):.1f},{cy+sz*math.sin(t+r.uniform(-.3,.3)):.1f}" for t in (0, 1.7, 3.3, 4.8))
        o += f'<polygon points="{pts}" fill="{r.choice(["#ffb84a","#ff8a3a","#ffd86a"])}" stroke="#7a2a08" stroke-width="2.2" stroke-linejoin="round"/>'
    return o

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
add(lambda: clown("mc_", "sub", tail_angle=8, mouth_kind="open", eye_kind="eager", mood="cute"), 345, 540, .62)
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
 ("eat", "EAT", "p.mouth > 0", dict(tail_angle=8, mouth_kind="open", eye_kind="eager", mood="cute")),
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
    if key == "eat": dx, sx, sy, rot = -42, 1.14, .9, -2
    dx += 24  # centre fish body (tail extends further than head)
    if key == "dash":
        for k, (yy, ln) in enumerate([(-70, 80), (-30, 110), (20, 95), (60, 75), (95, 60)]):
            x0 = 82 - k % 2 * 8
            pre += f'<line x1="{x0-ln}" y1="{cy+yy}" x2="{x0}" y2="{cy+yy}" stroke="#fff" stroke-width="{7 if k%2 else 9}" stroke-linecap="round" opacity="{.75-k*.05}"/>'
        pre += bubble(60, cy + 20, 8, .8) + bubble(30, cy - 40, 6, .8) + bubble(80, cy + 80, 5, .8)
    if key == "eat":
        pd, pb = clown(p + "pr_", "juv"); defs += pd
        pre += f'<g transform="translate(372,172) scale(-.22,.22)">{pb}</g>'
        post += label_text("NOM!", 320, 80, 34, fill="#ffe14a")
    if key == "chomp":
        post += label_text("CHOMP!", 205, 60, 44, fill="#ffe14a")
        post += crumbs(350, 175) + bubble(330, 120, 8) + bubble(352, 100, 5)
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

# ---------- eat-preview.png (clownfish + puffer: EAT / CHOMP / SWIM)
CWp, CHp = 500, 470
pdefs = lin("pbg", [(0, "#22ecd8"), (.45, "#12bcd2"), (1, "#0f6cb4")]) + shadow("pv_sh")
pbody = f'<rect width="1500" height="{CHp*2+90}" fill="url(#pbg)"/>' + label_text("EAT · CHOMP · SWIM  (mouth redesign)", 750, 62, 46, sw=10)
def pv(row, col, fn, label, sub, squash=False, extra="", dx=0):
    global pdefs, pbody
    d, b = fn(); pdefs += d
    x0, y0 = col * CWp, 90 + row * CHp
    sx, sy, rot = (1.14, .9, -2) if squash else (1, 1, 0)
    sc = 1.05 if row == 0 else 1.0
    pbody += f'<g transform="translate({x0},{y0})"><rect x="8" y="8" width="{CWp-16}" height="{CHp-16}" rx="28" fill="#0a5f95" fill-opacity=".3" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>'
    pbody += f'<g transform="translate({250+dx},{205}) rotate({rot}) scale({sc*sx},{sc*sy})"><g filter="url(#pv_sh)">{b}</g></g>{extra}'
    pbody += label_text(label, CWp / 2, CHp - 52, 36, sw=8) + f'<text x="{CWp/2}" y="{CHp-24}" font-family="{FONT}" font-weight="700" font-size="20" text-anchor="middle" fill="#d4f6ff">{sub}</text></g>'
pd, prey = clown("pp_", "juv"); pdefs += pd
pv(0, 0, lambda: clown("pa_", "sub", tail_angle=8, mouth_kind="open", eye_kind="eager", mood="cute"), "EAT", "mouth wide open · squash and stretch", True,
   f'<g transform="translate(470,215) scale(-.24,.24)">{prey}</g>' + label_text("NOM!", 420, 95, 36, fill="#ffe14a"), dx=5)
pv(0, 1, lambda: clown("pb_", "sub", tail_angle=-4, puff=True, mouth_kind="closed", eye_kind="happy"), "CHOMP", "cheeks bulging · crumbs and bubbles", False,
   crumbs(450, 215, 9) + bubble(425, 150, 9) + bubble(450, 120, 6) + bubble(405, 110, 5) + label_text("CHOMP!", 250, 75, 44, fill="#ffe14a"), dx=40)
pv(0, 2, lambda: clown("pc_", "sub", tail_angle=10), "SWIM", "reference-style mouth line", False, "", dx=40)
pv(1, 0, lambda: puffer("pd_", tail_angle=6, mouth_kind="open", eye_kind="eager", mood="angry"), "EAT", "mouth wide open · squash and stretch", True,
   f'<g transform="translate(468,225) scale(-.24,.24)">{prey}</g>' + label_text("NOM!", 410, 100, 36, fill="#ffe14a"), dx=-10)
pv(1, 1, lambda: puffer("pe_", tail_angle=-4, puff=True, mouth_kind="frown", eye_kind="happy"), "CHOMP", "cheeks bulging · crumbs and bubbles", False,
   crumbs(455, 235, 9) + bubble(430, 160, 9) + bubble(455, 130, 6) + label_text("CHOMP!", 250, 75, 44, fill="#ffe14a"))
pv(1, 2, lambda: puffer("pf_", tail_angle=8), "SWIM", "grumpy down-turned lips", False, "")
save(f"{OUT}/eat-preview.svg", doc(1500, CHp * 2 + 90, pdefs, pbody), 1500, CHp * 2 + 90)

# ---------- mouths.png (close-ups: reference crops vs ours)
mdefs, cells = "", []
def closeup(fn, nx, ny, zoom=1.9, w=360, h=300, tag="m"):
    d, b = fn()
    return d, f'<g transform="translate({w/2},{h/2}) scale({zoom}) translate({-nx},{-ny})">{b}</g>'
CU = [
 ("clown idle", lambda: clown("q1_", "sub"), 96, 0),
 ("moorish idol idle", lambda: idol("q2_"), 160, 10),
 ("puffer idle", lambda: puffer("q3_"), 92, 20),
 ("parrotfish idle", lambda: parrot("q4_"), 108, 0),
 ("clown EAT", lambda: clown("q5_", "sub", mouth_kind="open", eye_kind="eager", mood="cute"), 96, 0),
 ("puffer EAT", lambda: puffer("q6_", mouth_kind="open", eye_kind="eager"), 92, 20),
 ("clown CHOMP", lambda: clown("q7_", "sub", puff=True, mouth_kind="closed", eye_kind="happy"), 96, 0),
 ("puffer CHOMP", lambda: puffer("q8_", puff=True, mouth_kind="frown", eye_kind="happy"), 92, 20),
]
CWm, CHm = 360, 300
mbody = f'<rect width="{CWm*4}" height="{CHm*3+60}" fill="#12bcd2"/>'
for i, (ttl, fn, nx, ny) in enumerate(CU):
    d, g_ = closeup(fn, nx, ny)
    mdefs += d + f'<clipPath id="mcl{i}"><rect width="{CWm}" height="{CHm}"/></clipPath>'
    x0, y0 = (i % 4) * CWm, CHm + 60 * 0 + (i // 4) * CHm + 0
    mbody += f'<g transform="translate({x0},{y0})"><rect width="{CWm}" height="{CHm}" fill="url(#mbg)"/><g clip-path="url(#mcl{i})">{g_}</g>' + label_text(ttl, CWm / 2, CHm - 14, 24, sw=6) + '</g>'
mdefs += lin("mbg", [(0, "#22ecd8"), (1, "#0f7cc4")])
save(f"{OUT}/tools/_mouths_ours.svg", doc(CWm * 4, CHm * 3, mdefs, mbody), CWm * 4, CHm * 3, pngpath=f"{OUT}/tools/_mouths_ours.png")
render(jobs)
from PIL import Image, ImageDraw, ImageFont
ref = Image.open(f"{OUT}/reference.jpg").convert("RGB")
crops = [("ref: orange angelfish", (255, 100, 345, 190)), ("ref: angelfish", (425, 80, 515, 170)), ("ref: red puffer", (435, 235, 525, 325)), ("ref: green fish", (262, 350, 352, 440))]
mt = Image.new("RGB", (CWm * 4, CHm * 3), (18, 28, 48))
dr = ImageDraw.Draw(mt); fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
for i, (n, b) in enumerate(crops):
    r = ref.crop(b).resize((CWm, CHm), Image.LANCZOS)
    mt.paste(r, (i * CWm, 0)); dr.rectangle((i * CWm, CHm - 34, i * CWm + CWm, CHm), fill=(10, 20, 40)); dr.text((i * CWm + 8, CHm - 30), n, fill="white", font=fnt)
ours = Image.open(f"{OUT}/tools/_mouths_ours.png").convert("RGB")
mt.paste(ours.crop((0, CHm, CWm * 4, CHm * 3)), (0, CHm))
mt.save(f"{OUT}/mouths.png")
os.remove(f"{OUT}/tools/_mouths_ours.png"); os.remove(f"{OUT}/tools/_mouths_ours.svg")
print("done")
