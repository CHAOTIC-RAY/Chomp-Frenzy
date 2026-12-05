"""Rasterise every game sprite (2x) into texture-atlas pages + JSON, for the TS web game ('ts') or the Rust game ('rs').
usage: python3 build_atlas.py ts|rs OUTDIR"""
import sys, os, io, json, math, subprocess, multiprocessing as mp
from PIL import Image
import roster, special, props, props2

GAME = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
PAGE = 2048

def clamp(v, a, b): return max(a, min(b, v))

def jobs():
    J = []   # (name, builder(), L_units, target_px)
    if GAME == "ts":
        fishes = [(k, t["len"]) for k, t in roster.TS.items()]
        fishes += [("intruder", 92), ("intruder_charge", 120)]
        heroes = roster.TS_HEROES
        hero_len = {"hero_boris": (36, 96), "hero_layla": (42, 108), "hero_peter": (50, 122), "hero_harry": (60, 142), "hero_goliath": (76, 170)}
        fmul = 2.0
    else:
        rs = ["maldives_anemone", "threadfin_butterfly", "cleaner_wrasse", "convict_tang", "bluestripe_snapper", "yellow_boxfish", "spotfin_puffer", "regal_angelfish",
              "moorish_idol", "powder_blue_tang", "bicolor_parrotfish", "lagoon_trigger", "sailfin_tang", "lionfish", "oriental_sweetlips", "ribbon_eel",
              "emperor_angelfish", "giant_trevally", "great_barracuda", "honeycomb_moray", "grouper", "yellowfin_tuna", "eagle_ray",
              "blacktip_shark", "whitetip_shark", "grey_shark", "napoleon_wrasse", "giant_moray", "manta_ray", "whale_shark", "green_turtle", "boss_rustfang", "boss_gorgemaw"]
        lens = [30, 28, 26, 32, 34, 30, 32, 30, 58, 52, 56, 54, 50, 48, 60, 70, 88, 95, 105, 98, 92, 100, 120, 185, 175, 190, 165, 140, 220, 320, 110, 290, 330]
        fishes = list(zip(rs, lens)) + [("intruder", 118)]
        heroes = roster.RS_HEROES
        hero_len = {k: (40, 104) for k in heroes}
        fmul = 1.6
    for key, ln in fishes:
        for st in ("swim0", "swim1", "swim2", "eat"):
            J.append((f"f:{key}:{st}", ("species", key, st), clamp(ln * fmul, 72, 420)))
    for hk, H in heroes.items():
        s0, s1 = hero_len[hk]
        for stage, ln in (("juv", s0 + (s1 - s0) * .2), ("sub", s0 + (s1 - s0) * .6), ("adult", s1)):
            for st in roster.STATES:
                J.append((f"h:{hk}:{stage}:{st}", ("hero", hk, stage, st), clamp(ln * 2.2, 90, 400)))
    misc = [("jelly:%d" % k, ("jelly", k, False), 110) for k in range(4)] + [("jellyd:%d" % k, ("jelly", k, True), 110) for k in range(4)]
    misc += [("mine:on", ("mine", True), 110), ("mine:off", ("mine", False), 110)]
    for cn, mant in (("clam", "blue"), ("clam2", "purple"), ("clam3", "teal")):
        misc += [(f"{cn}:closed", ("tridacna", 0, False, mant), 150), (f"{cn}:half", ("tridacna", .45, True, mant), 150), (f"{cn}:open", ("tridacna", 1, False, mant), 150), (f"{cn}:openp", ("tridacna", 1, True, mant), 150)]
    misc += [("pearl", ("pearl",), 60), ("shroom", ("shroom",), 70), ("starfish", ("starfish",), 70)]
    misc += [("pk:%s" % k, ("pickup", k), 90) for k in ("pearl", "star", "speed", "life", "freeze", "x2", "x3", "pts")]
    misc += [("mermaid:%d" % k, ("mermaid3", "swim", k), 240) for k in range(3)] + [("mermaid:wave%d" % k, ("mermaid3", "wave", k), 240) for k in range(2)] + [("mermaid:throw", ("mermaid3", "throw", 0), 240)]
    P = [("staghorn_pink", ("staghorn", "#ff6aa8", 1)), ("staghorn_orange", ("staghorn", "#ff9a3a", 4)), ("staghorn_blue", ("staghorn", "#4ab8ff", 7)),
         ("brain_green", ("brain", "#9ad84a")), ("brain_orange", ("brain", "#ffa84a")), ("fan_purple", ("seafan", "#b86af0")), ("fan_red", ("seafan", "#ff5a5a")),
         ("tubes_purple", ("tubes", "#a85ae0")), ("tubes_orange", ("tubes", "#ff8a3a")), ("table_teal", ("table", "#3ad8c0")),
         ("rock1", ("rock", 1, "#8a9aa8")), ("rock2", ("rock", 2, "#7a8a98")), ("rock3", ("rock", 3, "#6a7888")), ("rockd", ("rock", 5, "#3a4a6a")),
         ("anchor", ("anchor",)), ("chest", ("chest", False)), ("chest_open", ("chest", True)), ("crystal_cyan", ("crystal", "#7af0ff")), ("crystal_purple", ("crystal", "#c87aff")),
         ("staghorn_yellow", ("staghorn", "#ffd84a", 9)), ("staghorn_purple", ("staghorn", "#b86aff", 11)), ("brain_pink", ("brain", "#ff8ab8")), ("brain_blue", ("brain", "#6ac8ff")),
         ("fan_orange", ("seafan", "#ff9a3a")), ("fan_yellow", ("seafan", "#ffd84a")), ("table_pink", ("table", "#ff8ab0")), ("table_lime", ("table", "#b8e85a")),
         ("tubes_yellow", ("tubes", "#ffd04a")), ("tubes_blue", ("tubes", "#5aa8ff")),
         ("mush_orange", ("mushroom", "#ffb070")), ("mush_pink", ("mushroom", "#ff8aa0")), ("pillar_tan", ("pillar", "#ecd08a")), ("pillar_lilac", ("pillar", "#c8a8f0")),
         ("lettuce_lime", ("lettuce", "#c8f05a")), ("lettuce_gold", ("lettuce", "#ffd85a")), ("lettuce_teal", ("lettuce", "#4ae0c8")),
         ("urchin", ("urchin", "#2a1a4a")), ("shell_a", ("shell", 0, "#ffb0a0")), ("shell_b", ("shell", 1, "#ffd8b0"))]
    for k in range(3):
        P += [(f"weed_green:{k}", ("seaweed", "#3ac85a", k)), (f"weed_red:{k}", ("seaweed", "#e85a6a", k)), (f"anemone:{k}", ("anemone", k)), (f"kelp:{k}", ("kelp", k)),
              (f"soft_pink:{k}", ("softcoral", "#ff9ad0", k)), (f"soft_purple:{k}", ("softcoral", "#c07aff", k)), (f"soft_yellow:{k}", ("softcoral", "#ffcf6a", k)), (f"anemfish:{k}", ("anemfish", k))]
    misc += [("prop:" + n, b, 150) for n, b in P]
    for n, b, px in misc:
        J.append((n, b, px))
    return J

