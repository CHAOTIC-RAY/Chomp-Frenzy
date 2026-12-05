"""Non-fish sprites in the pass-4 style: rays, turtle, mermaid, jelly, mine, clam, pearl, pickups, shroom, starfish."""
import math
from gfish import make_pal, contour, cavity_svg, lips_svg, mouth_inside, eye, mixc, hls, cr, A
from fx import sticker, outlined, body_layers, lgrad, rgrad, common_defs, blush, fin, pt as P
from scene2 import x_bubble2

OL = "#123055"

# ------------------------------------------------------------------ ray (seen from above, swimming right)
def ray(p, pal, frame=0, mouth="closed", manta=False, spots=None, eye_kind="open", mood="plain"):
    a = 120.0
    flap = [1.0, .72, .42][frame + 1] if isinstance(frame, int) else 1.0
    span = 150 * flap
    tipx = -10 if manta else 0
    defs = common_defs(p)
    nose = (a * .95, 0)
    wt = (tipx - 20, -span)
    wb = (tipx - 20, span)
    tail0 = (-a * .55, 0)
    # outline points (top half then bottom half) -> smooth path with a mouth at the nose
    topp = [tail0, (-a * .45, -18), (-a * .2, -span * .55), wt, (a * .05, -span * .75), (a * .45, -span * .3), (a * .78, -24), nose]
    botp = [(x, -y) for x, y in topp]
    if manta:
        topp = topp[:-1] + [(a * .82, -30), (a * 1.02, -26), (a * .9, -8)]
        botp = [(x, -y) for x, y in topp]
    S = {"a": a, "b": 60}
    geo = {"tip": topp[-1]}
    if mouth == "open":
        Ut, Lt = (topp[-1][0], -22), (botp[-1][0], 22)
        t = 9
        Ui, Li = (Ut[0] - 4, Ut[1] + t), (Lt[0] - 4, Lt[1] - t)
        T = (a * .62, 0)
        topp = topp[:-1] + [Ut]
        botp = botp[:-1] + [Lt]
        inner = f" Q{Ut[0]+8:.1f},{Ut[1]+4:.1f} {P(Ui)} Q{T[0]:.1f},{Ui[1]:.1f} {P(T)} Q{T[0]:.1f},{Li[1]:.1f} {P(Li)} Q{Lt[0]+8:.1f},{Lt[1]-4:.1f} {P(Lt)}"
        body = cr(topp) + inner + cr(list(reversed(botp)), move=False) + " Z"
        cav = f"M{P(Ut)} L{P(Ui)} Q{T[0]:.1f},{Ui[1]:.1f} {P(T)} Q{T[0]:.1f},{Li[1]:.1f} {P(Li)} L{P(Lt)} C{Lt[0]+14:.1f},{Lt[1]:.1f} {Ut[0]+14:.1f},{Ut[1]:.1f} {P(Ut)} Z"
        geo.update(Ut=Ut, Lt=Lt, Ui=Ui, Li=Li, T=T, t=t, tl=0)
    else:
        body = cr(topp + list(reversed(botp))[1:]) + " Z"
        cav = None
    tail = f"M{-a*.5:.1f},-6 Q{-a*1.3:.1f},{-6+10*(frame or 0):.1f} {-a*2.1:.1f},{14*(frame or 0):.1f} Q{-a*1.3:.1f},{8+10*(frame or 0):.1f} {-a*.5:.1f},6 Z"
    sil = [(body, ""), (tail, "")] + ([(cav, "")] if cav else [])
    out = sticker(sil, 15)
    out += f'<path d="{tail}" fill="{pal["c3"]}" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round"/>'
    if cav:
        d_, cs = cavity_svg(p, {"teeth": 0}, pal, geo, cav); defs += d_; out += cs
    d4, layers = body_layers(p, body, pal, a, 90, scales=False, speckle=False, spec=(a * .5, -40, -a * .1, -span * .5, 6))
    defs += d4
    pat = ""
    for (x, y, r) in (spots or []):
        pat += f'<circle cx="{x}" cy="{y*flap:.1f}" r="{r}" fill="#ffffff" opacity=".9"/>'
    if manta:
        pat += f'<path d="M{a*.4:.1f},{-span*.15:.1f} Q{a*.1:.1f},{-span*.45:.1f} {-a*.1:.1f},{-span*.5:.1f} Q{a*.15:.1f},{-span*.25:.1f} {a*.3:.1f},-6 Z" fill="#e8f2f8" opacity=".85"/>'
        pat += f'<path d="M{a*.4:.1f},{span*.15:.1f} Q{a*.1:.1f},{span*.45:.1f} {-a*.1:.1f},{span*.5:.1f} Q{a*.15:.1f},{span*.25:.1f} {a*.3:.1f},6 Z" fill="#e8f2f8" opacity=".85"/>'
    layers = layers.replace(f'<path d="{body}" fill="url(#{p}vol)"/>', f'<path d="{body}" fill="url(#{p}vol)"/>{pat}', 1)
    out += outlined(p, body, "none", pal, 5, 10, bot=[(-400, 400, 30)]) + layers
    if cav:
        out += f'<g clip-path="url(#{p}clip)">{lips_svg(p, S, pal, geo)}</g>'
    else:
        out += f'<path d="M{a*.86:.1f},-10 Q{a*.8:.1f},0 {a*.86:.1f},10" fill="none" stroke="{pal["ol"]}" stroke-width="4" stroke-linecap="round"/>'
    out += f'<path d="{body}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    for sy in (-1, 1):
        d6, e = eye(p + ("t" if sy < 0 else "b"), a * .62, 24 * sy, 15, pal, eye_kind, mood, "#2f8bff")
        defs += d6; out += e
    return defs, out

