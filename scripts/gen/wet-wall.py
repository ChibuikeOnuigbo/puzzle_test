#!/usr/bin/env python3
"""Build dark horizontal glazed-tile variants from the licensed diffuse."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps
p=argparse.ArgumentParser()
p.add_argument("source",type=Path)
p.add_argument("--output",default=Path("art/wet-fixtures"),type=Path)
a=p.parse_args()
a.output.mkdir(parents=True,exist_ok=True)
s=ImageOps.grayscale(Image.open(a.source).convert("RGB").transpose(Image.Transpose.ROTATE_90))
for q,n in [("high",480),("medium",256)]:
    colored=ImageOps.colorize(s.resize((n,n),Image.Resampling.LANCZOS),black="#18242c",white="#667574")
    colored.save(a.output/("bath-glazed-"+q+".webp"),quality=78,method=6)
