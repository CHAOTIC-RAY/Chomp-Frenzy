"""Species/hero catalogue for both games -> sprite builders."""
import json, os
from gfish import fish, make_pal, mixc, hls
from shapes import SHAPES, EXTRAS
import special

HERE = os.path.dirname(os.path.abspath(__file__))
TS = {x["variant"]: x for x in json.load(open(os.path.join(HERE, "ts_species.json")))}

BK = "#1a1c26"
def B(x, w, bl=.1): return (x, w, bl)

# per-variant look: shape, palette overrides, patterns, extra params
LOOKS = {
 "maldives_anemone": dict(pats=[("bands", "#ffffff", "#2a0a04", [B(.36, .12, .12)])], mood="lid", fin1="#ffb27a"),
 "cleaner_wrasse": dict(pats=[("belly", "#d9f4ff"), ("hstripes", "#0d1626", [(.0, .2)])]),
 "lyretail_anthias": dict(tail="lyre", pats=[("belly", "#ffb56b"), ("hstripes", "#ff2d78", [(.05, .06)])]),
 "convict_tang": dict(pats=[("belly", "#f2f4c8"), ("bars", "#1c2229", [(.58, .04), (.3, .04), (.02, .045), (-.28, .045), (-.6, .04)])]),
 "threadfin_butterfly": dict(pats=[("back", "#ffd23a", -.25), ("lines", "#7d93a8", 6), ("eyeband", "#161b24")], fin1="#ffe27a"),
 "pyramid_butterfly": dict(pats=[("belly", "#f7f9fc"), ("front", "#f7f9fc", .5)]),
 "bluestripe_snapper": dict(pats=[("belly", "#fff2bd"), ("hstripes", "#ffffff", [(-.48, .11), (-.18, .11), (.12, .11)]), ("hstripes", "#2f8cf0", [(-.48, .07), (-.18, .07), (.12, .07)])], mood="plain"),
 "sergeant_major": dict(pats=[("saddle", "#f7d42d"), ("bars", "#1b2432", [(.42, .05), (.12, .05), (-.18, .05), (-.48, .05)])]),
 "yellow_boxfish": dict(pats=[("belly", "#ffe985"), ("spots", "#1e222a", 16, .05, 3), ("spots", "#ffffff", 16, .028, 3)]),
 "spotfin_puffer": dict(body="#ee3a2c", fin="#ff7a5a", pats=[("belly", "#fff0d8"), ("spots", "#7a1010", 18, .055, 5)], idle="frown", mood="angry"),
 "powder_blue_tang": dict(pats=[("front", "#131924", .62), ("belly", "#66ccf7")], fin0="#f7cf2c", fin1="#fff2a0"),
 "moorish_idol": dict(pats=[("saddle", "#f7c225"), ("bars", "#181c24", [(.32, .17), (-.5, .15)])], fin0="#181c24", fin1="#fff4c8", lip="#f06e24"),
 "oriental_sweetlips": dict(pats=[("hstripes", "#141821", [(-.55, .07), (-.25, .07), (.05, .07), (.35, .07)])], lip=1.35, lipcol="#ffd23a", mood="plain"),
 "regal_angelfish": dict(pats=[("belly", "#ffd17a"), ("bands", "#e8f6ff", "#131b36", [B(.5, .04), B(.22, .04), B(-.06, .04), B(-.34, .04), B(-.62, .04)])]),
 "lagoon_trigger": dict(pats=[("belly", "#f7f7f0"), ("bars", "#19202b", [(-.25, .18)]), ("hstripes", "#2f80ed", [(.05, .05)])]),
 "clown_trigger": dict(pats=[("saddle", "#b8d943"), ("spots", "#ffffff", 9, .14, 2)], lipcol="#ffb000"),
 "bicolor_parrotfish": dict(pats=[("back", "#147066", -.5)], lipcol="#ff6699"),
 "checkerboard_wrasse": dict(pats=[("net", "#28735b"), ("belly", "#f5fbf7")], fin0="#f29d38", fin1="#ffd447"),
 "lionfish": dict(pats=[("bands", "#fff7e8", "#4f1512", [B(.55, .04), B(.3, .045), B(.05, .05), B(-.2, .05), B(-.45, .045), B(-.7, .04)])], mood="angry"),
 "ribbon_eel": dict(),
 "emperor_angelfish": dict(pats=[("lines", "#ffe047", 8), ("eyeband", "#142a73")], fin0="#f59e0b", fin1="#ffe047"),
 "sailfin_tang": dict(dorsal="sail", anal="sail", pats=[("bars", "#f2b844", [(.4, .03), (.1, .03), (-.2, .03), (-.5, .03)])]),
 "longfin_batfish": dict(pats=[("bars", "#1e242b", [(.45, .06), (.05, .07)])]),
 "elegant_unicornfish": dict(lipcol="#ff9e22", fin0="#ff9e22", fin1="#ffd27a"),
 "bluefin_trevally": dict(pats=[("belly", "#f2f8fc"), ("spots", "#1d4580", 14, .035, 9)]),
 "peacock_grouper": dict(tail="fan", pats=[("spots", "#38d9ff", 26, .05, 4)], mood="angry"),
 "great_barracuda": dict(pats=[("belly", "#edf3f7"), ("bars", "#313f4a", [(.2, .03), (-.05, .03), (-.3, .03), (-.55, .03)])]),
 "yellowfin_tuna": dict(pats=[("belly", "#dce8f5"), ("hstripes", "#f7c927", [(.0, .07)])], fin0="#f7c927", fin1="#ffe27a"),
 "titan_trigger": dict(pats=[("net", "#4a5a2a"), ("belly", "#c9cca1")], teeth=3, mood="angry"),
 "napoleon_wrasse": dict(pats=[("lines", "#12384a", 6)], lipcol="#4ad8b0"),
 "giant_moray": dict(pats=[("spots", "#292b18", 30, .08, 6)], mood="angry"),
 "blacktip_shark": dict(pats=[("belly", "#eef2f5"), ("gills", "#3a3428")], fin1="#10141c"),
 "whitetip_shark": dict(pats=[("belly", "#e1e8f0"), ("gills", "#2a3038")], fin1="#ffffff"),
 "grey_shark": dict(pats=[("belly", "#e5ecf2"), ("gills", "#2a3440")], fin1="#2a3440"),
 "tiger_shark": dict(pats=[("belly", "#dce4eb"), ("bars", "#2a3440", [(.3, .02), (.1, .025), (-.1, .025), (-.3, .025), (-.5, .02)]), ("gills", "#1b242e")]),
 "whale_shark": dict(pats=[("belly", "#d7e7f7"), ("spots", "#eef8ff", 34, .045, 8), ("gills", "#eef8ff")], ms=1.6),
 "boss_rustfang": dict(pats=[("belly", "#ebd4c3"), ("bars", "#361812", [(.25, .035), (-.05, .035), (-.35, .035)]), ("scars", "#ffd0b0")], fin1="#ff8c42"),
 "boss_gorgemaw": dict(pats=[("belly", "#6e558a"), ("spots", "#8c69b5", 12, .06, 3)], lure="#ffe680"),
 # rust-only species
 "giant_trevally": dict(shape="TrevallyPredator", body="#c8d2dc", fin="#8c96a0", pats=[("belly", "#f0f5fa")]),
 "honeycomb_moray": dict(shape="MorayEel", body="#50a078", fin="#326450", pats=[("net", "#28463a")], mood="angry"),
 "grouper": dict(shape="TrevallyPredator", body="#8c7864", fin="#5a463c", tail="fan", pats=[("spots", "#463228", 22, .06, 2), ("belly", "#d2c8b9")], mood="angry"),
 "intruder": dict(shape="AnglerFish", body="#6ee038", fin="#207a38", pats=[("belly", "#2d541c"), ("spots", "#99ff54", 10, .05, 1)], lure="#99ff54", iris="#2affd0"),
 "intruder_charge": dict(shape="AnglerFish", body="#9ee628", fin="#b53818", pats=[("belly", "#6b321a")], lure="#ff4d4d", iris="#ff3a3a"),
}

