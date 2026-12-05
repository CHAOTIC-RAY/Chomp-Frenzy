import os
from lib import shadow
from scene import doc
from fish2 import *
from render import render
OUT="/workspace/chomp-qa/v2"; os.makedirs(OUT,exist_ok=True)
jobs=[]
for name,fn,sc,dy in [("clown",lambda:clown("c_","sub"),1.2,0),("idol",lambda:idol("m_"),.78,40),("puf",lambda:puffer("u_"),1.05,0),("par",lambda:parrot("p_"),1.0,0)]:
    d,b=fn()
    svg=doc(512,512,d+shadow(name+"sh"),f'<g transform="translate(256,{256+dy}) scale({sc})"><g filter="url(#{name}sh)">{b}</g></g>')
    open(f"{OUT}/{name}.svg","w").write(svg); jobs.append((f"{OUT}/{name}.svg",f"{OUT}/{name}.png",512,512,True))
render(jobs)
from PIL import Image
s=Image.new('RGB',(1024,1024),(30,170,190))
for i,n in enumerate(["clown","idol","puf","par"]):
    im=Image.open(f"{OUT}/{n}.png"); s.paste(im.convert("RGBA").resize((512,512)),((i%2)*512,(i//2)*512),im.convert("RGBA").resize((512,512)))
s.save(f"{OUT}/sheet.png")
