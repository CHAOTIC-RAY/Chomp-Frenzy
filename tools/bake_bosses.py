"""Bake compact boss cycles with the face anchored and movement concentrated at joints."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from bake_swims import tail_stroke

# Centers, half-extents and slopes fitted to the eyes in each original illustration.
EYES = {
    "barracuda_bruiser": [(0.71,.46,.063,.066,.45)],
    "crystal_leviathan": [(.85,.31,.028,.024,.42)],
    "emperor_kraken": [(.45,.35,.055,.042,.7),(.64,.36,.05,.042,-.74)],
    "gull_captain": [(.65,.54,.055,.044,.72),(.74,.58,.022,.028,-.7)],
    "hammerhead": [(.45,.55,.049,.05,.58),(.94,.59,.028,.032,-.6)],
    "lord_razorfin": [(.69,.43,.067,.053,.7),(.90,.56,.027,.028,-.38)],
    "madame_mora": [(.63,.47,.073,.048,.50),(.77,.47,.027,.035,-.82)],
    "orca_matriarch": [(.78,.50,.048,.039,.54)],
    "slick_otter": [(.35,.11,.042,.024,.14),(.53,.13,.026,.018,-.15)],
    "sludge_gulper": [(.59,.28,.065,.053,.37),(.84,.32,.026,.037,-.65)],
    "squid_warden": [(.50,.52,.038,.037,.50),(.68,.52,.039,.036,-.59)],
    "starfish_queen": [(.51,.32,.059,.033,.16),(.66,.32,.046,.032,-.38)],
}


def animate_eyes(u, v, name, closure, gaze, width, height):
    # Compress each painted eye across its own tilted lid. The falloff keeps the
    # surrounding face continuous and the original iris, glint and lashes intact.
    sx, sy = np.zeros_like(u), np.zeros_like(v)
    for cx, cy, rx, ry, slope in EYES[name]:
        along = (u-cx)/rx
        across = (v-cy - slope*(u-cx)*width/height)/ry
        influence = np.exp(-.65*(along**4 + (across*.7)**4))
        sy += ry*height*(across*closure*2.8 - .14*gaze)*influence
        sx -= rx*width*.14*gaze*influence
    return sx, sy


for path in Path("assets/bosses").glob("*.webp"):
    name = path.stem.removeprefix("boss_")
    body = Image.open(path).convert("RGBA")
    body.thumbnail((352, 352), Image.Resampling.LANCZOS)
    w, h = body.size
    cell = (w + 32, h + 32)
    canvas = Image.new("RGBA", cell)
    canvas.paste(body, (16, 16))
    pixels = np.array(canvas.convert("RGBa"))
    y, x = np.indices(cell[::-1], dtype=np.float32)
    u, v = (x - 16) / w, (y - 16) / h
    clamp = lambda a: np.clip(a, 0, 1)
    atlas = Image.new("RGBA", (cell[0]*5, cell[1]*5))
    rear = clamp(1-u)
    for i in range(24):
        # Last eight cels gather, strike and recover. All attacks begin and end near neutral.
        action = (0.15, .45, .8, 1, .35, -.95, -.55, -.15)[i-12] if 12 <= i < 20 else 0
        p = i*np.pi/6 if i < 12 else (i-20)*np.pi/6 if i >= 20 else .3
        dx, dy = tail_stroke(w, h, rear, p)
        # Pectoral sculling lags the tailbeat. Keep the snout and eyes steady.
        fin = np.exp(-((u-.56)/.13)**2 - ((v-.73)/.15)**2)
        dy += .045*h*fin*np.cos(p-.8) + .1*h*rear**2*action
        dx += .028*w*fin*np.sin(p-.8)
        if name in ("emperor_kraken", "squid_warden", "madame_mora"):
            # Arms gather toward the mantle, then fan out. Tips lag their roots.
            root = {"emperor_kraken": (.52,.39), "squid_warden": (.55,.48),
                    "madame_mora": (.61,.5)}[name]
            rx, ry = u-root[0], v-root[1]
            length = clamp((np.hypot(rx, ry)-.12)/.48)
            arms = length**1.3 * clamp((v-.19)*5)
            angle = np.arctan2(ry, rx)
            curl = arms*(.21*np.sin(p-3*length + 2*angle) + .32*action*np.sign(rx))
            dx = w*(rx*(np.cos(curl)-1) - ry*np.sin(curl) - .12*rx*arms*action)
            dy = h*(rx*np.sin(curl) + ry*(np.cos(curl)-1) - .045*arms*action)
        elif name == "gull_captain":
            # Each wing rotates around its own shoulder, with drag at the primaries.
            left = u < .57
            rx, ry = u-np.where(left,.51,.68), v-np.where(left,.53,.51)
            reach = clamp((np.hypot(rx,ry)-.09)*2.7)*clamp((.7-v)*6)
            flap = reach*(.42*np.sin(p-.85*reach)+.36*action)*np.where(left,1,-1)
            dx = w*(rx*(np.cos(flap)-1)-ry*np.sin(flap))
            dy = h*(rx*np.sin(flap)+ry*(np.cos(flap)-1))
        elif name == "starfish_queen":
            rx, ry = u-.51, v-.52
            tips = clamp((np.hypot(rx,ry)-.15)*3)
            wave = np.sin(p + 2*np.arctan2(ry,rx) - tips)
            dx = w*tips*(-.15*ry*wave-.22*rx*action)
            dy = h*tips*(.15*rx*wave-.22*ry*action)
        elif name == "slick_otter":
            feet = clamp((v-.52)*2.6)
            dx = w*.075*feet*(np.sin(p+u*5)+action*.75)
            dy = h*.05*feet*(np.cos(p+u*5)-action*.8)
        elif name == "crystal_leviathan":
            bend = clamp((v-.23)*1.5)
            dx = w*bend*(.075*np.sin(p-v*5)+.08*action)
            dy = h*bend*(.03*np.cos(p-v*5)-.055*action)
        elif name in ("sludge_gulper", "lord_razorfin", "barracuda_bruiser"):
            jaw = clamp((v-.54)*3)*clamp((u-.4)*2.5)
            dy += h*jaw*(.026*(1+np.sin(p))+.063*action)
        # Confine strokes to the transparent margin at the edge of the original art.
        dx = np.clip(dx, -12-x*.45, 12+(cell[0]-x)*.45)
        dy = np.clip(dy, -12-y*.45, 12+(cell[1]-y)*.45)
        closure = (.32,.95,.6,.12)[i-20] if i >= 20 else max(0, action)*.42
        gaze = np.sin(p)*.65 if i < 12 else action
        ex, ey = animate_eyes(u-dx/w, v-dy/h, name, closure, gaze, w, h)
        cel = cv2.remap(pixels,(x-dx+ex).astype("f"),(y-dy+ey).astype("f"),cv2.INTER_LINEAR)
        atlas.paste(Image.frombytes("RGBa", cell, cel.tobytes()).convert("RGBA"),
                    ((i%5)*cell[0], (i//5)*cell[1]))
    atlas.save(Path("assets/swim") / path.name, quality=94, method=4)
    print(path.stem, *cell)
