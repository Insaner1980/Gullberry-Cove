"""Slices the painted sheets into game sprites and builds the two paintings of the island. build_seasons.py makes the seasons from the second one.

Usage: python build_art.py [sprites|island_sprites|mill|plates|all]
Needs numpy, Pillow and opencv-python. Reads raw/, writes ../public/art/.
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
RAW, OUT = HERE / 'raw', HERE.parent / 'public' / 'art'
W, H = 1672, 941

OBJECT_SHEETS = [
    'chair crate oar frame stool shutter birdhouse drawer can bicycle pail bell',
    'saucepan rake hinge biscuit bottle jar vase globe pane float mirror sweater',
    'sail scarf bag blanket curtain hat mittens box newspaper map notebook tube',
    'postcard paperbag pot toyboat comb tub barrel spade basket teacup claypot tile',
    'plate jug rooftile bowl radio battery lamp clock camera torch generator fan',
    'kettle umbrella accordion boots sled skates compass anchor teddy typewriter telephone gramophone',
    'lifebuoy violin drum pinwheel cuckoo rockinghorse grinder scales sewingmachine binoculars suitcase top',
]
WILDLIFE = 'gull gull-fly mallard bumblebee admiral squirrel woodpecker wagtail hedgehog dragonfly oystercatcher hare seal seal-rest hare-run mallard-stand'
WILDLIFE_2 = 'swan frog swallow fox owl otter roedeer puffin'
OBSTACLES = 'lock key ice wave'
PEOPLE = 'otto saga viola bruno pip hilda nadia rosa magnus iris'
DECOR = [
    'rope-coil buoy-garland anchor-planter dock-bench model-boat herb-box rain-chain flower-arch potting-table stepping-stones '
    'log-seat trail-marker fern-cluster carved-owl mushroom-patch cafe-easel window-basket bicycle-stand market-parasol book-exchange',
    'enamel-sign gear-sculpture parts-cabinet tool-wall crate-trolley deck-chair towel-rail driftwood-mobile dune-grass wooden-bucket '
    'weather-vane wildflower-bed picnic-blanket stone-wall wooden-kite spyglass chart-table ship-bell signal-pennants compass-rose',
]
MACHINES = 'belt rack pump woodbench sewing tricycle repairbench press crate-closed crate-open timber metal glass textiles paper plastic ceramics components coin seedling'
# Machines of the first game that now stand on the island as decorations.
USED_MACHINES = 'crate-open pump timber tricycle woodbench rack sewing repairbench'.split()
UI = 'sign-teal sign-cream sign-yellow crate-repair crate-reuse crate-recycle button-round journal tray leaf tag slider'
USED_UI = ['sign-teal', 'sign-cream', 'sign-yellow', 'button-round', 'leaf']


def cells(sheet, cols, rows):
    """Yields one clean RGBA cut-out per grid cell, following connected shapes across cell borders."""
    im = np.array(Image.open(RAW / f'{sheet}.webp').convert('RGBA'))
    h, w = im.shape[:2]
    solid = (im[..., 3] > 40).astype(np.uint8)
    joined = cv2.dilate(solid, np.ones((9, 9), np.uint8))
    count, labels, stats, centers = cv2.connectedComponentsWithStats(joined)
    owner = {}
    for i in range(1, count):
        if stats[i, cv2.CC_STAT_AREA] < 150: continue
        owner.setdefault((min(rows - 1, int(centers[i][1] * rows / h)), min(cols - 1, int(centers[i][0] * cols / w))), []).append(i)
    for r in range(rows):
        for c in range(cols):
            ids = owner.get((r, c), [])
            if not ids: raise SystemExit(f'{sheet}: empty cell {r},{c}')
            keep = np.isin(labels, ids)
            cut = im.copy()
            cut[~keep] = 0
            cut[..., 3] = harden(cut[..., 3])
            ys, xs = np.where(cut[..., 3] > 12)
            yield Image.fromarray(bleed(cut[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))


def harden(alpha):
    """Drops the faint haze around a cut-out and makes what is nearly solid solid."""
    return np.clip((alpha.astype(np.float32) - 14) * 255 / 230, 0, 255).astype(np.uint8)


def bleed(rgba):
    """Pushes edge colour into transparent pixels so scaling never shows a dark fringe."""
    rgb, a = rgba[..., :3].copy(), rgba[..., 3]
    core = a > 200
    if core.any():
        _, idx = cv2.distanceTransformWithLabels((~core).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        table = np.zeros((idx.max() + 1, 3), np.uint8)
        table[idx[core]] = rgb[core]
        soft = a < 200
        rgb[soft] = table[idx[soft]]
    return np.dstack([rgb, a])


def fit(im, size, pad=4):
    """Centres a cut-out on a square canvas, standing on the lower edge."""
    s = min((size - 2 * pad) / im.width, (size - 2 * pad) / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size))
    out.paste(im, ((size - im.width) // 2, size - pad - im.height))
    return out


def atlas(name, sheets, size, unused=()):
    """Packs named cut-outs into one image and a JSON index of trimmed frames."""
    items = [(n, im) for sheet, cols, rows, names in sheets for n, im in zip(names.split(), cells(sheet, cols, rows)) if n not in unused]
    cols = 8
    rows = -(-len(items) // cols)
    page = Image.new('RGBA', (cols * size, rows * size))
    frames = {}
    for i, (n, im) in enumerate(items):
        s = min((size - 4) / im.width, (size - 4) / im.height, 1)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        x, y = (i % cols) * size + 2, (i // cols) * size + 2
        page.paste(im, (x, y))
        frames[n] = [x, y, im.width, im.height]
    page.save(OUT / f'{name}.webp', quality=84, alpha_quality=90, method=6)
    (HERE.parent / 'src' / 'art' / f'{name}.json').write_text(json.dumps({'size': [page.width, page.height], 'frames': frames}) + '\n')
    print(name, page.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


def island_sprites():
    atlas('island-sprites', [('wildlife', 4, 4, WILDLIFE), ('decor-1', 5, 4, DECOR[0]), ('decor-2', 5, 4, DECOR[1]),
                              ('wildlife-2', 4, 2, WILDLIFE_2), ('machines', 5, 4, MACHINES), ('people-figures', 5, 2, PEOPLE)], 192,
          (set(MACHINES.split()) - set(USED_MACHINES)) | {'seal-rest', 'hare-run', 'mallard-stand'})


def sprites():
    (OUT / 'finds').mkdir(parents=True, exist_ok=True)
    for i, names in enumerate(OBJECT_SHEETS, 1):
        for kind, suffix in (('a', ''), ('c', '-after')):
            for n, im in zip(names.split(), cells(f'objects-{kind}{i}', 4, 3)):
                fit(im, 256).save(OUT / 'finds' / f'{n}{suffix}.webp', quality=82, alpha_quality=88, method=6)
    island_sprites()
    (OUT / 'ui').mkdir(exist_ok=True)
    for n, im in zip(UI.split(), cells('ui-kit', 3, 4)):
        if n in USED_UI: im.save(OUT / 'ui' / f'{n}.webp', quality=86, alpha_quality=92, method=6)
    icons = dict(zip(MACHINES.split(), cells('machines', 5, 4)))
    for n, size in (('coin', 128), ('crate-closed', 256), ('crate-open', 256)):
        fit(icons[n], size, 2).save(OUT / 'ui' / f'{n}.webp', quality=84, method=6)
    for n, im in zip(OBSTACLES.split(), cells('obstacles', 2, 2)):
        if n != 'wave': fit(im, 160, 2).save(OUT / 'ui' / f'{n}.webp', quality=84, alpha_quality=90, method=6)
    (OUT / 'people').mkdir(exist_ok=True)
    for n, im in zip(PEOPLE.split(), cells('people-portraits', 5, 2)):
        fit(im, 256, 0).save(OUT / 'people' / f'{n}.webp', quality=84, alpha_quality=90, method=6)
    sails = np.array(Image.open(RAW / 'mill-sails.webp').convert('RGBA'))
    sails[..., 3] = harden(sails[..., 3])
    side = min(sails.shape[:2])
    y, x = (sails.shape[0] - side) // 2, (sails.shape[1] - side) // 2
    square = Image.fromarray(bleed(sails[y:y + side, x:x + side])).resize((512, 512), Image.LANCZOS)
    square.save(OUT / 'sails.webp', quality=84, method=6)
    print('files', len(list(OUT.rglob('*.webp'))), sum(f.stat().st_size for f in OUT.rglob('*.webp')) // 1024, 'KB')


def mill(check=False):
    """Restored plate without the sail arms, which the game turns itself."""
    now = cv2.imread(str(RAW / 'island-now.webp'))
    crop = cv2.imread(str(RAW / 'mill-tower.webp'))
    crop = cv2.resize(crop, (220, 210), interpolation=cv2.INTER_AREA)
    m = np.zeros((210, 220), np.float32)
    m[0:196, 14:206] = 1
    m = cv2.GaussianBlur(m, (0, 0), 4)
    m[0:6] = m[6]
    part = now[0:210, 708:928]
    now[0:210, 708:928] = (part * (1 - m[..., None]) + crop * m[..., None]).astype(np.uint8)
    if check:
        if not np.array_equal(now, cv2.imread(str(RAW / 'island-restored.webp'))):
            raise SystemExit('Run build_art.py mill and refresh raw/island-restored-2x.webp before building the plates.')
        return
    Image.fromarray(cv2.cvtColor(now, cv2.COLOR_BGR2RGB)).save(RAW / 'island-restored.webp', lossless=True, quality=90, method=5)


def plates():
    for name, out in (('island-before', 'before-hd'), ('island-restored', 'now-hd')):
        im = cv2.resize(cv2.imread(str(RAW / f'{name}-2x.webp')), (2560, round(2560 * H / W)), interpolation=cv2.INTER_AREA)
        Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).save(OUT / f'{out}.webp', quality=85, method=6)
        print(out, (OUT / f'{out}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what == 'all':
        mill(check=True)
    for step in ([what] if what != 'all' else ['sprites', 'plates']):
        globals()[step]()
