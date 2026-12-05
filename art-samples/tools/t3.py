import sys, os
from roster import *
from render import render
keys = sys.argv[1].split(",")
st = sys.argv[2] if len(sys.argv) > 2 else "swim1"
cells = []
for i, k in enumerate(keys):
    if k.startswith("H:"):
        _, nm, stage, s2 = k.split(":")
        H = TS_HEROES.get(nm) or RS_HEROES.get(nm)
        d, s, L = build_hero(H, stage, s2, f"k{i}_")
        cells.append((d, s, L, k))
    else:
        d, s, L = build_species(k, st, f"k{i}_")
        cells.append((d, s, L, k))
W, Hh, cols = 300, 240, 6
rows = (len(cells) + cols - 1) // cols
out = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*cols}" height="{Hh*rows}"><rect width="100%" height="100%" fill="#1e9fc8"/>'
defs = ""
for i, (d, s, L, t) in enumerate(cells):
    x, y = (i % cols) * W + W / 2 + 15, (i // cols) * Hh + Hh / 2 - 6
    sc = 230 / L
    defs += d
    out += f'<g transform="translate({x},{y}) scale({sc:.3f})">{s}</g><text x="{x-15}" y="{y+Hh/2-4}" font-size="14" fill="#fff" text-anchor="middle" font-family="sans-serif">{t}</text>'
out = out.replace('<rect', f'<defs>{defs}</defs><rect', 1) + '</svg>'
fn = sys.argv[3] if len(sys.argv) > 3 else "t3"
open(f'/workspace/chomp-qa/v2/{fn}.svg', 'w').write(out)
render([(f'/workspace/chomp-qa/v2/{fn}.svg', f'/workspace/chomp-qa/v2/{fn}.png', W*cols, Hh*rows, False)])
