"""Makes the map that the game colours the seasons with: public/art/now-hd.webp -> public/art/dye.webp.
The game mixes the colours itself, in src/island/dye.ts. The functions below paint the same seasons whole, to try colours and to compare. With names it paints those
into art-src/seasons and leaves the game alone: python art-src/build_seasons.py aurora mist"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'art-src/seasons'
image = Image.open(ROOT / 'public/art/now-hd.webp').convert('RGB')
W, H = image.size
rgb = np.asarray(image, np.float32) / 255
rng = np.random.default_rng(7)


def to_image(values):
    return Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8))


def whole(values):
    # Rounds, where to_image cuts.
    return Image.fromarray((np.clip(values, 0, 1) * 255 + 0.5).astype(np.uint8))


def noise(cell):
    small = rng.random((H // cell + 2, W // cell + 2)).astype(np.float32)
    big = to_image(small).resize((W, H), Image.BICUBIC)
    return np.asarray(big, np.float32) / 255


def soft(mask, radius):
    return np.asarray(to_image(mask).filter(ImageFilter.GaussianBlur(radius)), np.float32) / 255


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, mask):
    return a * (1 - mask[..., None]) + b * mask[..., None]


def colour(*c):
    return np.array(c, np.float32) / 255


high, low = rgb.max(-1), rgb.min(-1)
chroma = high - low + 1e-6
sat = chroma / (high + 1e-6)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
hue = np.where(high == r, ((g - b) / chroma) % 6, np.where(high == g, (b - r) / chroma + 2, (r - g) / chroma + 4)) * 60
LUMA = np.array([0.3, 0.59, 0.11], np.float32)
light = rgb @ LUMA
grey = light[..., None] * np.ones(3, np.float32)

# The sea is blue to teal and joins the edge of the painting.
blue = (step(150, 172, hue) * step(0.3, 0.45, sat) * (1 - step(245, 260, hue)))
sea = soft((soft(blue, 9) > 0.62).astype(np.float32), 3) * step(0.25, 0.5, soft(blue, 3))
# The shallow water of the cove is green but no meadow.
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# The same places in pixels of the 1672 by 941 painting, as everywhere in the game.
px, py = xx / W * 1672, yy / H * 941
cove = 1 - step(0.75, 1.0, np.hypot((xx / W - 0.685) / 0.105, (yy / H - 0.815) / 0.085))
sea = np.maximum(sea, cove * step(75, 100, hue) * step(0.12, 0.2, sat))
land = 1 - sea
green = step(48, 62, hue) * (1 - step(150, 168, hue)) * step(0.22, 0.4, sat) * land
flowers = step(275, 290, hue) * step(0.15, 0.3, sat) * land
grain = noise(5)
patch = noise(70)
tree = noise(34)

# The glitter in the corner is water too, though it is not blue.
water = np.maximum(sea, 1 - step(0.75, 1.05, np.hypot(xx / W / 0.15, yy / H / 0.22)))
# Where trees stand, as ellipses in pixels of the 1672 by 941 painting: middle, half width, half height.
TREES = [(250, 235, 160, 105), (480, 160, 150, 95), (660, 215, 105, 125), (985, 100, 90, 60), (1125, 255, 55, 65), (1255, 180, 75, 50), (1370, 305, 45, 45),
         (645, 575, 50, 60), (980, 570, 40, 70), (1060, 580, 62, 90), (1275, 605, 50, 55), (762, 680, 48, 42)]
woods = soft(np.max([1 - step(0.85, 1.1, np.hypot((px - x) / w, (py - y) / h)) for x, y, w, h in TREES], 0), 6)


# The folds of the northern lights, the same from top to bottom.
rays = lambda cell: np.interp(xx[0], np.arange(W // cell + 2) * cell, rng.random(W // cell + 2))
folds = np.convolve(np.pad(0.5 * rays(170) + 0.32 * rays(60) + 0.18 * rays(22), 20, 'edge'), np.ones(41) / 41, 'valid').astype(np.float32)
folds = np.broadcast_to(step(0.12, 0.85, folds), (H, W))


def fog():
    # Banks of fog, thick over the water and thin over land.
    wide = to_image(noise(150) * 0.65 + noise(60) * 0.35).resize((W * 3, H), Image.BICUBIC).crop((W, 0, W * 2, H))
    over = soft(water, 26)
    return soft(step(0.28, 0.8, np.asarray(wide, np.float32) / 255), 34) * (over * 0.72 + (1 - over) * 0.3)


def save(name, picture):
    OUT.mkdir(exist_ok=True)
    to_image(picture).save(OUT / f'{name}.webp', quality=84, method=6)


def autumn():
    # Every tree takes its own colour from yellow to deep red.
    ramp = [colour(226, 178, 52), colour(232, 138, 36), colour(206, 84, 30), colour(170, 52, 34)]
    t = np.clip((tree * 0.75 + patch * 0.45 - 0.2) * 3, 0, 2.999)
    i = t.astype(int)
    leaves = np.stack(ramp)[i] * (1 - (t - i))[..., None] + np.stack(ramp)[np.minimum(i + 1, 3)] * (t - i)[..., None]
    lit = leaves * (0.25 + light * 1.75)[..., None]
    picture = mix(rgb, lit, green * 0.9)
    picture = mix(picture, picture * colour(255, 226, 190) * 1.04, land * 0.6)
    return mix(picture, picture * colour(200, 214, 225), sea * 0.6)


def winter():
    snow = np.clip((0.42 + light * 1.05 + (grain - 0.5) * 0.1)[..., None] * colour(232, 242, 255), 0, 1)
    picture = mix(rgb, grey * colour(225, 232, 245) * 1.05, land * 0.18)
    picture = mix(picture, snow, np.clip(green * (0.55 + step(0.18, 0.5, light) * 0.45), 0, 1))
    picture = mix(picture, snow, flowers * 0.75)
    # Snow lies on light rock, paths and the sunny side of roofs.
    top = np.clip((light - np.roll(light, 5, 0)) * 5, 0, 1)
    warm = step(0.12, 0.3, light) * land * (1 - green)
    picture = mix(picture, snow, np.clip(warm * step(0.4, 0.66, light) * (1 - step(0.3, 0.62, sat)) + soft(top, 1.2) * land * 0.5, 0, 0.9))
    return mix(picture, (picture * 0.72 + grey * 0.28) * colour(205, 226, 240) * 1.05, sea)


def spring():
    fresh = np.clip(rgb * colour(228, 262, 170) * 1.12 + 0.02, 0, 1)
    picture = mix(rgb, fresh, green * 0.75)
    blossom = np.clip(np.stack([0.5 + light * 1.1, 0.28 + light * 1.05, 0.4 + light], -1), 0, 1)
    crowns = green * step(0.56, 0.68, tree) * step(0.3, 0.6, grain * 0.6 + light)
    picture = mix(picture, blossom, crowns * 0.92)
    return mix(picture, picture * colour(228, 255, 255) * 1.1, sea * 0.7)


def lamps():
    lamp = step(24, 34, hue) * (1 - step(44, 50, hue)) * step(0.45, 0.65, sat) * step(0.72, 0.9, high) * land
    return lamp, np.clip(soft(lamp, 22) * 2.4 + soft(lamp, 60) * 2.2, 0, 1)


def night():
    lamp, glow = lamps()
    dusk = np.clip(rgb * colour(86, 104, 168) * 1.05 + light[..., None] * colour(10, 18, 46), 0, 1)
    picture = mix(dusk, np.clip(rgb * colour(255, 214, 140) * 1.05, 0, 1), np.clip(glow * 0.75 + lamp * 0.6, 0, 1))
    return np.clip(picture + soft(lamp, 14)[..., None] * colour(120, 74, 20), 0, 1)


def heather():
    # Late summer: purple moors, dry gold in the grass and a deep blue sea.
    gold = np.clip(rgb * colour(262, 238, 168) * 1.04, 0, 1)
    picture = mix(rgb, gold, green * 0.7)
    bells = np.stack([0.2 + light * 0.98, 0.06 + light * 0.66, 0.24 + light * 1.02], -1)
    # The green shed is painted wood, not a meadow.
    shed = 1 - step(0.85, 1.05, np.maximum(np.abs(px - 212) / 78, np.abs(py - 395) / 75))
    open_ground = green * (1 - np.maximum(woods, shed)) * step(0.38, 0.6, patch * 0.7 + grain * 0.35)
    picture = mix(picture, np.clip(bells, 0, 1), np.maximum(open_ground * 0.86, flowers * 0.8))
    return mix(picture, picture * colour(206, 222, 262), water * 0.7)


def sunset():
    # The sun stands low on the left, where the painting has its glitter.
    near = 1 - step(0, 1.05, np.hypot(xx / W + 0.02, (yy / H - 0.06) * 0.62))
    shade = rgb * colour(236, 168, 176) * 0.94
    picture = mix(shade, np.clip(rgb * colour(300, 206, 128) * 1.12, 0, 1), np.clip(0.25 + near * 0.75 + step(0.45, 0.8, light) * 0.35, 0, 1))
    waves = np.clip(light[..., None] * colour(420, 210, 168) * 1.35 + colour(54, 16, 52), 0, 1)
    picture = mix(picture, waves, water * (0.42 + near * 0.5))
    glow = np.exp(-(np.hypot(xx / W, yy / H * 0.6) / 0.42) ** 2)
    return np.clip(picture + glow[..., None] * colour(110, 58, 10), 0, 1)


def aurora():
    # A winter night: blue snow, lit windows, and northern lights that shine back from sea and snow.
    snow = winter()
    pale = snow @ LUMA
    dark = np.clip(snow * colour(74, 96, 158) * 1.02 + pale[..., None] * colour(4, 14, 40), 0, 1)
    lamp, glow = lamps()
    dark = mix(dark, np.clip(rgb * colour(255, 206, 128) * 1.05, 0, 1), np.clip(glow * 0.6 + lamp * 0.3, 0, 1))
    sway = np.sin(xx / W * 7 + 0.6) * 0.05 + np.sin(xx / W * 17 + 2) * 0.02

    def light_from(at, wide):
        # A curtain: a clear lower edge, and rays that fade upwards.
        below = yy / H - at - sway
        return np.where(below > 0, np.exp(-((below / (wide * 0.45)) ** 2)), np.exp(-((below / (wide * 1.5)) ** 2))) * folds

    curtain = light_from(0.1, 0.11)[..., None] * colour(36, 214, 138) + light_from(0.24, 0.1)[..., None] * colour(112, 70, 206)
    mirror = (light_from(0.88, 0.13)[..., None] * colour(26, 176, 124) + light_from(0.7, 0.12)[..., None] * colour(80, 54, 160)) * 0.6
    shine = np.clip(water * 0.8 + (1 - water) * pale * 0.45, 0, 1)[..., None]
    return np.clip(dark + (curtain * 0.78 + mirror) * shine + soft(lamp, 14)[..., None] * colour(110, 66, 16), 0, 1)


def mist():
    # Early morning: soft light, dew, and banks of fog over the water.
    calm = mix(rgb, grey, np.full((H, W), 0.3, np.float32))
    picture = np.clip(calm * colour(236, 240, 232) * 0.92 + colour(34, 40, 42), 0, 1)
    picture = mix(picture, np.clip(picture * colour(276, 250, 214), 0, 1), land * step(0.45, 0.75, light) * 0.8)
    return mix(picture, np.ones((H, W, 3), np.float32) * colour(232, 238, 240), np.clip(fog() + water * 0.16, 0, 0.8))


def dye():
    # What one dot of the painting cannot tell, in shades of grey: the sea, and below it seven small maps. Their order is the one in dye.ts.
    page = Image.new('L', (1280, 1080))
    page.paste(whole(sea).resize((1280, 720), Image.LANCZOS))
    lamp, glow = lamps()
    for i, area in enumerate([woods, glow, soft(lamp, 14), fog(), tree, patch, folds]):
        page.paste(whole(area).resize((320, 180), Image.BOX), (i % 4 * 320, 720 + i // 4 * 180))
    page.save(ROOT / 'public/art/dye.webp', quality=92, method=6)


if __name__ == '__main__':
    names = sys.argv[1:]
    for paint in (autumn, winter, spring, night, heather, sunset, aurora, mist):
        if paint.__name__ in names: save(paint.__name__, paint())
    if not names: dye()
