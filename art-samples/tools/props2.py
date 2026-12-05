"""Pass-5 props: more coral types, Tridacna giant clams, urchins/shells, and the redrawn mermaid."""
import math, random
from gfish import make_pal, mixc, hls, cr
from fx import sticker, outlined, body_layers, lgrad, rgrad, common_defs, blush, pt as P
from props import _shaded
from special import pearl_g
from gfish import eye

def _poly_round(pts):
    return cr(pts + [pts[0]]) + " Z"

# ------------------------------------------------------------------ corals
def mushroom(p, col):
    pal = make_pal(col, col)
    defs = common_defs(p)
    path = "M-96,-6 C-100,-34 -54,-58 0,-58 C54,-58 100,-34 96,-6 C70,6 -70,6 -96,-6 Z"
    d4, s = _shaded(p, path, pal, 96, 58, spec=(-50, -46, 30, -54, 5))
    defs += d4
    ridges = "".join(f'<path d="M0,-30 Q{x*.5:.0f},{-44+abs(x)*.12:.0f} {x:.0f},{-8+abs(x)*.02:.0f}" fill="none" stroke="{pal["c3"]}" stroke-width="3" opacity=".55"/>' for x in range(-84, 90, 14))
    k = s.rfind(f'<path d="{path}" fill="none" stroke=')
    s = s[:k] + f'<g clip-path="url(#{p}clip)">{ridges}<ellipse cx="0" cy="-30" rx="14" ry="6" fill="{pal["c4"]}" opacity=".6"/></g>' + s[k:]
    return defs, sticker([(path, "")], 12) + s

def softcoral(p, col, frame=0):
    pal = make_pal(col, col)
    defs = common_defs(p)
    R = random.Random(5)
    sw = math.sin(frame * 1.3) * 10
    trunk = f"M-16,0 C-14,-40 -24,-70 {-10+sw*.3:.1f},-100 L{8+sw*.3:.1f},-100 C14,-70 12,-40 16,0 Z"
    blobs = []
    for k in range(16):
        a = -math.pi / 2 + R.uniform(-1.2, 1.2)
        rr = R.uniform(40, 110)
        x, y = math.cos(a) * rr * .9 + sw * (rr / 110), -60 + math.sin(a) * rr * .8 - 40
        blobs.append((x, y, R.uniform(18, 30)))
    sil = [(trunk, "")] + [(f"M{x-r:.1f},{y:.1f} a{r:.1f},{r:.1f} 0 1 0 {2*r:.1f},0 a{r:.1f},{r:.1f} 0 1 0 {-2*r:.1f},0 Z", "") for x, y, r in blobs]
    out = sticker(sil, 12)
    tp = make_pal(hls(col, dl=-.1), col)
    out += f'<path d="{trunk}" fill="{tp["c2"]}" stroke="{tp["ol"]}" stroke-width="4"/>'
    defs += rgrad(f"{p}bl", [(0, pal["c0"]), (.55, pal["c1"]), (1, pal["c3"])], .38, .32, .7)
    for x, y, r in sorted(blobs, key=lambda b: b[1]):
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#{p}bl)" stroke="{pal["ol"]}" stroke-width="3.5"/>'
        for j in range(5):
            aa = j * 1.26 + x
            out += f'<circle cx="{x+math.cos(aa)*r*.5:.1f}" cy="{y+math.sin(aa)*r*.5:.1f}" r="{r*.13:.1f}" fill="{pal["c0"]}" opacity=".85"/>'
        out += f'<ellipse cx="{x-r*.35:.1f}" cy="{y-r*.4:.1f}" rx="{r*.28:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".7"/>'
    return defs, out

def pillar(p, col):
    pal = make_pal(col, col)
    defs = common_defs(p)
    cols = ((-46, 130, 30), (-8, 190, 36), (34, 150, 32), (66, 90, 24))
    sil, body = [], ""
    for i, (x, h, w) in enumerate(cols):
        path = f"M{x-w/2},0 C{x-w/2-2},{-h*.5} {x-w/2},{-h+w*.4} {x},{-h} C{x+w/2},{-h+w*.4} {x+w/2+2},{-h*.5} {x+w/2},0 Z"
        sil.append((path, ""))
        d4, s = _shaded(f"{p}{i}", path, pal, w, h, spec=(x - w * .2, -h + 20, x - w * .2, -h * .4, 3))
        defs += d4 + common_defs(f"{p}{i}")
        fuzz = "".join(f'<circle cx="{x + math.sin(k*2.3)*w*.35:.1f}" cy="{-h + 12 + k*11:.1f}" r="2.6" fill="{pal["c0"]}" opacity=".8"/>' for k in range(int(h / 11) - 1))
        body += s + fuzz
    return defs, sticker(sil, 12) + body