# ------------------------------------------------------------------ turtle (side view; head uses the fish contour so the mouth is integrated)
def turtle(p, pal, frame=0, mouth="closed", eye_kind="open", mood="plain", shell="#8a6a2a"):
    defs = common_defs(p)
    f = frame if isinstance(frame, int) else 0
    spal = make_pal(shell, shell)
    head_S = {"a": 46, "b": 30, "c": -.2, "kf": .7, "kfb": .6, "kb": .3, "pt": .7, "ny": .25, "tail": "none", "dorsal": "none"}
    C = contour(head_S, mouth)
    hx, hy = 120, -8
    out_sil = []
    # flippers
    fl_front = f"M40,20 Q90,{60+f*20} 70,{110+f*25} Q40,{90+f*10} 10,30 Z"
    fl_back = f"M-80,30 Q-110,{55-f*12} -130,{70-f*15} Q-100,{75-f*5} -60,40 Z"
    shell_p = "M-120,30 C-120,-60 -40,-92 20,-92 C90,-92 125,-40 125,30 Z"
    plast = "M-118,28 Q0,62 122,28 Z"
    out_sil = [(fl_front, ""), (fl_back, ""), (shell_p, ""), (plast, ""), (C["body"], f"translate({hx} {hy})")] + [(q, f"translate({hx} {hy})") for q in C["sil"][1:]]
    out = sticker(out_sil, 15)
    for fp in (fl_back, fl_front):
        out += f'<path d="{fp}" fill="{pal["c2"]}" stroke="{pal["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>'
    # head
    hp = p + "h"
    hd = ""
    if C["cavity"]:
        d_, cs = cavity_svg(hp, {}, pal, C["geo"], C["cavity"]); defs += d_; hd += cs
    d4, layers = body_layers(hp, C["body"], pal, 46, 30, scales=False, speckle=False)
    defs += d4 + common_defs(hp)
    hd += outlined(hp, C["body"], "none", pal, 4.5, 8, bot=[(-200, 200, 10)]) + layers
    hd += f'<g clip-path="url(#{hp}clip)">' + (lips_svg(hp, head_S, pal, C["geo"]) if C["cavity"] else mouth_inside(hp, dict(head_S, ms=.8), pal, mouth, C["geo"])) + '</g>'
    hd += f'<path d="{C["body"]}" fill="none" stroke="{pal["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>'
    d6, e = eye(hp, 14, -8, 12, pal, eye_kind, mood, "#3a2a10")
    defs += d6
    out += f'<g transform="translate({hx} {hy})">{hd}{e}</g>'
    # shell with scutes
    d5, sl = body_layers(p, shell_p, spal, 120, 90, scales=False, speckle=False, spec=(40, -70, -40, -78, 8))
    defs += d5
    sc = ""
    for (x, y, rx, ry) in ((-60, -30, 34, 28), (0, -48, 34, 30), (60, -30, 32, 26), (-30, 5, 26, 18), (32, 5, 26, 18)):
        sc += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{spal["c1"]}" stroke="{spal["ol"]}" stroke-width="3.5" opacity=".9"/>'
    sl = sl.replace(f'<path d="{shell_p}" fill="url(#{p}vol)"/>', f'<path d="{shell_p}" fill="url(#{p}vol)"/>{sc}', 1)
    out += outlined(p, shell_p, "none", spal, 5, 10, bot=[(-200, 200, 0)]) + sl
    out += f'<path d="{plast}" fill="{mixc(pal["c1"], "#fff4c0", .5)}" stroke="{pal["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>'
    return defs, out

