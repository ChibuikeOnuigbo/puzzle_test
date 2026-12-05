"""Encode Blender transparent tabletop objects to two tiny browser tiers."""
from pathlib import Path
import sys
from PIL import Image
src, dst = map(Path,sys.argv[1:])
dst.mkdir(parents=True,exist_ok=True)
for f in sorted(src.glob("*.png")):
    image=Image.open(f).convert("RGBA")
    bounds=image.getchannel("A").point(lambda a:255 if a>12 else 0).getbbox()
    if not bounds:
        raise ValueError(f"Empty capture: {f}")
    obj=image.crop(bounds)
    for tier,side,quality in (("high",76,85),("medium",34,76)):
        tile=Image.new("RGBA",(side,side))
        small=obj.copy()
        small.thumbnail((side-2,side-2),Image.Resampling.LANCZOS)
        tile.paste(small,((side-small.width)//2,side-small.height-1))
        tile.save(dst/(f.stem+"-"+tier+".webp"),quality=quality,method=6,exact=True)
