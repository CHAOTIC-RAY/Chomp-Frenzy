import math
from lib import f2

def body_path(a, b, pt=.5, ny=0.0, belly=1.0):
    return (f"M {a:.1f},{ny:.1f} C {a:.1f},{-b*.62:.1f} {a*.6:.1f},{-b:.1f} {a*.08:.1f},{-b:.1f} "
            f"C {-a*.4:.1f},{-b:.1f} {-a*.64:.1f},{-b*pt*1.45:.1f} {-a*.84:.1f},{-b*pt:.1f} Q {-a*1.0:.1f},0 {-a*.84:.1f},{b*pt:.1f} "
            f"C {-a*.64:.1f},{b*pt*1.45:.1f} {-a*.4:.1f},{b*belly:.1f} {a*.08:.1f},{b*belly:.1f} "
            f"C {a*.6:.1f},{b*belly:.1f} {a:.1f},{b*.62*belly:.1f} {a:.1f},{ny:.1f} Z")
from fx import *

PALS = {
 "clown": dict(c0="#fff6b0", c1="#ffcc3a", c2="#ff8a1c", c3="#ee5012", c4="#a82c0a", ol="#8a2208", glow="#ffb25a", rim="#fff6c8",
               fin0="#ff7a1c", fin1="#ffe27a", lip="#ff8a6a", lipc="#ffb27a", lipd="#ee7a3a"),
 "parrot": dict(c0="#f8ffb4", c1="#c8f84a", c2="#66dc30", c3="#28b04c", c4="#0e6a38", ol="#0f6a30", glow="#c8ff7a", rim="#f4ffd0",
                fin0="#b83cf0", fin1="#ffa8ee", lip="#ff8aa0", lipc="#ffc8e4", lipd="#f08cc0"),
 "idol": dict(c0="#fffdc0", c1="#ffee52", c2="#ffc61e", c3="#e08a10", c4="#5a3008", ol="#2d1236", glow="#ffe27a", rim="#fffbe0",
              fin0="#4a2152", fin1="#fff4c8", lip="#ff9a5a", lipc="#ffd070", lipd="#ee9a20"),
 "puffer": dict(c0="#ffb0a0", c1="#ff6650", c2="#f02c22", c3="#c81a1c", c4="#7a0a14", ol="#7a0c18", glow="#ff7a68", rim="#ffd0c4",
                fin0="#e8281f", fin1="#ffb0a0", lip="#ff9a8a", lipc="#ffb0a0", lipd="#ee6a60"),
}

def _wrap(p, defs, sil, back, mid_body, front):
    return defs, sticker(sil) + back + mid_body + front