# ------------------------------------------------------------------ mermaid (original design: teal tail, coral hair, shell bandeau)
def mermaid(p, frame=0, throw=False):
    defs = common_defs(p)
    f = frame if isinstance(frame, int) else 0
    skin = make_pal("#ffc9a0", "#ffb080")
    tailp = make_pal("#1fc8b4", "#7af0e0")
    hair = make_pal("#ff6a5a", "#ff9a7a")
    sw = f * 14
    tail = (f"M-10,40 C-40,60 -90,{60+sw*.4} -130,{40+sw} C-150,{30+sw} -160,{20+sw} -175,{10+sw} "
            f"C-168,{36+sw} -170,{60+sw} -180,{80+sw} C-150,{70+sw} -135,{62+sw} -125,{56+sw} "
            f"C-90,{90+sw*.4} -30,95 10,80 C30,70 30,50 -10,40 Z")
    torso = "M-8,48 C-20,10 -22,-20 -6,-40 C6,-52 26,-50 34,-36 C44,-16 40,20 30,52 Z"
    arm_y = -50 if throw else 6
    arm = f"M24,-24 Q60,{arm_y*0.5-10:.0f} 74,{arm_y:.0f} Q66,{arm_y+12:.0f} 58,{arm_y+8:.0f} Q46,{arm_y*0.3:.0f} 16,-6 Z"
    head = "M-6,-58 a34,34 0 1 0 68,0 a34,34 0 1 0 -68,0 Z"
    hair_p = f"M-12,-60 C-14,-110 70,-112 66,-58 C64,-40 56,-36 52,-50 C40,-80 0,-84 -2,-50 C-20,-20 -50,{-6+sw*.3:.0f} -70,{10+sw*.4:.0f} C-46,-20 -30,-36 -12,-60 Z"
    sil = [(tail, ""), (torso, ""), (arm, ""), (head, ""), (hair_p, "")]
    out = sticker(sil, 15)
    out += f'<path d="{hair_p}" fill="{hair["c3"]}" stroke="{hair["ol"]}" stroke-width="4.5" stroke-linejoin="round" transform="translate(-6 4)"/>'
    d1, tl = body_layers(p + "t", tail, tailp, 120, 60, scales=True, speckle=False)
    defs += d1 + common_defs(p + "t")
    out += outlined(p + "t", tail, "none", tailp, 4.5, 9, bot=[(-300, 300, 70)]) + tl
    # tail fluke fin tips
    out += f'<path d="M-150,{20+sw} q-12,-8 -25,-10 M-160,{62+sw} q-12,10 -20,18" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>'
    d2, ts = body_layers(p + "s", torso, skin, 40, 50, scales=False, speckle=False)
    defs += d2 + common_defs(p + "s")
    out += outlined(p + "s", torso, "none", skin, 4.5, 8, bot=[(-100, 100, 40)]) + ts
    out += f'<path d="M-12,-18 Q4,-30 14,-16 Q22,-30 38,-18 Q34,0 12,-2 Q-8,0 -12,-18 Z" fill="#c86ae0" stroke="#4a1a6a" stroke-width="3.5" stroke-linejoin="round"/>'
    out += f'<path d="{arm}" fill="{skin["c2"]}" stroke="{skin["ol"]}" stroke-width="4" stroke-linejoin="round"/>'
    d3, hs = body_layers(p + "h", head, skin, 34, 34, scales=False, speckle=False, spec=(40, -78, 14, -86, 4))
    defs += d3 + common_defs(p + "h")
    out += outlined(p + "h", head, "none", skin, 4.5, 6, bot=[(-100, 100, -30)]) + hs
    d4, hr = body_layers(p + "r", hair_p, hair, 60, 60, scales=False, speckle=False, spec=(40, -100, 0, -104, 4))
    defs += d4 + common_defs(p + "r")
    out += outlined(p + "r", hair_p, "none", hair, 4.5, 6, bot=[(-100, 100, 0)]) + hr
    d5, e = eye(p, 42, -60, 11, skin, "happy" if throw else "open", "plain", "#2aa86a")
    defs += d5
    out += e + blush(p, 44, -44, 8, 5, "#ff5a7a", .6)
    out += f'<path d="M52,-40 q6,5 12,-1" fill="none" stroke="{skin["ol"]}" stroke-width="3.5" stroke-linecap="round"/>'
    out += f'<circle cx="2" cy="-82" r="8" fill="#ffe0f0" stroke="#a03a6a" stroke-width="3"/>'  # flower
    if throw:
        out += pearl_g(p + "pl", 80, -64, 12)
    return defs, out

