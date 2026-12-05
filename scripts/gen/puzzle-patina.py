"""Bake an original material painting into tiered SVG palette data."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) != 3:
    raise SystemExit("Usage: python scripts/gen/puzzle-patina.py ORIGINAL.png OUTPUT.js")
source=Image.open(sys.argv[1]).convert("RGB")
chars="0123456789abcdefghijklmnopqrstuv"
out=[]
for tier, size, count in [("high",(172,58),32),("low",(90,30),23)]:
    image=ImageOps.fit(source,size,method=Image.Resampling.LANCZOS).quantize(
        colors=count,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    palette=image.getpalette()
    rows=image.tobytes()
    values={
      "palette":["#{:02x}{:02x}{:02x}".format(*palette[3*i:3*i+3]) for i in range(count)],
      "rows":["".join(chars[v] for v in rows[i:i+size[0]]) for i in range(0,len(rows),size[0])],
    }
    out.append(f'  {tier}: {{palette: {json.dumps(values["palette"])}, rows: [\n    '+',\n    '.join(map(json.dumps,values["rows"]))+'\n  ]}')
Path(sys.argv[2]).write_text('/* Original inspection rail, baked into indexed art. */\nconst BORROWED_RAIL_PATINA={\n'+',\n'.join(out)+'\n};\n')
