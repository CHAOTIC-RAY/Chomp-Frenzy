"""Layered-shading helpers for the v2 glossy cartoon fish."""
import math, random
from lib import FONT, f2, blur

WHITE = "#ffffff"

def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return (u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
            u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1])

def lerp(a, b, t):
    return (a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t)

def pt(p):
    return f"{p[0]:.1f},{p[1]:.1f}"

def stops(ss):
    out = ""
    for s in ss:
        o, c = s[0], s[1]
        op = s[2] if len(s) > 2 else None
        out += f'<stop offset="{o}" stop-color="{c}"' + ("" if op is None else f' stop-opacity="{op}"') + "/>"
    return out

def rgrad(i, ss, cx=.5, cy=.5, r=.5, fx=None, fy=None, units="objectBoundingBox"):
    f = "" if fx is None else f' fx="{fx}" fy="{fy}"'
    return f'<radialGradient id="{i}" gradientUnits="{units}" cx="{cx}" cy="{cy}" r="{r}"{f}>{stops(ss)}</radialGradient>'

def lgrad(i, ss, x1=0, y1=0, x2=0, y2=1, units="objectBoundingBox"):
    return f'<linearGradient id="{i}" gradientUnits="{units}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{stops(ss)}</linearGradient>'

def common_defs(p):
    d = ""
    for n, s in (("b2", 2), ("b4", 4), ("b7", 7), ("b12", 12), ("b18", 18)):
        d += blur(f"{p}{n}", s)
    return d

def fin(p, name, A, c1, c2, T, d1, d2, B, pal, rays=8, opacity=1.0, ol_w=4.5, ghost=0.0, light_lead=True, rot=None):
    """Ribbon fin. Returns (defs, svg, silhouette_path_d)."""
    path = f"M{pt(A)} C{pt(c1)} {pt(c2)} {pt(T)} C{pt(d1)} {pt(d2)} {pt(B)} Z"
    root = lerp(A, B, .5)
    gid = f"{p}{name}g"
    d = lgrad(gid, [(0, pal["fin0"], .96), (.4, pal["fin0"], .78 * opacity), (.78, pal["fin1"], .55 * opacity), (1, pal["fin1"], .3 * opacity)], root[0], root[1], T[0], T[1], "userSpaceOnUse")
    s = ""
    if ghost:
        # larger translucent "ghost" fin behind for flowing, wispy feel
        s += f'<path d="{path}" fill="{pal["fin1"]}" opacity="{ghost}" transform="translate({root[0]:.1f} {root[1]:.1f}) scale(1.14) translate({-root[0]:.1f} {-root[1]:.1f}) rotate(5 {root[0]:.1f} {root[1]:.1f})"/>'
    s += f'<path d="{path}" fill="url(#{gid})" stroke="{pal["ol"]}" stroke-width="{ol_w}" stroke-linejoin="round"/>'
    # soft darker root (ambient occlusion on fin where it meets body)
    s += f'<path d="{path}" fill="none"/>'
    for k in range(rays):
        u = .12 + .76 * k / max(1, rays - 1)
        o = bez(A, c1, c2, T, u * 2) if u < .5 else bez(T, d1, d2, B, (u - .5) * 2)
        r0 = lerp(A, B, u)
        m = lerp(r0, o, .5)
        nx, ny = -(o[1] - r0[1]), (o[0] - r0[0])
        L = math.hypot(nx, ny) or 1
        m = (m[0] + nx / L * 6 * (1 if k % 2 else -1), m[1] + ny / L * 6 * (1 if k % 2 else -1))
        s += f'<path d="M{pt(r0)} Q{pt(m)} {pt(lerp(r0, o, .96))}" fill="none" stroke="{pal["ol"]}" stroke-opacity=".32" stroke-width="2.2" stroke-linecap="round"/>'
        s += f'<path d="M{pt(lerp(r0,o,.15))} Q{pt(m)} {pt(lerp(r0, o, .9))}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-linecap="round" transform="translate(2 2)"/>'
    if light_lead:
        s += f'<path d="M{pt(A)} C{pt(c1)} {pt(c2)} {pt(T)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" transform="translate(2.5 3)"/>'
    return d, s, path

def sticker(items, w=17):
    """items: list of (path_d, transform). White cut-out sticker border like the reference."""
    s = f'<g fill="#fff" stroke="#fff" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round">'
    for d_, tr in items:
        s += f'<path d="{d_}"' + (f' transform="{tr}"' if tr else "") + "/>"
    return s + "</g>"