# ------------------------------------------------------------------ jelly
def jelly(p, frame=0, deep=False):
    defs = common_defs(p)
    k = frame
    pul = [0, .1, .18, .08][k % 4]
    w, h = 70 * (1 + pul), 56 * (1 - pul * .8)
    c = make_pal("#ff6ad5" if not deep else "#6ac8ff", "#ffb0ee" if not deep else "#b0e8ff")
    bell = f"M{-w},0 C{-w},{-h*1.3:.1f} {w},{-h*1.3:.1f} {w},0 Q{w*.66:.1f},{12} {w*.33:.1f},2 Q0,{14} {-w*.33:.1f},2 Q{-w*.66:.1f},12 {-w},0 Z"
    out = ""
    tent = ""
    for i in range(6):
        x0 = -w * .7 + i * w * .28
        ph = k * 1.3 + i
        pts = [(x0 + math.sin(ph + s * .8) * 10 * (s / 6), 4 + s * 22) for s in range(7)]
        tent += f'<path d="{cr(pts)}" fill="none" stroke="{c["c3"]}" stroke-width="{7 - i % 2 * 2}" stroke-linecap="round" opacity=".8"/>'
    for i in range(3):
        x0 = -w * .25 + i * w * .25
        pts = [(x0 + math.sin(k + i + s) * 7, 6 + s * 16) for s in range(6)]
        tent += f'<path d="{cr(pts)}" fill="none" stroke="{c["c1"]}" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
    out += sticker([(bell, "")], 12).replace('fill="#fff"', 'fill="#fff" opacity=".85"')
    out += tent
    defs += rgrad(f"{p}bell", [(0, "#ffffff", .95), (.35, c["c1"], .9), (.85, c["c2"], .85), (1, c["c3"], .9)], .45, .3, .8)
    out += f'<path d="{bell}" fill="url(#{p}bell)" stroke="{c["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    out += f'<path d="M{-w*.55:.1f},{-h*.55:.1f} Q{-w*.2:.1f},{-h*.95:.1f} {w*.2:.1f},{-h*.9:.1f}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>'
    out += f'<ellipse cx="0" cy="{-h*.35:.1f}" rx="{w*.45:.1f}" ry="{h*.25:.1f}" fill="{c["c3"]}" opacity=".35"/>'
    # cute face
    for sx in (-1, 1):
        out += f'<ellipse cx="{sx*w*.3:.1f}" cy="{-h*.4:.1f}" rx="7" ry="9" fill="#2a0a2a"/><circle cx="{sx*w*.3-2:.1f}" cy="{-h*.4-3:.1f}" r="2.6" fill="#fff"/>'
    out += f'<path d="M-8,{-h*.2:.1f} q8,7 16,0" fill="none" stroke="#2a0a2a" stroke-width="3.5" stroke-linecap="round"/>'
    if deep:
        out = f'<circle r="{w*1.3:.1f}" fill="#6ac8ff" opacity=".25" filter="url(#{p}b18)"/>' + out
    return defs, out