def clown(p="c_", stage="sub", tail_angle=0, eye_kind="open", mouth_kind="closed", mood=None, puff=False, seed=3):
    S = {
     "juv":   dict(a=100, b=100, pt=.50, er=52, ex=.50, ey=-.14, tl=52, th=70, dh=34, df=26, bold=.9, moodd="cute"),
     "sub":   dict(a=128, b=94, pt=.46, er=44, ex=.55, ey=-.16, tl=74, th=92, dh=54, df=40, bold=1.0, moodd="cheeky"),
     "adult": dict(a=156, b=84, pt=.40, er=33, ex=.60, ey=-.20, tl=104, th=112, dh=80, df=60, bold=1.3, moodd="cheeky"),
    }[stage]
    a, b, pt_ = S["a"], S["b"], S["pt"]
    mood = mood or S["moodd"]
    pal = PALS["clown"]
    bp = body_path(a, b, pt_, 0)
    px = -a * .83
    defs = common_defs(p)
    tl, th, dh, df = S["tl"], S["th"], S["dh"], S["df"]
    sil, back = [], ""
    # --- tail (big flowing fan; rotates about peduncle)
    bpk = b * pt_
    d1, t_svg, t_path = fin(p, "tail", (px + 8, -bpk * .95), (px - tl * .35, -th * 1.0), (px - tl * .9, -th * .95), (px - tl, -th * .45),
                            (px - tl * 1.12, th * .5), (px - tl * .45, th * 1.2), (px + 8, bpk * .95), pal, rays=9, ghost=0)
    defs += d1
    tr = f"rotate({tail_angle} {px:.1f} 0)"
    back += f'<g transform="{tr}">{t_svg}</g>'
    sil.append((t_path, tr))
    # --- dorsal + anal ribbons
    d2, ds, dpath = fin(p, "dors", (a * .52, -b * .86), (a * .38, -b - dh * .8), (-a * .15, -b - dh * 1.25), (-a * 1.0, -b - dh * .55),
                        (-a * .74, -b - dh * .05), (-a * .62, -b * .98), (-a * .6, -b * .74), pal, rays=9, ghost=0)
    d3, as_, apath = fin(p, "anal", (a * .18, b * .86), (a * .0, b + df * .8), (-a * .42, b + df * 1.2), (-a * .98, b + df * .6),
                         (-a * .8, b + df * .1), (-a * .7, b * .95), (-a * .6, b * .62), pal, rays=7)
    defs += d2 + d3
    sw = f"rotate({tail_angle*-.2:.1f} {a*.1:.1f} {-b*.8:.1f})"
    back = f'<g transform="{sw}">{ds}</g>' + back + as_
    sil += [(dpath, sw), (apath, "")]
    # --- body
    bands = ""
    bdefs = lgrad(f"{p}wh", [(0, "#ffffff"), (.55, "#fffaf0"), (1, "#ffd8be")])
    for k, (cx_, w, bulge) in enumerate(((a * .24, a * .17 * S["bold"], .2), (-a * .34, a * .09 * S["bold"], .1))):
        bpath = f"M{cx_-w:.1f},{-b*1.25:.1f} Q{cx_-w+a*bulge:.1f},0 {cx_-w:.1f},{b*1.25:.1f} L{cx_+w:.1f},{b*1.25:.1f} Q{cx_+w+a*bulge:.1f},0 {cx_+w:.1f},{-b*1.25:.1f} Z"
        bdefs += f'<clipPath id="{p}bc{k}"><path d="{bpath}"/></clipPath>'
        bands += (f'<path d="{bpath}" fill="url(#{p}wh)"/>'
                  f'<g clip-path="url(#{p}bc{k})"><path d="{bpath}" fill="none" stroke="{pal["c3"]}" stroke-opacity=".14" stroke-width="12" filter="url(#{p}b4)"/>'
                  f'<ellipse cx="{cx_:.1f}" cy="{b*1.0:.1f}" rx="{a*.4:.1f}" ry="{b*.3:.1f}" fill="{pal["c3"]}" opacity=".2" filter="url(#{p}b7)"/></g>'
                  f'<path d="{bpath}" fill="none" stroke="#4a1006" stroke-opacity=".85" stroke-width="3.6"/>')
    if S["bold"] > 1.1:
        bands += f'<path d="M{a*.52:.1f},{-b*1.1:.1f} Q{a*.72:.1f},0 {a*.52:.1f},{b*1.1:.1f}" fill="none" stroke="#7a1c08" stroke-opacity=".45" stroke-width="12" filter="url(#{p}b4)"/>'
    ao = [(a * .12, -b * .92, a * .5, b * .13, 0), (-a * .22, b * .96, a * .5, b * .12, 0), (-a * .8, 0, a * .1, bpk, 0), (a * .3, b * .22, a * .12, b * .1, 0)]
    spec = (a * .5, -b * .74, -a * .42, -b * .82, 7)
    d4, layers = body_layers(p, bp, pal, a, b, mid2=bands, ao=ao, spec=spec, seed=seed)
    defs += bdefs + d4
    body_g = outlined(p, bp, "none", pal, 5, 12, bot=[(-a * 2, a * 2, b * .12), (-a * 2, -a * .55, -b * 2)])
    sil.append((bp, ""))
    body_g += layers + f'<path d="{bp}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    # gill + pectoral
    body_g += f'<path d="M{a*.4:.1f},{-b*.5:.1f} Q{a*.3:.1f},0 {a*.4:.1f},{b*.6:.1f}" fill="none" stroke="{pal["ol"]}" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>'
    d5, ps, _ = fin(p, "pec", (a * .3, b * .1), (a * .15, -b * .12), (-a * .15, b * .0), (-a * .5, b * .62), (-a * .25, b * .78), (a * .1, b * .55), (a * .28, b * .36), pal, rays=6, opacity=.92, ol_w=4)
    defs += d5
    front = f'<g transform="rotate({tail_angle*.5:.1f} {a*.3:.1f} {b*.1:.1f})">{ps}</g>'
    # face
    ex, ey = a * S["ex"] - (a * .1 if mouth_kind == "open" else 0), b * S["ey"]
    d6, e = eye_big(p, ex, ey, S["er"], pal, eye_kind, mood, "#2f8bff")
    defs += d6
    md, mo, ms = mouth3(p, mouth_kind, a - 3, b * .3, max(.8, min(1.3, b / 80)), pal)
    defs += md; sil += [(q, "") for q in ms]
    if puff:
        pe = f"M{a*.5:.1f},{b*.5:.1f} a{a*.3:.1f},{b*.48:.1f} 0 1 0 {a*.6:.1f},0 a{a*.3:.1f},{b*.48:.1f} 0 1 0 {-a*.6:.1f},0 Z"
        sil.append((pe, ""))
        defs += rgrad(f"{p}ck", [(0, pal["c0"]), (.5, pal["c1"]), (1, pal["c2"])], .4, .3, .8)
        front += (f'<path d="{pe}" fill="url(#{p}ck)" stroke="{pal["ol"]}" stroke-width="5"/>'
                  f'<ellipse cx="{a*.74:.1f}" cy="{b*.34:.1f}" rx="{a*.1:.1f}" ry="{b*.09:.1f}" fill="#fff" opacity=".6" transform="rotate(-25 {a*.74:.1f} {b*.34:.1f})"/>')
    front += blush(p, a * .46, b * .34, a * .12, b * .13, "#ff4a6a", .55 if stage != "adult" else .4)
    front += mo + e
    return _wrap(p, defs, sil, back, body_g, front)

