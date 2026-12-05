import math, random
from lib import *

def x_bubble(p, mult="x2", r=100):
    d = rad(f"{p}sph", [(0, "#eaffff", .55), (.55, "#5fe3ff", .35), (.88, "#18a9e8", .62), (1, "#0f7fcf", .85)], .5, .5, .5)
    d += lin(f"{p}gold", [(0, "#fff7a0"), (.45, "#ffd21c"), (1, "#f08a00")])
    d += blur(f"{p}b3", 3)
    o = f'<circle cx="0" cy="0" r="{r}" fill="url(#{p}sph)" stroke="#d8fbff" stroke-width="5"/>'
    o += f'<circle cx="0" cy="0" r="{r-2}" fill="none" stroke="#0a5aa8" stroke-opacity=".5" stroke-width="3"/>'
    o += f'<path d="M{-r*.68:.1f},{-r*.28:.1f} A{r*.74:.1f},{r*.74:.1f} 0 0 1 {-r*.1:.1f},{-r*.72:.1f}" fill="none" stroke="#fff" stroke-width="{r*.1:.1f}" stroke-linecap="round" opacity=".95"/>'
    o += f'<ellipse cx="{-r*.42:.1f}" cy="{-r*.5:.1f}" rx="{r*.16:.1f}" ry="{r*.09:.1f}" fill="#fff" transform="rotate(-38 {-r*.42:.1f} {-r*.5:.1f})"/>'
    o += f'<path d="M{r*.55:.1f},{r*.45:.1f} A{r*.72:.1f},{r*.72:.1f} 0 0 1 {r*.15:.1f},{r*.72:.1f}" fill="none" stroke="#c6f7ff" stroke-width="{r*.06:.1f}" stroke-linecap="round" opacity=".8"/>'
    o += f'<circle cx="{r*.62:.1f}" cy="{r*.3:.1f}" r="{r*.05:.1f}" fill="#fff"/>'
    fs = r * .95
    o += f'<text x="0" y="{fs*.34:.1f}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{fs:.1f}" text-anchor="middle" fill="{NAVY}" stroke="{NAVY}" stroke-width="{fs*.2:.1f}" stroke-linejoin="round" transform="translate(2,5)" opacity=".35">{mult}</text>'
    o += f'<text x="0" y="{fs*.34:.1f}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{fs:.1f}" text-anchor="middle" fill="url(#{p}gold)" stroke="#6a2a00" stroke-width="{fs*.12:.1f}" stroke-linejoin="round" paint-order="stroke">{mult}</text>'
    return d, o

PALETTES = {
 "lagoon": dict(sky=[(0, "#9ff8e6"), (.35, "#3fd7d0"), (.75, "#14aac8"), (1, "#0b82b4")], ray="#eaffff", ray_op=.30, sil="#0a8aa8", sil2="#0f9fb4", sand="#c8efe2", bub="#eaffff", glow=0),
 "reef":   dict(sky=[(0, "#22ecd8"), (.38, "#12bcd2"), (.76, "#0f7cc4"), (1, "#0a4a96")], ray="#bff6ff", ray_op=.22, sil="#0a4f92", sil2="#0c61a8", sand="#2c7fb0", bub="#d6fbff", glow=0),
 "deep":   dict(sky=[(0, "#1b78c0"), (.35, "#0e4ca0"), (.75, "#0a2a78"), (1, "#050c3a")], ray="#7ad0ff", ray_op=.12, sil="#040e3c", sil2="#071a58", sand="#061550", bub="#9fe6ff", glow=1),
}

def kelp(x, base, h, w, sway, fill):
    pts = f"M{x-w},{base} C{x-w+sway*.5},{base-h*.35} {x+sway},{base-h*.65} {x+sway*1.3},{base-h} C{x+sway*.6},{base-h*.62} {x+w+sway*.2},{base-h*.35} {x+w},{base} Z"
    return f'<path d="{pts}" fill="{fill}"/>'

def branch_coral(x, base, h, fill, seed):
    r = random.Random(seed)
    o = ""
    def rec(x0, y0, ang, ln, wd, depth):
        nonlocal o
        x1, y1 = x0 + ln * math.sin(ang), y0 - ln * math.cos(ang)
        o += f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="{fill}" stroke-width="{wd:.1f}" stroke-linecap="round"/>'
        if depth > 0:
            rec(x1, y1, ang - .5 - r.random() * .25, ln * .72, wd * .78, depth - 1)
            rec(x1, y1, ang + .5 + r.random() * .25, ln * .72, wd * .78, depth - 1)
    rec(x, base, 0, h * .38, 22, 3)
    return o

