"""Bake the window art from a CC0 timber map; glass wear is original."""
from pathlib import Path
import math, random, sys
from PIL import Image, ImageDraw, ImageOps, ImageFilter
source=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
im=Image.open(source).convert("L")
w,h=im.size
cropped=im.crop((int(w*.18),int(h*.28),int(w*.72),int(h*.66)))
cropped=ImageOps.autocontrast(cropped,cutoff=4)
washed=ImageOps.colorize(cropped, "#322a25", "#aa9881",mid="#63594e")
noise=Image.new("RGBA",(256,192));d=ImageDraw.Draw(noise);rng=random.Random(17082)
for i in range(48):
    t=(i+.5)/48
    x=int(256*t)
    width=rng.randint(1,6)
    pts=[(x+int(4*math.sin(y/40+t*13)),y) for y in range(-5,202,8)]
    d.line(pts,fill=(180,200,199,rng.randint(2,14)),width=width)
for _ in range(200):
    x,y=rng.randrange(256),rng.randrange(192)
    r=rng.choice((1,1,1,2,4))
    d.ellipse((x-r,y-r,x+r,y+r), fill=(153,159,148,rng.randrange(3,23)))
noise=noise.filter(ImageFilter.GaussianBlur(.8))
for tier,size,quality in (("high",160,82),("medium",64,76)):
    color=washed.resize((size,size),Image.Resampling.LANCZOS)
    color.save(out/("grain-"+tier+".webp"),quality=quality,method=6)
    noise.resize((size,round(size*3/4)),Image.Resampling.LANCZOS).save(out/("glass-"+tier+".webp"),quality=quality,method=6)
