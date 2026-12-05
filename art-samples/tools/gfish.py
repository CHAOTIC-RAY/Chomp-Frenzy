"""Generic glossy cartoon fish (pass 4). Mouth is built INTO the body contour:
- idle/closed: short curved line + lip tint, clipped inside the body near the snout tip
- open (eat): jaws rotate about a hinge; the body outline wraps into the lips (notch),
  the dark interior is a separate cavity drawn BEHIND the body; sticker = body + cavity only
- chomp: cheek bulge is a bump of the body contour itself
Fish face RIGHT, origin at body centre, half length a=120 units."""
import math, colorsys, zlib
from fx import fin, sticker, outlined, body_layers, eye_big, blush, lgrad, rgrad, common_defs, pt as P

A = 120.0

# ------------------------------------------------------------------ colour
def hx(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))

def tohex(r, g, b):
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(v * 255))) for v in (r, g, b))

def mixc(a, b, t):
    A_, B_ = hx(a), hx(b)
    return tohex(*[A_[i] + (B_[i] - A_[i]) * t for i in range(3)])

def hls(c, dl=0.0, sm=1.0, l=None):
    h, L, s = colorsys.rgb_to_hls(*hx(c))
    if chroma(c) < .1:
        s = min(s, .15)
    L = l if l is not None else L + dl
    return tohex(*colorsys.hls_to_rgb(h, max(0, min(1, L)), max(0, min(1, s * sm))))

def chroma(c):
    v = hx(c)
    return max(v) - min(v)

def boost(c):
    h, L, s = colorsys.rgb_to_hls(*hx(c))
    if chroma(c) < .1:
        return tohex(*colorsys.hls_to_rgb(h, min(L, .9), min(s, .15)))
    if s > .15:
        s = min(1, s * 1.25 + .06)
        L = max(.38, min(.62, L))
    return tohex(*colorsys.hls_to_rgb(h, L, s))

def make_pal(body, fin_c, lip=None):
    c2 = boost(body)
    h, L, s = colorsys.rgb_to_hls(*hx(c2))
    if chroma(body) < .1:
        s = min(s, .15)
        c2 = tohex(*colorsys.hls_to_rgb(h, L, s))
    pal = dict(
        c0=hls(c2, l=min(.9, L + .24), sm=1.0), c1=hls(c2, l=min(.84, L + .1), sm=1.05), c2=c2,
        c3=hls(c2, l=max(.16, L - .14), sm=1.1), c4=hls(c2, l=max(.1, L - .3), sm=1.15),
        ol=hls(c2, l=min(.2, max(.11, L * .32)), sm=1.3 if s > .15 else .6),
        glow=hls(c2, l=min(.9, L + .25)), rim=hls(c2, l=min(.96, L + .4), sm=.7),
        fin0=boost(fin_c), fin1=hls(boost(fin_c), l=min(.9, colorsys.rgb_to_hls(*hx(boost(fin_c)))[1] + .3)),
    )
    lipb = lip or mixc(c2, "#ff7a9a", .35)
    pal["lip"] = lipb
    pal["lipc"] = hls(lipb, l=min(.85, colorsys.rgb_to_hls(*hx(lipb))[1] + .15))
    pal["lipd"] = hls(lipb, dl=-.1)
    return pal

# ------------------------------------------------------------------ geometry
def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

def rot(p, c, ang):
    s, co = math.sin(ang), math.cos(ang)
    dx, dy = p[0] - c[0], p[1] - c[1]
    return (c[0] + co * dx - s * dy, c[1] + s * dx + co * dy)