RAYS = {"eagle_ray", "manta_ray"}
TURTLE = {"green_turtle"}

def spec_for(key, look=None):
    L = LOOKS.get(key, {})
    t = TS.get(key)
    shape = L.get("shape") or (t["shape"] if t else "AnemoneOval")
    asp = t["aspect"] if t else .5
    S = SHAPES[shape](asp)
    for k in ("tail", "dorsal", "anal", "teeth", "ms", "iris"):
        if k in L:
            S[k] = L[k]
    S["pats"] = L.get("pats", [])
    body = L.get("body") or (t["body"] if t else "#888888")
    fin_c = L.get("fin") or (t["fin"] if t else body)
    pal = make_pal(body, fin_c, L.get("lipcol") or (L["lip"] if isinstance(L.get("lip"), str) else None))
    for k in ("fin0", "fin1"):
        if k in L:
            pal[k] = L[k]
    if "lure" in L:
        pal["lure"] = L["lure"]
    S["mood"] = L.get("mood", S.get("mood", "plain"))
    S["idle"] = L.get("idle", "frown" if shape == "PufferGlobe" else "closed")
    if isinstance(L.get("lip"), (int, float)):
        S["lip"] = L["lip"]
    return S, pal

def extras_for(S):
    ex = [EXTRAS[f] for f in S.get("feats", [])]
    if S.get("dorsal") == "eel":
        ex = [EXTRAS["eel"]] + ex
    return ex