def outlined(p, d_, fill, pal, w=5, heavy=11, bot=None, extra=""):
    """Dark same-hue outline: thin all round, heavy toward bottom/back. bot = list of (x0, x1, y0) rects kept heavy."""
    import zlib
    cid = f"{p}hv{zlib.crc32(d_.encode()) % 99999}"
    rects = bot if isinstance(bot, list) else [bot]
    # rect given as (x0, x1, y0) for 'below y0'; a negative-start y0 means a back strip (x0..x1, full height)
    rs = ""
    for (x0, x1, y0) in rects:
        if y0 < 0:
            rs += f'<rect x="{x0}" y="-2000" width="{x1-x0}" height="4000"/>'
        else:
            rs += f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="2000"/>'
    rs = rs.replace('<rect ', '<rect fill="#fff" ')
    s = (f'<filter id="{cid}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>'
         f'<mask id="{cid}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000"><g filter="url(#{cid}f)">{rs}</g></mask>')
    s += f'<g mask="url(#{cid})"><path d="{d_}" fill="none" stroke="{pal["ol"]}" stroke-width="{heavy}" stroke-linejoin="round"/></g>'
    s += f'<path d="{d_}" fill="{fill}" stroke="{pal["ol"]}" stroke-width="{w}" stroke-linejoin="round"{extra}/>'
    return s

def scale_pattern(p, pal, size=24):
    d = (f'<pattern id="{p}scales" patternUnits="userSpaceOnUse" width="{size}" height="{size*.8:.1f}">'
         f'<path d="M0,{size*.4:.1f} a{size/2:.1f},{size*.4:.1f} 0 0 0 {size},0" fill="none" stroke="{pal["c4"]}" stroke-opacity=".28" stroke-width="2"/>'
         f'<path d="M{-size/2:.1f},0 a{size/2:.1f},{size*.4:.1f} 0 0 0 {size},0 M{size/2:.1f},0 a{size/2:.1f},{size*.4:.1f} 0 0 0 {size},0" fill="none" stroke="{pal["c4"]}" stroke-opacity=".28" stroke-width="2"/>'
         f'<path d="M3,{size*.34:.1f} a{size/2-3:.1f},{size*.34:.1f} 0 0 0 {size-6},0" fill="none" stroke="{pal["c0"]}" stroke-opacity=".28" stroke-width="1.6"/>'
         f'</pattern>')
    return d

