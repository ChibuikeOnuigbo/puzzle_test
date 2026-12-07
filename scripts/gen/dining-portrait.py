"""Bake an original portrait into paletted SVG data. Usage: python dining-portrait.py ORIGINAL.png [output.js]."""
from pathlib import Path
from PIL import Image, ImageOps
import json
import sys

if len(sys.argv) not in (2,3):
    raise SystemExit(__doc__)
original = Image.open(sys.argv[1]).convert('RGB')
result = {}
for tier, size, count in [('high',(94,130),27),('low',(49,68),19)]:
    image = ImageOps.fit(original, size, method=Image.Resampling.LANCZOS, centering=(.50,.43))
    image = image.quantize(colors=count, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    palette = image.getpalette()
    chars = '0123456789abcdefghijklmnopqrstuv'
    px = image.tobytes()
    result[tier] = {
        'palette': ['#{:02x}{:02x}{:02x}'.format(*palette[3*i:3*i+3]) for i in range(count)],
        'rows': [''.join(chars[i] for i in px[x:x+size[0]]) for x in range(0,len(px),size[0])],
    }
dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('js/dining-portrait-data.js')
parts = []
for name,d in result.items():
    parts.append(f'  {name}: {{palette: {json.dumps(d["palette"])}, rows: [\n    '+',\n    '.join(json.dumps(r) for r in d['rows'])+'\n  ]}')
dest.write_text('/* Original House 17 portrait: generated palette rows, no image at runtime. */\nconst DINING_PORTRAIT = {\n'+',\n'.join(parts)+'\n};\n')
