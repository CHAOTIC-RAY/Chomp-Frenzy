"""Pass-5 scenery: darker depth-graded backgrounds, parallax reef strips (far / mid / foreground),
a rich tileable seabed and a tileable caustics texture. All strips tile horizontally."""
import math, random
from gfish import hls, mixc, cr
import props, props2

REG = {
 # water: top, mid, bottom (deep, desaturated, darker than before for fish contrast); fog = distance colour
 "lagoon": dict(top="#2c8eac", mid="#0f5878", bot="#04263c", fog="#1a6a88", sand="#cdbb8e", sand2="#9c8a62", sand3="#e2d2a4", rays=.16),
 "wreck":  dict(top="#2c807e", mid="#0f4a52", bot="#03202a", fog="#1a5a62", sand="#b0a274", sand2="#7e7250", sand3="#c8ba8a", rays=.12),
 "reef":   dict(top="#2c74b4", mid="#0e3f78", bot="#03163a", fog="#1a4c86", sand="#c0b294", sand2="#8e8068", sand3="#d8caa8", rays=.13),
 "deep":   dict(top="#123064", mid="#081a40", bot="#02060f", fog="#0c1c40", sand="#2c3852", sand2="#1c2438", sand3="#3a4866", rays=0),
}
CORALS = {
 "lagoon": [("staghorn", "#ff7ab0"), ("brain", "#a8e05a"), ("table", "#3ad8c0"), ("softcoral", "#ff9ad0"), ("mushroom", "#ffb070"), ("lettuce", "#c8f05a"), ("seafan", "#c07af8"), ("tubes", "#ff9a4a"), ("pillar", "#ecd08a")],
 "wreck":  [("seafan", "#ff6a6a"), ("tubes", "#ffa04a"), ("brain", "#ffb05a"), ("softcoral", "#ffcf6a"), ("lettuce", "#8ae08a"), ("staghorn", "#ff9a7a"), ("pillar", "#d8c88a")],
 "reef":   [("staghorn", "#5ac0ff"), ("seafan", "#ff5a7a"), ("brain", "#ffa84a"), ("table", "#4ae0c8"), ("softcoral", "#c07aff"), ("mushroom", "#ff8aa0"), ("lettuce", "#ffd85a"), ("tubes", "#b06aff"), ("pillar", "#f0c890")],
 "deep":   [("crystal", "#7af0ff"), ("softcoral", "#6a8aff"), ("tubes", "#8a5ae0"), ("crystal", "#c87aff"), ("seafan", "#4a6aff"), ("pillar", "#4a5a8a")],
}

def coral(kind, col, p, frame=0):
    if kind == "staghorn": return props.staghorn(p, col, hash(p) % 7)
    if kind == "brain": return props.brain(p, col)
    if kind == "table": return props.table(p, col)
    if kind == "seafan": return props.seafan(p, col)
    if kind == "tubes": return props.tubes(p, col)
    if kind == "crystal": return props.crystal(p, col)
    if kind == "softcoral": return props2.softcoral(p, col, frame)
    if kind == "mushroom": return props2.mushroom(p, col)
    if kind == "lettuce": return props2.lettuce(p, col)
    if kind == "pillar": return props2.pillar(p, col)
    raise KeyError(kind)