# ------------------------------------------------------------------ mine
def mine(p, lit=True):
    defs = common_defs(p)
    defs += rgrad(f"{p}iron", [(0, "#a8b4c8"), (.35, "#5a6680"), (.8, "#2a3244"), (1, "#151a26")], .38, .32, .8)
    out = ""
    sil = [("M-46,0 a46,46 0 1 0 92,0 a46,46 0 1 0 -92,0 Z", "")]
    sp = ""
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        x, y = math.cos(a) * 52, math.sin(a) * 52
        path = f"M{math.cos(a-.22)*40:.1f},{math.sin(a-.22)*40:.1f} L{x:.1f},{y:.1f} L{math.cos(a+.22)*40:.1f},{math.sin(a+.22)*40:.1f} Z"
        cap = f"M{x-8:.1f},{y:.1f} a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0 Z"
        sil += [(path, ""), (cap, "")]
        sp += f'<path d="{path}" fill="#3a4458" stroke="#0e1320" stroke-width="4" stroke-linejoin="round"/><path d="{cap}" fill="#c8a040" stroke="#0e1320" stroke-width="4"/>'
    out += sticker(sil, 13) + sp
    out += '<circle r="44" fill="url(#%siron)" stroke="#0e1320" stroke-width="5"/>' % p
    out += '<path d="M-44,4 Q0,20 44,4" fill="none" stroke="#0e1320" stroke-width="3" opacity=".6"/>'
    for x in (-24, 0, 24):
        out += f'<circle cx="{x}" cy="12" r="3" fill="#0e1320" opacity=".6"/>'
    out += '<path d="M-26,-26 Q-14,-36 2,-36" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>'
    col = "#ff3a2a" if lit else "#5a1414"
    if lit:
        out += f'<circle cx="0" cy="-40" r="22" fill="#ff5040" opacity=".55" filter="url(#{p}b7)"/>'
    out += f'<circle cx="0" cy="-40" r="10" fill="{col}" stroke="#0e1320" stroke-width="4"/>'
    if lit:
        out += '<circle cx="-3" cy="-43" r="3.5" fill="#fff"/>'
    return defs, out

# ------------------------------------------------------------------ pearl / clam
def pearl_g(p, x, y, r):
    return (f'<defs>{rgrad(p+"pg", [(0, "#ffffff"), (.45, "#fdf3ff"), (.8, "#e2d4f4"), (1, "#b8a6dc")], .38, .32, .75)}</defs>'
            f'<circle cx="{x}" cy="{y}" r="{r+5}" fill="#fff" />'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{p}pg)" stroke="#5a4a8a" stroke-width="{max(2.5, r*.12):.1f}"/>'
            f'<ellipse cx="{x-r*.35:.1f}" cy="{y-r*.38:.1f}" rx="{r*.3:.1f}" ry="{r*.2:.1f}" fill="#fff" transform="rotate(-30 {x-r*.35:.1f} {y-r*.38:.1f})"/>'
            f'<circle cx="{x+r*.35:.1f}" cy="{y+r*.4:.1f}" r="{r*.1:.1f}" fill="#fff" opacity=".9"/>')

def pearl(p):
    return common_defs(p), f'<circle r="38" fill="#fff6c8" opacity=".5" filter="url(#{p}b12)"/>' + pearl_g(p, 0, 0, 26)