STATES = ["swim0", "swim1", "swim2", "eat", "chomp", "dash", "hurt", "shocked", "sick", "levelup", "stunned", "ko"]

def state_kw(S, st):
    idle = S.get("idle", "closed")
    md = S.get("mood", "plain")
    base = dict(frame=0, mouth=idle, eye_kind="open", mood=md)
    tr = None
    if st.startswith("swim"):
        base["frame"] = int(st[-1]) - 1
    elif st == "eat":
        base.update(mouth="open", eye_kind="eager", mood="plain"); tr = "scale(1.1 .93) rotate(-2)"
    elif st == "chomp":
        base.update(mouth="chomp", eye_kind="happy")
    elif st == "dash":
        base.update(frame=1, eye_kind="eager", mood="angry" if md == "angry" else "plain", sweep=-20); tr = "scale(1.14 .9)"
    elif st == "hurt":
        base.update(eye_kind="squint", mouth="wavy", tint=("#ff2a2a", .25))
    elif st == "shocked":
        base.update(eye_kind="wide", mouth="o", mood="plain", tint=("#fff27a", .2), glow="#fff27a")
    elif st == "sick":
        base.update(eye_kind="swirl", mouth="wavy", tint=("#6ad83a", .42))
    elif st == "levelup":
        base.update(eye_kind="happy", mouth="smile", glow="#ffe14a")
    elif st == "stunned":
        base.update(eye_kind="dizzy", mouth="wavy")
    elif st == "ko":
        base.update(eye_kind="x", mouth="wavy", tint=("#8a96a8", .35))
    return base, tr

def build_fish(p, S, pal, st):
    kw, tr = state_kw(S, st)
    d, s = fish(p, S, pal, extras=extras_for(S), **kw)
    if tr:
        s = f'<g transform="{tr}">{s}</g>'
    return d, s

def build_species(key, st, p):
    """st in swim0..2/eat (+ any state). returns (defs, svg, nominal_len_units)."""
    if key in RAYS:
        t = TS[key]
        pal = make_pal(t["body"], t["fin"])
        f = {"swim0": -1, "swim1": 0, "swim2": 1}.get(st, 0)
        spots = [(-40 + i * 22, (-1) ** i * (40 + i % 3 * 20), 7) for i in range(8)] if key == "eagle_ray" else None
        d, s = special.ray(p, pal, f, "open" if st == "eat" else "closed", manta=key == "manta_ray", spots=spots,
                           eye_kind="eager" if st == "eat" else "open")
        return d, s, 380
    if key in TURTLE:
        t = TS[key]
        pal = make_pal(t["body"], t["fin"])
        f = {"swim0": -1, "swim1": 0, "swim2": 1}.get(st, 0)
        d, s = special.turtle(p, pal, f, "open" if st == "eat" else "closed", eye_kind="eager" if st == "eat" else "open", shell=t["accent"])
        return d, s, 320
    S, pal = spec_for(key)
    d, s = build_fish(p, S, pal, st)
    return d, s, 240 + S.get("tl", .55) * 120 + (90 if "bill" in S.get("feats", []) else 0)

