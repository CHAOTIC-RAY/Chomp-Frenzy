"""Hand-authored vector fish for CHOMP art samples. Fish face RIGHT, origin at body centre."""
import math
NAVY = "#17123f"
FONT = "Mulish, 'Arial Black', Arial, sans-serif"

def g(*a):
    return "".join(a)

def lin(i, stops, x1=0, y1=0, x2=0, y2=1):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"{"" if op is None else f" stop-opacity=\"{op}\""}/>' for o, c, op in [(t + (None,))[:3] if len(t) == 2 else t for t in stops])
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'

def rad(i, stops, cx=.5, cy=.5, r=.5, fx=None, fy=None):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"{"" if op is None else f" stop-opacity=\"{op}\""}/>' for o, c, op in [(t + (None,))[:3] if len(t) == 2 else t for t in stops])
    f = "" if fx is None else f' fx="{fx}" fy="{fy}"'
    return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{f}>{s}</radialGradient>'

def blur(i, sd):
    return f'<filter id="{i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{sd}"/></filter>'

def shadow(i):
    return f'<filter id="{i}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#021a3a" flood-opacity=".35"/></filter>'

def f2(v):
    return f"{v:.1f}"

def body_path(a, b, pt=.5, ny=0.0, belly=1.0):
    return (f"M {f2(a)},{f2(ny)} C {f2(a)},{f2(-b*.62)} {f2(a*.6)},{f2(-b)} {f2(a*.08)},{f2(-b)} "
            f"C {f2(-a*.4)},{f2(-b)} {f2(-a*.62)},{f2(-b*pt*1.35)} {f2(-a*.85)},{f2(-b*pt)} "
            f"L {f2(-a*.85)},{f2(b*pt)} C {f2(-a*.62)},{f2(b*pt*1.35)} {f2(-a*.4)},{f2(b*belly)} {f2(a*.08)},{f2(b*belly)} "
            f"C {f2(a*.6)},{f2(b*belly)} {f2(a)},{f2(b*.62*belly)} {f2(a)},{f2(ny)} Z")

def sparkle(x, y, r, fill="#fff3a0", rot=0):
    p = f"M0,{-r} Q{r*.18},{-r*.18} {r},0 Q{r*.18},{r*.18} 0,{r} Q{-r*.18},{r*.18} {-r},0 Q{-r*.18},{-r*.18} 0,{-r} Z"
    return f'<path d="{p}" fill="{fill}" stroke="{NAVY}" stroke-width="3" stroke-linejoin="round" transform="translate({x},{y}) rotate({rot})"/>'

def star5(x, y, r, fill="#ffd84a"):
    pts = []
    for k in range(10):
        rr = r if k % 2 == 0 else r * .45
        t = -math.pi / 2 + k * math.pi / 5
        pts.append(f"{x+rr*math.cos(t):.1f},{y+rr*math.sin(t):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{NAVY}" stroke-width="3.5" stroke-linejoin="round"/>'

def bubble(x, y, r, op=1):
    return (f'<g opacity="{op}"><circle cx="{x}" cy="{y}" r="{r}" fill="#bff6ff" fill-opacity=".28" stroke="#e8fdff" stroke-width="{max(1.5,r*.12):.1f}"/>'
            f'<circle cx="{x-r*.35:.1f}" cy="{y-r*.38:.1f}" r="{r*.28:.1f}" fill="#fff"/></g>')

def label_text(txt, x, y, size=34, fill="#fff", stroke=NAVY, anchor="middle", sw=None):
    sw = sw or size * .22
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw:.1f}" stroke-linejoin="round" paint-order="stroke">{txt}</text>')

