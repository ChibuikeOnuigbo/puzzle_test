"""Bake the original portrait source into three independently removable SVG inlays."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) != 3:
    raise SystemExit("Usage: painted-witness-plates.py ORIGINAL.png OUTPUT.js")

im = Image.open(sys.argv[1]).convert("RGB")
DIGITS = "0123456789abcdefghijklmnopqrstuv"
tiers = {}
for level, w, h, colors in [("high", 90, 73, 32), ("low", 48, 39, 24)]:
    # Fit once at the full triptych ratio with a common palette. Adjacent thirds
    # are cut from the same rendering, so uncropped paint aligns across the seams.
    pic = ImageOps.fit(im, (w * 3, h), method=Image.Resampling.LANCZOS, centering=(0.5, 0.035))
    quantized = pic.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = quantized.getpalette()
    palette = ["#{:02x}{:02x}{:02x}".format(*pal[i*3:i*3+3]) for i in range(colors)]
    tiers[level] = [
        {"palette": palette, "rows": [
            "".join(DIGITS[quantized.getpixel((l + j*w, y))] for l in range(w))
            for y in range(h)
        ]} for j in range(3)
    ]

assets = [{"high": tiers["high"][j], "low": tiers["low"][j]} for j in range(3)]
Path(sys.argv[2]).write_text(
    "/* Original House 17 triptych, baked for native rendering. */\n"
    + "const PAINTED_WITNESS_PLATES = " + json.dumps(assets, separators=(",", ":")) + ";\n"
)