def body_layers(p, bp, pal, a, b, *, mid="", ao=(), spec=None, scales=True, speckle=True, seed=1, head_x=None, belly_glow=True, mid2=""):
    """All shading as clipPath'd layers. Returns (defs, svg) for the *inside* of the body."""
    d = f'<clipPath id="{p}clip"><path d="{bp}"/></clipPath>'
    d += rgrad(f"{p}vol", [(0, pal["c0"]), (.4, pal["c1"]), (.78, pal["c2"]), (1, pal["c3"])], .66, .26, 1.05, .70, .20)
    d += scale_pattern(p, pal)
    d += (f'<linearGradient id="{p}smg" gradientUnits="userSpaceOnUse" x1="{-a:.0f}" y1="0" x2="{a*.55:.0f}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'
          f'<mask id="{p}sm" maskUnits="userSpaceOnUse" x="{-a*2:.0f}" y="{-b*2:.0f}" width="{a*4:.0f}" height="{b*4:.0f}"><rect x="{-a*2:.0f}" y="{-b*2:.0f}" width="{a*4:.0f}" height="{b*4:.0f}" fill="url(#{p}smg)"/></mask>')
    d += (f'<linearGradient id="{p}rimg" gradientUnits="userSpaceOnUse" x1="0" y1="{-b:.0f}" x2="0" y2="{b*.1:.0f}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'
          f'<mask id="{p}rim" maskUnits="userSpaceOnUse" x="{-a*2:.0f}" y="{-b*2:.0f}" width="{a*4:.0f}" height="{b*4:.0f}"><rect x="{-a*2:.0f}" y="{-b*2:.0f}" width="{a*4:.0f}" height="{b*4:.0f}" fill="url(#{p}rimg)"/></mask>')
    s = f'<path d="{bp}" fill="url(#{p}vol)"/>'
    s += mid
    # back/tail-side falloff + inner shadow around the whole outline + heavier at belly
    s += f'<ellipse cx="{-a*.95:.1f}" cy="{b*.1:.1f}" rx="{a*.5:.1f}" ry="{b*.9:.1f}" fill="{pal["c4"]}" opacity=".16" filter="url(#{p}b18)"/>'
    s += f'<path d="{bp}" fill="none" stroke="{pal["c4"]}" stroke-opacity=".17" stroke-width="30" filter="url(#{p}b7)"/>'
    s += f'<ellipse cx="{-a*.05:.1f}" cy="{b*1.08:.1f}" rx="{a*.98:.1f}" ry="{b*.42:.1f}" fill="{pal["c4"]}" opacity=".17" filter="url(#{p}b12)"/>'
    if belly_glow:  # subsurface / reflected light just above the dark belly edge
        s += f'<ellipse cx="{a*.0:.1f}" cy="{b*.72:.1f}" rx="{a*.62:.1f}" ry="{b*.13:.1f}" fill="{pal["glow"]}" opacity=".5" filter="url(#{p}b7)"/>'
    if mid2:
        s += mid2
        s += f'<path d="{bp}" fill="none" stroke="{pal["c4"]}" stroke-opacity=".16" stroke-width="24" filter="url(#{p}b7)"/>'
    # lit top + front
    s += f'<ellipse cx="{a*.18:.1f}" cy="{-b*.62:.1f}" rx="{a*.62:.1f}" ry="{b*.3:.1f}" fill="{pal["c0"]}" opacity=".7" filter="url(#{p}b12)"/>'
    s += f'<ellipse cx="{a*.62:.1f}" cy="{-b*.18:.1f}" rx="{a*.3:.1f}" ry="{b*.38:.1f}" fill="{pal["c0"]}" opacity=".35" filter="url(#{p}b12)"/>'
    for (x, y, rx, ry, rot) in ao:   # ambient occlusion where fins meet body
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{pal["c4"]}" opacity=".55" filter="url(#{p}b7)" transform="rotate({rot} {x:.1f} {y:.1f})"/>'
    if scales:
        s += f'<rect x="{-a*1.1:.0f}" y="{-b*1.1:.0f}" width="{a*2.4:.0f}" height="{b*2.4:.0f}" fill="url(#{p}scales)" opacity=".09" mask="url(#{p}sm)"/>'
    if speckle:
        r = random.Random(seed)
        for _ in range(9):
            x, y = r.uniform(-a * .7, a * .4), r.uniform(-b * .7, b * .75)
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r.uniform(1.4,3.2):.1f}" fill="{pal["c0"]}" opacity="{r.uniform(.25,.5):.2f}"/>'
    # rim light (thin bright edge on the lit top/back-lit side)
    s += f'<g mask="url(#{p}rim)"><path d="{bp}" fill="none" stroke="{pal["rim"]}" stroke-opacity=".75" stroke-width="5" transform="translate(0 5)" filter="url(#{p}b2)"/></g>'
    # crisp curved specular crescent
    if spec:
        x0, y0, x1, y1, bulge = spec
        bulge *= 2.0
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        nx, ny = -(y1 - y0), (x1 - x0)
        L = math.hypot(nx, ny) or 1
        ox = mx + nx / L * bulge
        oy = my + ny / L * bulge
        ix = mx + nx / L * bulge * -.4
        iy = my + ny / L * bulge * -.4
        s += f'<path d="M{x0:.1f},{y0:.1f} Q{ox:.1f},{oy:.1f} {x1:.1f},{y1:.1f} Q{ix:.1f},{iy:.1f} {x0:.1f},{y0:.1f} Z" fill="#fff" opacity=".92" filter="url(#{p}b2)"/>'
        s += f'<circle cx="{x1+(x1-x0)*.16:.1f}" cy="{y1+(y1-y0)*.16:.1f}" r="4.5" fill="#fff" opacity=".9"/>'
    return d, f'<g clip-path="url(#{p}clip)">{s}</g>'

