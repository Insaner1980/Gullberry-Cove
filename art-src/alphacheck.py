"""Contact sheet: every sheet composited over flat green so alpha faults are visible. Usage: alphacheck.py out.png sheet..."""
import sys
import numpy as np
from PIL import Image
out, names = sys.argv[1], sys.argv[2:]
W, H = 724, 543
cols = 2
sheet = Image.new('RGB', (W * cols, H * -(-len(names) // cols)))
for i, n in enumerate(names):
    im = Image.open(n).convert('RGBA')
    al = np.array(im)[..., 3]
    print(n, 'clear %.2f solid %.2f' % ((al < 8).mean(), (al > 247).mean()))
    comp = Image.alpha_composite(Image.new('RGBA', im.size, (40, 110, 90, 255)), im).convert('RGB')
    sheet.paste(comp.resize((W, H)), ((i % cols) * W, (i // cols) * H))
sheet.save(out)