def _svg(W, H, defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{body}</svg>'

def _wrap(items, W):
    """Duplicate items near the edges at x±W so the strip tiles seamlessly."""
    out = []
    for (x, *rest) in items:
        out.append((x, *rest))
        if x < 260: out.append((x + W, *rest))
        if x > W - 260: out.append((x - W, *rest))
    return out

def background(region, W=1600, H=1000):
    """Static far backdrop: depth gradient, god rays, haze, very distant silhouettes."""
    c = REG[region]
    R = random.Random(len(region) * 31)
    d = (f'<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c["top"]}"/><stop offset=".42" stop-color="{c["mid"]}"/><stop offset="1" stop-color="{c["bot"]}"/></linearGradient>'
         f'<filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>'
         f'<filter id="bl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>'
         f'<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c["fog"]}" stop-opacity="0"/><stop offset="1" stop-color="{c["fog"]}" stop-opacity=".9"/></linearGradient>'
         f'<radialGradient id="vg" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>')
    o = f'<rect width="{W}" height="{H}" fill="url(#w)"/>'
    if region != "deep":
        o += f'<ellipse cx="{W*.45:.0f}" cy="-80" rx="{W*.5:.0f}" ry="220" fill="#d8ffff" opacity=".28" filter="url(#bl2)"/>'
        for k in range(9):
            x = W * (k + .2) / 9 + R.uniform(-50, 50); w = R.uniform(50, 140)
            o += f'<path d="M{x:.0f},0 L{x+w:.0f},0 L{x+w*2.4+260:.0f},{H} L{x+w*.5+260:.0f},{H} Z" fill="#e8ffff" opacity="{c["rays"]*R.uniform(.35,1):.2f}" filter="url(#bl)"/>'
    else:
        for k in range(80):
            o += f'<circle cx="{R.uniform(0,W):.0f}" cy="{R.uniform(0,H*.9):.0f}" r="{R.uniform(1,3.2):.1f}" fill="#8ae8ff" opacity="{R.uniform(.15,.6):.2f}"/>'
        for k in range(3):
            o += f'<ellipse cx="{R.uniform(0,W):.0f}" cy="{R.uniform(H*.2,H*.6):.0f}" rx="80" ry="90" fill="#3a8aff" opacity=".12" filter="url(#bl2)"/>'
    # very distant hazy reef silhouettes
    for layer, (y0, amp, op) in enumerate(((.62, 160, .35), (.72, 110, .5))):
        r = random.Random(layer + 3)
        pts = [(0, H)]
        for k in range(41):
            x = W * k / 40
            pts.append((x, H * y0 - amp * (.5 + .5 * math.sin(k * .7 + layer * 2)) * r.uniform(.6, 1)))
        pts.append((W, H))
        col = mixc(c["fog"], c["bot"], .25 + layer * .2)
        o += f'<path d="{cr(pts)} Z" fill="{col}" opacity="{op}" filter="url(#bl)"/>'
    if region == "wreck":
        hull = f"M{W*.40:.0f},{H*.8:.0f} L{W*.45:.0f},{H*.58:.0f} L{W*.78:.0f},{H*.54:.0f} L{W*.87:.0f},{H*.47:.0f} L{W*.89:.0f},{H*.6:.0f} L{W*.84:.0f},{H*.82:.0f} Z"
        col = mixc(c["fog"], c["bot"], .45)
        o += f'<g opacity=".8" filter="url(#bl)"><path d="{hull}" fill="{col}" transform="rotate(-6 {W*.65:.0f} {H*.7:.0f})"/>'
        o += f'<rect x="{W*.6:.0f}" y="{H*.26:.0f}" width="16" height="{H*.32:.0f}" fill="{col}" transform="rotate(-14 {W*.6:.0f} {H*.6:.0f})"/>'
        o += f'<rect x="{W*.52:.0f}" y="{H*.36:.0f}" width="200" height="12" fill="{col}" transform="rotate(-14 {W*.6:.0f} {H*.6:.0f})"/></g>'
    o += f'<rect y="{H*.45:.0f}" width="{W}" height="{H*.55:.0f}" fill="url(#hz)" opacity=".7"/>'
    o += f'<rect width="{W}" height="{H}" fill="url(#vg)"/>'
    return _svg(W, H, d, o)

def strip(region, layer, W=2048):
    """layer: far | mid | fg. Tileable horizontally, transparent above the reef."""
    c = REG[region]
    H = {"far": 600, "mid": 540, "fg": 460}[layer]
    R = random.Random({"far": 1, "mid": 2, "fg": 3}[layer] * 100 + len(region))
    kinds = CORALS[region]
    defs, body = "", ""
    if layer == "far":
        sat, fog_op, blur, scale, n = .25, .6, 2.0, (.65, 1.0), 30
    elif layer == "mid":
        sat, fog_op, blur, scale, n = .42, .4, 1.0, (1.0, 1.45), 20
    else:
        sat, fog_op, blur, scale, n = 1.0, .0, 4.5, (1.8, 2.5), 8
    fogc = c["fog"] if layer != "fg" else "#000"
    br = {"far": .62, "mid": .72, "fg": .8}[layer]
    defs += (f'<filter id="f" x="-10%" y="-20%" width="120%" height="140%"><feColorMatrix type="saturate" values="{sat}" result="d"/>'
             f'<feFlood flood-color="{fogc}" flood-opacity="{fog_op}"/><feComposite in2="d" operator="in" result="fg"/>'
             f'<feMerge><feMergeNode in="d"/><feMergeNode in="fg"/></feMerge>'
             f'<feComponentTransfer><feFuncR type="linear" slope="{br}"/><feFuncG type="linear" slope="{br}"/><feFuncB type="linear" slope="{br}"/></feComponentTransfer><feGaussianBlur stdDeviation="{blur}"/></filter>')
    # reef wall / rock mass behind the corals (far + mid)
    if layer != "fg":
        r = random.Random(len(region) + (7 if layer == "far" else 13))
        base_y = H - (120 if layer == "far" else 70)
        pts = [(0, H)]
        nb = 24
        phase = r.uniform(0, 6)
        for k in range(nb + 1):
            x = W * k / nb
            y = base_y - 90 * (.5 + .5 * math.sin(2 * math.pi * k / nb * 3 + phase)) - 40 * (.5 + .5 * math.sin(2 * math.pi * k / nb * 7))
            pts.append((x, y))
        pts.append((W, H))
        wall = mixc(c["sand2"], c["mid"], .55 if layer == "mid" else .7)
        defs += f'<linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{hls(wall, dl=.08)}"/><stop offset="1" stop-color="{hls(wall, dl=-.12)}"/></linearGradient>'
        body += f'<path d="{cr(pts)} Z" fill="url(#wl)" stroke="{hls(wall, dl=-.18)}" stroke-width="4"/>'
        for k in range(30):
            x, y = r.uniform(0, W), r.uniform(base_y - 20, H - 10)
            body += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r.uniform(10,30):.0f}" ry="{r.uniform(5,12):.0f}" fill="{hls(wall, dl=-.1)}" opacity=".5"/>'
    items = []
    for i in range(n):
        x = (i + R.uniform(.1, .9)) * W / n
        kind, col = kinds[R.randrange(len(kinds))]
        if layer == "fg":
            kind, col = ("seaweed", R.choice(["#2a9a4a", "#3aa86a", "#c85a6a"])) if R.random() < .6 else R.choice([("staghorn", col), ("seafan", col)])
        items.append((x, kind, col, R.uniform(*scale), R.random() < .5))
    items.sort(key=lambda t: t[3])
    g = ""
    for j, (x, kind, col, s, flip) in enumerate(_wrap(items, W)):
        p = f"{layer[0]}{j}_"
        if kind == "seaweed":
            d1, sv = props.seaweed(p, col, j % 3, 260)
        else:
            d1, sv = coral(kind, col, p)
        defs += d1
        y = H - (90 if layer == "far" else 40 if layer == "mid" else -10) - R.uniform(0, 30 if layer != "fg" else 0)
        g += f'<g transform="translate({x:.0f} {y:.0f}) scale({-s if flip else s:.3f} {s:.3f})">{sv}</g>'
    body += g
    o = f'<g filter="url(#f)">{body}</g>'
    if layer == "fg":
        o = f'<g filter="url(#f)" opacity=".92">{body}</g>'
    return _svg(W, H, defs, o)