# ------------------------------------------------------------------ heroes
TS_HEROES = {
 "hero_boris":   dict(shape="ButterflyDisc", asp=.58, body="#ffbf35", fin="#1a5ab8", pats=[("belly", "#ffffff"), ("eyeband", "#1a2a50")], mood="lid"),
 "hero_layla":   dict(shape="ButterflyDisc", asp=.62, body="#3ae4ff", fin="#22b8b2", pats=[("belly", "#ffd13b"), ("bands", "#ffd13b", "#0c2466", [B(.5, .035)])], mood="lid", dorsal="sail", anal="sail"),
 "hero_peter":   dict(shape="AnemoneOval", asp=.52, body="#a8d2ea", fin="#f5af26", pats=[("belly", "#ffffff")], tail="fork", mood="lid"),
 "hero_harry":   dict(shape="NapoleonWrasse", asp=.54, body="#2aa68c", fin="#13423b", pats=[("lines", "#13423b", 6), ("belly", "#6be4c8")], lipcol="#7afbe0", mood="lid"),
 "hero_goliath": dict(shape="ReefShark", asp=.44, body="#6f7c8f", fin="#4a5360", pats=[("belly", "#ffffff"), ("gills", "#2a3038")], mood="angry"),
}
RS_HEROES = {
 "kiko":    dict(shape="AnemoneOval", asp=.56, body="#ff7a1a", fin="#ff8a2a", pats=[("bands", "#ffffff", "#2a0a04", [B(.4, .13, .12), B(-.12, .15, .1), B(-.64, .08, .06)])], mood="lid", fin1="#ffb27a"),
 "rhea":    dict(shape="ButterflyDisc", asp=.72, body="#28c8c3", fin="#1973af", pats=[("belly", "#c3fff5"), ("bands", "#ffe15a", "#0a3a5a", [B(.42, .05), B(-.2, .05)])], mood="lid", dorsal="sail", anal="sail"),
 "bramble": dict(shape="PufferGlobe", asp=.66, body="#ebbe2d", fin="#b9552d", pats=[("belly", "#fff0aa"), ("spots", "#3c2d23", 16, .05, 4)], idle="frown", mood="angry"),
 "finn":    dict(shape="SwordMarlin", asp=.44, body="#2d87eb", fin="#194ba5", pats=[("belly", "#d7eeff"), ("bars", "#fff5a5", [(.3, .03), (.05, .03), (-.2, .03), (-.45, .03)])], mood="plain"),
 "nori":    dict(shape="AnglerFish", asp=.6, body="#9141d7", fin="#4be1d7", pats=[("belly", "#e1b9ff"), ("spots", "#78fff0", 10, .04, 2)], lure="#78fff0", iris="#4be1d7", mood="plain"),
}
STAGE = {"juv": dict(b=1.1, er=1.3, fin=.8), "sub": dict(b=1.0, er=1.0, fin=1.0), "adult": dict(b=.94, er=.84, fin=1.18)}

def hero_spec(H, stage):
    S = SHAPES[H["shape"]](H["asp"])
    for k in ("tail", "dorsal", "anal", "iris"):
        if k in H:
            S[k] = H[k]
    g = STAGE[stage]
    S["b"] *= g["b"]; S["er"] *= g["er"] * 1.15
    S["tl"] = S.get("tl", .55) * g["fin"]; S["dh"] = S.get("dh", .4) * g["fin"]
    S["pats"] = H.get("pats", [])
    if stage == "adult":
        S["pats"] = [(pt[0], pt[1], pt[2], [(x, w * 1.15, bl) for (x, w, bl) in pt[3]]) if pt[0] == "bands" else pt for pt in S["pats"]]
    S["mood"] = H.get("mood", S.get("mood", "plain"))
    S["idle"] = H.get("idle", "closed")
    pal = make_pal(H["body"], H["fin"], H.get("lipcol"))
    if "fin1" in H:
        pal["fin1"] = H["fin1"]
    if "lure" in H:
        pal["lure"] = H["lure"]
    return S, pal

def build_hero(H, stage, st, p):
    S, pal = hero_spec(H, stage)
    d, s = build_fish(p, S, pal, st)
    return d, s, 240 + S.get("tl", .55) * 120 + (90 if "bill" in S.get("feats", []) else 0)