# ---------------------------------------------------------------- eyes
def eye_big(p, x, y, r, pal, kind="open", mood="cute", iris="#2a8cff", ring=None, look=(.2, .06)):
    ol = pal["ol"]
    d = rgrad(f"{p}scl", [(0, "#ffffff"), (.62, "#f6fbff"), (1, "#bcd0e6")], .42, .38, .78)
    d += rgrad(f"{p}ir", [(0, "#ffffff"), (.18, iris), (.7, iris), (1, "#0a1b4a")], .45, .4, .75)
    d += lgrad(f"{p}lidsh", [(0, "#000", .45), (.55, "#000", 0)], 0, 0, 0, 1)
    d += f'<clipPath id="{p}eclip"><circle cx="{x}" cy="{y}" r="{r}"/></clipPath>'
    o = ""
    sw = max(4.5, r * .15)
    if kind == "eager":
        look = (.40, -.04)
    if kind in ("open", "wide", "eager"):
        ir = r * (.56 if kind == "wide" else (.78 if kind == "eager" else .72))
        pr = ir * (.30 if kind == "wide" else (.58 if kind == "eager" else .50))
        lx, ly = r * look[0], r * look[1]
        o += f'<circle cx="{x}" cy="{y+r*.1:.1f}" r="{r+3}" fill="#000" opacity=".22" filter="url(#{p}b4)"/>'
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{p}scl)" stroke="{ol}" stroke-width="{sw:.1f}"/>'
        o += f'<g clip-path="url(#{p}eclip)">'
        o += f'<rect x="{x-r}" y="{y-r}" width="{2*r}" height="{r*1.1:.1f}" fill="url(#{p}lidsh)"/>'
        o += f'<circle cx="{x+lx:.1f}" cy="{y+ly:.1f}" r="{ir:.1f}" fill="url(#{p}ir)" stroke="{ol}" stroke-width="2.5"/>'
        o += f'<circle cx="{x+lx+ir*.06:.1f}" cy="{y+ly+ir*.08:.1f}" r="{pr:.1f}" fill="#070618"/>'
        o += f'<ellipse cx="{x+lx-ir*.36:.1f}" cy="{y+ly-ir*.4:.1f}" rx="{ir*.34:.1f}" ry="{ir*.3:.1f}" fill="#fff" transform="rotate(-25 {x+lx-ir*.36:.1f} {y+ly-ir*.4:.1f})"/>'
        o += f'<circle cx="{x+lx+ir*.4:.1f}" cy="{y+ly+ir*.45:.1f}" r="{ir*.15:.1f}" fill="#fff" opacity=".95"/>'
        o += f'<path d="M{x-r*.8:.1f},{y+r*.55:.1f} Q{x:.1f},{y+r*1.0:.1f} {x+r*.8:.1f},{y+r*.55:.1f}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
        o += '</g>'
        # eyelid line + mood
        if mood == "cheeky":   # half-lidded smirk
            o += f'<path d="M{x-r-3:.1f},{y-r*.42:.1f} A{r+3:.1f},{r+3:.1f} 0 0 1 {x+r+3:.1f},{y-r*.42:.1f} Z" fill="{pal["c2"]}" stroke="{ol}" stroke-width="{sw:.1f}" stroke-linejoin="round" transform="rotate(-9 {x} {y})"/>'
        elif mood == "angry":
            o += f'<path d="M{x-r-4:.1f},{y-r*.95:.1f} L{x+r+4:.1f},{y-r*.2:.1f} L{x+r+4:.1f},{y-r*1.5:.1f} L{x-r-4:.1f},{y-r*1.5:.1f} Z" fill="{pal["c2"]}" clip-path="url(#{p}eclip2)"/>'
            d += f'<clipPath id="{p}eclip2"><circle cx="{x}" cy="{y}" r="{r+sw}"/></clipPath>'
            o += f'<path d="M{x-r-5:.1f},{y-r*.95:.1f} L{x+r+6:.1f},{y-r*.18:.1f}" stroke="{ol}" stroke-width="{sw*1.5:.1f}" stroke-linecap="round" fill="none"/>'
            o += f'<path d="M{x-r*.9:.1f},{y-r*1.28:.1f} Q{x:.1f},{y-r*1.1:.1f} {x+r*1.05:.1f},{y-r*.5:.1f}" stroke="{ol}" stroke-width="{sw*1.9:.1f}" stroke-linecap="round" fill="none"/>'
        elif mood != "none":
            o += f'<path d="M{x-r*.98:.1f},{y-r*.25:.1f} A{r:.1f},{r:.1f} 0 0 1 {x+r*.98:.1f},{y-r*.25:.1f}" fill="none" stroke="{ol}" stroke-width="{sw*1.45:.1f}" stroke-linecap="round"/>'
            o += f'<path d="M{x+r*.7:.1f},{y-r*.72:.1f} q{r*.25:.1f},{-r*.1:.1f} {r*.42:.1f},{r*.15:.1f}" fill="none" stroke="{ol}" stroke-width="{sw:.1f}" stroke-linecap="round"/>'
    elif kind == "x":
        s_ = r * .62
        for sx in (-1, 1):
            o += f'<line x1="{x-s_}" y1="{y-s_*sx}" x2="{x+s_}" y2="{y+s_*sx}" stroke="{ol}" stroke-width="{max(6,r*.3):.1f}" stroke-linecap="round"/>'
    elif kind == "squint":
        s_ = r * .6
        o += f'<polyline points="{x-s_:.1f},{y-s_:.1f} {x+s_*.7:.1f},{y:.1f} {x-s_:.1f},{y+s_:.1f}" fill="none" stroke="{ol}" stroke-width="{max(6,r*.28):.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    elif kind == "happy":
        o += f'<path d="M{x-r*.8:.1f},{y+r*.3:.1f} Q{x:.1f},{y-r*1.1:.1f} {x+r*.8:.1f},{y+r*.3:.1f}" fill="none" stroke="{ol}" stroke-width="{max(6,r*.3):.1f}" stroke-linecap="round"/>'
    elif kind in ("swirl", "dizzy"):
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{p}scl)" stroke="{ol}" stroke-width="{sw:.1f}"/>'
        pts = []
        for k in range(0, 60):
            t = k / 59 * 3.6 * math.pi
            rr = r * .86 * (k / 59)
            pts.append(f"{x+rr*math.cos(t):.1f},{y+rr*math.sin(t):.1f}")
        col = "#2a8d2a" if kind == "swirl" else "#6a2fd0"
        o += f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width="{max(3.5,r*.15):.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    return d, o

