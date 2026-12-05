"""Pass-4 preview sheets built from the SAME generators as the game atlases (mouths integrated into the body path).
Writes art-samples/eat-preview.png, mouths.png, growth-stages.png, states-sheet.png."""
import io, os
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
import roster
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FNT = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)

def sprites(items):
    """items: [(builder -> (defs, svg, L), target_px)] -> list of trimmed RGBA images"""
    res = []
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = br.new_page()
        for i, (fn, px) in enumerate(items):
            d, s, L = fn("p%d_" % i)
            u = px / L; hw, hh = L * 1.1, L * .95
            W, H = int(2 * hw * u) + 2, int(2 * hh * u) + 2
            svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="{-hw:.1f} {-hh:.1f} {2*hw:.1f} {2*hh:.1f}"><defs>{d}</defs>{s}</svg>')
            pg.set_viewport_size({"width": W, "height": H})
            pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
            im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert("RGBA")
            res.append(im.crop(im.getchannel("A").getbbox()))
        br.close()
    return res

def grad(w, h, a=(34, 236, 216), b=(15, 124, 196)):
    g = Image.new("RGB", (w, h))
    dr = ImageDraw.Draw(g)
    for y in range(h):
        t = y / max(1, h - 1); dr.line([(0, y), (w, y)], fill=tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)))
    return g

def label(dr, x, y, t, n=24, anchor="mm"):
    dr.text((x, y), t, fill="white", font=FNT(n), anchor=anchor, stroke_width=4, stroke_fill=(10, 40, 70))

H = roster.RS_HEROES
hero = lambda k, stg, st: (lambda p: roster.build_hero(H[k], stg, st, p))
spc = lambda k, st: (lambda p: roster.build_species(k, st, p))

# ---- eat-preview: clownfish + puffer, EAT / CHOMP / SWIM
rows = [("kiko", "Clownfish"), ("bramble", "Puffer")]
items = [(hero(k, "adult", st), 380) for k, _ in rows for st in ("eat", "chomp", "swim1")]
ims = sprites(items)
CW, CH = 500, 380
sheet = grad(CW * 3, CH * 2 + 70)
dr = ImageDraw.Draw(sheet)
label(dr, CW * 1.5, 36, "EAT · CHOMP · SWIM  —  mouth built into the body outline (no pasted parts)", 28)
for i, im in enumerate(ims):
    x0, y0 = (i % 3) * CW, 70 + (i // 3) * CH
    sheet.paste(im, (int(x0 + CW / 2 - im.width / 2), int(y0 + CH / 2 - im.height / 2 - 14)), im)
    label(dr, x0 + CW / 2, y0 + CH - 24, f'{rows[i // 3][1]} {["EAT", "CHOMP", "SWIM"][i % 3]}', 24)
sheet.save(f"{OUT}/eat-preview.png")

# ---- mouths: reference crops (top) vs ours (front half close-ups)
CU = [("clown idle", hero("kiko", "adult", "swim1")), ("moorish idol idle", spc("moorish_idol", "swim1")), ("puffer idle", hero("bramble", "adult", "swim1")),
      ("parrotfish idle", spc("bicolor_parrotfish", "swim1")), ("clown EAT", hero("kiko", "adult", "eat")), ("puffer EAT", hero("bramble", "adult", "eat")),
      ("clown CHOMP", hero("kiko", "adult", "chomp")), ("puffer CHOMP", hero("bramble", "adult", "chomp"))]
ims = sprites([(fn, 720) for _, fn in CU])
CWm, CHm = 360, 300
mt = Image.new("RGB", (CWm * 4, CHm * 3), (18, 28, 48))
dr = ImageDraw.Draw(mt)
ref = Image.open(f"{OUT}/reference.jpg").convert("RGB")
crops = [("ref: orange angelfish", (255, 100, 345, 190)), ("ref: angelfish", (425, 80, 515, 170)), ("ref: red puffer", (435, 235, 525, 325)), ("ref: green fish", (262, 350, 352, 440))]
for i, (n, b) in enumerate(crops):
    mt.paste(ref.crop(b).resize((CWm, CHm), Image.LANCZOS), (i * CWm, 0))
    dr.rectangle((i * CWm, CHm - 34, i * CWm + CWm, CHm), fill=(10, 20, 40)); dr.text((i * CWm + 8, CHm - 30), n, fill="white", font=FNT(22))
for i, ((ttl, _), im) in enumerate(zip(CU, ims)):
    x0, y0 = (i % 4) * CWm, CHm + (i // 4) * CHm
    cell = grad(CWm, CHm)
    front = im.crop((int(im.width * .45), 0, im.width, im.height))
    k = min(CWm * 1.05 / front.width, CHm * .95 / front.height)
    front = front.resize((int(front.width * k), int(front.height * k)), Image.LANCZOS)
    cell.paste(front, (CWm - front.width + 10, (CHm - front.height) // 2 - 10), front)
    cd = ImageDraw.Draw(cell); label(cd, CWm / 2, CHm - 18, ttl, 22)
    mt.paste(cell, (x0, y0))
mt.save(f"{OUT}/mouths.png")

# ---- growth-stages: every Rust hero, juvenile / sub-adult / adult
ks = list(H)
ims = sprites([(hero(k, stg, "swim1"), {"juv": 150, "sub": 210, "adult": 270}[stg]) for k in ks for stg in ("juv", "sub", "adult")])
GW, GH = 300, 230
g = grad(GW * 5, GH * 3 + 60)
dr = ImageDraw.Draw(g)
label(dr, GW * 2.5, 30, "Growth stages (juvenile · sub-adult · adult)", 28)
for i, im in enumerate(ims):
    c, r = i // 3, i % 3
    x0, y0 = c * GW, 60 + r * GH
    g.paste(im, (int(x0 + GW / 2 - im.width / 2), int(y0 + GH / 2 - im.height / 2 - 10)), im)
    label(dr, x0 + GW / 2, y0 + GH - 16, f'{ks[c].title()} · {["juvenile", "sub-adult", "adult"][r]}', 18)
g.save(f"{OUT}/growth-stages.png")

# ---- states-sheet: clownfish hero, every state
sts = roster.STATES
ims = sprites([(hero("kiko", "adult", st), 260) for st in sts])
SW, SH = 330, 250
cols = 4
s = grad(SW * cols, SH * ((len(sts) + cols - 1) // cols) + 60)
dr = ImageDraw.Draw(s)
label(dr, SW * cols / 2, 30, "Hero state frames (Kiko, adult)", 28)
for i, im in enumerate(ims):
    x0, y0 = (i % cols) * SW, 60 + (i // cols) * SH
    s.paste(im, (int(x0 + SW / 2 - im.width / 2), int(y0 + SH / 2 - im.height / 2 - 12)), im)
    label(dr, x0 + SW / 2, y0 + SH - 18, sts[i].upper(), 22)
s.save(f"{OUT}/states-sheet.png")
print("done")
