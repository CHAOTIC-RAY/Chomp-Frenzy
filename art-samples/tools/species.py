import math
from lib import *

def clown(p="c_", stage="sub", **kw):
    S = {
     "juv": dict(a=104, b=96, pt=.56, eye_r=36, eye_pos=(.50, -.20), tail_len=46, tail_h=62, dorsal_h=26, bold=.9),
     "sub": dict(a=132, b=88, pt=.50, eye_r=28, eye_pos=(.56, -.20), tail_len=66, tail_h=80, dorsal_h=40, bold=1.0),
     "adult": dict(a=158, b=80, pt=.44, eye_r=22, eye_pos=(.62, -.22), tail_len=86, tail_h=98, dorsal_h=54, bold=1.25),
    }[stage]
    prm = dict(S); prm.update(kw)
    return fusiform(p, body_stops=[(0, "#ffe04a"), (.3, "#ffa51f"), (.72, "#f2561a"), (1, "#c22a10")], belly_col="#ffd9a0",
                    fin_stops=[(0, "#ff7a1c"), (.6, "#ff9a2a"), (1, "#ffe780")], tip_col="#fff3b0", stripes="clown",
                    iris="#3a8bff", cheek="#ff8a6a", **prm)

def parrot(p="p_", **kw):
    prm = dict(a=138, b=104, pt=.46, eye_r=27, eye_pos=(.52, -.2), tail_len=70, tail_h=92, dorsal_h=34, tail_angle=0, beak=True, scales=True)
    prm.update(kw)
    return fusiform(p, body_stops=[(0, "#e8ff62"), (.3, "#8fe836"), (.7, "#22b84a"), (1, "#0b7c58")], belly_col="#c4ffb0",
                    fin_stops=[(0, "#ff4fc4"), (.6, "#c040ff"), (1, "#ff9ae8")], tip_col="#ffc2f2", stripes="parrot", iris="#ff5a2a", **prm)

