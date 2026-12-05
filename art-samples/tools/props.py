"""Seabed props + per-region backgrounds in the pass-4 style."""
import math, random
from gfish import make_pal, mixc, hls, cr
from fx import sticker, outlined, body_layers, lgrad, rgrad, common_defs, pt as P

def _shaded(p, path, pal, w, h, spec=None):
    d4, layers = body_layers(p, path, pal, w, h, scales=False, speckle=False, spec=spec, belly_glow=False)
    return d4, outlined(p, path, "none", pal, 5, 9, bot=[(-400, 400, h * .3)]) + layers + f'<path d="{path}" fill="none" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'

def staghorn(p, col, seed=1, sway=0):
    R = random.Random(seed)
    pal = make_pal(col, col)
    branches = []
    def br(x, y, ang, L, w, depth):
        x2, y2 = x + math.cos(ang) * L + sway * (1 - y / 200) * .1, y + math.sin(ang) * L
        branches.append((x, y, x2, y2, w))
        if depth > 0:
            for da in (-.5, .45):
                br(x2, y2, ang + da + R.uniform(-.15, .15), L * .72, w * .74, depth - 1)
    br(0, 0, -math.pi / 2, 70, 26, 3)
    defs = common_defs(p)
    lines = "".join(f'<line x1="{a:.1f}" y1="{b:.1f}" x2="{c:.1f}" y2="{d:.1f}" stroke-width="{w:.1f}"/>' for a, b, c, d, w in branches)
    out = f'<g stroke="#fff" stroke-linecap="round">' + lines.replace('stroke-width="', 'stroke-width="1') + '</g>'
    out = ''.join(f'<line x1="{a:.1f}" y1="{b:.1f}" x2="{c:.1f}" y2="{d:.1f}" stroke="#fff" stroke-width="{w+14:.1f}" stroke-linecap="round"/>' for a, b, c, d, w in branches)
    out += ''.join(f'<line x1="{a:.1f}" y1="{b:.1f}" x2="{c:.1f}" y2="{d:.1f}" stroke="{pal["ol"]}" stroke-width="{w+8:.1f}" stroke-linecap="round"/>' for a, b, c, d, w in branches)
    out += ''.join(f'<line x1="{a:.1f}" y1="{b:.1f}" x2="{c:.1f}" y2="{d:.1f}" stroke="{pal["c2"]}" stroke-width="{w:.1f}" stroke-linecap="round"/>' for a, b, c, d, w in branches)
    out += ''.join(f'<line x1="{a-w*.18:.1f}" y1="{b:.1f}" x2="{c-w*.18:.1f}" y2="{d:.1f}" stroke="{pal["c0"]}" stroke-width="{w*.35:.1f}" stroke-linecap="round" opacity=".8"/>' for a, b, c, d, w in branches)
    out += ''.join(f'<circle cx="{c:.1f}" cy="{d:.1f}" r="{w*.42:.1f}" fill="{pal["c0"]}"/>' for a, b, c, d, w in branches if w < 12)
    return defs, out

def brain(p, col):
    pal = make_pal(col, col)
    path = "M-80,0 C-84,-60 -40,-84 0,-84 C40,-84 84,-60 80,0 Z"
    defs = common_defs(p)
    d4, s = _shaded(p, path, pal, 80, 84, spec=(-30, -60, 20, -76, 6))
    defs += d4
    g = ""
    for k in range(5):
        y = -70 + k * 15
        g += f'<path d="M{-70+k*4},{y} q15,-10 30,0 t30,0 t30,0 t30,0" fill="none" stroke="{pal["c3"]}" stroke-width="4" opacity=".7"/>'
    s = s.replace(f'<path d="{path}" fill="none" stroke=', f'<g clip-path="url(#{p}clip)">{g}</g><path d="{path}" fill="none" stroke=', 1)
    return defs, sticker([(path, "")], 12) + s

