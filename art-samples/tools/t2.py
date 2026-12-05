import sys
sys.path.insert(0, '.')
from gfish import fish, make_pal
from shapes import SHAPES, EXTRAS
from render import render

def spec(shape, asp, **kw):
    S = SHAPES[shape](asp); S.update(kw); return S

def build(S, pal, p, **kw):
    ex = [EXTRAS[f] for f in S.get("feats", [])]
    if S.get("dorsal") == "eel": ex = [EXTRAS["eel"]] + ex
    return fish(p, S, pal, extras=ex, **kw)

CLOWN = spec("AnemoneOval", .54, pats=[("bands", "#ffffff", "#3a0c04", [(.42, .13, .12), (-.12, .15, .1), (-.66, .07, .06)])], mood="lid")
CPAL = make_pal("#ff7a1a", "#ff8a2a")
PUFF = spec("PufferGlobe", .78)
PPAL = make_pal("#f03a2a", "#ff6a50")
cells = []
def cell(S, pal, p, title, **kw):
    d, s = build(S, pal, p, **kw)
    cells.append((d, s, title))
for nm, S, pal, idle in (("c", CLOWN, CPAL, "closed"), ("u", PUFF, PPAL, "frown")):
    md = S.get("mood", "plain")
    cell(S, pal, nm + "1", "eat", mouth="open", eye_kind="eager", mood="plain")
    cell(S, pal, nm + "2", "chomp", mouth="chomp", eye_kind="happy")
    cell(S, pal, nm + "3", "swim", mouth=idle, mood="lid" if nm == "c" else "angry", frame=1)
import os
Z=float(os.environ.get('Z','1'))
W, H = int(340*Z), int(300*Z)
out = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*3}" height="{H*2}"><rect width="100%" height="100%" fill="#1e9fc8"/>'
defs = ""
for i, (d, s, t) in enumerate(cells):
    x, y = (i % 3) * W + W / 2 + 20*Z, (i // 3) * H + H / 2
    defs += d
    out += f'<g transform="translate({x},{y}) scale({.95*Z})">{s}</g><text x="{x-20}" y="{y+H/2-12}" font-size="22" fill="#fff" text-anchor="middle" font-family="sans-serif">{t}</text>'
out = out.replace('<rect', f'<defs>{defs}</defs><rect', 1) + '</svg>'
open('/workspace/chomp-qa/v2/g1.svg', 'w').write(out)
render([('/workspace/chomp-qa/v2/g1.svg', '/workspace/chomp-qa/v2/g1.png', W*3, H*2, False)])