def seabed(region, W=2048, H=300):
    """Tileable, layered sand dunes with pebbles, shells, starfish, urchins, rubble and rock outcrops."""
    c = REG[region]
    R = random.Random(len(region) * 7 + 1)
    defs = ""
    o = ""
    # three dune layers (back to front), each periodic over W
    for li, (y0, amp, col, per) in enumerate(((60, 26, hls(c["sand"], dl=-.08), 3), (96, 18, c["sand"], 5), (140, 14, hls(c["sand"], dl=.04), 7))):
        pts = []
        ph = R.uniform(0, 6)
        for k in range(97):
            x = W * k / 96
            y = y0 - amp * math.sin(2 * math.pi * k / 96 * per + ph) - amp * .4 * math.sin(2 * math.pi * k / 96 * per * 2.0 + ph * 2)
            pts.append((x, y))
        defs += f'<linearGradient id="d{li}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{hls(col, dl=.07)}"/><stop offset=".35" stop-color="{col}"/><stop offset="1" stop-color="{c["sand2"]}"/></linearGradient>'
        o += f'<path d="{cr(pts)} L{W},{H} L0,{H} Z" fill="url(#d{li})"/>'
        o += f'<path d="{cr(pts)}" fill="none" stroke="{hls(col, dl=.14)}" stroke-width="{5 - li}" stroke-linecap="round" opacity=".85"/>'
        # ripple marks
        for k in range(14):
            x = R.uniform(0, W - 80); y = y0 + R.uniform(14, 40)
            o += f'<path d="M{x:.0f},{y:.0f} q16,-7 32,0 t32,0" fill="none" stroke="{hls(col, dl=-.1)}" stroke-width="2.5" opacity=".45"/>'
    # grain speckles
    for k in range(220):
        x, y = R.uniform(0, W), R.uniform(70, H)
        o += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(.8,2.4):.1f}" fill="{R.choice([c["sand2"], c["sand3"], "#fff"])}" opacity="{R.uniform(.25,.6):.2f}"/>'
    # rock outcrops + rubble + objects
    things = []
    for k in range(4):
        things.append((R.uniform(0, W), 130 + R.uniform(0, 30), "rock", R.uniform(.55, .9)))
    for k in range(10):
        things.append((R.uniform(0, W), 150 + R.uniform(0, 120), "pebble", 1))
    for k in range(6):
        things.append((R.uniform(0, W), 170 + R.uniform(0, 100), "shell", R.uniform(.45, .7)))
    for k in range(3):
        things.append((R.uniform(0, W), 180 + R.uniform(0, 90), "star", R.uniform(.35, .5)))
    for k in range(3):
        things.append((R.uniform(0, W), 150 + R.uniform(0, 60), "urchin", R.uniform(.45, .65)))
    for k in range(12):
        things.append((R.uniform(0, W), 160 + R.uniform(0, 120), "rubble", 1))
    things.sort(key=lambda t: t[1])
    import special
    for j, (x, y, kind, s) in enumerate(_wrap(things, W)):
        p = f"sb{j}_"
        if kind == "rock":
            d1, sv = props.rock(p, j % 5 + 1, hls(c["sand2"], dl=-.12) if region != "deep" else "#3a4a6a")
        elif kind == "pebble":
            d1, sv = props2.pebble(p, R.choice(["#9aa4ae", "#c8b8a0", "#7a8890", "#e0d0c0"]), j)
        elif kind == "shell":
            d1, sv = props2.shell(p, j % 2, R.choice(["#ffb0a0", "#ffd8b0", "#f0c0e0", "#fff0d8"]))
        elif kind == "star":
            d1, sv = special.starfish(p, R.uniform(-30, 30))
        elif kind == "urchin":
            d1, sv = props2.urchin(p, R.choice(["#2a1a4a", "#3a1a2a"]))
        else:
            col = R.choice(["#e8e0d0", "#d0c8b8", "#f0d8c8"])
            d1 = ""
            sv = f'<path d="M-14,0 L-8,-8 L10,-6 L14,0 Z" fill="{col}" stroke="{hls(col, dl=-.35)}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-8,-5 L6,-4" stroke="#fff" stroke-width="2" opacity=".7"/>'
        defs += d1
        s *= 1.6
        o += f'<ellipse cx="{x:.0f}" cy="{y+2:.0f}" rx="{40*s:.0f}" ry="{8*s:.0f}" fill="#000" opacity=".12"/>'
        o += f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.3f})">{sv}</g>'
    return _svg(W, H, defs, o)

def caustic(N=512):
    """Tileable caustic light network (white lines on transparent)."""
    d = (f'<filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="2" seed="9" stitchTiles="stitch"/>'
         f'<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -14 6.6"/>'
         f'<feComponentTransfer><feFuncA type="table" tableValues="0 .9 0 0"/></feComponentTransfer><feGaussianBlur stdDeviation="1.2"/></filter>')
    return _svg(N, N, d, f'<rect width="{N}" height="{N}" filter="url(#c)"/>')