# ---------------------------------------------------------------- mouths (reference style)
def mouth3(p, kind, x, y, s, pal):
    """Reference-style mouths. (x, y) = the point on the snout outline where the mouth sits (low, at the tip).
    Returns (defs, svg, silhouette_paths)."""
    ol = pal["ol"]; lipc = pal["lipc"]; lipd = pal["lipd"]
    d = lgrad(f"{p}lipg", [(0, "#ffffff"), (.35, lipc), (1, lipd)], 0, 0, 0, 1)
    d += rgrad(f"{p}mint", [(0, "#2a0410"), (.55, "#6a0b1c"), (1, "#b52a3c")], .5, .75, .75)
    d += lgrad(f"{p}tng", [(0, "#ffa0b8"), (1, "#ff5a80")])
    o, sil = "", []
    def ell(cx, cy, rx, ry):
        return f"M{cx-rx:.1f},{cy:.1f} a{rx:.1f},{ry:.1f} 0 1 0 {2*rx:.1f},0 a{rx:.1f},{ry:.1f} 0 1 0 {-2*rx:.1f},0 Z"
    if kind in ("closed", "smile"):
        L = 24 if kind == "closed" else 32
        up = 5 if kind == "closed" else 11
        # soft lighter lower-lip tint + tiny highlight, then the short dark mouth line that smirks up toward the eye
        o += f'<ellipse cx="{x-13*s:.1f}" cy="{y+8*s:.1f}" rx="{17*s:.1f}" ry="{7*s:.1f}" fill="{lipc}" opacity=".7" filter="url(#{p}b2)"/>'
        o += f'<ellipse cx="{x-15*s:.1f}" cy="{y+7*s:.1f}" rx="{7*s:.1f}" ry="{1.8*s:.1f}" fill="#fff" opacity=".7"/>'
        o += f'<path d="M{x+1*s:.1f},{y:.1f} C{x-8*s:.1f},{y+4*s:.1f} {x-(L-10)*s:.1f},{y+3*s:.1f} {x-L*s:.1f},{y-up*s:.1f}" fill="none" stroke="{ol}" stroke-width="{4.2*s:.1f}" stroke-linecap="round"/>'
    elif kind == "o":
        o += f'<path d="{ell(x-3*s, y, 10*s, 12*s)}" fill="url(#{p}lipg)" stroke="{ol}" stroke-width="{3.6*s:.1f}"/>'
        o += f'<path d="{ell(x-4*s, y+1*s, 4*s, 5.5*s)}" fill="#4a0816"/>'
        sil.append(ell(x - 3 * s, y, 10 * s, 12 * s))
    elif kind == "open":
        cx, cy, rx, ry = x + 2 * s, y - 2 * s, 26 * s, 35 * s
        ring = ell(cx, cy, rx + 9 * s, ry + 8 * s)
        d += f'<clipPath id="{p}mc"><path d="{ell(cx, cy, rx, ry)}"/></clipPath>'
        o += f'<path d="{ring}" fill="url(#{p}lipg)" stroke="{ol}" stroke-width="{5*s:.1f}"/>'
        o += f'<path d="{ell(cx, cy, rx, ry)}" fill="url(#{p}mint)" stroke="{ol}" stroke-width="{3*s:.1f}"/>'
        o += f'<g clip-path="url(#{p}mc)"><ellipse cx="{cx:.1f}" cy="{cy-ry*.55:.1f}" rx="{rx:.1f}" ry="{ry*.45:.1f}" fill="#1a0208" opacity=".6" filter="url(#{p}b4)"/>'
        o += f'<ellipse cx="{cx-2*s:.1f}" cy="{cy+ry*.62:.1f}" rx="{rx*.8:.1f}" ry="{ry*.42:.1f}" fill="url(#{p}tng)"/>'
        o += f'<path d="M{cx-rx*.5:.1f},{cy+ry*.55:.1f} Q{cx:.1f},{cy+ry*.4:.1f} {cx+rx*.5:.1f},{cy+ry*.55:.1f}" fill="none" stroke="#ff3a66" stroke-width="{2*s:.1f}" opacity=".8"/></g>'
        o += f'<path d="M{cx-rx-5*s:.1f},{cy-ry*.35:.1f} Q{cx-rx-3*s:.1f},{cy-ry-4*s:.1f} {cx+2*s:.1f},{cy-ry-6*s:.1f}" fill="none" stroke="#fff" stroke-width="{3.4*s:.1f}" stroke-linecap="round" opacity=".85"/>'
        sil.append(ring)
    elif kind == "frown":   # puffer: wide down-turned grumpy mouth, thick lips
        arch = f"M{x-46*s:.1f},{y+6*s:.1f} Q{x-12*s:.1f},{y-20*s:.1f} {x+14*s:.1f},{y+4*s:.1f}"
        o += f'<path d="{arch}" fill="none" stroke="{ol}" stroke-width="{24*s:.1f}" stroke-linecap="round" transform="translate(0 {8*s:.1f})"/>'
        o += f'<path d="{arch}" fill="none" stroke="{lipc}" stroke-width="{16*s:.1f}" stroke-linecap="round" transform="translate(0 {8*s:.1f})"/>'
        o += f'<path d="{arch}" fill="none" stroke="#fff" stroke-width="{3*s:.1f}" stroke-linecap="round" opacity=".7" transform="translate({-2*s:.1f} {12*s:.1f})"/>'
        o += f'<path d="{arch}" fill="none" stroke="{ol}" stroke-width="{5.5*s:.1f}" stroke-linecap="round"/>'
    elif kind == "wavy":
        o += f'<path d="M{x-34*s:.1f},{y:.1f} q{7*s:.1f},{-11*s:.1f} {14*s:.1f},0 t{14*s:.1f},0 t{14*s:.1f},0" fill="none" stroke="{ol}" stroke-width="{4.5*s:.1f}" stroke-linecap="round"/>'
    elif kind == "ouch":
        o += f'<path d="M{x-34*s:.1f},{y+4*s:.1f} Q{x-12*s:.1f},{y-12*s:.1f} {x+2*s:.1f},{y+4*s:.1f}" fill="none" stroke="{ol}" stroke-width="{5*s:.1f}" stroke-linecap="round"/>'
    return d, o, sil

def blush(p, x, y, rx, ry, col="#ff5a7a", op=.55):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{col}" opacity="{op}" filter="url(#{p}b4)"/>'

# ---------------------------------------------------------------- text
def score_num(txt, x, y, size=30):
    sw = size * .2
    sh = (f'<text x="{x+2}" y="{y+3.5}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{size}" text-anchor="middle" fill="#021a3a" stroke="#021a3a" '
          f'stroke-width="{sw:.1f}" stroke-linejoin="round" opacity=".45">{txt}</text>')
    return sh + (f'<text x="{x}" y="{y}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{size}" text-anchor="middle" fill="#fff" stroke="#0b2a55" '
                 f'stroke-width="{sw:.1f}" stroke-linejoin="round" paint-order="stroke">{txt}</text>')