def build(b, p):
    k = b[0]
    if k == "species":
        return roster.build_species(b[1], b[2], p)
    if k == "hero":
        H = (roster.TS_HEROES if GAME == "ts" else roster.RS_HEROES)[b[1]]
        return roster.build_hero(H, b[2], b[3], p)
    fn = {"jelly": lambda: special.jelly(p, b[1], b[2]), "mine": lambda: special.mine(p, b[1]), "clam": lambda: special.clam(p, b[1], b[2]),
          "pearl": lambda: special.pearl(p), "shroom": lambda: special.shroom(p), "starfish": lambda: special.starfish(p),
          "pickup": lambda: special.pickup(p, b[1]), "mermaid": lambda: special.mermaid(p, b[1], b[2]),
          "staghorn": lambda: props.staghorn(p, b[1], b[2]), "brain": lambda: props.brain(p, b[1]), "seafan": lambda: props.seafan(p, b[1]),
          "tubes": lambda: props.tubes(p, b[1]), "table": lambda: props.table(p, b[1]), "rock": lambda: props.rock(p, b[1], b[2]),
          "anchor": lambda: props.anchor(p), "chest": lambda: props.chest(p, b[1]), "crystal": lambda: props.crystal(p, b[1]),
          "seaweed": lambda: props.seaweed(p, b[1], b[2]), "anemone": lambda: props.anemone(p, b[1]), "kelp": lambda: props.kelp(p, b[1]),
          "tridacna": lambda: props2.tridacna(p, b[1], b[2], b[3]), "mermaid3": lambda: props2.mermaid3(p, b[1], b[2]),
          "mushroom": lambda: props2.mushroom(p, b[1]), "pillar": lambda: props2.pillar(p, b[1]), "lettuce": lambda: props2.lettuce(p, b[1]),
          "softcoral": lambda: props2.softcoral(p, b[1], b[2]), "anemfish": lambda: props2.anemone_fish(p, b[1]),
          "urchin": lambda: props2.urchin(p, b[1]), "shell": lambda: props2.shell(p, b[1], b[2])}[k]
    d, s = fn()
    L = {"jelly": 200, "mine": 140, "clam": 200, "tridacna": 200, "mermaid3": 300, "urchin": 120, "shell": 110, "pearl": 80, "shroom": 120, "starfish": 120, "pickup": 140, "mermaid": 280}.get(k, 260)
    return d, s, L