def clam(p, open_=0.0, has_pearl=True):
    defs = common_defs(p)
    sh = make_pal("#f48ab8", "#ffc0dc")
    defs += lgrad(f"{p}sg", [(0, sh["c0"]), (.5, sh["c1"]), (1, sh["c3"])], 0, 0, 0, 1)
    lower = "M-80,0 C-80,40 -40,52 0,52 C40,52 80,40 80,0 Z"
    ang = -open_ * 48
    upper = "M-80,0 C-80,-50 -40,-66 0,-66 C40,-66 80,-50 80,0 Z"
    tr = f"rotate({ang} -78 0)" if open_ > 0 else ""
    sil = [(lower, ""), (upper, tr)]
    out = sticker(sil, 13)
    if open_ > 0:
        out += '<path d="M-78,0 C-60,26 60,26 78,0 C60,-14 -60,-14 -78,0 Z" fill="#7a1a40" stroke="#4a0a28" stroke-width="4"/>'
        out += '<ellipse cx="0" cy="6" rx="62" ry="12" fill="#ffb0d0" opacity=".7"/>'
        if has_pearl:
            out += pearl_g(p, 4, -12, 20)
    ridges = "".join(f'<path d="M{x*.2:.1f},50 Q{x*.7:.1f},26 {x:.1f},2" fill="none" stroke="{sh["c3"]}" stroke-width="3.5" opacity=".7"/>' for x in (-64, -40, -16, 16, 40, 64))
    out += f'<path d="{lower}" fill="url(#{p}sg)" stroke="{sh["ol"]}" stroke-width="5" stroke-linejoin="round"/>' + ridges
    ridges_u = "".join(f'<path d="M{x*.2:.1f},-64 Q{x*.7:.1f},-36 {x:.1f},-2" fill="none" stroke="{sh["c3"]}" stroke-width="3.5" opacity=".7"/>' for x in (-64, -40, -16, 16, 40, 64))
    out += (f'<g transform="{tr}"><path d="{upper}" fill="url(#{p}sg)" stroke="{sh["ol"]}" stroke-width="5" stroke-linejoin="round"/>{ridges_u}'
            f'<path d="M-50,-44 Q-20,-62 20,-60" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/></g>')
    if open_ == 0:
        out += '<path d="M-78,0 Q0,10 78,0" fill="none" stroke="%s" stroke-width="5"/>' % sh["ol"]
    return defs, out

# ------------------------------------------------------------------ pickups (in a glossy bubble)
def bubble_wrap(p, inner, r=60):
    d = rgrad(f"{p}bub", [(0, "#ffffff", .05), (.7, "#bff6ff", .18), (.92, "#7ae0f0", .5), (1, "#3ab8d8", .85)], .5, .5, .5)
    o = f'<circle r="{r}" fill="url(#{p}bub)" stroke="#e8fffd" stroke-width="4"/>' + inner
    o += f'<path d="M{-r*.7:.1f},{-r*.2:.1f} A{r*.75:.1f},{r*.75:.1f} 0 0 1 {-r*.15:.1f},{-r*.72:.1f}" fill="none" stroke="#fff" stroke-width="{r*.1:.1f}" stroke-linecap="round"/>'
    o += f'<circle cx="{r*.6:.1f}" cy="{r*.4:.1f}" r="{r*.06:.1f}" fill="#fff"/>'
    return d, o

def starfish(p, rot=0):
    pts = []
    for k in range(10):
        r = 52 if k % 2 == 0 else 24
        a = -math.pi / 2 + k * math.pi / 5
        pts.append((math.cos(a) * r, math.sin(a) * r))
    path = cr(pts + [pts[0]]) + " Z"
    pal = make_pal("#ff9a2a", "#ffc060")
    defs = common_defs(p)
    d4, layers = body_layers(p, path, pal, 52, 52, scales=False, speckle=False, spec=(-20, -30, 10, -40, 4))
    defs += d4
    dots = "".join(f'<circle cx="{math.cos(-math.pi/2+k*math.pi*2/5)*28:.1f}" cy="{math.sin(-math.pi/2+k*math.pi*2/5)*28:.1f}" r="4" fill="{pal["c0"]}"/>' for k in range(5))
    out = sticker([(path, "")], 12) + outlined(p, path, "none", pal, 5, 8, bot=[(-100, 100, 10)]) + layers + dots
    out += '<ellipse cx="-8" cy="-2" rx="5" ry="7" fill="#2a0a04"/><ellipse cx="8" cy="-2" rx="5" ry="7" fill="#2a0a04"/><path d="M-6,10 q6,6 12,0" stroke="#2a0a04" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    return defs, f'<g transform="rotate({rot})">{out}</g>'

