"""Bake right-facing swim cels for Phaser and Stipple Effect.
Run from the repo root with Python, Pillow, NumPy and OpenCV installed.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import cv2
import numpy as np
from PIL import Image

SPRITES = Path("assets/sprites")
OUT = Path("assets/swim")
CELS = 12
FISH = sorted([p.stem for p in SPRITES.glob("fish_*.png")] + """
angelfish barracuda butterflyfish clownfish electric_ray lanternfish lionfish minnow
octopus powder_tang pufferfish seahorse shark swordfish mermaid_majestic player_fish""".split())


def tail_stroke(width, height, rear, phase):
    """Side-view stroke: the trunk leads, the tail bends and foreshortens."""
    stroke = np.sin(phase - 3.5 * rear)
    return width * .09 * rear**2.5 * stroke**2, height * .105 * rear**2 * stroke


def swim_frames(key, count=CELS):
    image = Image.open(SPRITES / (key + ".png")).convert("RGBA")
    body = image.crop(image.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox())
    mermaid = key == "mermaid_majestic"
    width, height = (384, 176) if mermaid else (192, 144)
    if key == "barracuda":
        width, height = 448, 192
    scale = min((width - 16) / body.width, (height * .8) / body.height)
    if key == "player_fish":
        width, height = 512, 512
        scale = 312 / body.height
    sprite = body.resize((round(body.width * scale), round(body.height * scale)), Image.Resampling.LANCZOS)
    base = Image.new("RGBA", (width, height))
    left, top = (width - sprite.width) // 2, (height - sprite.height) // 2
    if key == "player_fish":
        left, top = 226 - sprite.width // 2, 244 - sprite.height // 2
    base.paste(sprite, (left, top))
    y, x = np.indices((height, width), dtype=np.float32)
    rear = np.clip(1 - (x - left) / sprite.width, 0, 1)
    depth = np.clip((y - top) / sprite.height, 0, 1)
    pixels = np.array(base.convert("RGBa"))
    frames = []
    for i in range(count):
        phase = 2 * np.pi * i / count
        # Side-on tail strokes foreshorten the tail on each side of neutral.
        dx, dy = tail_stroke(sprite.width, sprite.height, rear, phase)
        if key == "fish_moray":
            dy = sprite.width * .054 * rear**1.1 * np.sin(phase - 6.8 * rear)
        elif mermaid:
            # Hair trails the kick. Shoulder, eye and forward pearl hand are anchored.
            hair = np.clip((.49 - depth) * 5, 0, 1)
            dy = sprite.height * rear**1.8 * (.17 * np.sin(phase - 3 * rear) * (1-hair)
                                               + .045 * np.sin(phase - 4 * rear - .9) * hair)
        elif key in ("electric_ray", "fish_manta"):
            wing = np.clip((.62 - depth) * 2, 0, 1) * np.sin(np.pi * rear)
            dy += sprite.height * .16 * wing * np.sin(phase - 2 * rear)
        elif key == "octopus":
            dy = sprite.height * .125 * rear**1.3 * np.sin(phase - 5 * rear + 4 * depth)
        elif key in ("seahorse", "fish_boxfish", "pufferfish", "fish_sunfish"):
            fin = np.exp(-((rear-.69)/.23)**2 - ((depth-.5)/.22)**2)
            dx = sprite.width * .045 * fin * np.sin(2 * phase)
            dy = dy * .25 + sprite.height * .04 * fin * np.cos(2 * phase)
        # Warp premultiplied pixels to avoid dark fringes along the fins.
        warped = cv2.remap(pixels, (x-dx).astype("f"), (y-dy).astype("f"), cv2.INTER_LINEAR)
        frames.append(Image.frombytes("RGBa", (width,height), warped.tobytes()).convert("RGBA"))
    return frames, round(1 / scale, 5)


def stipple(key, frames):
    width, height = frames[0].size
    def encode(frame):
        pixels = ",".join(bytes(p).hex() if p[3] else "t" for p in frame.getdata())
        return f"{{frame:{{dims:{width},{height}}}{{cols:{pixels}}}}}"
    return (f"{{file_standard:1.3}}{{dims:{width},{height}}}{{frame_count:{len(frames)}}}"
            + "{frame_durations:" + ",".join(["1.0"] * len(frames)) + "}"
            + "{layers:{layer:{layer_name:" + key + "}{is_enabled:true}{is_linked:false}"
            + "{opacity:1.0}{frames:" + "".join(map(encode,frames)) + "}}}")


def main():
    OUT.mkdir(exist_ok=True)
    Path("art").mkdir(exist_ok=True)
    meta, studies = {}, {}
    with ZipFile("art/reef-swim-projects.zip","w", ZIP_DEFLATED) as projects:
        for key in FISH:
            frames, factor = swim_frames(key)
            w,h = frames[0].size
            if key == "player_fish":
                # Skin painters address the default player sheet by its existing 8-column indices.
                poses, _ = swim_frames(key, 14)
                player = Image.new("RGBA", (4096, 1024))
                for i in range(16):
                    player.paste(poses[(i-2) % 14], ((i%8)*512,(i//8)*512))
                player.save(OUT / "pip-swim.webp", lossless=True, method=4)
                projects.writestr("pip.stip", stipple(key, poses))
                continue
            sheet = Image.new("RGBA",(4*w,3*h))
            for i, frame in enumerate(frames):
                sheet.paste(frame, ((i%4)*w,(i//4)*h))
            sheet.save(OUT / (key+".webp"), lossless=True, method=4)
            meta[key] = {"width":w,"height":h,"scale":factor}
            projects.writestr(key+".stip", stipple(key, frames))
            if key in ("fish_moray","mermaid_majestic","shark","clownfish"):
                studies[key] = frames
    Path("src/swimClips.json").write_text(json.dumps(meta,indent=2)+"\n")
    preview = []
    for i in range(CELS):
        board = Image.new("RGB",(626,240),"#d5eee8")
        for key,x,y in [("clownfish",4,0),("shark",4,112),("fish_moray",270,-26),("mermaid_majestic",223,66)]:
            frame = studies[key][i]
            board.paste(frame,(x,y),frame)
        preview.append(board)
    preview[0].save("art/reef-motion.gif",save_all=True,append_images=preview[1:],duration=85,loop=0)

if __name__ == "__main__":
    main()