def render_chunk(args):
    idx, chunk = args
    from playwright.sync_api import sync_playwright
    res = []
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = br.new_page()
        for (name, b, px) in chunk:
            p = "s%x_" % (abs(hash(name)) % 0xffffff)
            d, s, L = build(b, p)
            u = px / L
            hw, hh = L * 1.1, L * .95
            W, H = int(2 * hw * u) + 2, int(2 * hh * u) + 2
            svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="{-hw:.1f} {-hh:.1f} {2*hw:.1f} {2*hh:.1f}">'
                   f'<defs>{d}</defs>{s}</svg>')
            pg.set_viewport_size({"width": W, "height": H})
            pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
            png = pg.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": W, "height": H})
            im = Image.open(io.BytesIO(png)).convert("RGBA")
            bb = im.getchannel("A").point(lambda v: 255 if v > 3 else 0).getbbox() or (0, 0, 1, 1)
            im = im.crop(bb)
            res.append((name, im.tobytes(), im.size, (W / 2 - bb[0], H / 2 - bb[1]), L * u))
        br.close()
    return res

def main():
    J = jobs()
    n = 6
    chunks = [(i, J[i::n]) for i in range(n)]
    with mp.Pool(n) as pool:
        parts = pool.map(render_chunk, chunks)
    items = [it for part in parts for it in part]
    items.sort(key=lambda it: (-it[2][1], -it[2][0]))
    pages, frames = [], {}
    cur = None
    x = y = rowh = 0
    pad = 2
    for name, data, (w, h), (ax, ay), Lpx in items:
        if cur is None or x + w + pad > PAGE:
            x, y, rowh = 0, y + rowh + pad, 0
        if cur is None or y + h + pad > PAGE:
            cur = Image.new("RGBA", (PAGE, PAGE), (0, 0, 0, 0)); pages.append(cur); x = y = rowh = 0
        cur.paste(Image.frombytes("RGBA", (w, h), data), (x, y))
        frames[name] = [len(pages) - 1, x, y, w, h, round(ax, 1), round(ay, 1), round(Lpx, 1)]
        x += w + pad
        rowh = max(rowh, h)
    # crop last page height
    names = []
    for i, pg in enumerate(pages):
        bb = pg.getbbox()
        hh = 1 << math.ceil(math.log2(max(64, bb[3])))
        pg = pg.crop((0, 0, PAGE, hh))
        fn = f"atlas{i}.png"
        pg.save(os.path.join(OUT, fn))
        subprocess.run(["pngquant", "--force", "--quality=30-90", "--speed=3", "--output", os.path.join(OUT, fn), os.path.join(OUT, fn)], check=False)
        names.append({"file": fn, "w": PAGE, "h": hh})
    json.dump({"pages": names, "frames": frames}, open(os.path.join(OUT, "atlas.json"), "w"), separators=(",", ":"))
    print("sprites", len(frames), "pages", len(pages))

if __name__ == "__main__":
    main()