def pickup(p, kind):
    defs = common_defs(p)
    if kind == "pearl":
        d, o = bubble_wrap(p, pearl_g(p + "q", 0, 0, 26))
    elif kind == "star":
        ds, s = starfish(p + "s")
        d, o = bubble_wrap(p, f'<g transform="scale(.8)">{s}</g>'); d += ds
    elif kind == "speed":
        bolt = "M8,-40 L-22,6 L0,6 L-10,40 L24,-8 L2,-8 Z"
        inner = f'<path d="{bolt}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="{bolt}" fill="#4af0b8" stroke="#0a5a48" stroke-width="5" stroke-linejoin="round"/><path d="M4,-30 L-10,0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
        d, o = bubble_wrap(p, inner)
    elif kind == "life":
        heart = "M0,34 C-40,6 -40,-30 -16,-30 C-6,-30 0,-22 0,-16 C0,-22 6,-30 16,-30 C40,-30 40,6 0,34 Z"
        dd = rgrad(f"{p}ht", [(0, "#ffd0e0"), (.5, "#ff5a8a"), (1, "#d01a50")], .35, .3, .8)
        inner = f'<path d="{heart}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="{heart}" fill="url(#{p}ht)" stroke="#6a0a28" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-14" cy="-16" rx="8" ry="5" fill="#fff" opacity=".85" transform="rotate(-30 -14 -16)"/>'
        d, o = bubble_wrap(p, inner); d += dd
    elif kind == "freeze":
        arms = ""
        for k in range(6):
            a = k * 60
            arms += f'<g transform="rotate({a})"><path d="M0,0 L0,-36 M0,-22 L-10,-30 M0,-22 L10,-30" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g>'
        arms2 = arms.replace('stroke="#fff" stroke-width="14"', 'stroke="#2a8ad8" stroke-width="6"')
        d, o = bubble_wrap(p, arms + arms2 + '<circle r="7" fill="#bfe8ff" stroke="#2a8ad8" stroke-width="4"/>')
    elif kind == "pts":
        dd = rgrad(f"{p}cn", [(0, "#fff6b0"), (.5, "#ffd23a"), (1, "#c88a10")], .35, .3, .8)
        star = "M0,-24 L7,-8 L24,-7 L11,4 L15,22 L0,12 L-15,22 L-11,4 L-24,-7 L-7,-8 Z"
        inner = (f'<circle r="34" fill="#fff"/><circle r="30" fill="url(#{p}cn)" stroke="#7a4a00" stroke-width="5"/>'
                 f'<circle r="22" fill="none" stroke="#b07810" stroke-width="3" opacity=".7"/><path d="{star}" fill="#fff4a0" stroke="#a06a00" stroke-width="3.5" stroke-linejoin="round"/>'
                 f'<ellipse cx="-12" cy="-16" rx="9" ry="5" fill="#fff" opacity=".85" transform="rotate(-30 -12 -16)"/>')
        d, o = bubble_wrap(p, inner); d += dd
    elif kind in ("x2", "x3"):
        from scene2 import x_bubble2
        d, o = x_bubble2(p, kind, 60)
    return defs + d, o

def shroom(p):
    defs = common_defs(p)
    cap = "M-50,0 C-50,-50 50,-50 50,0 Q0,12 -50,0 Z"
    stem = "M-16,0 Q-20,30 -14,44 L14,44 Q20,30 16,0 Z"
    out = sticker([(cap, ""), (stem, "")], 12)
    out += f'<path d="{stem}" fill="#fff0d8" stroke="#6a2a1a" stroke-width="4.5"/>'
    defs += rgrad(f"{p}cap", [(0, "#ffb0c0"), (.5, "#ff4a6a"), (1, "#b0102a")], .4, .3, .8)
    out += f'<path d="{cap}" fill="url(#{p}cap)" stroke="#6a0a1a" stroke-width="5" stroke-linejoin="round"/>'
    for (x, y, r) in ((-22, -22, 8), (10, -30, 7), (30, -12, 6), (-36, -6, 5)):
        out += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".95"/>'
    out += '<path d="M-6,22 q6,6 12,0" stroke="#6a2a1a" stroke-width="3" fill="none"/><circle cx="-7" cy="14" r="3" fill="#2a0a04"/><circle cx="7" cy="14" r="3" fill="#2a0a04"/>'
    return defs, out
