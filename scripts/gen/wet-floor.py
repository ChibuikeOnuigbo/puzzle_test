#!/usr/bin/env python3
"""Project the licensed flat tile map on the fixed Bathroom camera floor."""
from pathlib import Path
from PIL import Image
import argparse, math

p=argparse.ArgumentParser()
p.add_argument("source",type=Path,help="Official Poly Haven worn_tile_floor 1K diffuse JPG")
p.add_argument("--output",type=Path,default=Path("art/wet-fixtures"))
a=p.parse_args()
a.output.mkdir(parents=True,exist_ok=True)
src=Image.open(a.source).convert("RGB").resize((512,512),Image.Resampling.LANCZOS)
pix=src.load()
# Coordinate angles in the authored room remain fixed regardless of device viewport.
horizon=402.0
focal=700.0
height=1.58
texture_repeat=2.6
for w,h,suffix in [(1024,128,"high"),(512,96,"medium")]:
    out=Image.new("RGB",(w,h))
    dst=out.load()
    for ry in range(h):
        sy=560+(ry+.5)*160/h
        z=height*focal/(sy-horizon)
        for rx in range(w):
            sx=(rx+.5)*1280/w
            x=(sx-644)*z/focal
            # Offset phases only, so room width and tile size stay proportional.
            u=((x+.16)/texture_repeat%1)*512
            v=((z+.22)/texture_repeat%1)*512
            U,V=math.floor(u),math.floor(v)
            fu,fv=u-U,v-V
            pixels=[pix[U%512,V%512],pix[(U+1)%512,V%512],pix[U%512,(V+1)%512],pix[(U+1)%512,(V+1)%512]]
            rgb=[pixels[0][i]*(1-fu)*(1-fv)+pixels[1][i]*fu*(1-fv)+pixels[2][i]*(1-fu)*fv+pixels[3][i]*fu*fv for i in range(3)]
            # White diffuse is not display brightness. Preserve a dark, cool damp floor.
            val=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
            dst[rx,ry]=tuple(max(0,min(255,round(val*.27+offset))) for offset in (-12,-7,-4))
    out.save(a.output/("bath-floor-"+suffix+".webp"),quality=80 if suffix=="high" else 70,method=6)