# ---------------------------------------------------------------- eyes
def eye(p, x, y, r, kind="open", iris="#2a8cff", lid=False, look=(.18, .08)):
    o = ""
    if kind in ("open", "wide", "look"):
        ir = r * (.50 if kind == "wide" else .62)
        pr = ir * (.30 if kind == "wide" else .52)
        lx, ly = r * look[0], r * look[1]
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{p}sclera)" stroke="{NAVY}" stroke-width="{max(4,r*.14):.1f}"/>'
        o += f'<circle cx="{x+lx:.1f}" cy="{y+ly:.1f}" r="{ir:.1f}" fill="url(#{p}iris_{iris[1:]})" stroke="{NAVY}" stroke-width="2.5"/>'
        o += f'<circle cx="{x+lx+ir*.08:.1f}" cy="{y+ly+ir*.1:.1f}" r="{pr:.1f}" fill="#0b0826"/>'
        o += f'<circle cx="{x+lx-ir*.34:.1f}" cy="{y+ly-ir*.38:.1f}" r="{ir*.34:.1f}" fill="#fff"/>'
        o += f'<circle cx="{x+lx+ir*.38:.1f}" cy="{y+ly+ir*.42:.1f}" r="{ir*.14:.1f}" fill="#fff" fill-opacity=".9"/>'
        o += f'<path d="M{x-r*.7:.1f},{y-r*.45:.1f} A{r*.85:.1f},{r*.85:.1f} 0 0 1 {x-r*.1:.1f},{y-r*.82:.1f}" fill="none" stroke="#fff" stroke-width="{max(2.5,r*.1):.1f}" stroke-linecap="round" opacity=".85"/>'
        if lid:
            o += (f'<path d="M{x-r-3:.1f},{y-r*.15:.1f} A{r+3:.1f},{r+3:.1f} 0 0 1 {x+r+3:.1f},{y-r*.15:.1f} Z" fill="url(#{p}body)" stroke="{NAVY}" stroke-width="{max(4,r*.14):.1f}" stroke-linejoin="round" transform="rotate(-14 {x} {y})"/>')
    elif kind == "x":
        s = r * .62
        for sx in (-1, 1):
            o += f'<line x1="{x-s}" y1="{y-s*sx}" x2="{x+s}" y2="{y+s*sx}" stroke="{NAVY}" stroke-width="{max(6,r*.28):.1f}" stroke-linecap="round"/>'
    elif kind == "squint":  # > <  style ouch
        s = r * .6
        o += f'<polyline points="{x-s:.1f},{y-s:.1f} {x+s*.7:.1f},{y:.1f} {x-s:.1f},{y+s:.1f}" fill="none" stroke="{NAVY}" stroke-width="{max(6,r*.26):.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    elif kind == "happy":
        o += f'<path d="M{x-r*.75:.1f},{y+r*.3:.1f} Q{x:.1f},{y-r*1.05:.1f} {x+r*.75:.1f},{y+r*.3:.1f}" fill="none" stroke="{NAVY}" stroke-width="{max(6,r*.28):.1f}" stroke-linecap="round"/>'
    elif kind in ("swirl", "dizzy"):
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{NAVY}" stroke-width="{max(4,r*.14):.1f}"/>'
        pts = []
        for k in range(0, 60):
            t = k / 59 * 3.6 * math.pi
            rr = r * .86 * (k / 59)
            pts.append(f"{x+rr*math.cos(t):.1f},{y+rr*math.sin(t):.1f}")
        col = "#2a8d2a" if kind == "swirl" else "#6a2fd0"
        o += f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width="{max(3.5,r*.14):.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    return o

def eye_defs(p, irises):
    d = rad(f"{p}sclera", [(0, "#ffffff"), (.7, "#f4fbff"), (1, "#c9dcef")], .4, .35, .75)
    for c in irises:
        d += rad(f"{p}iris_{c[1:]}", [(0, "#ffffff"), (.25, c), (1, "#0d2a66")], .4, .35, .75)
    return d

