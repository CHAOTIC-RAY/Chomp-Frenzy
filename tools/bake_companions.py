"""Build companion swim cycles from the original story character cutouts."""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SIZE = (256, 208)
for name in ("marlo", "pinch", "nova", "dot"):
    body = Image.open(Path("assets/sprites") / f"ally-{name}.webp").convert("RGBA")
    layer = Image.new("RGBA", SIZE)
    left, top = (SIZE[0] - body.width) // 2, (SIZE[1] - body.height) // 2
    layer.paste(body, (left, top))
    pixels = np.asarray(layer.convert("RGBa"))
    y, x = np.indices((SIZE[1], SIZE[0]), dtype=np.float32)
    u, v = (x-left)/body.width, (y-top)/body.height
    rear = np.clip(1-u, 0, 1)
    atlas = Image.new("RGBA", (4*SIZE[0], 4*SIZE[1]))
    for frame in range(16):
        phase = frame * np.pi / 8
        if name == "nova":
            # A traveling vertical kick starts at the tailstock and reaches the flukes last.
            dy = 15 * rear**2 * np.sin(phase - 2.4*rear)
            dx = 4 * rear**2 * np.cos(phase - 2.4*rear)
        elif name == "pinch":
            # Alternating feet paddle below a steady shell. The raised claw closes at its tip.
            legs = np.clip((v-.65)*4, 0, 1)*np.clip((.75-u)*8, 0, 1)
            tip = np.clip((u-.74)*5, 0, 1)*np.clip((v-.58)*4, 0, 1)
            dx = 6*legs*np.sin(phase + u*24)
            dy = 5*legs*np.cos(phase + u*24) - 6*tip*np.sin(phase)
        elif name == "marlo":
            fin = np.exp(-((u-.12)/.18)**2 - ((v-.54)/.15)**2)
            curl = np.clip((v-.67)*3, 0, 1)
            dx = 6*fin*np.sin(phase*2) + 6*curl*np.sin(phase)
            dy = 3*fin*np.cos(phase*2) - 3*curl*np.cos(phase)
        else:
            fin = np.exp(-((u-.45)/.13)**2 - ((v-.68)/.15)**2)
            dx = 14*rear**3*np.sin(phase)**2 + 3*fin*np.sin(phase)
            dy = 9*rear**3*np.sin(phase-2*rear) + 3*fin*np.cos(phase)
        cel = cv2.remap(pixels,(x-dx).astype("f"),(y-dy).astype("f"),cv2.INTER_LINEAR)
        atlas.paste(Image.frombytes("RGBa", SIZE, cel.tobytes()).convert("RGBA"),
                    ((frame%4)*SIZE[0],(frame//4)*SIZE[1]))
    atlas.save(Path("assets/swim") / f"ally-{name}.webp", quality=93, method=6)
