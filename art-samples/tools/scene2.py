import random, math
from lib import FONT, blur, bubble, NAVY
from fx import rgrad, lgrad, stops
from scene import PALETTES, kelp, branch_coral, fan_coral

def x_bubble2(p, mult="x2", r=200):
    d = rgrad(f"{p}sph", [(0, "#eafffb", .10), (.55, "#8cf0e8", .22), (.86, "#46d0dc", .50), (1, "#1f9fc2", .85)], .5, .48, .5)
    d += rgrad(f"{p}lens", [(0, "#ffffff", 0), (.7, "#ffffff", .0), (1, "#d8fffb", .55)], .5, .5, .5)
    d += lgrad(f"{p}gold", [(0, "#fff9b0"), (.35, "#ffe13a"), (.7, "#ffb200"), (1, "#ff8a00")])
    d += lgrad(f"{p}rimb", [(0, "#ffffff", .0), (1, "#c8fff8", .9)], 0, 0, .6, 1)
    d += blur(f"{p}b2", 2.2) + blur(f"{p}b6", 7) + blur(f"{p}b12", 14)
    d += f'<clipPath id="{p}sc"><circle r="{r}"/></clipPath>'
    fs = r * 1.0
    d += f'<clipPath id="{p}tophalf"><rect x="{-r*1.5}" y="{-r*1.5}" width="{r*3}" height="{r*1.5+fs*.02}"/></clipPath>'
    # soft shadow underneath
    o = f'<ellipse cx="{r*.06:.1f}" cy="{r*.98:.1f}" rx="{r*.7:.1f}" ry="{r*.1:.1f}" fill="#02304a" opacity=".22" filter="url(#{p}b6)"/>'
    o += f'<circle r="{r}" fill="url(#{p}sph)"/>'
    o += f'<g clip-path="url(#{p}sc)">'
    o += f'<circle r="{r*.92}" fill="none" stroke="#0c6f9a" stroke-opacity=".5" stroke-width="{r*.16:.1f}" filter="url(#{p}b6)"/>'
    o += f'<ellipse cx="{r*.12:.1f}" cy="{r*.62:.1f}" rx="{r*.62:.1f}" ry="{r*.3:.1f}" fill="#d8fffb" opacity=".5" filter="url(#{p}b12)"/>'   # inner refraction pool
    o += f'<circle cx="{r*.05:.1f}" cy="{r*.08:.1f}" r="{r*.82:.1f}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="{r*.025:.1f}"/>'
    o += f'<path d="M{-r*.55:.1f},{r*.55:.1f} Q{0:.1f},{r*.95:.1f} {r*.58:.1f},{r*.5:.1f}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="{r*.05:.1f}" stroke-linecap="round" filter="url(#{p}b2)"/>'
    o += '</g>'
    o += f'<circle r="{r-2}" fill="none" stroke="#e8fffd" stroke-width="{r*.035:.1f}"/>'
    o += f'<circle r="{r*.97:.1f}" fill="none" stroke="#bff6ff" stroke-opacity=".7" stroke-width="{r*.02:.1f}"/>'
    # strong rim highlight + catchlights
    o += f'<path d="M{-r*.72:.1f},{-r*.18:.1f} A{r*.76:.1f},{r*.76:.1f} 0 0 1 {-r*.14:.1f},{-r*.74:.1f}" fill="none" stroke="#fff" stroke-width="{r*.1:.1f}" stroke-linecap="round"/>'
    o += f'<path d="M{-r*.52:.1f},{-r*.5:.1f} A{r*.7:.1f},{r*.7:.1f} 0 0 1 {-r*.34:.1f},{-r*.62:.1f}" fill="none" stroke="#fff" stroke-width="{r*.05:.1f}" stroke-linecap="round" opacity=".9"/>'
    o += f'<circle cx="{r*.66:.1f}" cy="{r*.34:.1f}" r="{r*.045:.1f}" fill="#fff"/><circle cx="{r*.74:.1f}" cy="{r*.22:.1f}" r="{r*.02:.1f}" fill="#fff"/>'
    # chunky 3D gold glyphs
    txt = lambda extra, fill, stroke, sw, dy=0, dx=0, op=1: (f'<text x="{dx}" y="{fs*.33+dy:.1f}" font-family="{FONT}" font-weight="900" font-style="italic" font-size="{fs*.95:.1f}" text-anchor="middle" '
                                                          f'fill="{fill}" stroke="{stroke}" stroke-width="{sw:.1f}" stroke-linejoin="round" paint-order="stroke" opacity="{op}" {extra}>{mult}</text>')
    o += txt("", "#02304a", "#02304a", fs * .26, fs * .1, fs * .02, .28)           # ground shadow
    for k in range(9, 0, -1):
        o += txt("", "#b04a00", "#7a2a00", fs * .24, k * fs * .012)                    # extrusion depth
    o += txt("", f"url(#{p}gold)", "#6a2800", fs * .22)                               # outlined face
    o += txt("", "none", "#fff3a0", fs * .03, -fs * .012)                             # inner bevel line
    o += f'<g clip-path="url(#{p}tophalf)">' + txt("", "#ffffff", "none", 0, -fs * .02, 0, .38) + '</g>'    # top bevel gloss
    o += txt("", "none", "#ffd23a", fs * .02, fs * .015, 0, .6)
    return d, o