# ---------------------------------------------------------------- mouths
def mouth(kind, x, y, s=1.0, col="#7a1020"):
    if kind == "closed":
        return f'<path d="M{x-14*s:.1f},{y:.1f} Q{x-2*s:.1f},{y+9*s:.1f} {x+4*s:.1f},{y-4*s:.1f}" fill="none" stroke="{NAVY}" stroke-width="{5*s:.1f}" stroke-linecap="round"/>'
    if kind == "smile":
        return f'<path d="M{x-30*s:.1f},{y-6*s:.1f} Q{x-8*s:.1f},{y+22*s:.1f} {x+10*s:.1f},{y-12*s:.1f}" fill="none" stroke="{NAVY}" stroke-width="{5.5*s:.1f}" stroke-linecap="round"/>'
    if kind == "open":
        return (f'<path d="M{x+10*s:.1f},{y-34*s:.1f} Q{x-46*s:.1f},{y-30*s:.1f} {x-48*s:.1f},{y+4*s:.1f} Q{x-44*s:.1f},{y+44*s:.1f} {x+10*s:.1f},{y+40*s:.1f} Z" fill="{col}" stroke="{NAVY}" stroke-width="{5*s:.1f}" stroke-linejoin="round"/>'
                f'<path d="M{x-30*s:.1f},{y+30*s:.1f} Q{x-12*s:.1f},{y+6*s:.1f} {x+4*s:.1f},{y+30*s:.1f} Z" fill="#ff7a8a"/>'
                f'<path d="M{x-34*s:.1f},{y-26*s:.1f} Q{x-16*s:.1f},{y-34*s:.1f} {x+6*s:.1f},{y-30*s:.1f}" fill="none" stroke="#fff" stroke-width="{4*s:.1f}" stroke-linecap="round" opacity=".7"/>')
    if kind == "o":
        return f'<ellipse cx="{x-4*s:.1f}" cy="{y:.1f}" rx="{10*s:.1f}" ry="{13*s:.1f}" fill="{col}" stroke="{NAVY}" stroke-width="{4.5*s:.1f}"/>'
    if kind == "wavy":
        return f'<path d="M{x-34*s:.1f},{y:.1f} q{8*s:.1f},{-12*s:.1f} {16*s:.1f},0 t{16*s:.1f},0 t{16*s:.1f},0" fill="none" stroke="{NAVY}" stroke-width="{5*s:.1f}" stroke-linecap="round"/>'
    if kind == "ouch":
        return (f'<path d="M{x-40*s:.1f},{y-10*s:.1f} Q{x-12*s:.1f},{y-34*s:.1f} {x+8*s:.1f},{y-6*s:.1f}" fill="none" stroke="{NAVY}" stroke-width="{6*s:.1f}" stroke-linecap="round"/>')
    return ""