def lettuce(p, col):
    pal = make_pal(col, col)
    defs = common_defs(p)
    sil, body = [], ""
    for i, (y0, w) in enumerate(((-20, 100), (-50, 84), (-80, 64), (-106, 40))):
        pts = []
        n = 14
        for k in range(n + 1):
            t = k / n
            x = -w + 2 * w * t
            pts.append((x, y0 - 18 * math.sin(t * math.pi) - 9 * math.sin(t * math.pi * 6 + i)))
        bot = [(w * .7, y0 + 16), (-w * .7, y0 + 16)]
        path = cr(pts) + f" L{P(bot[0])} L{P(bot[1])} Z"
        sil.append((path, ""))
        defs += lgrad(f"{p}l{i}", [(0, pal["c0"]), (.5, pal["c1"]), (1, pal["c3"])], 0, 0, 0, 1)
        body += f'<path d="{path}" fill="url(#{p}l{i})" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round"/>'
        body += f'<path d="{cr([(x, y + 5) for x, y in pts[1:-1]])}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>'
    return defs, sticker(sil, 12) + body

def urchin(p, col="#3a2a5a"):
    pal = make_pal(col, "#7a5aaa")
    defs = common_defs(p)
    out = ""
    for k in range(26):
        a = math.pi + k * math.pi / 25
        L = 46 + (k % 3) * 8
        out += f'<line x1="0" y1="-22" x2="{math.cos(a)*L:.1f}" y2="{-22+math.sin(a)*L:.1f}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
    for k in range(26):
        a = math.pi + k * math.pi / 25
        L = 46 + (k % 3) * 8
        out += f'<line x1="0" y1="-22" x2="{math.cos(a)*L:.1f}" y2="{-22+math.sin(a)*L:.1f}" stroke="{pal["c3"]}" stroke-width="3.5" stroke-linecap="round"/>'
    body = "M-30,0 C-32,-40 32,-40 30,0 Z"
    d4, s = _shaded(p, body, pal, 30, 30, spec=(-16, -22, 6, -28, 3))
    return defs + d4, out + sticker([(body, "")], 8) + s

def shell(p, kind=0, col="#ffb0a0"):
    pal = make_pal(col, col)
    defs = common_defs(p)
    if kind == 0:   # scallop
        path = "M0,0 L-34,-30 C-30,-54 30,-54 34,-30 Z"
        rib = "".join(f'<path d="M0,0 L{x},-44" stroke="{pal["c3"]}" stroke-width="3" opacity=".7"/>' for x in range(-28, 32, 8))
    else:           # conch
        path = "M-40,0 C-46,-20 -20,-40 10,-34 C30,-30 44,-16 40,-4 C30,2 -20,4 -40,0 Z"
        rib = "".join(f'<path d="M{x},-2 q4,-14 0,-28" fill="none" stroke="{pal["c3"]}" stroke-width="3" opacity=".6"/>' for x in range(-28, 34, 10))
    d4, s = _shaded(p, path, pal, 40, 40, spec=(-14, -30, 10, -36, 3))
    k = s.rfind(f'<path d="{path}" fill="none" stroke=')
    s = s[:k] + f'<g clip-path="url(#{p}clip)">{rib}</g>' + s[k:]
    return defs + d4, sticker([(path, "")], 8) + s

def pebble(p, col, seed=1):
    R = random.Random(seed)
    pal = make_pal(col, col)
    w, h = R.uniform(18, 34), R.uniform(10, 18)
    path = f"M{-w},0 C{-w},{-h*1.3:.1f} {w},{-h*1.3:.1f} {w},0 Z"
    return "", (f'<path d="{path}" fill="{pal["c1"]}" stroke="{pal["ol"]}" stroke-width="3"/>'
                f'<ellipse cx="{-w*.3:.1f}" cy="{-h*.6:.1f}" rx="{w*.3:.1f}" ry="{h*.2:.1f}" fill="#fff" opacity=".55"/>')

def anemone_fish(p, frame=0):
    """Anemone with a clownfish peeking out of the tentacles."""
    from props import anemone
    import roster
    d1, a = anemone(p + "a", frame, "#b05ae8", "#ffd6ff")
    d2, f, L = roster.build_species("maldives_anemone", f"swim{frame % 3}", p + "f")
    k = 60 / L
    dx = 22 * math.sin(frame * 1.7)
    return d1 + d2, a.replace("</g>", "</g>", 0) + f'<g transform="translate({dx:.1f} -92) scale({k:.3f})">{f}</g>'

# ------------------------------------------------------------------ Tridacna giant clam
MANTLES = {"blue": ("#1a6aff", "#5ad8ff", "#2a1a8a"), "purple": ("#8a3aff", "#ff7ae8", "#3a0a7a"), "teal": ("#0aa8a0", "#7affd8", "#0a4a6a")}