def moorish(p="m_", tail_angle=0, eye_kind="open", mouth_kind="closed"):
    a, b = 118, 150
    d = ""
    d += lin(f"{p}body", [(0, "#fffbe0"), (.5, "#fff0a0"), (1, "#ffd23a")])
    d += lin(f"{p}yel", [(0, "#ffe85a"), (1, "#ffb81c")])
    d += lin(f"{p}fin", [(0, "#ffffff"), (1, "#e9f4ff")], 0, 0, 1, 0)
    d += lin(f"{p}blk", [(0, "#3a3a6a"), (1, "#0d0a26")])
    d += lin(f"{p}org", [(0, "#ffb02a"), (1, "#ff6a14")])
    d += blur(f"{p}b4", 4) + blur(f"{p}b8", 9) + eye_defs(p, ["#ffb800"])
    bp = f"M{a*.9:.1f},{-b*.2:.1f} C{a*1.05:.1f},{-b*.7:.1f} {a*.5:.1f},{-b:.1f} 0,{-b} C{-a*.7:.1f},{-b:.1f} {-a*1.05:.1f},{-b*.5:.1f} {-a:.1f},0 C{-a*1.05:.1f},{b*.5:.1f} {-a*.7:.1f},{b:.1f} 0,{b:.1f} C{a*.5:.1f},{b:.1f} {a*1.05:.1f},{b*.7:.1f} {a*.9:.1f},{b*.35:.1f} Z"
    d += f'<clipPath id="{p}clip"><path d="{bp}"/></clipPath>'
    out = ""
    # whip dorsal fin (behind)
    out += (f'<path d="M{a*.3:.1f},{-b*.92:.1f} C{a*.1:.1f},{-b*1.5:.1f} {-a*.5:.1f},{-b*1.75:.1f} {-a*1.45:.1f},{-b*1.62:.1f} '
            f'C{-a*.7:.1f},{-b*1.45:.1f} {-a*.35:.1f},{-b*1.2:.1f} {-a*.5:.1f},{-b*.88:.1f} Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>')
    out += f'<path d="M{a*.05:.1f},{-b*1.2:.1f} C{-a*.3:.1f},{-b*1.55:.1f} {-a*.8:.1f},{-b*1.62:.1f} {-a*1.2:.1f},{-b*1.6:.1f}" fill="none" stroke="{NAVY}" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>'
    # tail (black, white edge)
    px = -a * .95
    out += (f'<g transform="rotate({tail_angle} {px:.1f} 0)"><path d="M{px+10:.1f},{-b*.28:.1f} C{px-30:.1f},{-b*.45:.1f} {px-52:.1f},{-b*.5:.1f} {px-62:.1f},{-b*.62:.1f} Q{px-34:.1f},0 {px-62:.1f},{b*.62:.1f} '
            f'C{px-52:.1f},{b*.5:.1f} {px-30:.1f},{b*.45:.1f} {px+10:.1f},{b*.28:.1f} Z" fill="url(#{p}blk)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="M{px-62:.1f},{-b*.62:.1f} Q{px-34:.1f},0 {px-62:.1f},{b*.62:.1f}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/></g>')
    # snout tube
    out += (f'<path d="M{a*.7:.1f},{-b*.1:.1f} L{a*1.42:.1f},{b*.02:.1f} Q{a*1.52:.1f},{b*.1:.1f} {a*1.42:.1f},{b*.2:.1f} L{a*.75:.1f},{b*.3:.1f} Z" fill="url(#{p}org)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>')
    out += f'<path d="M{a*.95:.1f},{b*.0:.1f} L{a*1.35:.1f},{b*.04:.1f}" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>'
    # anal fin
    out += f'<path d="M{-a*.2:.1f},{b*.9:.1f} C{-a*.1:.1f},{b*1.28:.1f} {-a*.6:.1f},{b*1.3:.1f} {-a*.78:.1f},{b*.78:.1f} Z" fill="url(#{p}yel)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>'
    out += f'<path d="{bp}" fill="url(#{p}body)"/>'
    c = ""
    c += f'<path d="M{a*.62:.1f},{-b*1.1:.1f} Q{a*.4:.1f},0 {a*.62:.1f},{b*1.1:.1f} L{a*1.2:.1f},{b*1.1:.1f} L{a*1.2:.1f},{-b*1.1:.1f} Z" fill="#fff" opacity=".95"/>'
    c += f'<path d="M{a*.58:.1f},{-b*1.1:.1f} Q{a*.28:.1f},0 {a*.62:.1f},{b*1.1:.1f} L{a*.0:.1f},{b*1.1:.1f} Q{a*.0:.1f},0 {a*.04:.1f},{-b*1.1:.1f} Z" fill="url(#{p}blk)" stroke="{NAVY}" stroke-width="4"/>'
    c += f'<path d="M{-a*.05:.1f},{-b*1.1:.1f} Q{-a*.05:.1f},0 {-a*.05:.1f},{b*1.1:.1f} L{-a*.55:.1f},{b*1.1:.1f} Q{-a*.4:.1f},0 {-a*.5:.1f},{-b*1.1:.1f} Z" fill="url(#{p}yel)"/>'
    c += f'<path d="M{-a*.5:.1f},{-b*1.1:.1f} Q{-a*.35:.1f},0 {-a*.5:.1f},{b*1.1:.1f} L{-a*.9:.1f},{b*1.1:.1f} Q{-a*.8:.1f},0 {-a*.92:.1f},{-b*1.1:.1f} Z" fill="url(#{p}blk)" stroke="{NAVY}" stroke-width="4"/>'
    c += f'<ellipse cx="{a*.0:.1f}" cy="{b*.95:.1f}" rx="{a}" ry="{b*.4:.1f}" fill="{NAVY}" opacity=".28" filter="url(#{p}b8)"/>'
    c += f'<ellipse cx="{a*.05:.1f}" cy="{-b*.7:.1f}" rx="{a*.55:.1f}" ry="{b*.2:.1f}" fill="#fff" opacity=".55" filter="url(#{p}b4)"/>'
    out += f'<g clip-path="url(#{p}clip)">{c}</g>'
    out += f'<path d="M{a*.55:.1f},{-b*.78:.1f} C{a*.38:.1f},{-b*.95:.1f} {a*.1:.1f},{-b*.97:.1f} {-a*.2:.1f},{-b*.93:.1f}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round"/>'
    out += f'<path d="{bp}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linejoin="round"/>'
    out += eye(p, a * .55, -b * .08, 31, eye_kind, "#ffb800")
    out += mouth(mouth_kind, a * 1.46, b * .12, .55)
    # pectoral
    out += f'<path d="M{a*.3:.1f},{b*.28:.1f} C{a*.1:.1f},{b*.18:.1f} {-a*.1:.1f},{b*.4:.1f} {-a*.05:.1f},{b*.62:.1f} C{a*.12:.1f},{b*.62:.1f} {a*.3:.1f},{b*.5:.1f} {a*.3:.1f},{b*.28:.1f} Z" fill="url(#{p}yel)" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round"/>'
    return d, out