def seafan(p, col, sway=0):
    pal = make_pal(col, col)
    R = random.Random(3)
    defs = common_defs(p)
    path = f"M-6,0 C-70,-30 -90,-120 -40,-170 C0,-200 {60+sway},-190 {80+sway},-140 C100,-80 50,-30 6,0 Z"
    out = sticker([(path, "")], 12)
    defs += rgrad(f"{p}fan", [(0, pal["c0"], .95), (.6, pal["c1"], .85), (1, pal["c3"], .9)], .5, .7, .7)
    out += f'<path d="{path}" fill="url(#{p}fan)" stroke="{pal["ol"]}" stroke-width="5"/>'
    for k in range(9):
        a = -math.pi * (.15 + .7 * k / 8)
        out += f'<path d="M0,0 Q{math.cos(a)*60:.1f},{math.sin(a)*90:.1f} {math.cos(a)*95+sway*.4:.1f},{math.sin(a)*165:.1f}" fill="none" stroke="{pal["c3"]}" stroke-width="4" opacity=".8"/>'
    for _ in range(40):
        x, y = R.uniform(-70, 80), R.uniform(-170, -20)
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.5" fill="{pal["c0"]}" opacity=".7"/>'
    out += f'<path d="M-6,0 L6,0 L4,14 L-4,14 Z" fill="{pal["c3"]}" stroke="{pal["ol"]}" stroke-width="4"/>'
    return defs, out

def tubes(p, col):
    pal = make_pal(col, col)
    defs = common_defs(p)
    out_s, out = [], ""
    for (x, h, w) in ((-40, 120, 30), (0, 170, 36), (42, 100, 28)):
        path = f"M{x-w/2},0 L{x-w/2-4},{-h} Q{x},{-h-10} {x+w/2+4},{-h} L{x+w/2},0 Z"
        out_s.append((path, ""))
    out += sticker(out_s, 12)
    for i, (x, h, w) in enumerate(((-40, 120, 30), (0, 170, 36), (42, 100, 28))):
        path = out_s[i][0]
        d4, s = _shaded(f"{p}{i}", path, pal, w, h)
        defs += d4 + common_defs(f"{p}{i}")
        out += s + f'<ellipse cx="{x}" cy="{-h}" rx="{w/2+2}" ry="7" fill="{pal["c4"]}" stroke="{pal["ol"]}" stroke-width="4"/>'
    return defs, out

def table(p, col):
    pal = make_pal(col, col)
    path = "M-110,-60 C-110,-80 110,-80 110,-60 C110,-48 30,-46 12,-40 L14,0 L-14,0 L-12,-40 C-30,-46 -110,-48 -110,-60 Z"
    defs = common_defs(p)
    d4, s = _shaded(p, path, pal, 110, 80, spec=(-60, -72, 40, -76, 4))
    defs += d4
    return defs, sticker([(path, "")], 12) + s

def rock(p, seed=1, col="#7a8a98"):
    R = random.Random(seed)
    pal = make_pal(col, col)
    n = 9
    pts = []
    for k in range(n):
        a = math.pi + k * math.pi / (n - 1)
        r = R.uniform(.8, 1.05)
        pts.append((math.cos(a) * 90 * r, math.sin(a) * 60 * r))
    pts = [(-92, 0)] + pts[1:-1] + [(92, 0)]
    path = cr(pts) + " Z"
    defs = common_defs(p)
    d4, s = _shaded(p, path, pal, 90, 60, spec=(-40, -44, 20, -56, 6))
    defs += d4
    moss = f'<path d="M-60,-40 q20,-16 50,-14 q30,2 40,10" fill="none" stroke="#5ac86a" stroke-width="9" stroke-linecap="round" opacity=".7"/>' if seed % 2 else ""
    return defs, sticker([(path, "")], 12) + s + moss

def seaweed(p, col, frame=0, h=180):
    pal = make_pal(col, col)
    defs = common_defs(p)
    out_s, body = [], ""
    for i, (x0, hh) in enumerate(((-20, h), (14, h * .75), (34, h * .55))):
        pts_l, pts_r = [], []
        for s in range(9):
            t = s / 8
            x = x0 + math.sin(t * 3 + frame * 1.1 + i) * 16 * t
            w = 14 * (1 - t * .8)
            pts_l.append((x - w, -hh * t)); pts_r.append((x + w, -hh * t))
        path = cr(pts_l) + " L" + P(pts_r[-1]) + cr(list(reversed(pts_r)), move=False) + " Z"
        out_s.append((path, ""))
        defs += lgrad(f"{p}sw{i}", [(0, pal["c3"]), (.5, pal["c2"]), (1, pal["c0"])], 0, 1, 0, 0)
        body += f'<path d="{path}" fill="url(#{p}sw{i})" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round"/>'
        body += f'<path d="{cr([(x - 4, y) for (x, y) in pts_l[1:]])}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>'
    return defs, sticker(out_s, 10) + body