def tridacna(p, open_=0.0, has_pearl=False, mantle="blue"):
    m0, m1, m2 = MANTLES[mantle]
    defs = common_defs(p)
    sh = make_pal("#e8dcc8", "#fff4e0")
    defs += lgrad(f"{p}sg", [(0, "#fffaf0"), (.45, sh["c1"]), (1, sh["c3"])], 0, 0, 0, 1)
    defs += lgrad(f"{p}mg", [(0, m1), (.5, m0), (1, m2)], 0, 0, 1, 0)
    W = 96
    n = 6   # number of flutes (scallops)
    def scal_edge(y0, amp, up):
        pts = []
        for k in range(n * 4 + 1):
            t = k / (n * 4)
            x = -W + 2 * W * t
            y = y0 - (amp * abs(math.sin(t * math.pi * n)) if up else -amp * abs(math.sin(t * math.pi * n)))
            pts.append((x, y))
        return pts
    # lower valve: scalloped top edge, rounded bowl bottom
    gap = 6 + open_ * 30
    lt = scal_edge(0, 16, True)
    lower = cr(lt) + f" C{W+6},30 {W*.5:.0f},62 0,62 C{-W*.5:.0f},62 {-W-6},30 {-W},0 Z"
    # upper valve: scalloped bottom edge, domed top. Opening rotates it up around the back hinge.
    ut = list(reversed(scal_edge(0, 16, False)))
    upper = cr(ut) + f" C{-W-6},-30 {-W*.5:.0f},-66 0,-66 C{W*.5:.0f},-66 {W+6},-30 {W},0 Z"
    ang = -open_ * 34
    tr = f"translate(0 {-gap*.4:.1f}) rotate({ang:.1f} {-W} 0)"
    out = sticker([(lower, ""), (upper, tr)] + ([(f"M{-W},0 C{-W},{-gap*2} {W},{-gap*2} {W},0 Z", "")] if open_ > 0 else []), 13)
    # mantle (iridescent, spotted, wavy lip) visible in the opening
    if open_ > 0:
        mh = 18 + open_ * 34
        mp = []
        for k in range(29):
            t = k / 28
            x = -W * .96 + 2 * W * .96 * t
            mp.append((x, -mh * math.sin(t * math.pi) ** .5 - 6 * math.sin(t * math.pi * 9)))
        mpath = cr(mp) + f" L{W*.96:.0f},10 L{-W*.96:.0f},10 Z"
        out += f'<path d="{mpath}" fill="url(#{p}mg)" stroke="{m2}" stroke-width="4.5" stroke-linejoin="round"/>'
        R = random.Random(7)
        for _ in range(26):
            x = R.uniform(-W * .85, W * .85)
            y = R.uniform(-mh * .8 * math.sin((x / W + 1) / 2 * math.pi) ** .5, 4)
            out += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(2,4.5):.1f}" fill="{m1 if R.random()<.6 else "#fff"}" opacity=".85"/>'
        out += f'<path d="{cr([(x, y + 7) for x, y in mp[2:-2]])}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>'
        out += f'<path d="{cr([(x, y * .5 + 2) for x, y in mp[4:-4]])}" fill="none" stroke="{m2}" stroke-opacity=".45" stroke-width="3"/>'
        if has_pearl:
            out += f'<circle cx="0" cy="{-mh*.55:.1f}" r="30" fill="#fff8d0" opacity=".45" filter="url(#{p}b12)"/>' + pearl_g(p + "pl", 0, round(-mh * .55, 1), 21)
    # valves with flutes
    def flutes(top):
        s = ""
        for k in range(n):
            x0 = -W + (2 * W / n) * (k + .5)
            if top:
                s += f'<path d="M{x0:.0f},-2 Q{x0*.75:.0f},-34 {x0*.25:.0f},-62" fill="none" stroke="{sh["c3"]}" stroke-width="5" opacity=".55"/>'
                s += f'<path d="M{x0-6:.0f},-6 Q{x0*.75-6:.0f},-34 {x0*.25-4:.0f},-58" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>'
            else:
                s += f'<path d="M{x0:.0f},4 Q{x0*.75:.0f},34 {x0*.25:.0f},58" fill="none" stroke="{sh["c3"]}" stroke-width="5" opacity=".55"/>'
                s += f'<path d="M{x0-6:.0f},8 Q{x0*.75-6:.0f},30 {x0*.25-4:.0f},54" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>'
        return s
    out += f'<path d="{lower}" fill="url(#{p}sg)" stroke="{sh["ol"]}" stroke-width="5" stroke-linejoin="round"/>' + flutes(False)
    out += f'<ellipse cx="0" cy="44" rx="70" ry="12" fill="{sh["c4"]}" opacity=".2" filter="url(#{p}b7)"/>'
    # a thin band of mantle colour along the lower lip even when closed (like real Tridacna)
    out += f'<path d="{cr(lt)}" fill="none" stroke="{m0}" stroke-width="5" opacity=".9"/>'
    out += (f'<g transform="{tr}"><path d="{upper}" fill="url(#{p}sg)" stroke="{sh["ol"]}" stroke-width="5" stroke-linejoin="round"/>{flutes(True)}'
            f'<path d="{cr(ut)}" fill="none" stroke="{m0}" stroke-width="5" opacity=".9"/>'
            f'<path d="M-58,-44 Q-20,-64 26,-60" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/></g>')
    return defs, out

