"""Render per-region scenery: backdrop, far/mid/fg parallax strips, seabed, caustics.
usage: make_bgs.py OUTDIR ts|rs     (ts: jpg/webp full-res; rs: quantised PNG, half-res strips)"""
import sys, os, glob, subprocess
from PIL import Image
import scenery
from render import render
OUT, GAME = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, "seabed_*")) + glob.glob(os.path.join(OUT, "bg_*")) + glob.glob(os.path.join(OUT, "far_*")) + glob.glob(os.path.join(OUT, "mid_*")) + glob.glob(os.path.join(OUT, "fg_*")):
    os.remove(f)
jobs = []
SIZES = {"bg": (1600, 1000), "far": (2048, 600), "mid": (2048, 540), "fg": (2048, 460), "seabed": (2048, 300)}
for r in scenery.REG:
    for nm in SIZES:
        svg = scenery.background(r) if nm == "bg" else scenery.seabed(r) if nm == "seabed" else scenery.strip(r, nm)
        open(f"/tmp/sc_{nm}_{r}.svg", "w").write(svg)
        jobs.append((f"/tmp/sc_{nm}_{r}.svg", f"/tmp/sc_{nm}_{r}.png", *SIZES[nm], nm != "bg"))
open("/tmp/sc_caustic.svg", "w").write(scenery.caustic(512))
jobs.append(("/tmp/sc_caustic.svg", "/tmp/sc_caustic.png", 512, 512, True))
render(jobs)

def quant(path):
    subprocess.run(["pngquant", "--force", "--quality=55-88", "--speed=3", "--output", path, path], check=False)

for r in scenery.REG:
    for nm, (w, h) in SIZES.items():
        im = Image.open(f"/tmp/sc_{nm}_{r}.png")
        if GAME == "ts":
            if nm == "bg":
                im.convert("RGB").save(os.path.join(OUT, f"bg_{r}.jpg"), quality=80, optimize=True, progressive=True)
            else:
                im.convert("RGBA").save(os.path.join(OUT, f"{nm}_{r}.webp"), quality=78, method=6)
        else:
            k = 1024 / w
            im = im.convert("RGB" if nm == "bg" else "RGBA").resize((1024, round(h * k)), Image.LANCZOS)
            p = os.path.join(OUT, f"{nm}_{r}.png"); im.save(p); quant(p)
c = Image.open("/tmp/sc_caustic.png").convert("RGBA")
if GAME == "rs":
    c = c.resize((256, 256), Image.LANCZOS)
p = os.path.join(OUT, "caustic.png"); c.save(p); quant(p)
print("scenery done")
