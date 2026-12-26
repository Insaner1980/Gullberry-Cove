"""Finds what moves in the painting: public/art/life.webp. Red: water, brighter further from the shore. Green: how far leaves sway. Blue: running water on land, and foam in the sea."""
import re
import cv2
import numpy as np
from PIL import Image
from build_seasons import ROOT, TREES, W, green, flowers, hue, light, px as x, py as y, sat, sea, soft, step, to_image

SIZE = (1024, 576)
# Pixels of the painting from the shore to where the red is full.
SHORE = 70

wet = cv2.morphologyEx((sea > 0.5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
# Ripples of light and foam in open water are water too, small islands are not.
count, label, stats, _ = cv2.connectedComponentsWithStats(1 - wet)
for i in range(1, count):
    if stats[i, cv2.CC_STAT_AREA] < 260: wet[label == i] = 1
wet[np.hypot(x / 250, y / 207) < 1] = 1
far = cv2.distanceTransform(wet, cv2.DIST_L2, 5) / W * 1672
red = soft(np.clip(far / SHORE, 0, 1) ** 0.6, 2)

# Waves break on the rocks. Further up the edge of the island is the tops of trees and towers.
# The jetty and the boat have mirror pictures in still water.
harbour = 1 - step(0.75, 1.05, np.hypot((x - 420) / 190, (y - 785) / 105))
foam = step(300, 370, y) * np.clip(red * 8, 0, 1) * (1 - harbour)

# The brook comes down from the hill and runs under the bridge.
BROOK = [(520, 335, 45, 28), (558, 440, 42, 34)]
brook = np.max([1 - step(0.7, 1.05, np.hypot((x - a) / w, (y - b) / h)) for a, b, w, h in BROOK], 0) * soft(step(140, 160, hue) * (1 - step(250, 265, hue)) * step(0.08, 0.2, sat) + step(0.7, 0.85, light) * (1 - step(0.1, 0.25, sat)), 4)

# Crowns sway most at the top. Buildings in front of them stand still.
landmarks = (ROOT / 'src/content/landmarks.ts').read_text(encoding='utf8')
areas = re.findall(r'area: \[(\d+), (\d+), (\d+), (\d+)\]', landmarks)
if len(areas) != landmarks.count("{ id: '"): raise SystemExit('A building in landmarks.ts has no area that can be read')
still = np.max([(1 - step(0, 10, np.maximum(np.maximum(int(l) - x, x - int(r)), np.maximum(int(t) - y, y - int(b))))) for l, t, r, b in areas], 0)
crowns = np.max([(1 - step(0.8, 1.12, np.hypot((x - a) / w, (y - b) / h))) * (1 - step(-0.7, 1.0, (y - b) / h) * 0.85) for a, b, w, h in TREES], 0)
low = soft(np.clip(green + flowers, 0, 1), 7) * 0.22
sway = soft(np.maximum(crowns, low) * (1 - still), 5)

image = to_image(np.stack([red, sway, np.maximum(brook, foam)], -1)).resize(SIZE, Image.LANCZOS)
image.save(ROOT / 'public/art/life.webp', quality=88, method=6)