def parrot(p="p_", tail_angle=0, eye_kind="open", mouth_kind="closed", mood="cheeky", seed=5):
    a, b, pt_ = 140, 104, .42
    pal = PALS["parrot"]
    bp = body_path(a, b, pt_, -b * .1)
    defs = common_defs(p)
    px = -a * .83
    bpk = b * pt_
    sil, back = [], ""
    tr = f"rotate({tail_angle} {px:.1f} 0)"
    tl, th = 96, 100
    d1, t1, tp1 = fin(p, "tailu", (px + 8, -bpk * .95), (px - tl * .3, -th * .9), (px - tl * .9, -th * 1.1), (px - tl, -th * 1.0),
                      (px - tl * .72, -th * .35), (px - tl * .5, -bpk * .1), (px + 8, 0), pal, rays=6, ghost=0)
    d2, t2, tp2 = fin(p, "taild", (px + 8, 0), (px - tl * .5, bpk * .1), (px - tl * .72, th * .35), (px - tl * .96, th * 1.0),
                      (px - tl * .9, th * 1.1), (px - tl * .3, th * .9), (px + 8, bpk * .95), pal, rays=6, ghost=0)
    defs += d1 + d2
    back += f'<g transform="{tr}">{t1}{t2}</g>'
    sil += [(tp1, tr), (tp2, tr)]
    d3, ds, dp = fin(p, "dors", (a * .45, -b * .88), (a * .3, -b - 56), (-a * .1, -b - 70), (-a * .95, -b - 40),
                     (-a * .7, -b - 12), (-a * .62, -b * .95), (-a * .6, -b * .74), pal, rays=10, ghost=0)
    d4, as_, ap = fin(p, "anal", (a * .12, b * .9), (a * .0, b + 40), (-a * .4, b + 56), (-a * .96, b + 30),
                      (-a * .78, b + 6), (-a * .68, b * .95), (-a * .58, b * .62), pal, rays=7)
    defs += d3 + d4
    back = ds + back + as_
    sil += [(dp, ""), (ap, "")]
    mid = (f'<path d="M{a*.38:.1f},{-b*1.2:.1f} Q{a*.14:.1f},0 {a*.3:.1f},{b*1.2:.1f} L{a*1.3:.1f},{b*1.2:.1f} L{a*1.3:.1f},{-b*1.2:.1f} Z" fill="url(#{p}head)" opacity=".85" filter="url(#{p}b7)"/>'
           f'<path d="M{a*.1:.1f},{-b*.55:.1f} Q{-a*.3:.1f},{-b*.3:.1f} {-a*.8:.1f},{-b*.3:.1f}" fill="none" stroke="#ff6ad8" stroke-width="12" stroke-linecap="round" opacity=".75" filter="url(#{p}b2)"/>'
           f'<path d="M{a*.1:.1f},{b*.45:.1f} Q{-a*.3:.1f},{b*.6:.1f} {-a*.8:.1f},{b*.4:.1f}" fill="none" stroke="#ff6ad8" stroke-width="10" stroke-linecap="round" opacity=".6" filter="url(#{p}b2)"/>'
           f'<ellipse cx="{a*.0:.1f}" cy="{b*.85:.1f}" rx="{a*.8:.1f}" ry="{b*.3:.1f}" fill="#e9ffc8" opacity=".6" filter="url(#{p}b7)"/>')
    mid += f'<ellipse cx="{a+8:.1f}" cy="{-b*.02:.1f}" rx="30" ry="{b*.34:.1f}" fill="#fff6d0" filter="url(#{p}b2)"/><path d="M{a-20:.1f},{-b*.32:.1f} Q{a-30:.1f},{-b*.02:.1f} {a-18:.1f},{b*.3:.1f}" fill="none" stroke="#8a3a10" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round"/>'
    defs += lgrad(f"{p}head", [(0, "#e04fff"), (.55, "#9a3cf0"), (1, "#ff6ad8")], 0, 0, 1, 1)
    ao = [(a * .1, -b * .96, a * .5, b * .13, 0), (-a * .2, b * .98, a * .5, b * .12, 0), (-a * .8, 0, a * .1, bpk, 0), (a * .3, b * .22, a * .12, b * .1, 0)]
    d5, layers = body_layers(p, bp, pal, a, b, mid=mid, ao=ao, spec=(a * .42, -b * .8, -a * .4, -b * .86, 7), seed=seed)
    defs += d5
    body_g = outlined(p, bp, "none", pal, 5, 12, bot=[(-a * 2, a * 2, b * .12), (-a * 2, -a * .55, -b * 2)])
    sil.append((bp, ""))
    body_g += layers + f'<path d="{bp}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    body_g += f'<path d="M{a*.4:.1f},{-b*.5:.1f} Q{a*.3:.1f},0 {a*.4:.1f},{b*.6:.1f}" fill="none" stroke="{pal["ol"]}" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>'
    d6, ps, _ = fin(p, "pec", (a * .3, b * .1), (a * .15, -b * .12), (-a * .15, b * .0), (-a * .5, b * .62), (-a * .25, b * .8), (a * .1, b * .55), (a * .28, b * .36), pal, rays=6, opacity=.9, ol_w=4)
    defs += d6
    front = f'<g transform="rotate({tail_angle*.5:.1f} {a*.3:.1f} {b*.1:.1f})">{ps}</g>'
    d7, e = eye_big(p, a * .52, -b * .26, 38, pal, eye_kind, mood, "#16b8c8")
    defs += d7
    md, mo, ms = mouth3(p, mouth_kind, a - 3, b * .3, 1.1, pal)
    defs += md; sil += [(q, "") for q in ms]
    front += blush(p, a * .5, b * .26, a * .12, b * .12, "#ff4aa0", .5) + mo + e
    return _wrap(p, defs, sil, back, body_g, front)