# ------------------------------------------------------------------ mermaid (original character "Marina")
def mermaid2(p, pose="swim", frame=0):
    """pose: swim (frame 0..2), wave, throw."""
    defs = common_defs(p)
    skin = make_pal("#ffcfa8", "#ffb48a")
    tailp = make_pal("#10b8a8", "#6af0ff")
    hair = make_pal("#ff5a8a", "#ffa0c0")
    ph = frame * 2.1
    sw = math.sin(ph) * 16
    # tail: long S-curve with a flowing two-lobed fluke
    tp_top = [(-6, 34), (-50, 44 + sw * .2), (-100, 46 + sw * .6), (-146, 34 + sw)]
    tp_bot = [(-150, 52 + sw), (-104, 74 + sw * .6), (-52, 82 + sw * .2), (4, 76)]
    tail = cr(tp_top + tp_bot + [(18, 58), (-6, 34)]) + " Z"
    fx0, fy0 = -146, 43 + sw
    fluke = (f"M{fx0},{fy0-8:.0f} C{fx0-30},{fy0-40:.0f} {fx0-70},{fy0-56:.0f} {fx0-96},{fy0-44:.0f} C{fx0-74},{fy0-24:.0f} {fx0-64},{fy0-8:.0f} {fx0-60},{fy0:.0f} "
             f"C{fx0-64},{fy0+8:.0f} {fx0-74},{fy0+26:.0f} {fx0-96},{fy0+46:.0f} C{fx0-70},{fy0+56:.0f} {fx0-30},{fy0+40:.0f} {fx0},{fy0+10:.0f} Z")
    torso = "M-8,46 C-22,10 -22,-22 -4,-42 C8,-54 30,-52 38,-36 C48,-14 42,20 30,50 Z"
    # arms per pose
    if pose == "wave":
        wv = math.sin(frame * 2.4) * 10
        arm = f"M26,-26 Q52,-50 {58+wv:.0f},-92 Q70,-96 72,-86 Q66,-50 36,-10 Z"
        hand = (64 + wv, -96)
    elif pose == "throw":
        arm = "M26,-26 Q66,-40 96,-58 Q104,-50 98,-44 Q70,-24 30,-6 Z"
        hand = (100, -54)
    else:
        arm = f"M24,-22 Q56,{-4+sw*.2:.0f} 70,{14+sw*.3:.0f} Q64,{24+sw*.3:.0f} 56,{20+sw*.3:.0f} Q42,{6:.0f} 14,-4 Z"
        hand = (68, 18 + sw * .3)
    head = "M-4,-62 a36,36 0 1 0 72,0 a36,36 0 1 0 -72,0 Z"
    # flowing hair: big swept mass streaming back with strands that move per frame
    hs = math.sin(ph + 1) * 14
    hair_p = (f"M-10,-64 C-12,-118 76,-120 70,-62 C68,-44 60,-38 56,-52 C46,-82 6,-86 2,-54 "
              f"C-10,-30 -40,{-14+hs*.3:.0f} -78,{-4+hs:.0f} C-104,{2+hs:.0f} -126,{-10+hs*1.3:.0f} -140,{-30+hs*1.4:.0f} "
              f"C-118,{-26+hs:.0f} -100,{-34+hs*.8:.0f} -90,{-46+hs*.6:.0f} C-110,{-48+hs:.0f} -124,{-62+hs*1.2:.0f} -128,{-80+hs*1.2:.0f} "
              f"C-96,{-64+hs*.6:.0f} -60,{-70+hs*.3:.0f} -40,-76 C-30,-72 -20,-68 -10,-64 Z")
    sil = [(tail, ""), (fluke, ""), (torso, ""), (arm, ""), (head, ""), (hair_p, "")]
    out = f'<ellipse cx="-30" cy="0" rx="190" ry="120" fill="#7af8ff" opacity=".16" filter="url(#{p}b18)"/>'
    out += sticker(sil, 15)
    # back hair layer
    out += f'<path d="{hair_p}" fill="{hair["c3"]}" stroke="{hair["ol"]}" stroke-width="4.5" stroke-linejoin="round" transform="translate(-8 6)"/>'
    # fluke: translucent gradient fin with rays
    defs += lgrad(f"{p}fk", [(0, tailp["c1"]), (.6, "#9afcff"), (1, "#e8ffff")], 1, 0, 0, 0)
    out += f'<path d="{fluke}" fill="url(#{p}fk)" stroke="{tailp["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>'
    for k in range(7):
        t = (k - 3) / 3
        out += f'<path d="M{fx0},{fy0+t*6:.0f} Q{fx0-40},{fy0+t*30:.0f} {fx0-88},{fy0+t*46:.0f}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>'
    # tail body with shimmering scale pattern
    d1, tl = body_layers(p + "t", tail, tailp, 110, 40, scales=True, speckle=False, spec=(-110, 40 + sw * .8, -30, 40, 4))
    defs += d1 + common_defs(p + "t")
    defs += (f'<pattern id="{p}sc" patternUnits="userSpaceOnUse" width="16" height="12">'
             f'<path d="M0,6 a8,6 0 0 0 16,0" fill="none" stroke="#c8fff8" stroke-opacity=".75" stroke-width="2"/>'
             f'<path d="M-8,0 a8,6 0 0 0 16,0 M8,0 a8,6 0 0 0 16,0" fill="none" stroke="#c8fff8" stroke-opacity=".75" stroke-width="2"/></pattern>')
    defs += lgrad(f"{p}shim", [(0, "#ff7ae8", .0), (.45, "#ff9af0", .45), (.55, "#7affff", .5), (1, "#7affff", 0)], 0, 0, 1, 1)
    out += outlined(p + "t", tail, "none", tailp, 4.5, 9, bot=[(-300, 300, 66)]) + tl
    out += f'<g clip-path="url(#{p}tclip)"><rect x="-200" y="0" width="240" height="120" fill="url(#{p}sc)" opacity=".7"/><rect x="-200" y="0" width="240" height="120" fill="url(#{p}shim)" transform="translate({frame*30-30} 0)"/></g>'
    out += f'<path d="M-10,40 Q4,52 20,48" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>'   # golden waist band
    # torso + shell top
    d2, ts = body_layers(p + "s", torso, skin, 40, 50, scales=False, speckle=False)
    defs += d2 + common_defs(p + "s")
    out += outlined(p + "s", torso, "none", skin, 4.5, 8, bot=[(-100, 100, 40)]) + ts
    for cx in (2, 26):
        out += (f'<path d="M{cx-14},-12 Q{cx},-30 {cx+14},-12 Q{cx},-2 {cx-14},-12 Z" fill="#c86ae0" stroke="#4a1a6a" stroke-width="3.5" stroke-linejoin="round"/>'
                f'<path d="M{cx-8},-14 Q{cx},-24 {cx+8},-14" fill="none" stroke="#f0b8ff" stroke-width="2.5"/>')
    # arm
    out += f'<path d="{arm}" fill="{skin["c1"]}" stroke="{skin["ol"]}" stroke-width="4" stroke-linejoin="round"/>'
    out += f'<circle cx="{hand[0]:.0f}" cy="{hand[1]:.0f}" r="9" fill="{skin["c1"]}" stroke="{skin["ol"]}" stroke-width="3.5"/>'
    # head + face
    d3, hsvg = body_layers(p + "h", head, skin, 36, 36, scales=False, speckle=False, spec=(46, -84, 18, -92, 4))
    defs += d3 + common_defs(p + "h")
    out += outlined(p + "h", head, "none", skin, 4.5, 6, bot=[(-100, 100, -30)]) + hsvg
    # front hair
    d4, hr = body_layers(p + "r", hair_p, hair, 70, 60, scales=False, speckle=False, spec=(44, -104, 4, -108, 4))
    defs += d4 + common_defs(p + "r")
    out += outlined(p + "r", hair_p, "none", hair, 4.5, 6, bot=[(-200, 200, 0)]) + hr
    for k in range(4):   # strand highlights
        out += f'<path d="M{20-k*16},{-96+k*4} Q{-30-k*20},{-70+hs*.4:.0f} {-80-k*12},{-40+hs*.9+k*6:.0f}" fill="none" stroke="{hair["c0"]}" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    happy = pose in ("wave", "throw")
    d5, e = eye(p, 46, -64, 12, skin, "happy" if pose == "throw" else "open", "plain", "#22b07a")
    defs += d5
    out += e
    out += f'<path d="M34,-80 q10,-6 22,-2" fill="none" stroke="{hair["c4"]}" stroke-width="3.5" stroke-linecap="round"/>'   # brow
    out += blush(p, 50, -46, 8, 5, "#ff5a7a", .65)
    if happy:
        out += f'<path d="M54,-44 q8,9 16,-1 q-8,4 -16,1 Z" fill="#c8304a" stroke="{skin["ol"]}" stroke-width="3" stroke-linejoin="round"/>'
    else:
        out += f'<path d="M56,-42 q6,5 12,-1" fill="none" stroke="{skin["ol"]}" stroke-width="3.5" stroke-linecap="round"/>'
    # starfish hair clip + pearl necklace
    pts = []
    for k in range(10):
        r = 12 if k % 2 == 0 else 5
        a = -math.pi / 2 + k * math.pi / 5
        pts.append((4 + math.cos(a) * r, -92 + math.sin(a) * r))
    out += f'<path d="{_poly_round(pts)}" fill="#ffb03a" stroke="#8a3a0a" stroke-width="3"/>'
    for k in range(5):
        out += f'<circle cx="{8+k*7}" cy="{-30+abs(k-2)*1.5:.1f}" r="3.2" fill="#fff" stroke="#8a7aaa" stroke-width="1.2"/>'
    if pose == "throw":
        out += pearl_g(p + "pl", round(hand[0] + 16), round(hand[1] - 10), 13)
    return defs, out