def background2(name, W=640, H=860, uid="bg_"):
    P = PALETTES[name]
    d = lgrad(f"{uid}sky", P["sky"])
    d += lgrad(f"{uid}ray", [(0, P["ray"], P["ray_op"] * 2.2), (.65, P["ray"], P["ray_op"] * .8), (1, P["ray"], 0)], 0, 0, 0, 1)
    d += blur(f"{uid}b10", 9) + blur(f"{uid}b3", 3) + blur(f"{uid}b5", 5) + blur(f"{uid}b7", 8) + blur(f"{uid}b25", 24) + blur(f"{uid}b1", 1.3)
    d += rgrad(f"{uid}vig", [(.5, "#000", 0), (1, "#001230", .38)], .5, .45, .8)
    d += (f'<filter id="{uid}caus" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.016 0.03" numOctaves="2" seed="7"/>'
          f'<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -20 0 0 0 4.2"/><feGaussianBlur stdDeviation="2"/></filter>')
    d += lgrad(f"{uid}fade", [(0, "#fff"), (.7, "#fff", .45), (1, "#000", 0)])
    d += f'<mask id="{uid}cm"><rect width="{W}" height="{H}" fill="url(#{uid}fade)"/></mask>'
    d += lgrad(f"{uid}haze", [(0, P["sky"][2][1], 0), (1, P["sky"][2][1], .55)])
    o = f'<rect width="{W}" height="{H}" fill="url(#{uid}sky)"/>'
    o += f'<ellipse cx="{W/2}" cy="-30" rx="{W*.85}" ry="150" fill="{P["ray"]}" opacity="{.5 if name!="deep" else .16}" filter="url(#{uid}b25)"/>'
    # caustics
    o += f'<g mask="url(#{uid}cm)" opacity="{.2 if name!="deep" else .09}"><rect width="{W}" height="{H}" filter="url(#{uid}caus)"/></g>'
    # deeper diagonal rays
    rays = [(.08, .07, .6), (.26, .05, .45), (.46, .09, .75), (.66, .06, .5), (.86, .07, .55), (1.02, .05, .35)]
    for cx, w, op in rays:
        x0 = cx * W
        o += f'<polygon points="{x0-W*w:.0f},-20 {x0+W*w:.0f},-20 {x0+W*w*2.2-W*.28:.0f},{H*.86:.0f} {x0-W*w*.5-W*.34:.0f},{H*.86:.0f}" fill="url(#{uid}ray)" opacity="{min(1,op*1.3):.2f}" filter="url(#{uid}b10)"/>'
    base = H - 70
    # far, out-of-focus layer (hazy, blurred)
    far = f'<g filter="url(#{uid}b7)" opacity=".85">'
    far += f'<path d="M0,{H-210} C{W*.2},{H-290} {W*.4},{H-200} {W*.62},{H-270} C{W*.8},{H-310} {W},{H-230} {W},{H-230} L{W},{H} L0,{H} Z" fill="{P["sil2"]}" opacity=".55"/>'
    for i, x in enumerate(range(20, W, 100)):
        far += kelp(x, base + 10, 210 + (i % 3) * 60, 11, 24 * (1 if i % 2 else -1), P["sil2"])
    o += far + '</g>'
    o += f'<rect y="{H*.5}" width="{W}" height="{H*.5}" fill="url(#{uid}haze)"/>'
    # mid layer, slight softness
    mid = f'<g filter="url(#{uid}b1)">'
    if name == "lagoon":
        for i, x in enumerate(range(10, W, 90)):
            mid += kelp(x + (i % 2) * 20, base + 20, 130 + (i * 37) % 70, 8, 14 * (1 if i % 2 else -1), P["sil"])
        mid += fan_coral(120, base + 10, 110, P["sil"]) + fan_coral(520, base + 10, 95, P["sil"])
    elif name == "reef":
        for x, s in [(90, 1), (310, 2), (560, 3)]:
            mid += branch_coral(x, base + 10, 190 + s * 20, P["sil"], s)
        mid += fan_coral(200, base + 10, 140, P["sil"]) + fan_coral(430, base + 10, 120, P["sil"])
    else:
        for x, s in [(70, 4), (330, 5), (580, 6)]:
            mid += branch_coral(x, base + 10, 230, P["sil"], s)
        mid += fan_coral(190, base + 10, 160, P["sil"]) + fan_coral(470, base + 10, 140, P["sil"])
        rr = random.Random(9)
        for _ in range(30):
            x, y = rr.random() * W, rr.random() * H * .85
            mid += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr.random()*3+1.5:.1f}" fill="#7affff" opacity="{rr.random()*.6+.2:.2f}" filter="url(#{uid}b3)"/>'
        mid += f'<g opacity=".5"><path d="M500,170 q40,-70 80,0 q-40,10 -80,0 Z" fill="#46d0ff" filter="url(#{uid}b3)"/><path d="M510,172 q6,40 -4,70 M530,176 q6,50 0,86 M552,176 q6,38 -2,64 M572,172 q4,34 -4,56" stroke="#46d0ff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>'
    o += mid + '</g>'
    # sand
    o += f'<path d="M0,{H-90} C{W*.25},{H-125} {W*.5},{H-70} {W*.75},{H-105} C{W*.9},{H-120} {W},{H-95} {W},{H-95} L{W},{H} L0,{H} Z" fill="{P["sand"]}"/>'
    o += f'<path d="M0,{H-90} C{W*.25},{H-125} {W*.5},{H-70} {W*.75},{H-105} C{W*.9},{H-120} {W},{H-95} {W},{H-95}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4"/>'
    # blurred foreground plants at the corners (depth of field)
    fg = f'<g filter="url(#{uid}b5)" opacity=".75">'
    fg += kelp(-10, H - 40, 330, 18, 40, P["sil"]) + kelp(30, H - 40, 250, 14, -26, P["sil"]) + kelp(W + 10, H - 40, 360, 18, -44, P["sil"]) + kelp(W - 40, H - 40, 240, 14, 28, P["sil"])
    o += fg + '</g>'
    rr = random.Random(3)
    for _ in range(20):
        o += bubble(round(rr.random() * W), round(rr.random() * H * .8), round(rr.random() * 9 + 3, 1), .55)
    o += f'<rect width="{W}" height="{H}" fill="url(#{uid}vig)"/>'
    return d, o
