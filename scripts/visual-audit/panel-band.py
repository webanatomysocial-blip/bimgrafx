#!/usr/bin/env python3
# Mean brightness of a band screenshot (see ecosystem-interaction.mjs): ~80 means photo, ~255 means white panel.
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB")
    px = list(im.getdata())
    lum = sum(p[0] * 0.3 + p[1] * 0.6 + p[2] * 0.1 for p in px) / len(px)
    print(f"{f.rsplit('/', 1)[-1]}\t{lum:.0f}")