def mermaid3(p, pose="swim", frame=0):
    """Front-facing 3/4 mermaid: big expressive face, flowing hair, shimmering scaled tail. pose: swim(0..2) / wave(0..1) / throw."""
    defs = common_defs(p)
    skin = make_pal("#ffe2cc", "#ffd0b0")
    for k_, v_ in (("c0", "#fff6ee"), ("c1", "#ffe4d0"), ("c2", "#ffd2b6"), ("c3", "#f4b496"), ("c4", "#d88a70"), ("ol", "#8a3a2a")):
        skin[k_] = v_
    tailp = make_pal("#14bfae", "#7af6ff")
    hair = make_pal("#ff4f86", "#ff9ac0")
    ph = frame * 2.1
    sw = math.sin(ph) * 14
    hs = math.sin(ph + 1.2) * 12
    # ---- tail: S-curve from the waist down-left to the fluke
    spine = [(0, 34), (-26, 70), (-70, 88 + sw * .3), (-118, 80 + sw * .7), (-156, 62 + sw)]
    widths = [22, 24, 20, 14, 8]
    def offs(sign):
        pts = []
        for i, (x, y) in enumerate(spine):
            x0, y0 = spine[max(0, i - 1)]; x1, y1 = spine[min(len(spine) - 1, i + 1)]
            nx, ny = -(y1 - y0), (x1 - x0); L = math.hypot(nx, ny) or 1
            pts.append((x + nx / L * widths[i] * sign, y + ny / L * widths[i] * sign))
        return pts
    up, dn = offs(1), offs(-1)
    tail = cr(up) + " L" + P(dn[-1]) + cr(list(reversed(dn)), move=False) + " Z"
    fx0, fy0 = spine[-1]
    fluke = (f"M{fx0+4:.0f},{fy0-6:.0f} C{fx0-20:.0f},{fy0-44:.0f} {fx0-60:.0f},{fy0-62:.0f} {fx0-92:.0f},{fy0-56:.0f} C{fx0-72:.0f},{fy0-30:.0f} {fx0-62:.0f},{fy0-10:.0f} {fx0-58:.0f},{fy0:.0f} "
             f"C{fx0-60:.0f},{fy0+12:.0f} {fx0-64:.0f},{fy0+34:.0f} {fx0-80:.0f},{fy0+58:.0f} C{fx0-46:.0f},{fy0+56:.0f} {fx0-16:.0f},{fy0+36:.0f} {fx0+4:.0f},{fy0+8:.0f} Z")
    torso = "M-27,-40 C-32,-12 -22,16 -20,36 L20,36 C22,16 32,-12 27,-40 Q0,-50 -27,-40 Z"
    neck = "M-9,-52 L-9,-38 L9,-38 L9,-52 Z"
    hx, hy = 0, -88
    head = f"M{hx-37},{hy} C{hx-37},{hy-50} {hx+37},{hy-50} {hx+37},{hy} C{hx+37},{hy+30} {hx+18},{hy+44} {hx},{hy+44} C{hx-18},{hy+44} {hx-37},{hy+30} {hx-37},{hy} Z"
    # arms
    def limb(pts, w=8):
        a = cr(pts)
        return a, w
    if pose == "wave":
        wv = math.sin(frame * 2.6) * 12
        rarm = [(24, -36), (44, -60), (48 + wv * .4, -96)]
        rhand = (50 + wv, -106)
    elif pose == "throw":
        rarm = [(24, -36), (60, -52), (92, -66)]
        rhand = (100, -70)
    else:
        rarm = [(24, -36), (52, -22 + sw * .2), (76, -30 + sw * .3)]
        rhand = (84, -32 + sw * .3)
    larm = [(-24, -36), (-40, -8), (-34, 18)]
    lhand = (-32, 24)
    # hair: long back mass streaming left + front bangs and side locks
    back_hair = (f"M{hx+30},{hy-30} C{hx+10},{hy-60} {hx-50},{hy-60} {hx-52},{hy-10} "
                 f"C{hx-60},{hy+40} {hx-80},{hy+60+hs*.4:.0f} {hx-120},{hy+70+hs:.0f} C{hx-150},{hy+76+hs*1.2:.0f} {hx-176},{hy+60+hs*1.4:.0f} {hx-186},{hy+40+hs*1.5:.0f} "
                 f"C{hx-160},{hy+46+hs:.0f} {hx-140},{hy+40+hs*.8:.0f} {hx-130},{hy+30+hs*.6:.0f} C{hx-156},{hy+26+hs:.0f} {hx-176},{hy+6+hs*1.2:.0f} {hx-180},{hy-16+hs*1.2:.0f} "
                 f"C{hx-140},{hy-4+hs*.5:.0f} {hx-100},{hy-20:.0f} {hx-80},{hy-50} C{hx-60},{hy-80} {hx},{hy-80} {hx+30},{hy-30} Z")
    bangs = (f"M{hx-40},{hy+4} C{hx-46},{hy-52} {hx+44},{hy-58} {hx+40},{hy+2} C{hx+34},{hy-14} {hx+24},{hy-22} {hx+12},{hy-24} "
             f"C{hx+8},{hy-14} {hx-2},{hy-10} {hx-10},{hy-12} C{hx-14},{hy-20} {hx-18},{hy-26} {hx-22},{hy-28} C{hx-30},{hy-20} {hx-34},{hy-8} {hx-40},{hy+4} Z")
    lock_l = f"M{hx-38},{hy-6} C{hx-48},{hy+20} {hx-44},{hy+46} {hx-30},{hy+66} C{hx-30},{hy+40} {hx-28},{hy+18} {hx-30},{hy} Z"
    lock_r = f"M{hx+38},{hy-6} C{hx+46},{hy+18} {hx+44},{hy+40} {hx+34},{hy+56} C{hx+32},{hy+36} {hx+30},{hy+16} {hx+30},{hy} Z"
    arm_sil = [(f"{cr(rarm)}", ""), (f"{cr(larm)}", "")]
    sil = [(back_hair, ""), (tail, ""), (fluke, ""), (torso, ""), (neck, ""), (head, ""), (bangs, ""), (lock_l, ""), (lock_r, "")]
    out = f'<ellipse cx="-40" cy="-10" rx="200" ry="140" fill="#8af8ff" opacity=".14" filter="url(#{p}b18)"/>'
    out += sticker(sil, 15)
    # arm stickers (thick white strokes)
    for pts in (rarm, larm):
        out += f'<path d="{cr(pts)}" fill="none" stroke="#fff" stroke-width="31" stroke-linecap="round"/>'
    for hpt in (rhand, lhand):
        out += f'<circle cx="{hpt[0]:.0f}" cy="{hpt[1]:.0f}" r="17" fill="#fff"/>'
    # back hair
    d0, bh = body_layers(p + "bh", back_hair, hair, 110, 70, scales=False, speckle=False, spec=(-40, hy - 50, -110, hy + 10, 4))
    defs += d0 + common_defs(p + "bh")
    out += outlined(p + "bh", back_hair, "none", hair, 4.5, 8, bot=[(-400, 400, 0)]) + bh
    for k in range(5):
        out += f'<path d="M{hx-30-k*4},{hy-36+k*10} C{hx-80-k*6},{hy-10+k*8+hs*.3:.0f} {hx-120-k*8},{hy+20+k*6+hs*.8:.0f} {hx-160+k*6},{hy+28+k*6+hs*1.2:.0f}" fill="none" stroke="{hair["c3"]}" stroke-width="2.5" opacity=".55"/>'
    # fluke + tail with scales and shimmer
    defs += lgrad(f"{p}fk", [(0, tailp["c1"]), (.55, "#a8fcff"), (1, "#f0ffff")], 1, 0, 0, 0)
    out += f'<path d="{fluke}" fill="url(#{p}fk)" stroke="{tailp["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>'
    for k in range(7):
        t = (k - 3) / 3
        out += f'<path d="M{fx0:.0f},{fy0+t*6:.0f} Q{fx0-36:.0f},{fy0+t*30:.0f} {fx0-80:.0f},{fy0+t*52:.0f}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>'
    d1, tl = body_layers(p + "t", tail, tailp, 90, 40, scales=False, speckle=False, spec=(-110, 64 + sw * .6, -30, 62, 4), belly_glow=False)
    defs += d1 + common_defs(p + "t")
    defs += (f'<pattern id="{p}sc" patternUnits="userSpaceOnUse" width="14" height="11">'
             f'<path d="M0,5.5 a7,5.5 0 0 0 14,0" fill="none" stroke="#d8fffa" stroke-opacity=".8" stroke-width="1.8"/>'
             f'<path d="M-7,0 a7,5.5 0 0 0 14,0 M7,0 a7,5.5 0 0 0 14,0" fill="none" stroke="#d8fffa" stroke-opacity=".8" stroke-width="1.8"/></pattern>')
    defs += lgrad(f"{p}shim", [(0, "#ff8af0", 0), (.42, "#ff9af0", .5), (.58, "#8affff", .55), (1, "#8affff", 0)], 0, 0, 1, .4)
    out += outlined(p + "t", tail, "none", tailp, 4.5, 9, bot=[(-300, 300, 80)]) + tl
    out += f'<g clip-path="url(#{p}tclip)"><rect x="-200" y="20" width="240" height="120" fill="url(#{p}sc)" opacity=".75"/><rect x="-200" y="20" width="240" height="120" fill="url(#{p}shim)" transform="translate({frame*34-34} 0)" opacity=".8"/></g>'
    # torso, neck, shells, golden waist
    d2, ts = body_layers(p + "s", torso, skin, 30, 40, scales=False, speckle=False, belly_glow=False, spec=(-16, -30, -14, 10, 3))
    defs += d2 + common_defs(p + "s")
    out += f'<path d="{neck}" fill="{skin["c2"]}" stroke="{skin["ol"]}" stroke-width="4"/>'
    out += outlined(p + "s", torso, "none", skin, 4.5, 7, bot=[(-100, 100, 30)]) + ts
    out += f'<path d="M-21,34 Q0,44 21,34" fill="none" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/><path d="M-21,34 Q0,44 21,34" fill="none" stroke="#fff6b0" stroke-width="2"/>'
    for cx in (-12, 12):
        out += (f'<path d="M{cx-13},-14 Q{cx},-34 {cx+13},-14 Q{cx},-6 {cx-13},-14 Z" fill="#b65ae8" stroke="#4a1a6a" stroke-width="3.5" stroke-linejoin="round"/>'
                + "".join(f'<path d="M{cx},-12 L{cx+dx},-28" stroke="#e8b0ff" stroke-width="2"/>' for dx in (-8, 0, 8)))
    for k in range(7):
        out += f'<circle cx="{-15+k*5}" cy="{-37+abs(k-3)*1.6:.1f}" r="2.8" fill="#fff" stroke="#8a7aaa" stroke-width="1"/>'
    # arms
    for pts, hpt in ((larm, lhand), (rarm, rhand)):
        out += f'<path d="{cr(pts)}" fill="none" stroke="{skin["ol"]}" stroke-width="19" stroke-linecap="round"/>'
        out += f'<path d="{cr(pts)}" fill="none" stroke="{skin["c1"]}" stroke-width="12" stroke-linecap="round"/>'
        out += f'<path d="{cr([(x-2, y-2) for x, y in pts])}" fill="none" stroke="{skin["c0"]}" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
        out += f'<circle cx="{hpt[0]:.0f}" cy="{hpt[1]:.0f}" r="10" fill="{skin["c1"]}" stroke="{skin["ol"]}" stroke-width="3.5"/>'
    # head
    d3, hsvg = body_layers(p + "h", head, skin, 37, 44, scales=False, speckle=False, belly_glow=False, spec=(-20, hy - 30, 10, hy - 38, 3))
    defs += d3 + common_defs(p + "h")
    out += outlined(p + "h", head, "none", skin, 4.5, 6, bot=[(-100, 100, hy + 30)]) + hsvg
    # face
    happy = pose == "throw"
    for ex in (-14, 14):
        cx_, cy_ = hx + ex, hy + 2
        if happy:
            out += f'<path d="M{cx_-9},{cy_+2} Q{cx_},{cy_-10} {cx_+9},{cy_+2}" fill="none" stroke="#3a1a1a" stroke-width="4" stroke-linecap="round"/>'
        else:
            out += f'<ellipse cx="{cx_}" cy="{cy_}" rx="10" ry="12.5" fill="#fff" stroke="#5a2a2a" stroke-width="2"/>'
            out += f'<ellipse cx="{cx_+1}" cy="{cy_+1.5}" rx="7.5" ry="9.5" fill="#1aa878"/>'
            out += f'<ellipse cx="{cx_+1}" cy="{cy_+4}" rx="5.5" ry="5" fill="#7af0b8" opacity=".8"/>'
            out += f'<ellipse cx="{cx_+1}" cy="{cy_+1.5}" rx="4" ry="5" fill="#0a2a24"/>'
            out += f'<circle cx="{cx_-2.5}" cy="{cy_-3}" r="3" fill="#fff"/><circle cx="{cx_+3.5}" cy="{cy_+5}" r="1.5" fill="#fff"/>'
            out += f'<path d="M{cx_-11},{cy_-6} Q{cx_},{cy_-16} {cx_+11},{cy_-6}" fill="none" stroke="#2a1010" stroke-width="3.5" stroke-linecap="round"/>'
            out += f'<path d="M{cx_+(10 if ex>0 else -10)},{cy_-7} l{5 if ex>0 else -5},-4" stroke="#2a1010" stroke-width="2.5" stroke-linecap="round"/>'
        out += f'<path d="M{cx_-9},{cy_-18} q9,-5 18,0" fill="none" stroke="{hair["c4"]}" stroke-width="3" stroke-linecap="round"/>'
    out += blush(p, hx - 22, hy + 18, 8, 5, "#ff5a7a", .6) + blush(p + "b", hx + 22, hy + 18, 8, 5, "#ff5a7a", .6)
    out += f'<path d="M{hx-2},{hy+14} q2,3 4,0" fill="none" stroke="{skin["c4"]}" stroke-width="2.5" stroke-linecap="round"/>'
    if pose in ("wave", "throw"):
        out += f'<path d="M{hx-9},{hy+24} Q{hx},{hy+36} {hx+9},{hy+24} Q{hx},{hy+28} {hx-9},{hy+24} Z" fill="#c8304a" stroke="{skin["ol"]}" stroke-width="3" stroke-linejoin="round"/><path d="M{hx-4},{hy+30} q4,3 8,0" fill="#ff8aa0"/>'
    else:
        out += f'<path d="M{hx-8},{hy+25} Q{hx},{hy+32} {hx+8},{hy+25}" fill="none" stroke="{skin["ol"]}" stroke-width="3.5" stroke-linecap="round"/>'
    # front hair
    for k, path in enumerate((lock_l, lock_r, bangs)):
        dd, hh = body_layers(f"{p}f{k}", path, hair, 40, 40, scales=False, speckle=False, belly_glow=False, spec=((hx - 20, hy - 40, hx + 20, hy - 44, 4) if k == 2 else None))
        defs += dd + common_defs(f"{p}f{k}")
        out += outlined(f"{p}f{k}", path, "none", hair, 4, 5, bot=[(-100, 100, 0)]) + hh
    # starfish clip
    pts = []
    for k in range(10):
        r = 12 if k % 2 == 0 else 5
        a = -math.pi / 2 + k * math.pi / 5
        pts.append((hx + 26 + math.cos(a) * r, hy - 32 + math.sin(a) * r))
    out += f'<path d="{_poly_round(pts)}" fill="#ffb03a" stroke="#8a3a0a" stroke-width="3"/><circle cx="{hx+24}" cy="{hy-35}" r="2" fill="#fff"/>'
    if pose == "throw":
        out += pearl_g(p + "pl", round(rhand[0] + 14), round(rhand[1] - 12), 13)
    return defs, out
