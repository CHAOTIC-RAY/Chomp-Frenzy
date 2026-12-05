import os
from lib import *; from species import *; from scene import *; from render import render
OUT = os.path.abspath("..")
def fish_doc(name, d, body, scale=1.0, dy=0, size=512):
    full = doc(size, size, d + shadow(f"{name}_sh"), f'<g transform="translate({size/2},{size/2+dy}) scale({scale})"><g filter="url(#{name}_sh)">{body}</g></g>')
    open(f"{OUT}/{name}.svg", "w").write(full); return (f"{OUT}/{name}.svg", f"{OUT}/{name}.png", size, size, True)
jobs = []
d, b = clown("c_", "sub"); jobs.append(fish_doc("fish-clownfish", d, b, .98))
d, b = moorish("m_"); jobs.append(fish_doc("fish-moorish-idol", d, b, .78, 30))
d, b = puffer("u_"); jobs.append(fish_doc("fish-porcupine-puffer", d, b, 1.0, 0))
d, b = parrot("p_"); jobs.append(fish_doc("fish-parrotfish", d, b, .95))
d, o = x_bubble("x_", "x2", 200)
open(f"{OUT}/pickup-x2-bubble.svg", "w").write(doc(512, 512, d, f'<g transform="translate(256,256)">{o}</g>')); jobs.append((f"{OUT}/pickup-x2-bubble.svg", f"{OUT}/pickup-x2-bubble.png", 512, 512, True))
render(jobs)