def puffer(p="u_", tail_angle=0, eye_kind="open", mouth_kind="closed", inflated=False):
    R = 122 * (1.18 if inflated else 1)
    d = ""
    d += rad(f"{p}body", [(0, "#ffd24a"), (.45, "#ff9420"), (1, "#e2461a")], .42, .32, .85)
    d += lin(f"{p}fin", [(0, "#ffd070"), (1, "#fff0b8")], 0, 0, 1, 0)
    d += lin(f"{p}spk", [(0, "#fff2c0"), (1, "#ffb04a")])
    d += blur(f"{p}b4", 4) + blur(f"{p}b8", 9) + eye_defs(p, ["#ff3a2a"])
    d += f'<clipPath id="{p}clip"><circle cx="0" cy="0" r="{R}"/></clipPath>'
    out = ""
    # tail
    px = -R * .92
    out += (f'<g transform="rotate({tail_angle} {px:.1f} 0)"><path d="M{px+10:.1f},-18 C{px-20:.1f},-30 {px-44:.1f},-40 {px-52:.1f},-34 Q{px-38:.1f},0 {px-52:.1f},34 C{px-44:.1f},40 {px-20:.1f},30 {px+10:.1f},18 Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/></g>')
    # dorsal / anal small round fins
    out += f'<path d="M{-R*.4:.1f},{-R*.85:.1f} Q{-R*.55:.1f},{-R*1.2:.1f} {-R*.7:.1f},{-R*.62:.1f} Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round"/>'
    out += f'<path d="M{-R*.35:.1f},{R*.88:.1f} Q{-R*.5:.1f},{R*1.2:.1f} {-R*.68:.1f},{R*.66:.1f} Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round"/>'
    # spikes around
    n = 22 if not inflated else 26
    for k in range(n):
        t = -math.pi + k * 2 * math.pi / n + .08
        if -.35 < t < .55 and False: continue
        sx, sy = R * math.cos(t) * 1.0, R * math.sin(t) * .96
        if sx < -R * .72 and abs(sy) < R * .5: continue
        L = 30 if not inflated else 40
        nx, ny = math.cos(t), math.sin(t)
        tx, ty = -ny, nx
        w = 11
        pts = f"{sx*.96+tx*w:.1f},{sy*.96+ty*w:.1f} {sx+nx*L:.1f},{sy+ny*L:.1f} {sx*.96-tx*w:.1f},{sy*.96-ty*w:.1f}"
        out += f'<polygon points="{pts}" fill="url(#{p}spk)" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
    out += f'<circle r="{R}" fill="url(#{p}body)"/>'
    c = ""
    c += f'<ellipse cx="{R*.1:.1f}" cy="{R*.95:.1f}" rx="{R*1.1:.1f}" ry="{R*.55:.1f}" fill="#fff6d8" opacity=".9" filter="url(#{p}b8)"/>'
    for (x, y, r) in [(-.2, -.55, 11), (-.5, -.3, 9), (-.05, -.35, 8), (-.62, .05, 10), (-.35, .1, 8), (-.1, .0, 7), (-.45, -.62, 7)]:
        c += f'<circle cx="{R*x:.1f}" cy="{R*y:.1f}" r="{r}" fill="#7a2208" opacity=".6"/>'
    c += f'<ellipse cx="{-R*.1:.1f}" cy="{R*.9:.1f}" rx="{R*1.1:.1f}" ry="{R*.4:.1f}" fill="{NAVY}" opacity=".3" filter="url(#{p}b8)"/>'
    c += f'<ellipse cx="{-R*.05:.1f}" cy="{-R*.62:.1f}" rx="{R*.55:.1f}" ry="{R*.2:.1f}" fill="#fff" opacity=".6" filter="url(#{p}b4)"/>'
    out += f'<g clip-path="url(#{p}clip)">{c}</g>'
    out += f'<path d="M{-R*.55:.1f},{-R*.62:.1f} A{R*.82:.1f},{R*.82:.1f} 0 0 1 {R*.4:.1f},{-R*.76:.1f}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="7" stroke-linecap="round"/>'
    out += f'<circle r="{R}" fill="none" stroke="{NAVY}" stroke-width="8"/>'
    # pectoral fin
    out += f'<path d="M{R*.2:.1f},{R*.1:.1f} C{R*.0:.1f},{-R*.1:.1f} {-R*.25:.1f},{R*.05:.1f} {-R*.22:.1f},{R*.34:.1f} C{-R*.05:.1f},{R*.4:.1f} {R*.15:.1f},{R*.3:.1f} {R*.2:.1f},{R*.1:.1f} Z" fill="url(#{p}fin)" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round" transform="rotate({tail_angle*.6:.1f} {R*.2:.1f} {R*.1:.1f})"/>'
    # mouth + teeth
    out += f'<path d="M{R*.9:.1f},{R*.18:.1f} q{R*.12:.1f},{R*.02:.1f} {R*.14:.1f},{R*.1:.1f} q-{R*.06:.1f},{R*.1:.1f} -{R*.2:.1f},{R*.06:.1f} Z" fill="#fff" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>' if mouth_kind == "closed" else mouth(mouth_kind, R * .96, R * .22, 1.0)
    out += eye(p, R * .5, -R * .18, 34 if not inflated else 38, eye_kind, "#ff3a2a")
    return d, out

def tinted(inner, name, kind):
    pass