def anemone(p, frame=0, col="#c86af0", tip="#ffd0f8"):
    pal = make_pal(col, col)
    defs = common_defs(p)
    base = "M-50,0 C-54,-30 -40,-44 0,-44 C40,-44 54,-30 50,0 Z"
    tents = ""
    sil = [(base, "")]
    for k in range(13):
        x0 = -42 + k * 7
        ang = -math.pi / 2 + (k - 6) * .14
        L = 70 + (6 - abs(k - 6)) * 6
        sw = math.sin(frame * 1.2 + k * .6) * 14
        x1, y1 = x0 + math.cos(ang) * L + sw, -40 + math.sin(ang) * L
        cx, cy = x0 + math.cos(ang) * L * .5 - sw * .3, -40 + math.sin(ang) * L * .5
        d = f"M{x0},-36 Q{cx:.1f},{cy:.1f} {x1:.1f},{y1:.1f}"
        tents += f'<path d="{d}" stroke="#fff" stroke-width="20" stroke-linecap="round" fill="none"/>'
        tents += f'<path d="{d}" stroke="{pal["ol"]}" stroke-width="14" stroke-linecap="round" fill="none"/>'
        tents += f'<path d="{d}" stroke="{pal["c2"]}" stroke-width="9" stroke-linecap="round" fill="none"/>'
        tents += f'<circle cx="{x1:.1f}" cy="{y1:.1f}" r="5.5" fill="{tip}"/>'
    d4, s = _shaded(p, base, make_pal("#e05a8a", "#e05a8a"), 50, 44)
    defs += d4
    return defs, sticker(sil, 12) + tents + s

def kelp(p, frame=0, h=300):
    return seaweed(p, "#3aa84a", frame, h)

def anchor(p):
    pal = make_pal("#7a6a5a", "#7a6a5a")
    path = "M-6,-120 L6,-120 L6,-20 C30,-20 50,-30 58,-50 L70,-44 C60,-10 30,4 6,6 L6,10 L-6,10 L-6,6 C-30,4 -60,-10 -70,-44 L-58,-50 C-50,-30 -30,-20 -6,-20 Z"
    ring = "M-16,-134 a16,16 0 1 0 32,0 a16,16 0 1 0 -32,0 Z"
    defs = common_defs(p)
    d4, s = _shaded(p, path, pal, 70, 130)
    defs += d4
    return defs, sticker([(path, ""), (ring, "")], 12) + f'<path d="{ring}" fill="none" stroke="{pal["ol"]}" stroke-width="12"/><path d="{ring}" fill="none" stroke="{pal["c2"]}" stroke-width="6"/>' + s

def chest(p, open_=False):
    defs = common_defs(p)
    pal = make_pal("#a0602a", "#a0602a")
    box = "M-70,0 L-70,-60 L70,-60 L70,0 Z"
    lid = "M-74,-60 C-74,-104 74,-104 74,-60 Z" if not open_ else "M-74,-60 C-90,-100 -60,-130 -40,-128 L-70,-60 Z"
    d4, s = _shaded(p, box, pal, 70, 60)
    defs += d4
    out = sticker([(box, ""), (lid, "")], 12)
    if open_:
        out += '<ellipse cx="0" cy="-62" rx="64" ry="16" fill="#ffd84a" stroke="#8a5a0a" stroke-width="4"/>'
        for x in (-30, -6, 20, 40):
            out += f'<circle cx="{x}" cy="-70" r="9" fill="#ffe27a" stroke="#8a5a0a" stroke-width="3"/>'
    out += s + f'<path d="{lid}" fill="{pal["c1"]}" stroke="{pal["ol"]}" stroke-width="5" stroke-linejoin="round"/>'
    out += '<rect x="-70" y="-34" width="140" height="8" fill="#d8b04a" stroke="#5a3a0a" stroke-width="3"/><rect x="-10" y="-44" width="20" height="22" rx="4" fill="#ffd84a" stroke="#5a3a0a" stroke-width="3"/>'
    return defs, out