def idol(p="m_", tail_angle=0, eye_kind="open", mouth_kind="closed", mood="cheeky", seed=7):
    a, b = 128, 150
    pal = PALS["idol"]
    bp = (f"M{a:.1f},{b*.12:.1f} C{a*.98:.1f},{-b*.3:.1f} {a*.58:.1f},{-b*.72:.1f} {a*.12:.1f},{-b*.97:.1f} C{-a*.2:.1f},{-b*1.0:.1f} {-a*.55:.1f},{-b*.55:.1f} {-a*.82:.1f},{-b*.2:.1f} "
          f"Q{-a*.98:.1f},0 {-a*.82:.1f},{b*.2:.1f} C{-a*.55:.1f},{b*.6:.1f} {-a*.25:.1f},{b*1.0:.1f} {a*.05:.1f},{b*.98:.1f} C{a*.5:.1f},{b*.9:.1f} {a*.95:.1f},{b*.5:.1f} {a:.1f},{b*.12:.1f} Z")
    defs = common_defs(p)
    sil, back = [], ""
    px = -a * .8
    tr = f"rotate({tail_angle} {px:.1f} 0)"
    d1, t1, tp = fin(p, "tail", (px + 8, -b * .22), (px - 20, -b * .35), (px - 44, -b * .5), (px - 66, -b * .55),
                     (px - 36, -b * .12), (px - 40, b * .15), (px + 8, b * .22), pal, rays=7, ghost=0)
    d1b, t1b, tpb = fin(p, "taild", (px + 8, -b * .22), (px - 40, -b * .1), (px - 36, b * .12), (px - 66, b * .55),
                        (px - 44, b * .5), (px - 20, b * .35), (px + 8, b * .22), pal, rays=7)
    defs += d1 + d1b
    back += f'<g transform="{tr}">{t1b}{t1}</g>'
    sil += [(tp, tr), (tpb, tr)]
    # swept whip dorsal + anal
    d2, ds, dp = fin(p, "dors", (a * .3, -b * .85), (a * .1, -b * 1.4), (-a * .5, -b * 1.9), (-a * 1.5, -b * 1.75),
                     (-a * .75, -b * 1.4), (-a * .4, -b * 1.1), (-a * .55, -b * .6), pal, rays=9)
    d3, as_, ap = fin(p, "anal", (a * .05, b * .85), (-a * .0, b * 1.25), (-a * .4, b * 1.5), (-a * .95, b * 1.45),
                      (-a * .7, b * 1.1), (-a * .65, b * .8), (-a * .62, b * .3), pal, rays=7)
    defs += d2 + d3
    back = ds + back + as_
    sil += [(dp, ""), (ap, "")]
    # pointed snout tube
    snout = f"M{a*.7:.1f},{-b*.12:.1f} L{a*1.5:.1f},{b*.04:.1f} Q{a*1.58:.1f},{b*.12:.1f} {a*1.5:.1f},{b*.2:.1f} L{a*.78:.1f},{b*.34:.1f} Z"
    defs += lgrad(f"{p}sn", [(0, "#ffe86a"), (1, "#ff9a20")])
    back += outlined(p, snout, f"url(#{p}sn)", pal, 5, 9, bot=[(0, 400, 0)]) + f'<path d="M{a*.95:.1f},{b*.02:.1f} L{a*1.42:.1f},{b*.07:.1f}" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>'
    sil.append((snout, ""))
    defs += lgrad(f"{p}blk", [(0, "#5a2c66"), (.5, "#2e1238"), (1, "#190a24")])
    mid = ""
    for k, (x0, x1, w) in enumerate([(a * .5, a * .08, a * .17), (-a * .16, -a * .6, a * .17)]):
        bpth = f"M{x0-w:.1f},{-b*1.1:.1f} L{x0+w:.1f},{-b*1.1:.1f} L{x1+w:.1f},{b*1.1:.1f} L{x1-w:.1f},{b*1.1:.1f} Z"
        defs += f'<clipPath id="{p}bc{k}"><path d="{bpth}"/></clipPath>'
        mid += (f'<path d="{bpth}" fill="url(#{p}blk)"/>'
                f'<g clip-path="url(#{p}bc{k})"><path d="{bpth}" fill="none" stroke="#8a5aa0" stroke-opacity=".5" stroke-width="10" filter="url(#{p}b4)" transform="translate(-2 -2)"/></g>'
                f'<path d="{bpth}" fill="none" stroke="#12061c" stroke-width="3"/>')
    mid += f'<path d="M{a*.7:.1f},{-b*1.1:.1f} L{a*.6:.1f},{b*1.1:.1f} L{a*1.3:.1f},{b*1.1:.1f} L{a*1.3:.1f},{-b*1.1:.1f} Z" fill="#fffbd8" opacity=".55" filter="url(#{p}b4)"/>'
    ao = [(a * .2, -b * .92, a * .45, b * .12, 0), (-a * .1, b * .95, a * .4, b * .1, 0), (-a * .8, 0, a * .1, b * .22, 0)]
    d4, layers = body_layers(p, bp, pal, a, b, mid=mid, ao=ao, spec=(a * .8, -b * .38, a * .22, -b * .78, 10), scales=False, seed=seed)
    defs += d4
    body_g = outlined(p, bp, "none", pal, 5, 12, bot=[(-a * 2, a * 2, b * .12), (-a * 2, -a * .55, -b * 2)])
    sil.append((bp, ""))
    body_g += layers + f'<path d="{bp}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    d5, ps, _ = fin(p, "pec", (a * .3, b * .22), (a * .12, b * .1), (-a * .1, b * .3), (-a * .3, b * .7), (-a * .05, b * .75), (a * .2, b * .6), (a * .3, b * .4), pal, rays=5, opacity=.9, ol_w=4)
    defs += d5
    front = f'<g transform="rotate({tail_angle*.5:.1f} {a*.3:.1f} {b*.2:.1f})">{ps}</g>'
    d6, e = eye_big(p, a * .52, -b * .02, 36, pal, eye_kind, mood, "#3a9bff")
    defs += d6
    md, mo, ms = mouth3(p, mouth_kind, a * 1.55, b * .12, .62, pal)
    defs += md; sil += [(q, "") for q in ms]
    front += blush(p, a * .6, b * .3, a * .1, b * .08, "#ff5a5a", .5) + mo + e
    return _wrap(p, defs, sil, back, body_g, front)

