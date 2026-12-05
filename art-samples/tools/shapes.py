"""Body presets per FishShape + extra features (spines, horn, bill, lure...)."""
import math
from gfish import A, prof, mixc, hls, lgrad, rgrad, F
from fx import pt as P

def base(asp, **kw):
    S = dict(a=A, b=A * asp, c=.0, kf=.85, kfb=.7, kb=.9, pt=.42, ny=.22, tail="fan", tl=.55, th=.78, dorsal="ribbon", dh=.42,
             ex=.55, ey=-.2, er=.34, pecx=.28, pecy=.28)
    S.update(kw)
    return S

SHAPES = {
 "AnemoneOval":     lambda asp: base(max(.62, asp * 1.4), tail="fan", ny=.24),
 "ButterflyDisc":   lambda asp: base(max(.8, asp * 1.45), c=-.05, kf=.72, kb=.8, pt=.32, ny=.1, tail="fan", tl=.42, th=.62, dorsal="sail", dh=.38, ex=.5, er=.3),
 "SurgeonTang":     lambda asp: base(max(.72, asp * 1.35), c=.0, kf=.62, pt=.3, tail="lunate", tl=.5, th=1.0, dorsal="ribbon", dh=.3, ex=.52),
 "Unicornfish":     lambda asp: base(max(.6, asp * 1.3), c=.0, kf=.6, pt=.28, tail="lunate", tl=.55, th=.9, dorsal="ribbon", dh=.25, ex=.48, feats=["horn"]),
 "TriggerDiamond":  lambda asp: base(max(.75, asp * 1.3), c=-.12, kf=.85, kb=.8, pt=.3, ny=.05, tail="fan", tl=.42, th=.7, dorsal="tri", dx=-.25, dh=.6, anal="tri", ex=.32, ey=-.28, er=.27),
 "Boxfish":         lambda asp: base(max(.72, asp * 1.05), c=.05, kf=.22, kb=.3, pt=.3, ny=.2, tail="round", tl=.42, th=.6, dorsal="none", anal="none", ex=.5, er=.36),
 "PufferGlobe":     lambda asp: base(max(.9, asp * 1.15), c=.05, kf=.62, kfb=.55, kb=.55, pt=.28, ny=.22, tail="round", tl=.4, th=.55, dorsal="none", anal="none", ex=.42, ey=-.22, er=.3, feats=["spines"]),
 "Lionfish":        lambda asp: base(max(.62, asp * 1.0), c=.1, kf=.6, pt=.35, tail="fan", tl=.5, th=.7, dorsal="spiky", dh=.55, anal="ribbon", pec="big", pecl=.55, ex=.6, er=.3),
 "WrasseTorpedo":   lambda asp: base(max(.42, asp * 1.25), c=.05, kf=.7, kb=.85, pt=.45, ny=.1, tail="round", tl=.45, th=.9, dorsal="ribbon", dh=.35, ex=.62, er=.36),
 "Parrotfish":      lambda asp: base(max(.62, asp * 1.15), c=.05, kf=.5, pt=.38, ny=.16, tail="lunate", tl=.5, th=.85, dorsal="ribbon", dh=.32, ex=.55, er=.3, lip=1.15),
 "NapoleonWrasse":  lambda asp: base(max(.62, asp * 1.15), c=.05, kf=.55, pt=.36, ny=.22, hump=.22, humpx=.55, tail="round", tl=.5, th=.8, dorsal="ribbon", dh=.3, ex=.58, ey=-.12, er=.24, lip=1.3),
 "MorayEel":        lambda asp: base(.24, c=.45, kf=.6, kb=.7, pt=.06, ny=.12, tail="none", dorsal="eel", wave=.5, ex=.72, ey=-.3, er=.4, pecl=.0, teeth=4, ms=.8),
 "RibbonEel":       lambda asp: base(.17, c=.45, kf=.75, kb=.7, pt=.05, ny=.0, tail="none", dorsal="eel", wave=.6, ex=.72, ey=-.35, er=.42, ms=.7, feats=["nostril"]),
 "TrevallyPredator":lambda asp: base(max(.55, asp * 1.25), c=.12, kf=.62, kb=.9, pt=.22, ny=.18, hump=.08, tail="fork", tl=.62, th=1.0, dorsal="tri", dh=.38, dx=-.15, anal="tri", ex=.6, er=.26, mood="angry"),
 "Barracuda":       lambda asp: base(.3, c=.0, kf=.95, kb=.6, pt=.4, ny=.12, kfb=.75, tail="fork", tl=.5, th=1.2, dorsal="tri", dh=.6, dx=-.45, anal="tri", ex=.62, ey=-.25, er=.3, teeth=5, mood="angry", jaw=.5),
 "YellowfinTuna":   lambda asp: base(.42, c=.1, kf=.78, kb=.7, pt=.16, ny=.1, tail="lunate", tl=.55, th=1.7, dorsal="tri", dh=.9, dx=-.05, anal="tri", ah=.8, ex=.62, er=.26, feats=["finlets"]),
 "Cornetfish":      lambda asp: base(.22, c=.0, kf=.95, kb=.5, pt=.4, tail="fork", tl=.4, th=1.0, dorsal="none", anal="none", ex=.5, er=.36),
 "Batfish":         lambda asp: base(.95, c=.0, kf=.6, kb=.8, pt=.28, ny=.08, tail="fan", tl=.4, th=.6, dorsal="sail", dh=.5, anal="sail", ah=.5, ex=.52, er=.26),
 "MoorishIdol":     lambda asp: base(.95, c=-.1, kf=1.0, kb=.85, pt=.22, ny=.12, tail="lunate", tl=.42, th=.8, dorsal="pennant", dh=.26, anal="sail", ah=.4, ex=.38, ey=-.2, er=.26, feats=["snout"]),
 "ReefShark":       lambda asp: base(.36, c=.15, kf=.62, kb=.55, pt=.2, ny=.3, tail="shark", tl=.6, th=1.9, dorsal="tri", dh=1.1, dx=.0, anal="tri", ah=.45, pecl=.75, ex=.62, ey=-.25, er=.31, teeth=5, mood="angry", jaw=.5),
 "TigerShark":      lambda asp: base(.4, c=.15, kf=.5, kb=.55, pt=.2, ny=.3, tail="shark", tl=.6, th=1.8, dorsal="tri", dh=1.0, anal="tri", ah=.45, pecl=.75, ex=.64, ey=-.25, er=.3, teeth=5, mood="angry", jaw=.5),
 "WhaleShark":      lambda asp: base(.4, c=.25, kf=.32, kb=.5, pt=.2, ny=.2, tail="shark", tl=.6, th=1.7, dorsal="tri", dh=.9, anal="tri", ah=.4, pecl=.8, ex=.75, ey=.05, er=.18, mood="plain"),
 "SwordMarlin":     lambda asp: base(.38, c=.15, kf=.85, kb=.6, pt=.16, ny=.05, tail="lunate", tl=.55, th=1.6, dorsal="sail", dh=1.0, anal="tri", ex=.62, er=.3, feats=["bill"]),
 "AnglerFish":      lambda asp: base(.85, c=.05, kf=.4, kb=.6, pt=.3, ny=.05, tail="fan", tl=.4, th=.6, dorsal="none", anal="ribbon", ah=.3, ex=.32, ey=-.4, er=.24, teeth=6, jaw=.55, lip=1.0, mood="angry", feats=["lure"]),
 "BossRustfang":    lambda asp: base(.32, c=.0, kf=.95, kb=.6, kfb=.75, pt=.4, ny=.12, tail="fork", tl=.5, th=1.2, dorsal="tri", dh=.6, dx=-.45, anal="tri", ex=.6, ey=-.25, er=.28, teeth=6, mood="angry", jaw=.52),
 "BossGorgemaw":    lambda asp: base(.85, c=.05, kf=.4, kb=.6, pt=.3, ny=.05, tail="fan", tl=.4, th=.6, dorsal="none", anal="ribbon", ah=.3, ex=.32, ey=-.42, er=.22, teeth=7, jaw=.58, mood="angry", feats=["lure"]),
}

