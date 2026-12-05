"""Render per-region backgrounds + tileable seabed strips. usage: make_bgs.py OUTDIR jpg|png"""
import sys, os, subprocess
from PIL import Image
import props
from render import render
OUT, FMT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
jobs = []
for r in props.REG:
    W, H = 1600, 1000
    open(f"/tmp/bg_{r}.svg", "w").write(props.background(r, 1600, 1000))
    open(f"/tmp/sb_{r}.svg", "w").write(props.seabed(r))
    jobs += [(f"/tmp/bg_{r}.svg", f"/tmp/bg_{r}.png", W, H, False), (f"/tmp/sb_{r}.svg", f"/tmp/sb_{r}.png", 1024, 220, True)]
render(jobs)
for r in props.REG:
    im = Image.open(f"/tmp/bg_{r}.png").convert("RGB")
    if FMT == "jpg":
        im.save(os.path.join(OUT, f"bg_{r}.jpg"), quality=82, optimize=True, progressive=True)
    else:
        im.resize((1024, 640), Image.LANCZOS).save(os.path.join(OUT, f"bg_{r}.png"))
        subprocess.run(["pngquant", "--force", "--quality=60-90", "--output", os.path.join(OUT, f"bg_{r}.png"), os.path.join(OUT, f"bg_{r}.png")])
    sb = os.path.join(OUT, f"seabed_{r}.png")
    Image.open(f"/tmp/sb_{r}.png").save(sb)
    subprocess.run(["pngquant", "--force", "--quality=60-90", "--output", sb, sb])
print("bgs done")