# ---------------------------------------------------------------- generic fusiform fish
def fusiform(p, *, a, b, pt, body_stops, belly_col, fin_stops, tip_col, stripes="clown", eye_r, eye_pos, iris,
             tail_len, tail_h, dorsal_h, tail_angle=0, eye_kind="open", mouth_kind="closed", lid=False,
             puff=False, bold=1.0, scales=False, extra="", ny=0.0, beak=False, cheek=None):
    """Returns (defs, group). Group is centred on body centre, facing right."""
    bp = body_path(a, b, pt, ny)
    d = ""
    d += lin(f"{p}body", body_stops)
    d += lin(f"{p}fin", fin_stops, 0, 0, 1, 0)
    d += lin(f"{p}finv", fin_stops, 0, 0, 0, 1)
    d += lin(f"{p}white", [(0, "#ffffff"), (1, "#e4eefc")])
    d += lin(f"{p}head", [(0, "#d24bff"), (.55, "#8f3cf0"), (1, "#ff6ad8")], 0, 0, 1, 1)
    d += blur(f"{p}b4", 4) + blur(f"{p}b8", 9) + blur(f"{p}b2", 1.6)
    d += f'<clipPath id="{p}clip"><path d="{bp}"/></clipPath>'
    d += eye_defs(p, [iris])
    # --- tail (rotates about peduncle)
    px = -a * .83
    tl, th = tail_len, tail_h
    tail = (f'<path d="M{px+8:.1f},{-b*pt*.95:.1f} C{px-tl*.4:.1f},{-b*pt*1.2:.1f} {px-tl*.8:.1f},{-th*.75:.1f} {px-tl:.1f},{-th:.1f} '
            f'Q{px-tl*.62:.1f},{-th*.28:.1f} {px-tl*.7:.1f},0 Q{px-tl*.62:.1f},{th*.28:.1f} {px-tl:.1f},{th:.1f} '
            f'C{px-tl*.8:.1f},{th*.75:.1f} {px-tl*.4:.1f},{b*pt*1.2:.1f} {px+8:.1f},{b*pt*.95:.1f} Z"')
    rays = "".join(f'<path d="M{px:.1f},0 Q{px-tl*.5:.1f},{k*th*.35:.1f} {px-tl*.92:.1f},{k*th*.9:.1f}" fill="none" stroke="{NAVY}" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>' for k in (-1, -.5, 0, .5, 1))
    tipcap = (f'<path d="M{px-tl*.72:.1f},{-th*.6:.1f} L{px-tl-4:.1f},{-th-2:.1f} Q{px-tl*.66:.1f},{-th*.28:.1f} {px-tl*.7:.1f},0 Q{px-tl*.66:.1f},{th*.28:.1f} {px-tl-4:.1f},{th+2:.1f} L{px-tl*.72:.1f},{th*.6:.1f} Z" fill="{tip_col}" opacity=".9" clip-path="url(#{p}tailclip)"/>')
    d += f'<clipPath id="{p}tailclip"><path d="{tail[9:-1]}"/></clipPath>'
    out = f'<g transform="rotate({tail_angle} {px:.1f} 0)">{tail} fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>{tipcap}{rays}'
    out += f'<path d="M{px-tl*.5:.1f},{-th*.82:.1f} Q{px-tl*.8:.1f},{-th*.8:.1f} {px-tl*.92:.1f},{-th*.9:.1f}" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/></g>'
    # --- dorsal fin (behind body)
    dh = dorsal_h
    dors = (f'M{a*.42:.1f},{-b*.9:.1f} C{a*.3:.1f},{-b-dh*.9:.1f} {a*.0:.1f},{-b-dh*1.15:.1f} {-a*.2:.1f},{-b-dh:.1f} '
            f'C{-a*.35:.1f},{-b-dh*.95:.1f} {-a*.55:.1f},{-b-dh*.4:.1f} {-a*.72:.1f},{-b*pt*1.1:.1f} L{a*.1:.1f},{-b*.6:.1f} Z')
    out = f'<path d="{dors}" fill="url(#{p}finv)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round" transform="rotate({tail_angle*-.18:.1f} {a*.1:.1f} {-b*.8:.1f})"/>' + out
    # --- anal/pelvic fin
    anal = (f'M{a*.05:.1f},{b*.85:.1f} C{-a*.05:.1f},{b+dh*.7:.1f} {-a*.3:.1f},{b+dh*.8:.1f} {-a*.5:.1f},{b+dh*.5:.1f} '
            f'C{-a*.55:.1f},{b*.9:.1f} {-a*.6:.1f},{b*.8:.1f} {-a*.62:.1f},{b*pt*1.1:.1f} L{a*.2:.1f},{b*.6:.1f} Z')
    out += f'<path d="{anal}" fill="url(#{p}finv)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>'
    # --- body
    puff_s = 1.0
    bodyg = f'<path d="{bp}" fill="url(#{p}body)" stroke="{NAVY}" stroke-width="8" stroke-linejoin="round"/>'
    if puff:
        bodyg += f'<ellipse cx="{a*.52:.1f}" cy="{b*.5:.1f}" rx="{a*.36:.1f}" ry="{b*.58:.1f}" fill="url(#{p}body)" stroke="{NAVY}" stroke-width="8"/>'
    out += bodyg
    clip = ""
    # belly light
    clip += f'<ellipse cx="{a*.1:.1f}" cy="{b*1.05:.1f}" rx="{a*.95:.1f}" ry="{b*.5:.1f}" fill="{belly_col}" opacity=".55" filter="url(#{p}b8)"/>'
    if stripes == "clown":
        w1, w2 = a * .15 * bold, a * .08 * bold
        for cx_, w, bulge in ((a * .22, w1, .22), (-a * .33, w2, .12)):
            clip += (f'<path d="M{cx_-w:.1f},{-b*1.2:.1f} Q{cx_-w+a*bulge:.1f},0 {cx_-w:.1f},{b*1.2:.1f} L{cx_+w:.1f},{b*1.2:.1f} Q{cx_+w+a*bulge:.1f},0 {cx_+w:.1f},{-b*1.2:.1f} Z" '
                     f'fill="url(#{p}white)" stroke="{NAVY}" stroke-width="5.5" stroke-linejoin="round"/>')
        # dark fringe stripes (extra boldness on adults)
        if bold > 1.05:
            clip += f'<path d="M{a*.5:.1f},{-b*1.1:.1f} Q{a*.68:.1f},0 {a*.5:.1f},{b*1.1:.1f}" fill="none" stroke="#b02a0c" stroke-opacity=".55" stroke-width="{10*bold:.1f}"/>'
    elif stripes == "parrot":
        clip += f'<path d="M{a*.35:.1f},{-b*1.1:.1f} Q{a*.12:.1f},0 {a*.3:.1f},{b*1.1:.1f} L{a*1.2:.1f},{b*1.1:.1f} L{a*1.2:.1f},{-b*1.1:.1f} Z" fill="url(#{p}head)" opacity=".92"/>'
        clip += f'<path d="M{a*.1:.1f},{-b*.5:.1f} Q{-a*.3:.1f},{-b*.2:.1f} {-a*.78:.1f},{-b*.2:.1f}" fill="none" stroke="#ff4fc8" stroke-width="12" stroke-linecap="round" opacity=".8"/>'
        clip += f'<path d="M{a*.1:.1f},{b*.4:.1f} Q{-a*.3:.1f},{b*.55:.1f} {-a*.78:.1f},{b*.35:.1f}" fill="none" stroke="#ff4fc8" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
    if scales:
        for r_ in range(5):
            for c_ in range(7):
                sx = -a * .55 + c_ * a * .2 + (r_ % 2) * a * .1
                sy = -b * .62 + r_ * b * .32
                clip += f'<path d="M{sx:.1f},{sy-8:.1f} q14,8 0,18" fill="none" stroke="#0c5a2a" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>'
    # soft shading (inner shadow bottom, light top)
    clip += f'<ellipse cx="{-a*.05:.1f}" cy="{b*1.0:.1f}" rx="{a*1.0:.1f}" ry="{b*.42:.1f}" fill="{NAVY}" opacity=".30" filter="url(#{p}b8)"/>'
    clip += f'<ellipse cx="{a*.12:.1f}" cy="{-b*.62:.1f}" rx="{a*.58:.1f}" ry="{b*.22:.1f}" fill="#fff" opacity=".55" filter="url(#{p}b4)"/>'
    out += f'<g clip-path="url(#{p}clip)">{clip}</g>'
    # rim highlight + outline on top
    out += f'<path d="M{a*.78:.1f},{-b*.52:.1f} C{a*.55:.1f},{-b*.86:.1f} {a*.15:.1f},{-b*.9:.1f} {-a*.3:.1f},{-b*.84:.1f}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round"/>'
    out += f'<circle cx="{a*.86:.1f}" cy="{-b*.3:.1f}" r="5" fill="#fff" opacity=".8"/>'
    out += f'<path d="{bp}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linejoin="round"/>'
    if puff:
        out += f'<ellipse cx="{a*.52:.1f}" cy="{b*.5:.1f}" rx="{a*.36:.1f}" ry="{b*.58:.1f}" fill="none" stroke="{NAVY}" stroke-width="8"/>'
        out += f'<ellipse cx="{a*.45:.1f}" cy="{b*.4:.1f}" rx="{a*.12:.1f}" ry="{b*.18:.1f}" fill="#fff" opacity=".45" filter="url(#{p}b4)"/>'
    # gill arc
    out += f'<path d="M{a*.42:.1f},{-b*.55:.1f} Q{a*.3:.1f},0 {a*.42:.1f},{b*.62:.1f}" fill="none" stroke="{NAVY}" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>'
    # pectoral fin
    pf = a * .28
    out += (f'<path d="M{a*.22:.1f},{b*.1:.1f} C{a*.1:.1f},{-b*.1:.1f} {-a*.1:.1f},{b*.05:.1f} {-a*.18-pf*.2:.1f},{b*.45:.1f} '
            f'C{-a*.05:.1f},{b*.62:.1f} {a*.1:.1f},{b*.42:.1f} {a*.22:.1f},{b*.1:.1f} Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round" transform="rotate({tail_angle*.5:.1f} {a*.22:.1f} {b*.1:.1f})"/>')
    if beak:
        out += (f'<path d="M{a-8:.1f},{b*.02:.1f} q16,-4 22,6 l0,16 q-8,10 -24,4 Z" fill="#fff6d8" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
                f'<line x1="{a+2:.1f}" y1="{b*.1+8:.1f}" x2="{a+14:.1f}" y2="{b*.1+8:.1f}" stroke="{NAVY}" stroke-width="3"/>')
    # eye
    out += eye(p, a * eye_pos[0], b * eye_pos[1], eye_r, eye_kind, iris, lid)
    # cheek blush
    if cheek:
        out += f'<ellipse cx="{a*.55:.1f}" cy="{b*.34:.1f}" rx="{a*.1:.1f}" ry="{b*.12:.1f}" fill="{cheek}" opacity=".55" filter="url(#{p}b2)"/>'
    # mouth
    mx, my = a - 2, b * .22
    out += mouth(mouth_kind, mx, my, max(.7, min(1.35, b / 85)))
    out += extra
    return d, out