# ------------------------------------------------------------------ extras
def ex_spines(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    sil, svg = [], ""
    for k in range(15):
        u = -.82 + k * .12
        if u > .8:
            break
        for side in (0, 1):
            yt, yb = prof(S, u)
            y = yt if side == 0 else yb
            nx = u * a
            # outward normal approx
            dy = -1 if side == 0 else 1
            L = b * .22
            tipx, tipy = nx - L * .25, y + dy * L
            path = f"M{nx-8:.1f},{y-dy*4:.1f} L{tipx:.1f},{tipy:.1f} L{nx+8:.1f},{y-dy*4:.1f} Z"
            sil.append((path, ""))
            svg += f'<path d="{path}" fill="{pal["c3"]}" stroke="{pal["ol"]}" stroke-width="3.5" stroke-linejoin="round"/>'
    return {"back": svg, "sil": sil}

def ex_horn(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    yt, _ = prof(S, .5)
    path = f"M{a*.42:.1f},{yt+6:.1f} Q{a*.62:.1f},{yt-b*.25:.1f} {a*.82:.1f},{yt-b*.32:.1f} Q{a*.7:.1f},{yt-b*.05:.1f} {a*.62:.1f},{yt+10:.1f} Z"
    return {"back": f'<path d="{path}" fill="{pal["c1"]}" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round"/>', "sil": [(path, "")]}

def ex_bill(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    yt, _ = prof(S, .9)
    path = f"M{a*.85:.1f},{yt+2:.1f} L{a*1.75:.1f},{yt+b*.1:.1f} L{a*.95:.1f},{yt+b*.26:.1f} Z"
    return {"back": f'<path d="{path}" fill="{pal["c3"]}" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round"/>', "sil": [(path, "")]}

def ex_snout(p, S, pal, ang, mouth):
    return {}

def ex_lure(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    yt, _ = prof(S, .2)
    sw = math.sin(ang / 14 * 1.2) * 8
    bx, by = a * .95 + sw, yt - b * .55
    stalk = f"M{a*.15:.1f},{yt+6:.1f} Q{a*.55:.1f},{yt-b*.9:.1f} {bx:.1f},{by:.1f}"
    glow = pal.get("lure", "#fff27a")
    d = rgrad(f"{p}lure", [(0, "#ffffff"), (.4, glow), (1, glow, 0)], .5, .5, .5)
    s = (f'<path d="{stalk}" fill="none" stroke="{pal["ol"]}" stroke-width="9" stroke-linecap="round"/>'
         f'<path d="{stalk}" fill="none" stroke="{pal["c2"]}" stroke-width="4.5" stroke-linecap="round"/>'
         f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{b*.45:.1f}" fill="url(#{p}lure)"/>'
         f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{b*.13:.1f}" fill="{glow}" stroke="{pal["ol"]}" stroke-width="3"/>'
         f'<circle cx="{bx-b*.04:.1f}" cy="{by-b*.04:.1f}" r="{b*.045:.1f}" fill="#fff"/>')
    return {"defs": d, "front": s}

def ex_finlets(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    s, sil = "", []
    for k in range(5):
        u = -.5 - k * .09
        yt, yb = prof(S, u)
        for y, dy in ((yt, -1), (yb, 1)):
            path = f"M{u*a+5:.1f},{y:.1f} L{u*a-3:.1f},{y+dy*b*.16:.1f} L{u*a-7:.1f},{y:.1f} Z"
            s += f'<path d="{path}" fill="{pal["fin0"]}" stroke="{pal["ol"]}" stroke-width="2.5" stroke-linejoin="round"/>'
            sil.append((path, ""))
    return {"back": s, "sil": sil}

def ex_nostril(p, S, pal, ang, mouth):
    a, b = S["a"], S["b"]
    path = f"M{a*.92:.1f},{-b*.2:.1f} q{b*.25:.1f},{-b*.3:.1f} {b*.45:.1f},{-b*.2:.1f} q{-b*.15:.1f},{b*.2:.1f} {-b*.35:.1f},{b*.32:.1f} Z"
    return {"back": f'<path d="{path}" fill="{pal["fin0"]}" stroke="{pal["ol"]}" stroke-width="3" stroke-linejoin="round"/>', "sil": [(path, "")]}

def ex_eelfin(p, S, pal, ang, mouth):
    """continuous dorsal+anal ribbon following the waved body"""
    from gfish import contour
    C = contour(S, "closed", (ang / 14 + 1) * 2.1)
    top, bot = C["top"], C["bot"]
    h = S["b"] * .7
    tp = [(x, y - h * min(1, (S["a"] * .5 - x) / (S["a"] * .6))) for x, y in top if x < S["a"] * .45]
    bp = [(x, y + h * .8 * min(1, (S["a"] * .1 - x) / (S["a"] * .6))) for x, y in bot if x < S["a"] * .05]
    from gfish import cr
    seg_t = [(x, y + 6) for x, y in reversed([q for q in top if q[0] < S["a"] * .45])]
    path = cr(tp) + " L" + P(seg_t[0]) + cr(seg_t, move=False).replace("M", "") + " Z"
    path2 = cr(bp) + " L" + P((bp[-1][0], bp[-1][1] - h)) + " Z"
    tailtip = top[0]
    # tail cap joining top and bottom
    cap = f"M{top[2][0]:.1f},{top[2][1]-h*.9:.1f} Q{tailtip[0]-S['b']*.9:.1f},{(top[0][1]+bot[0][1])/2:.1f} {bot[2][0]:.1f},{bot[2][1]+h*.7:.1f} L{bot[4][0]:.1f},{bot[4][1]:.1f} L{top[4][0]:.1f},{top[4][1]:.1f} Z"
    g = lgrad(f"{p}eelf", [(0, pal["fin0"]), (1, pal["fin1"])], 0, 0, 0, 1)
    s = ""
    for q in (path, path2, cap):
        s += f'<path d="{q}" fill="url(#{p}eelf)" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round" opacity=".95"/>'
    return {"defs": g, "back": s, "sil": [(path, ""), (path2, ""), (cap, "")]}

EXTRAS = {"spines": ex_spines, "horn": ex_horn, "bill": ex_bill, "snout": ex_snout, "lure": ex_lure, "finlets": ex_finlets, "nostril": ex_nostril, "eel": ex_eelfin}