def puffer(p="u_", tail_angle=0, eye_kind="open", mouth_kind="frown", mood="angry", seed=9, puff=False):
    rx, ry = 132, 118
    a, b = rx, ry
    pal = PALS["puffer"]
    bp = f"M{-rx},0 A{rx},{ry} 0 1 0 {rx},0 A{rx},{ry} 0 1 0 {-rx},0 Z"
    defs = common_defs(p)
    sil, back = [], ""
    px = -rx * .9
    tr = f"rotate({tail_angle} {px:.1f} 0)"
    d1, t1, tp = fin(p, "tail", (px + 10, -22), (px - 30, -50), (px - 78, -60), (px - 84, -30),
                     (px - 96, 20), (px - 50, 62), (px + 10, 24), pal, rays=7, ghost=0)
    defs += d1
    back += f'<g transform="{tr}">{t1}</g>'
    sil.append((tp, tr))
    # chunky spikes
    defs += lgrad(f"{p}spk", [(0, "#e8281f"), (.7, "#ff7a60"), (1, "#ffd0b0")], 0, 0, 1, 0)
    for k in range(20):
        t = -math.pi * .97 + k * (math.pi * 1.9) / 19
        if t > .75 and t < 2.2: continue
        sx, sy = rx * math.cos(t), ry * math.sin(t)
        nx, ny = math.cos(t), math.sin(t)
        tx, ty = -ny, nx
        L, w = (34 if k % 2 else 44), 17
        base1 = (sx * .93 + tx * w, sy * .93 + ty * w)
        base2 = (sx * .93 - tx * w, sy * .93 - ty * w)
        tip = (sx + nx * L, sy + ny * L)
        sp = f"M{pt(base1)} Q{pt((tip[0]+tx*3, tip[1]+ty*3))} {pt(tip)} Q{pt((tip[0]-tx*3, tip[1]-ty*3))} {pt(base2)} Z"
        defs += lgrad(f"{p}sp{k}", [(0, "#d02018"), (.6, "#ff6a50"), (1, "#ffd8b8")], sx * .93, sy * .93, tip[0], tip[1], "userSpaceOnUse")
        back += (f'<path d="{sp}" fill="url(#{p}sp{k})" stroke="{pal["ol"]}" stroke-width="4.5" stroke-linejoin="round"/>')
        sil.append((sp, ""))
    belly = f"M{-rx*.96:.1f},{ry*.18:.1f} Q{-rx*.2:.1f},{ry*.5:.1f} {rx*1.0:.1f},{ry*.12:.1f} L{rx*1.2:.1f},{ry*1.3:.1f} L{-rx*1.2:.1f},{ry*1.3:.1f} Z"
    mid = (f'<path d="{belly}" fill="#ffc6b8" opacity=".95" filter="url(#{p}b4)"/>'
           f'<path d="M{-rx*.9:.1f},{ry*.62:.1f} Q{0:.1f},{ry*.9:.1f} {rx*.9:.1f},{ry*.6:.1f}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" filter="url(#{p}b4)"/>')
    ao = [(-rx * .8, ry * .1, rx * .1, ry * .35, 0), (rx * .1, ry * .2, rx * .14, ry * .1, 0)]
    d2, layers = body_layers(p, bp, pal, a, b, mid=mid, ao=ao, spec=(rx * .6, -ry * .5, -rx * .2, -ry * .78, 12), scales=True, seed=seed)
    defs += d2
    body_g = outlined(p, bp, "none", pal, 5, 13, bot=[(-rx * 2, rx * 2, ry * .1), (-rx * 2, -rx * .5, -ry * 2)])
    sil.append((bp, ""))
    body_g += layers + f'<path d="{bp}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    # dorsal bumps / side fin
    d3, ps, _ = fin(p, "pec", (rx * .05, ry * .18), (-rx * .05, -ry * .1), (-rx * .35, ry * .0), (-rx * .55, ry * .42), (-rx * .3, ry * .6), (rx * .0, ry * .5), (rx * .05, ry * .4), pal, rays=7, opacity=.95, ol_w=4)
    defs += d3
    front = f'<g transform="rotate({tail_angle*.6:.1f} {rx*.05:.1f} {ry*.2:.1f})">{ps}</g>'
    if puff:
        defs += rgrad(f"{p}ck", [(0, pal["c0"]), (.5, pal["c1"]), (1, pal["c2"])], .4, .3, .8)
        for (cx_, cy_, rr) in ((rx * .66, ry * .52, 44),):
            ck = f"M{cx_-rr:.1f},{cy_:.1f} a{rr},{rr*.85:.1f} 0 1 0 {2*rr},0 a{rr},{rr*.85:.1f} 0 1 0 {-2*rr},0 Z"
            body_g += f'<path d="{ck}" fill="url(#{p}ck)" stroke="{pal["ol"]}" stroke-width="5"/><ellipse cx="{cx_-10:.1f}" cy="{cy_-14:.1f}" rx="14" ry="8" fill="#fff" opacity=".55" transform="rotate(-25 {cx_-10:.1f} {cy_-14:.1f})"/>'
            sil.append((ck, ""))
    md, mo, ms = mouth3(p, mouth_kind, rx * .93, ry * .3, 1.3 if mouth_kind == "open" else 1.0, pal)
    defs += md; sil += [(q, "") for q in ms]
    front += mo
    d4, e = eye_big(p, rx * (.44 if mouth_kind == "open" else .5), -ry * .2, 42, pal, eye_kind, mood, "#2f8bff")
    defs += d4
    front += blush(p, rx * .3, ry * .34, rx * .14, ry * .1, "#ff2a4a", .5) + e
    return _wrap(p, defs, sil, back, body_g, front)