def fan_coral(x, base, h, fill):
    return f'<path d="M{x},{base} C{x-h*.9:.1f},{base-h*.5:.1f} {x-h*.5:.1f},{base-h*1.2:.1f} {x},{base-h} C{x+h*.5:.1f},{base-h*1.2:.1f} {x+h*.9:.1f},{base-h*.5:.1f} {x},{base} Z" fill="{fill}"/><rect x="{x-6}" y="{base-14}" width="12" height="20" fill="{fill}"/>'

def background(name, W=640, H=860, uid="bg_"):
    P = PALETTES[name]
    d = lin(f"{uid}sky", P["sky"])
    d += lin(f"{uid}ray", [(0, P["ray"], P["ray_op"]), (1, P["ray"], 0)], 0, 0, 0, 1)
    d += blur(f"{uid}b10", 10) + blur(f"{uid}b3", 3) + blur(f"{uid}b25", 22)
    d += rad(f"{uid}vig", [(.6, "#000", 0), (1, "#001a40", .35)], .5, .45, .75)
    o = f'<rect width="{W}" height="{H}" fill="url(#{uid}sky)"/>'
    # surface shimmer
    o += f'<ellipse cx="{W/2}" cy="-40" rx="{W*.8}" ry="120" fill="{P["ray"]}" opacity="{.35 if name!="deep" else .1}" filter="url(#{uid}b25)"/>'
    # light rays
    rays = [(.12, .08, .5), (.3, .06, .35), (.52, .1, .6), (.72, .07, .4), (.9, .06, .3)]
    for cx, w, op in rays:
        x0 = cx * W
        o += f'<polygon points="{x0-W*w:.0f},-10 {x0+W*w:.0f},-10 {x0+W*w*2.4+W*.12:.0f},{H*.78:.0f} {x0-W*w*.6+W*.1:.0f},{H*.78:.0f}" fill="url(#{uid}ray)" opacity="{op*1.4:.2f}" filter="url(#{uid}b10)"/>'
    # distant silhouettes (back layer)
    base = H - 70
    far = P["sil2"]
    for i, x in enumerate(range(30, W, 120)):
        o += kelp(x, base + 10, 190 + (i % 3) * 50, 9, 22 * (1 if i % 2 else -1), far)
    # mid layer
    if name == "lagoon":
        for i, x in enumerate(range(10, W, 90)):
            o += kelp(x + (i % 2) * 20, base + 20, 130 + (i * 37) % 70, 8, 14 * (1 if i % 2 else -1), P["sil"])
        o += fan_coral(120, base + 10, 110, P["sil"]) + fan_coral(520, base + 10, 95, P["sil"])
    elif name == "reef":
        for x, s in [(90, 1), (310, 2), (560, 3)]:
            o += branch_coral(x, base + 10, 190 + s * 20, P["sil"], s)
        o += fan_coral(200, base + 10, 140, P["sil"]) + fan_coral(430, base + 10, 120, P["sil"])
        for i, x in enumerate(range(20, W, 140)):
            o += kelp(x, base + 20, 110, 8, 16 * (1 if i % 2 else -1), P["sil"])
    else:
        for x, s in [(70, 4), (330, 5), (580, 6)]:
            o += branch_coral(x, base + 10, 230, P["sil"], s)
        o += fan_coral(190, base + 10, 160, P["sil"]) + fan_coral(470, base + 10, 140, P["sil"])
        # glowing bioluminescent specks + jelly silhouette
        rr = random.Random(9)
        for _ in range(26):
            x, y = rr.random() * W, rr.random() * H * .85
            o += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr.random()*3+1.5:.1f}" fill="#7affff" opacity="{rr.random()*.6+.2:.2f}" filter="url(#{uid}b3)"/>'
        o += f'<g opacity=".55"><path d="M500,170 q40,-70 80,0 q-40,10 -80,0 Z" fill="#46d0ff" filter="url(#{uid}b3)"/><path d="M510,172 q6,40 -4,70 M530,176 q6,50 0,86 M552,176 q6,38 -2,64 M572,172 q4,34 -4,56" stroke="#46d0ff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>'
    # sand dune
    o += f'<path d="M0,{H-90} C{W*.25},{H-125} {W*.5},{H-70} {W*.75},{H-105} C{W*.9},{H-120} {W},{H-95} {W},{H-95} L{W},{H} L0,{H} Z" fill="{P["sand"]}"/>'
    o += f'<path d="M0,{H-90} C{W*.25},{H-125} {W*.5},{H-70} {W*.75},{H-105} C{W*.9},{H-120} {W},{H-95} {W},{H-95}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="4"/>'
    # floating bubbles
    rr = random.Random(3)
    for _ in range(18):
        o += bubble(round(rr.random() * W), round(rr.random() * H * .8), round(rr.random() * 9 + 3, 1), .55)
    o += f'<rect width="{W}" height="{H}" fill="url(#{uid}vig)"/>'
    return d, o

def doc(w, h, defs, body, bg=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{body}</svg>'