def cr(pts, move=True):
    s = f"M{P(pts[0])}" if move else ""
    n = len(pts)
    for i in range(n - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < n else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s += f" C{P(c1)} {P(c2)} {P(p2)}"
    return s

def prof(S, u):
    a, b, c = S["a"], S["b"], S["c"]
    if u >= c:
        base = max(0.0, 1 - ((u - c) / (1 - c)) ** 2)
        ht = base ** S["kf"]
        hb = base ** S.get("kfb", S["kf"])
    else:
        base = max(0.0, 1 - ((c - u) / (1 + c)) ** 2)
        ht = hb = S["pt"] + (1 - S["pt"]) * base ** S["kb"]
    t = max(0.0, (u - c) / (1 - c))
    cy = S["ny"] * b * (t * t * (3 - 2 * t))
    hump = S.get("hump", 0) * b * math.exp(-((u - S.get("humpx", .45)) / .22) ** 2)
    return cy - b * ht - hump, cy + b * S.get("belly", 1) * hb

def wave_y(S, x, ph):
    amp = S.get("wave", 0)
    if not amp:
        return 0
    u = x / S["a"]
    return amp * S["b"] * math.sin(u * 4.2 + ph) * (1 - u) * .5

def contour(S, mouth="closed", ph=0.0):
    """Returns dict(body=path, sil=[paths], cavity=path|None, geo=...)."""
    a, b = S["a"], S["b"]
    N = 56
    us = [-1 + 2 * math.sin(math.pi / 2 * i / N) for i in range(N + 1)]
    top = [(u * a, prof(S, u)[0]) for u in us]
    bot = [(u * a, prof(S, u)[1]) for u in us]
    if S.get("wave"):
        top = [(x, y + wave_y(S, x, ph)) for x, y in top]
        bot = [(x, y + wave_y(S, x, ph)) for x, y in bot]
    tip = top[-1]
    geo = {"tip": tip}
    if mouth == "chomp":
        bump = S.get("cheek", .3) * .6
        # round cheek: a broad, soft swelling of the lower contour behind the snout (no pinch at the tip)
        bot = [(x, y + bump * b * math.exp(-((x / a - .3) / .34) ** 2) * smooth(1.0, .82, x / a)) for x, y in bot]
        top = [(x, y - bump * .25 * b * math.exp(-((x / a - .3) / .34) ** 2)) for x, y in top]
    if mouth in ("open", "o", "gape"):
        jaw, tu, tl, ts = {"open": (S.get("jaw", .58), 24, 44, .1), "gape": (S.get("jaw", .58) * 1.1, 28, 52, .095),
                           "o": (.26, 9, 16, .1)}[mouth]
        H = (a * (1 - jaw), tip[1])
        def w(x):
            return smooth(H[0] - .55 * a, H[0] + .35 * a, x)
        top = [rot(p, H, -math.radians(tu) * w(p[0])) for p in top]
        bot = [rot(p, H, math.radians(tl) * w(p[0])) for p in bot]
        Ut, Lt = top[-1], bot[-1]
        t = ts * b * S.get("lip", 1.0) * (1.0 if mouth != "o" else 1.1)
        t = min(t, (Lt[1] - Ut[1]) * .32)
        Ru = lambda v: rot(v, (0, 0), -math.radians(tu))
        Rl = lambda v: rot(v, (0, 0), math.radians(tl))
        def add(p, v):
            return (p[0] + v[0], p[1] + v[1])
        Ui = add(Ut, Ru((-t * .2, t)))
        Li = add(Lt, Rl((-t * .2, -t)))
        T = (H[0] + a * (.1 if mouth != "o" else .2), (Ui[1] + Li[1]) / 2 + (Li[1] - Ui[1]) * .05)
        cu1, cu2 = add(Ut, Ru((t * .7, 0))), add(Ui, Ru((t * .7, 0)))
        cl1, cl2 = add(Li, Rl((t * .7, 0))), add(Lt, Rl((t * .7, 0)))
        inner = (f" C{P(cu1)} {P(cu2)} {P(Ui)} Q{T[0]:.1f},{Ui[1]:.1f} {P(T)} Q{T[0]:.1f},{Li[1]:.1f} {P(Li)}"
                 f" C{P(cl1)} {P(cl2)} {P(Lt)}")
        body = cr(top) + inner + cr(list(reversed(bot)), move=False) + " Z"
        # cavity (behind body): inner edge + rounded front closure
        fx_ = max(Ut[0], Lt[0]) + t * .55
        cav = (f"M{P(Ut)} L{P(Ui)} Q{T[0]:.1f},{Ui[1]:.1f} {P(T)} Q{T[0]:.1f},{Li[1]:.1f} {P(Li)} L{P(Lt)}"
               f" C{fx_:.1f},{Lt[1]:.1f} {fx_:.1f},{Ut[1]:.1f} {P(Ut)} Z")
        geo.update(Ut=Ut, Lt=Lt, Ui=Ui, Li=Li, T=T, t=t, H=H, tu=tu, tl=tl)
        return dict(body=body, sil=[body, cav], cavity=cav, geo=geo, top=top, bot=bot)
    body = cr(top) + cr(list(reversed(bot)), move=False) + " Z"
    return dict(body=body, sil=[body], cavity=None, geo=geo, top=top, bot=bot)

# ------------------------------------------------------------------ fins
def F(p, name, pts, pal, rays=7, op=1.0, olw=4.5):
    A_, c1, c2, T, d1, d2, B = pts
    return fin(p, name, A_, c1, c2, T, d1, d2, B, pal, rays=rays, opacity=op, ol_w=olw)

def tail_parts(p, S, pal, ang):
    a, b = S["a"], S["b"]
    kind = S.get("tail", "fan")
    yt, yb = prof(S, -1)
    px = -a + 2
    tl, th = S.get("tl", .55) * a, S.get("th", .75) * b
    out = []
    if kind == "none":
        return out
    if kind in ("fan", "round"):
        out.append(F(p, "tail", ((px + 8, yt * .9), (px - tl * .3, -th * 1.05), (px - tl * 1.0, -th * .95), (px - tl * 1.1, 0),
                                 (px - tl * 1.0, th * .95), (px - tl * .3, th * 1.05), (px + 8, yb * .9)), pal, rays=8))
    elif kind in ("fork", "lunate", "lyre", "shark"):
        sharp = {"fork": .45, "lunate": .25, "lyre": .5, "shark": .4}[kind]
        up_len = 1.35 if kind == "shark" else 1.0
        lo_len = .75 if kind == "shark" else 1.0
        fil = 1.35 if kind == "lyre" else 1.0
        out.append(F(p, "tailu", ((px + 8, yt * .95), (px - tl * .25, yt - th * .3), (px - tl * .8 * up_len, -th * up_len * fil * .95), (px - tl * up_len * fil, -th * up_len * fil),
                                  (px - tl * .75 * sharp - tl * .2, -th * .45), (px - tl * sharp, -th * .05), (px + 8, 0)), pal, rays=5))
        out.append(F(p, "taild", ((px + 8, 0), (px - tl * sharp, th * .05), (px - tl * .75 * sharp - tl * .2, th * .45), (px - tl * lo_len * fil, th * lo_len * fil),
                                  (px - tl * .8 * lo_len, th * lo_len * fil * .95), (px - tl * .25, yb + th * .3), (px + 8, yb * .95)), pal, rays=5))
    return out

def dorsal_parts(p, S, pal):
    a, b = S["a"], S["b"]
    kind = S.get("dorsal", "ribbon")
    dh = S.get("dh", .45) * b
    out = []
    yt0, _ = prof(S, .35)
    ytm, _ = prof(S, -.2)
    ytb, _ = prof(S, -.75)
    if kind == "ribbon":
        out.append(F(p, "dors", ((a * .35, yt0 + 6), (a * .25, yt0 - dh * .9), (-a * .2, ytm - dh * 1.2), (-a * .9, ytb - dh * .6),
                                 (-a * .8, ytb - 2), (-a * .7, ytb + 6), (-a * .65, ytb + 10)), pal, rays=8))
    elif kind == "sail":
        out.append(F(p, "dors", ((a * .3, yt0 + 6), (a * .2, yt0 - dh * 1.6), (-a * .3, ytm - dh * 2.0), (-a * .85, ytb - dh * .9),
                                 (-a * .78, ytb - 4), (-a * .7, ytb + 4), (-a * .62, ytb + 10)), pal, rays=10))
    elif kind == "tri":
        x0 = S.get("dx", .05)
        ya, _ = prof(S, x0 + .2)
        yb2, _ = prof(S, x0 - .25)
        out.append(F(p, "dors", ((a * (x0 + .2), ya + 8), (a * (x0 + .12), ya - dh * .9), (a * (x0 - .05), ya - dh * 1.6), (a * (x0 - .2), yb2 - dh * 1.5),
                                 (a * (x0 - .22), yb2 - dh * .7), (a * (x0 - .22), yb2 - 4), (a * (x0 - .3), yb2 + 8)), pal, rays=3, op=1.0))
    elif kind == "pennant":
        out.append(F(p, "dors", ((a * .3, yt0 + 6), (a * .1, yt0 - dh * 1.4), (-a * .5, ytm - dh * 2.6), (-a * 1.25, ytm - dh * 3.1),
                                 (-a * .6, ytm - dh * 1.6), (-a * .5, ytb - dh * .2), (-a * .55, ytb + 10)), pal, rays=6))
    elif kind == "spiky":
        for k in range(7):
            u = .3 - k * .14
            y0, _ = prof(S, u)
            h = dh * (2.1 - abs(k - 2) * .18)
            out.append(F(p, f"sp{k}", ((a * u + 7, y0 + 6), (a * u + 4, y0 - h * .5), (a * u - 2, y0 - h * .9), (a * u - 6, y0 - h),
                                       (a * u - 8, y0 - h * .6), (a * u - 9, y0 - h * .2), (a * u - 9, y0 + 6)), pal, rays=1, olw=3.5))
    return out

def anal_parts(p, S, pal):
    a, b = S["a"], S["b"]
    kind = S.get("anal", S.get("dorsal", "ribbon"))
    dh = S.get("ah", S.get("dh", .45) * .8) * b
    _, yb0 = prof(S, .05)
    _, ybm = prof(S, -.35)
    _, ybb = prof(S, -.78)
    out = []
    if kind in ("ribbon", "spiky"):
        out.append(F(p, "anal", ((a * .05, yb0 - 6), (-a * .05, yb0 + dh * .9), (-a * .45, ybm + dh * 1.1), (-a * .92, ybb + dh * .55),
                                 (-a * .82, ybb + 2), (-a * .74, ybb - 4), (-a * .66, ybb - 8)), pal, rays=6))
    elif kind in ("sail", "pennant"):
        out.append(F(p, "anal", ((a * .05, yb0 - 6), (-a * .05, yb0 + dh * 1.5), (-a * .4, ybm + dh * 1.9), (-a * .88, ybb + dh * .9),
                                 (-a * .8, ybb + 4), (-a * .72, ybb - 4), (-a * .64, ybb - 8)), pal, rays=8))
    elif kind == "tri":
        out.append(F(p, "anal", ((-a * .45, ybm - 6), (-a * .5, ybm + dh * .6), (-a * .6, ybm + dh * .9), (-a * .68, ybb + dh * .8),
                                 (-a * .68, ybb + 2), (-a * .66, ybb - 2), (-a * .62, ybb - 6)), pal, rays=2))
    return out

def pec_part(p, S, pal, ang, sweep=0):
    a, b = S["a"], S["b"]
    x0, y0 = a * S.get("pecx", .3), b * S.get("pecy", .25)
    L = S.get("pecl", .42) * a * (1.0 if S.get("pec", "fan") != "big" else 1.9)
    d, s, _ = F(p, "pec", ((x0, y0 - b * .06), (x0 - L * .3, y0 - b * .18), (x0 - L * .8, y0 - b * .02), (x0 - L, y0 + b * .35),
                           (x0 - L * .55, y0 + b * .45), (x0 - L * .1, y0 + b * .3), (x0 + 2, y0 + b * .14)), pal, rays=5, op=.85, olw=4)
    return d, f'<g transform="rotate({ang * .5 + sweep:.1f} {x0:.1f} {y0:.1f})">{s}</g>'

# ------------------------------------------------------------------ patterns
def pattern_svg(p, S, pal, pats):
    a, b = S["a"], S["b"]
    d, s = "", ""
    for k, pt_ in enumerate(pats):
        kind = pt_[0]
        if kind == "belly":
            col = pt_[1]
            d += lgrad(f"{p}bl{k}", [(0, col, 0), (.45, col, .85), (1, col, 1)], 0, 0, 0, 1)
            s += f'<path d="M{-a*1.2:.1f},{b*.05:.1f} Q0,{-b*.12:.1f} {a*1.2:.1f},{b*.1:.1f} L{a*1.2:.1f},{b*1.6:.1f} L{-a*1.2:.1f},{b*1.6:.1f} Z" fill="url(#{p}bl{k})"/>'
        elif kind == "bands":   # crisp bold bands with dark edges: ("bands", col, edge, [(x, w, bulge)...])
            col, edge, lst = pt_[1], pt_[2], pt_[3]
            d += lgrad(f"{p}bd{k}", [(0, "#ffffff"), (.7, col), (1, mixc(col, pal["c3"], .25))], 0, 0, 0, 1)
            for (x, w, bl) in lst:
                x, w = x * a, w * a
                pth = f"M{x-w:.1f},{-b*1.4:.1f} Q{x-w+a*bl:.1f},0 {x-w:.1f},{b*1.4:.1f} L{x+w:.1f},{b*1.4:.1f} Q{x+w+a*bl:.1f},0 {x+w:.1f},{-b*1.4:.1f} Z"
                s += f'<path d="{pth}" fill="url(#{p}bd{k})" stroke="{edge}" stroke-width="{max(4.5, a*.04):.1f}" stroke-linejoin="round"/>'
        elif kind == "bars":    # thin dark vertical bars
            col, lst = pt_[1], pt_[2]
            for (x, w) in lst:
                x, w = x * a, w * a
                s += f'<path d="M{x-w:.1f},{-b*1.4:.1f} Q{x-w+a*.08:.1f},0 {x-w:.1f},{b*1.4:.1f} L{x+w:.1f},{b*1.4:.1f} Q{x+w+a*.08:.1f},0 {x+w:.1f},{-b*1.4:.1f} Z" fill="{col}" opacity=".92"/>'
        elif kind == "hstripes":
            col, lst = pt_[1], pt_[2]
            for (y, w) in lst:
                y, w = y * b, w * b
                s += f'<path d="M{-a*1.3:.1f},{y:.1f} Q0,{y-b*.1:.1f} {a*1.3:.1f},{y+b*.06:.1f}" fill="none" stroke="{col}" stroke-width="{w:.1f}" stroke-linecap="round"/>'
        elif kind == "spots":
            col, n, r0, seed = pt_[1], pt_[2], pt_[3], pt_[4] if len(pt_) > 4 else 7
            import random
            R = random.Random(seed)
            for _ in range(n):
                x, y = R.uniform(-a * .95, a * .7), R.uniform(-b * .95, b * .95)
                r = R.uniform(r0 * .6, r0 * 1.2) * b
                s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{col}" opacity=".9"/>'
        elif kind == "front":   # bicolour: front part a different colour
            col, x0 = pt_[1], pt_[2] * a
            s += f'<path d="M{x0:.1f},{-b*1.5:.1f} Q{x0-a*.15:.1f},0 {x0:.1f},{b*1.5:.1f} L{a*1.3:.1f},{b*1.5:.1f} L{a*1.3:.1f},{-b*1.5:.1f} Z" fill="{col}"/>'
        elif kind == "back":
            col, x0 = pt_[1], pt_[2] * a
            s += f'<path d="M{x0:.1f},{-b*1.5:.1f} Q{x0+a*.1:.1f},0 {x0:.1f},{b*1.5:.1f} L{-a*1.3:.1f},{b*1.5:.1f} L{-a*1.3:.1f},{-b*1.5:.1f} Z" fill="{col}"/>'
        elif kind == "eyeband":
            col = pt_[1]
            ex = a * S.get("ex", .55)
            s += f'<path d="M{ex-a*.12:.1f},{-b*1.4:.1f} L{ex+a*.08:.1f},{-b*1.4:.1f} L{ex+a*.16:.1f},{b*1.4:.1f} L{ex-a*.06:.1f},{b*1.4:.1f} Z" fill="{col}"/>'
        elif kind == "saddle":
            col = pt_[1]
            s += f'<ellipse cx="{-a*.2:.1f}" cy="{-b*.95:.1f}" rx="{a*.55:.1f}" ry="{b*.55:.1f}" fill="{col}"/>'
        elif kind == "lines":   # wavy horizontal lines (emperor angelfish etc.)
            col, n = pt_[1], pt_[2]
            for i in range(n):
                y = -b * .85 + i * b * 1.7 / max(1, n - 1)
                s += f'<path d="M{-a*1.2:.1f},{y:.1f} q{a*.3:.1f},{-b*.12:.1f} {a*.6:.1f},0 t{a*.6:.1f},0 t{a*.6:.1f},0 t{a*.6:.1f},0" fill="none" stroke="{col}" stroke-width="{b*.07:.1f}" stroke-linecap="round" transform="rotate(-8)"/>'
        elif kind == "net":     # honeycomb / reticulated
            col = pt_[1]
            d += (f'<pattern id="{p}net{k}" patternUnits="userSpaceOnUse" width="{b*.36:.1f}" height="{b*.32:.1f}">'
                  f'<circle cx="{b*.18:.1f}" cy="{b*.16:.1f}" r="{b*.12:.1f}" fill="{col}"/></pattern>')
            s += f'<rect x="{-a*1.3:.1f}" y="{-b*1.5:.1f}" width="{a*2.6:.1f}" height="{b*3:.1f}" fill="url(#{p}net{k})"/>'
        elif kind == "tailband":
            col = pt_[1]
            s += f'<path d="M{-a*.62:.1f},{-b*1.5:.1f} Q{-a*.72:.1f},0 {-a*.62:.1f},{b*1.5:.1f} L{-a*1.3:.1f},{b*1.5:.1f} L{-a*1.3:.1f},{-b*1.5:.1f} Z" fill="{col}"/>'
        elif kind == "gills":
            col = pt_[1]
            for i in range(3):
                x = a * (.38 - i * .07)
                s += f'<path d="M{x:.1f},{-b*.35:.1f} Q{x-a*.04:.1f},0 {x:.1f},{b*.35:.1f}" fill="none" stroke="{col}" stroke-width="{max(3, b*.045):.1f}" stroke-linecap="round" opacity=".6"/>'
        elif kind == "scars":
            col = pt_[1]
            for (x, y, l) in ((-.1, -.4, .3), (.15, -.1, .22), (-.4, .1, .25)):
                s += f'<path d="M{a*x:.1f},{b*y:.1f} l{a*l:.1f},{b*.25:.1f} M{a*(x+.06):.1f},{b*(y+.02):.1f} l{-a*.06:.1f},{b*.14:.1f}" stroke="{col}" stroke-width="{b*.06:.1f}" stroke-linecap="round" fill="none"/>'
    return d, s

# ------------------------------------------------------------------ eyes (wrap eye_big with a curved lid instead of a 'hat')
def eye(p, x, y, r, pal, kind, mood, iris):
    if mood == "lid" and kind in ("open", "eager"):
        d, o = eye_big(p, x, y, r, pal, kind, "none", iris)
        ol = pal["ol"]
        sw = max(4.5, r * .15)
        # sagging curved lid clipped to the eyeball, lower edge = smooth arc
        lid = f"M{x-r*1.1:.1f},{y-r*.42:.1f} Q{x:.1f},{y-r*.02:.1f} {x+r*1.1:.1f},{y-r*.58:.1f} L{x+r*1.1:.1f},{y-r*1.2:.1f} L{x-r*1.1:.1f},{y-r*1.2:.1f} Z"
        d += lgrad(f"{p}lidg", [(0, pal["c1"]), (1, pal["c2"])], 0, 0, 0, 1)
        o += f'<g clip-path="url(#{p}eclip)"><path d="{lid}" fill="url(#{p}lidg)"/></g>'
        o += f'<path d="M{x-r*.92:.1f},{y-r*.4:.1f} Q{x:.1f},{y-r*.02:.1f} {x+r*.86:.1f},{y-r*.56:.1f}" fill="none" stroke="{ol}" stroke-width="{sw*1.2:.1f}" stroke-linecap="round"/>'
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{ol}" stroke-width="{sw:.1f}"/>'
        o += f'<path d="M{x+r*.8:.1f},{y-r*.6:.1f} q{r*.22:.1f},{-r*.02:.1f} {r*.36:.1f},{-r*.2:.1f}" fill="none" stroke="{ol}" stroke-width="{sw*.9:.1f}" stroke-linecap="round"/>'
        return d, o
    return eye_big(p, x, y, r, pal, kind, mood, iris)

# ------------------------------------------------------------------ mouth decorations (all clipped to the body)
def mouth_inside(p, S, pal, kind, geo):
    a, b = S["a"], S["b"]
    ol, lipc = pal["ol"], pal["lipc"]
    tx, ty = geo["tip"]
    s_ = S.get("ms", 1.0) * b / 90
    o = ""
    if kind in ("closed", "smile", "chomp"):
        L = (24 if kind == "closed" else 30) * s_
        up = (6 if kind == "closed" else 12) * s_
        if kind == "chomp":
            L, up = 26 * s_, -2 * s_
        o += f'<ellipse cx="{tx-L*.5:.1f}" cy="{ty+6*s_:.1f}" rx="{L*.75:.1f}" ry="{7*s_:.1f}" fill="{lipc}" opacity=".8" filter="url(#{p}b2)"/>'
        o += f'<ellipse cx="{tx-L*.55:.1f}" cy="{ty+5*s_:.1f}" rx="{L*.25:.1f}" ry="{1.8*s_:.1f}" fill="#fff" opacity=".75"/>'
        if kind == "chomp":
            o += f'<path d="M{tx+2:.1f},{ty-1*s_:.1f} q{-7*s_:.1f},{-6*s_:.1f} {-13*s_:.1f},0 t{-13*s_:.1f},0" fill="none" stroke="{ol}" stroke-width="{4.4*s_:.1f}" stroke-linecap="round"/>'
        else:
            o += f'<path d="M{tx+2:.1f},{ty:.1f} C{tx-8*s_:.1f},{ty+4*s_:.1f} {tx-(L-10*s_):.1f},{ty+3*s_:.1f} {tx-L:.1f},{ty-up:.1f}" fill="none" stroke="{ol}" stroke-width="{4.4*s_:.1f}" stroke-linecap="round"/>'
    elif kind == "frown":
        w = 36 * s_
        o += f'<path d="M{tx+2:.1f},{ty+4*s_:.1f} Q{tx-w*.45:.1f},{ty-12*s_:.1f} {tx-w:.1f},{ty+8*s_:.1f}" fill="none" stroke="{lipc}" stroke-width="{13*s_:.1f}" stroke-linecap="round"/>'
        o += f'<path d="M{tx+2:.1f},{ty+9*s_:.1f} Q{tx-w*.45:.1f},{ty-6*s_:.1f} {tx-w:.1f},{ty+13*s_:.1f}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="{2.6*s_:.1f}" stroke-linecap="round"/>'
        o += f'<path d="M{tx+2:.1f},{ty+1*s_:.1f} Q{tx-w*.45:.1f},{ty-15*s_:.1f} {tx-w:.1f},{ty+5*s_:.1f}" fill="none" stroke="{ol}" stroke-width="{4.6*s_:.1f}" stroke-linecap="round"/>'
    elif kind == "wavy":
        o += f'<path d="M{tx+2:.1f},{ty:.1f} q{-6*s_:.1f},{-7*s_:.1f} {-12*s_:.1f},0 t{-12*s_:.1f},0 t{-12*s_:.1f},0" fill="none" stroke="{ol}" stroke-width="{4.2*s_:.1f}" stroke-linecap="round"/>'
    return o

def cavity_svg(p, S, pal, geo, cav):
    """Mouth interior, drawn BEHIND the body, clipped to the cavity path."""
    Ut, Lt, Ui, Li, T, t = geo["Ut"], geo["Lt"], geo["Ui"], geo["Li"], geo["T"], geo["t"]
    d = f'<clipPath id="{p}cav"><path d="{cav}"/></clipPath>'
    d += rgrad(f"{p}mint", [(0, "#2a0410"), (.5, "#5e0a1a"), (1, "#a8243a")], .2, .5, .9)
    d += lgrad(f"{p}tng", [(0, "#ffa8c0"), (1, "#ff5a80")])
    s = f'<path d="{cav}" fill="url(#{p}mint)" stroke="{pal["ol"]}" stroke-width="5"/>'
    s += f'<g clip-path="url(#{p}cav)">'
    s += f'<ellipse cx="{T[0]:.1f}" cy="{T[1]:.1f}" rx="{t*1.6:.1f}" ry="{t*2:.1f}" fill="#12010a" opacity=".7" filter="url(#{p}b4)"/>'
    tx, ty = (Li[0] + T[0]) / 2 + t * .3, Li[1] - t * .15
    s += f'<ellipse cx="{tx:.1f}" cy="{ty:.1f}" rx="{(Li[0]-T[0])*.55+t:.1f}" ry="{t*.95:.1f}" fill="url(#{p}tng)" transform="rotate({geo["tl"]*.5:.1f} {tx:.1f} {ty:.1f})"/>'
    s += f'<path d="M{tx-t:.1f},{ty-t*.2:.1f} q{t:.1f},{-t*.4:.1f} {t*2:.1f},0" fill="none" stroke="#ff3a66" stroke-width="2.5" opacity=".8"/>'
    if S.get("teeth"):
        n = S.get("teeth")
        for k in range(n):
            f_ = (k + .5) / n
            ux = Ui[0] + (T[0] - Ui[0]) * f_ * .85
            uy = Ui[1] + (T[1] - Ui[1]) * f_ * f_ * .5
            sz = t * .55 * (1 - f_ * .4)
            s += f'<path d="M{ux-sz*.55:.1f},{uy-2:.1f} L{ux:.1f},{uy+sz*1.3:.1f} L{ux+sz*.55:.1f},{uy-2:.1f} Z" fill="#fffdf2" stroke="{pal["ol"]}" stroke-width="1.6" stroke-linejoin="round"/>'
            lx = Li[0] + (T[0] - Li[0]) * f_ * .85
            ly = Li[1] + (T[1] - Li[1]) * f_ * f_ * .5
            s += f'<path d="M{lx-sz*.5:.1f},{ly+2:.1f} L{lx:.1f},{ly-sz*1.1:.1f} L{lx+sz*.5:.1f},{ly+2:.1f} Z" fill="#fffdf2" stroke="{pal["ol"]}" stroke-width="1.6" stroke-linejoin="round"/>'
    s += '</g>'
    return d, s

def lips_svg(p, S, pal, geo):
    """Lip shading inside the body clip: lighter lip-tint band along the notch + highlight on the upper lip."""
    Ut, Lt, Ui, Li, T, t = geo["Ut"], geo["Lt"], geo["Ui"], geo["Li"], geo["T"], geo["t"]
    inner = f"M{P(Ut)} L{P(Ui)} Q{T[0]:.1f},{Ui[1]:.1f} {P(T)} Q{T[0]:.1f},{Li[1]:.1f} {P(Li)} L{P(Lt)}"
    s = f'<path d="{inner}" fill="none" stroke="{pal["lipc"]}" stroke-width="{t*1.5:.1f}" stroke-linejoin="round" opacity=".85" filter="url(#{p}b2)"/>'
    s += f'<path d="{inner}" fill="none" stroke="{pal["lipd"]}" stroke-width="{t*.45:.1f}" stroke-linejoin="round" opacity=".35"/>'
    # highlight on upper lip (just inside the outer edge) and a small one on the lower lip
    s += f'<path d="M{Ut[0]-t*1.6:.1f},{Ut[1]-t*.2:.1f} Q{Ut[0]-t*.5:.1f},{Ut[1]-t*.55:.1f} {Ut[0]+t*.25:.1f},{Ut[1]+t*.2:.1f}" fill="none" stroke="#fff" stroke-width="{max(2.5,t*.28):.1f}" stroke-linecap="round" opacity=".85"/>'
    s += f'<ellipse cx="{Lt[0]-t*.6:.1f}" cy="{Lt[1]+t*.1:.1f}" rx="{t*.45:.1f}" ry="{t*.18:.1f}" fill="#fff" opacity=".7"/>'
    return s

# ------------------------------------------------------------------ the fish
def fish(p, S, pal, *, frame=0, mouth="closed", eye_kind="open", mood="plain", tint=None, glow=None, extras=None, sweep=0):
    """frame: tail angle index (-1,0,1). Returns full <g> svg (sticker + fish), centred at origin."""
    a, b = S["a"], S["b"]
    ang = [-14, 0, 14][frame + 1] if isinstance(frame, int) and -1 <= frame <= 1 else frame
    ph = (frame + 1) * 2.1
    if tint:
        pal = {k: (mixc(v, tint[0], tint[1]) if k not in ("lip", "lipc", "lipd") else v) for k, v in pal.items()}
    C = contour(S, mouth, ph)
    defs = common_defs(p)
    sil, back, front = [], "", ""
    # tail (rotates about peduncle)
    tr = f"rotate({ang} {-a:.1f} 0)"
    tsvg = ""
    for (d_, s_, path) in tail_parts(p, S, pal, ang):
        defs += d_; tsvg += s_; sil.append((path, tr))
    back += f'<g transform="{tr}">{tsvg}</g>'
    for (d_, s_, path) in dorsal_parts(p, S, pal) + anal_parts(p, S, pal):
        defs += d_; back = s_ + back if True else back; sil.append((path, ""))
    ex_back, ex_front, ex_sil, ex_defs = "", "", [], ""
    for e in (extras or []):
        r = e(p, S, pal, ang, mouth)
        ex_defs += r.get("defs", ""); ex_back += r.get("back", ""); ex_front += r.get("front", ""); ex_sil += r.get("sil", [])
    defs += ex_defs
    sil += [(q, "") for q in C["sil"]] + ex_sil
    # cavity behind body
    cav = ""
    if C["cavity"]:
        d_, cav = cavity_svg(p, S, pal, C["geo"], C["cavity"])
        defs += d_
    # body + layered shading + pattern + lips
    pd, ps = pattern_svg(p, S, pal, S.get("pats", []))
    defs += pd
    mid2 = ps
    ao = [(a * .1, -b * .92, a * .5, b * .13, 0), (-a * .25, b * .96, a * .5, b * .12, 0)]
    spec = (a * .45, -b * .72, -a * .35, -b * .8, 7)
    d4, layers = body_layers(p, C["body"], pal, a, b, mid2=mid2, ao=ao, spec=spec, scales=False, speckle=False)
    defs += d4
    inner_extra = ""
    if C["cavity"]:
        inner_extra += lips_svg(p, S, pal, C["geo"])
    else:
        inner_extra += mouth_inside(p, S, pal, mouth, C["geo"])
    inner_extra += blush(p, a * S.get("ex", .55) - a * .02, b * .35, a * .1, b * .1, "#ff4a6a", .45)
    body_g = outlined(p, C["body"], "none", pal, 5, 12, bot=[(-a * 2, a * 2, b * .15), (-a * 2, -a * .6, -b * 2)])
    body_g += layers.replace("</g>", "", 0)
    body_g += f'<g clip-path="url(#{p}clip)">{inner_extra}</g>'
    body_g += f'<path d="{C["body"]}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    # pectoral + eye
    d5, pecs = pec_part(p, S, pal, ang, sweep)
    defs += d5
    ex = a * S.get("ex", .55) - (a * .05 if mouth in ("open", "gape") else 0)
    ey = b * S.get("ey", -.18)
    er = S.get("er", .34) * b * S.get("ers", 1.0)
    d6, e = eye(p, ex, ey, er, pal, eye_kind, mood, S.get("iris", "#2f8bff"))
    defs += d6
    front += pecs + ex_front + e
    g = ""
    if glow:
        g += f'<g opacity=".85" filter="url(#{p}b7)">' + sticker(sil, 34).replace('fill="#fff" stroke="#fff"', f'fill="{glow}" stroke="{glow}"') + '</g>'
    out = g + sticker(sil) + back + ex_back + cav + body_g + front
    return defs, out