def crystal(p, col="#7af0ff"):
    pal = make_pal(col, col)
    defs = common_defs(p)
    out_s, body = [], ""
    for i, (x, h, a) in enumerate(((-30, 90, -12), (0, 140, 0), (30, 80, 14))):
        path = f"M{x-14},0 L{x-12},{-h*.8} L{x},{-h} L{x+12},{-h*.8} L{x+14},0 Z"
        out_s.append((path, f"rotate({a} {x} 0)"))
        body += f'<path d="{path}" transform="rotate({a} {x} 0)" fill="{pal["c1"]}" stroke="{pal["ol"]}" stroke-width="4" stroke-linejoin="round" opacity=".92"/>'
        body += f'<path d="M{x},{-h} L{x},0" transform="rotate({a} {x} 0)" stroke="#fff" stroke-width="3" opacity=".7"/>'
    glow = f'<ellipse cx="0" cy="-60" rx="70" ry="80" fill="{col}" opacity=".35" filter="url(#{p}b18)"/>'
    return defs, glow + sticker(out_s, 10) + body

# ------------------------------------------------------------------ backgrounds (no seabed props; props are separate sprites)
REG = {
 "lagoon": dict(top="#7af4ff", mid="#22c8e8", bot="#0a8ac0", far="#3ab8d8", far2="#5ad0e8", sand="#f4e2b0", sand2="#e0c088", rays=.22),
 "wreck":  dict(top="#7ae8d8", mid="#2aa8b0", bot="#0e6a80", far="#2a8a98", far2="#3aa0a8", sand="#d8c890", sand2="#b8a068", rays=.16),
 "reef":   dict(top="#5ad8ff", mid="#1a8ee0", bot="#0a4aa0", far="#2a78c8", far2="#3a98d8", sand="#e8d8b0", sand2="#c8b088", rays=.18),
 "deep":   dict(top="#1a4a90", mid="#0c2a60", bot="#040c28", far="#0e2450", far2="#14306a", sand="#3a4a6a", sand2="#2a3450", rays=.0),
}

def background(region, W=1600, H=1000, uid="bg"):
    c = REG[region]
    p = uid
    R = random.Random(hash(region) % 1000)
    defs = lgrad(f"{p}w", [(0, c["top"]), (.45, c["mid"]), (1, c["bot"])], 0, 0, 0, 1)
    defs += f'<filter id="{p}bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>'
    defs += f'<filter id="{p}bl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>'
    defs += (f'<filter id="{p}ca" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="2" seed="4"/>'
             f'<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -20 0 0 0 4.2"/><feGaussianBlur stdDeviation="2"/></filter>')
    o = f'<rect width="{W}" height="{H}" fill="url(#{p}w)"/>'
    if c["rays"]:
        o += f'<rect width="{W}" height="{H*.55}" filter="url(#{p}ca)" opacity=".18"/>'
        for k in range(7):
            x = W * (k + .3) / 7 + R.uniform(-60, 60)
            w = R.uniform(70, 160)
            o += f'<path d="M{x:.0f},0 L{x+w:.0f},0 L{x+w*2.6+200:.0f},{H} L{x+w*.6+200:.0f},{H} Z" fill="#ffffff" opacity="{c["rays"]*R.uniform(.4,1):.2f}" filter="url(#{p}bl)"/>'
    # far ridges / silhouettes
    def ridge(y0, amp, col, op, seed, bumps=7):
        r = random.Random(seed)
        pts = [(0, H)]
        for k in range(bumps * 4 + 1):
            x = W * k / (bumps * 4)
            y = y0 - amp * (.5 + .5 * math.sin(k * .9 + seed)) - r.uniform(0, amp * .4)
            pts.append((x, y))
        pts.append((W, H))
        return f'<path d="{cr(pts)} Z" fill="{col}" opacity="{op}"/>'
    o += ridge(H * .72, 120, c["far"], .55, 3)
    if region == "wreck":
        # sunken ship silhouette
        hull = (f"M{W*.42:.0f},{H*.8:.0f} L{W*.46:.0f},{H*.6:.0f} L{W*.78:.0f},{H*.56:.0f} L{W*.86:.0f},{H*.5:.0f} L{W*.88:.0f},{H*.62:.0f} L{W*.84:.0f},{H*.82:.0f} Z")
        o += f'<path d="{hull}" fill="{c["far"]}" opacity=".85" transform="rotate(-6 {W*.65:.0f} {H*.7:.0f})"/>'
        o += f'<rect x="{W*.6:.0f}" y="{H*.3:.0f}" width="14" height="{H*.3:.0f}" fill="{c["far"]}" opacity=".85" transform="rotate(-14 {W*.6:.0f} {H*.6:.0f})"/>'
        o += f'<rect x="{W*.52:.0f}" y="{H*.38:.0f}" width="180" height="10" fill="{c["far"]}" opacity=".8" transform="rotate(-14 {W*.6:.0f} {H*.6:.0f})"/>'
        for k in range(4):
            o += f'<circle cx="{W*(.52+k*.07):.0f}" cy="{H*.66:.0f}" r="14" fill="{c["far2"]}" opacity=".7"/>'
    if region == "reef":
        for k in range(9):
            x = R.uniform(0, W); h = R.uniform(120, 260)
            o += f'<path d="M{x:.0f},{H*.8:.0f} q-30,{-h*.5:.0f} -10,{-h:.0f} q20,{h*.3:.0f} 30,{h*.1:.0f} q10,{-h*.4:.0f} 30,{-h*.6:.0f} q10,{h*.5:.0f} -10,{h:.0f} Z" fill="{c["far2"]}" opacity=".6"/>'
    if region == "deep":
        for k in range(60):
            o += f'<circle cx="{R.uniform(0,W):.0f}" cy="{R.uniform(0,H*.85):.0f}" r="{R.uniform(1.5,4):.1f}" fill="#9af0ff" opacity="{R.uniform(.25,.8):.2f}"/>'
        o += f'<ellipse cx="{W*.75:.0f}" cy="{H*.35:.0f}" rx="60" ry="70" fill="#5ab8ff" opacity=".18" filter="url(#{p}bl2)"/>'
    if region == "lagoon":
        o += f'<ellipse cx="{W*.5:.0f}" cy="-40" rx="{W*.45:.0f}" ry="160" fill="#ffffff" opacity=".35" filter="url(#{p}bl2)"/>'
    o += ridge(H * .84, 70, c["far2"], .7, 7, 9)
    # bubbles
    for k in range(18):
        x, y, r = R.uniform(0, W), R.uniform(0, H * .8), R.uniform(3, 10)
        o += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>'
    o += f'<rect width="{W}" height="{H}" fill="#000" opacity="0"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{o}</svg>'

def seabed(region, W=1024, H=220, uid="sb"):
    """Tileable sand strip; top edge wavy, alpha above."""
    c = REG[region]
    p = uid
    R = random.Random(11)
    defs = lgrad(f"{p}s", [(0, hls(c["sand"], dl=.06)), (.3, c["sand"]), (1, c["sand2"])], 0, 0, 0, 1)
    n = 8
    pts = []
    for k in range(n * 4 + 1):
        x = W * k / (n * 4)
        pts.append((x, 40 + 14 * math.sin(k / (n * 4) * math.pi * 2 * 3)))
    path = cr(pts) + f" L{W},{H} L0,{H} Z"
    o = f'<path d="{path}" fill="url(#{p}s)"/>'
    o += f'<path d="{cr(pts)}" fill="none" stroke="{hls(c["sand"], dl=.12)}" stroke-width="8" stroke-linecap="round"/>'
    o += f'<path d="{cr([(x, y + 5) for x, y in pts])}" fill="none" stroke="{hls(c["sand2"], dl=-.12)}" stroke-width="3" opacity=".5"/>'
    for k in range(70):
        x, y = R.uniform(0, W), R.uniform(70, H - 10)
        r = R.uniform(2, 7)
        o += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r*1.4:.1f}" ry="{r:.1f}" fill="{hls(c["sand2"], dl=-.08)}" opacity=".55"/>'
        o += f'<ellipse cx="{x-r*.3:.0f}" cy="{y-r*.3:.0f}" rx="{r*.5:.1f}" ry="{r*.3:.1f}" fill="#fff" opacity=".35"/>'
    for k in range(6):
        x = R.uniform(0, W - 60)
        o += f'<path d="M{x:.0f},{R.uniform(100,180):.0f} q20,-10 40,0 t40,0" fill="none" stroke="{hls(c["sand2"], dl=-.1)}" stroke-width="3" opacity=".45"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{o}</svg>'
