"""Makes the surface pictures of the 3D world: python3 scripts/world-textures/make.py (needs numpy, scipy, pillow).

skins.webp   One row per surface. Three gray squares each: shade (0.5 leaves the painted color alone),
             height (the app turns it into bumps) and bare (how much of a second color shows through).
leaves.webp  A leafy twig, a fir bough, a tuft of grass and a hedge, cut out, in gray. The land gives the color.
clouds.webp  All around the horizon: light on top, how solid it is underneath.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

OUT = Path(__file__).resolve().parents[2] / "public/textures/world"
N = 512
rng = np.random.default_rng(12)


def noise(cells_x, cells_y=None, w=N, h=N):
    """Smooth noise that repeats at the edges."""
    cells_y = cells_y or cells_x
    grid = rng.random((cells_y, cells_x))
    y = np.arange(h) * cells_y / h
    x = np.arange(w) * cells_x / w
    return nd.map_coordinates(grid, np.meshgrid(y, x, indexing="ij"), order=3, mode="grid-wrap")


def rough(start, octaves=5, stretch=1, w=N, h=N, keep=0.55):
    total, weight, amount = 0, 0, 1.0
    for i in range(octaves):
        total = total + amount * (noise(max(1, int(start * 2**i * stretch)), start * 2**i, w, h) - 0.5)
        weight += amount
        amount *= keep
    return total / weight * 2


def blur(a, s):
    return nd.gaussian_filter(a, s, mode="wrap")


def cells(count, jitter=0.9):
    """Distance to the nearest and second nearest stone, and which stone it is. Repeats at the edges."""
    side = int(np.sqrt(count))
    gy, gx = np.mgrid[0:side, 0:side]
    py = ((gy + 0.5 + jitter * (rng.random((side, side)) - 0.5)) / side * N).ravel()
    px = ((gx + 0.5 + jitter * (rng.random((side, side)) - 0.5)) / side * N).ravel()
    from scipy.spatial import cKDTree
    d, i = cKDTree(np.c_[py, px], boxsize=N).query(np.mgrid[0:N, 0:N].reshape(2, -1).T, k=2)
    return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N), i[:, 0].reshape(N, N) % len(py)


yy, xx = np.mgrid[0:N, 0:N] / N


def plain():
    n = rough(4, 6)
    return 0.5 + 0.1 * n + 0.03 * rough(40, 2), 0.5 + 0.12 * rough(24, 4), np.clip(rough(6, 6) - 0.36, 0, 1) * 1.6


def wood():
    # Four boards side by side, the grain runs along x.
    shade, height = np.zeros((N, N)), np.zeros((N, N))
    board = np.floor(yy * 4).astype(int)
    for b in range(4):
        warp = rough(2, 4, 1) * 0.5
        rings = np.sin((yy * (26 + 6 * b) + warp * 3.4 + rough(3, 3, 0.7) * 1.2 + b) * 2 * np.pi)
        fiber = rough(64, 3, 0.05)
        m = board == b
        shade[m] = (0.5 + (b % 2 - 0.5) * 0.07 + 0.07 * rings + 0.2 * fiber + 0.08 * rough(3, 3))[m]
        height[m] = (0.6 + 0.08 * rings + 0.32 * fiber)[m]
    edge = np.minimum(yy * 4 % 1, 1 - yy * 4 % 1)
    gap = np.exp(-((edge / 0.035) ** 2))
    return shade * (1 - 0.72 * gap), height - 0.55 * gap, np.zeros((N, N))


def brick():
    rows, across = 8, 4
    row = np.floor(yy * rows).astype(int)
    x = xx * across + 0.5 * (row % 2) + 0.02 * rough(12, 3)
    y = yy * rows + 0.03 * rough(12, 3)
    row = np.floor(y).astype(int) % rows
    col = np.floor(x).astype(int) % across
    edge = np.minimum(np.minimum(x % 1, 1 - x % 1) * 2.0, np.minimum(y % 1, 1 - y % 1))
    face = np.clip((edge - 0.055 - 0.02 * rough(30, 3)) / 0.05, 0, 1)
    tone = rng.random((rows, across))[row, col]
    pits = np.clip(rough(60, 3) - 0.25, 0, 1)
    shade = 0.36 + 0.26 * tone + 0.14 * rough(20, 5) - 0.3 * pits
    height = face * (0.72 + 0.12 * rough(24, 4) - 0.5 * pits + 0.1 * tone)
    return shade * face + (0.5 + 0.15 * rough(40, 3)) * (1 - face), height, (1 - face) * 0.9


def metal():
    marks = rough(120, 2, 0.02)
    smudge = rough(5, 6)
    chips = np.clip((rough(10, 6) - 0.42) * 7, 0, 1)
    return 0.5 + 0.1 * smudge + 0.07 * marks - 0.12 * chips, 0.5 + 0.1 * marks - 0.2 * chips, chips * 0.55


def stone():
    a, b, i = cells(9, 0.75)
    edge = blur(np.clip((b - a) / 26, 0, 1), 1.5)
    tone = rng.random(400)[i]
    grain = rough(8, 7, keep=0.7)
    return (0.42 + 0.18 * tone + 0.26 * grain) * (0.45 + 0.55 * edge), 0.75 * edge**0.6 + 0.2 * grain, np.clip(rough(5, 5) - 0.3, 0, 1) * 0.5


def slate():
    rows, across = 8, 6
    row = np.floor(yy * rows).astype(int)
    x = xx * across + 0.5 * (row % 2)
    col = np.floor(x).astype(int) % across
    up = yy * rows % 1
    gap = np.exp(-((np.minimum(x % 1, 1 - x % 1) / 0.03) ** 2))
    lip = np.exp(-(((1 - up) / 0.09) ** 2))
    tone = rng.random((rows, across))[row, col]
    shade = 0.38 + 0.24 * tone + 0.16 * rough(8, 6, 2) - 0.25 * gap
    return shade * (1 - 0.6 * np.exp(-((up / 0.1) ** 2))), 0.25 + 0.6 * up - 0.4 * gap + 0.1 * rough(16, 5), lip * 0.05


def bark():
    # Ridges run along x, like the grain of a board.
    warp = rough(4, 4)
    ridges = np.abs(np.sin((yy * 7 + warp * 0.9 + 0.35 * rough(9, 4, 0.35)) * np.pi))
    ridges = ridges**0.6 * (0.75 + 0.5 * rough(24, 4, 0.3))
    return 0.18 + 0.46 * ridges + 0.14 * rough(20, 5), ridges, np.clip(rough(5, 5) - 0.35, 0, 1) * 0.6


def gravel():
    a, b, i = cells(484)
    dome = np.clip(1 - (a / 17) ** 2, 0, 1)
    edge = np.clip((b - a) / 9, 0, 1)
    tone = rng.random(1000)[i]
    return (0.25 + 0.5 * tone + 0.12 * rough(30, 4)) * (0.3 + 0.7 * edge), dome * edge * (0.6 + 0.4 * tone), np.clip(tone - 0.75, 0, 1) * 1.6


def grass():
    # Thousands of short blades lying every which way, seen from above.
    s = 2
    img = Image.new("L", (N * s, N * s), 74)
    pen = ImageDraw.Draw(img)
    order = np.sort(rng.random(26000))
    for t in order:
        x, y = rng.random(2) * N * s
        a = rng.random() * 2 * np.pi
        long = (9 + 17 * rng.random()) * s
        bend = a + (rng.random() - 0.5) * 1.1
        mid = (x + np.cos(a) * long / 2, y + np.sin(a) * long / 2)
        tip = (mid[0] + np.cos(bend) * long / 2, mid[1] + np.sin(bend) * long / 2)
        tone = int(np.clip(52 + 105 * t + rng.normal() * 20, 20, 235))
        for dx in (-N * s, 0, N * s):
            for dy in (-N * s, 0, N * s):
                if -60 < x + dx < N * s + 60 and -60 < y + dy < N * s + 60:
                    pen.line([(x + dx, y + dy), (mid[0] + dx, mid[1] + dy), (tip[0] + dx, tip[1] + dy)], fill=tone, width=3)
    blades = np.asarray(img.resize((N, N), Image.LANCZOS)) / 255
    return blades + 0.12 * rough(4, 4), blur(blades, 0.8), np.clip(rough(7, 5) - 0.3, 0, 1) * 0.7


def dirt():
    a, b, i = cells(1024)
    tone = rng.random(1100)[i]
    pebble = np.clip(1 - (a / (3 + 6 * tone)) ** 2, 0, 1) * (tone > 0.62)
    return 0.5 + 0.13 * rough(5, 7, keep=0.7) + 0.16 * pebble * (tone - 0.6) * 3 - 0.08 * (blur(pebble, 2) - pebble).clip(0), 0.4 + 0.22 * rough(12, 6) + 0.5 * pebble, np.clip(rough(3, 5), 0, 1) * 0.4


def ripples():
    total = 0
    for _ in range(46):
        kx, ky = rng.integers(-9, 10), rng.integers(-9, 10)
        k = np.hypot(kx, ky)
        if k < 1.5:
            continue
        total = total + np.sin((xx * kx + yy * ky + rng.random()) * 2 * np.pi) / k
    total = total / np.abs(total).max()
    return 0.5 + 0.5 * total, 0.5 + 0.5 * total, np.zeros((N, N))


SKINS = [plain, wood, brick, metal, stone, slate, bark, gravel, grass, dirt, ripples]


def skins():
    rows = []
    for make in SKINS:
        shade, height, bare = make()
        height = (height - height.min()) / (np.ptp(height) or 1)
        rows.append(np.hstack([np.clip(p, 0, 1) for p in (shade, height, bare)]))
        print(make.__name__, "average shade", round(float(np.clip(shade, 0, 1).mean()), 3))
    Image.fromarray((np.vstack(rows) * 255).astype(np.uint8)).convert("RGB").save(OUT / "skins.webp", quality=72, method=6)


# ---- Leaves ------------------------------------------------------------------------------
SQ = 512
SS = 2


def leaf(size, tone, fold):
    """One leaf pointing up, lighter on one side of its rib."""
    w, h = int(size * 0.62), int(size)
    y, x = np.mgrid[0:h, 0:w]
    t = y / h
    u = (x - w / 2) / (w / 2)
    outline = np.sin(np.pi * np.clip(t, 0, 1) ** 0.8) ** 0.75
    inside = np.clip((outline - np.abs(u)) * w * 0.4, 0, 1)
    rib = np.exp(-((u * w / 2.6) ** 2))
    veins = 0.5 + 0.5 * np.sin((t * 13 + np.abs(u) * 4) * np.pi)
    light = tone * (1 + fold * np.sign(u) * 0.16 + 0.12 * (0.5 - t) + 0.05 * veins) + rib * 0.12
    return Image.fromarray((np.dstack([np.clip(light, 0, 1), inside]) * 255).astype(np.uint8), "LA")


def spray(count, spread, sizes, tone_from, tone_to):
    shade, mask = Image.new("L", (SQ * SS, SQ * SS), 60), Image.new("L", (SQ * SS, SQ * SS), 0)
    c = SQ * SS / 2
    for i in range(count):
        t = i / count
        a = rng.random() * 2 * np.pi
        r = np.sqrt(rng.random()) * spread * SQ * SS / 2
        r *= 0.82 + 0.18 * np.sin(a * 5 + 1)
        # Leaves near the top catch more light.
        tone = tone_from + (tone_to - tone_from) * t + 0.1 * (-np.sin(a)) * r / c + rng.normal() * 0.05
        piece = leaf(rng.uniform(*sizes) * SS, float(np.clip(tone, 0.12, 0.98)), rng.choice([-1, 1]))
        turn = -np.degrees(a) - 90 + rng.normal() * 42
        piece = piece.rotate(turn, expand=True, resample=Image.BICUBIC)
        at = (int(c + np.cos(a) * r - piece.width / 2), int(c + np.sin(a) * r - piece.height / 2))
        tone_of, cut = piece.split()
        shade.paste(tone_of, at, cut)
        mask.paste(255, at, cut)
    return Image.merge("LA", (shade, mask)).resize((SQ, SQ), Image.LANCZOS)


def bough():
    """A fir branch from above: a rib with needles on both sides, wide at the trunk (bottom)."""
    tone, mask = Image.new("L", (SQ * SS, SQ * SS), 60), Image.new("L", (SQ * SS, SQ * SS), 0)
    p, m = ImageDraw.Draw(tone), ImageDraw.Draw(mask)
    s = SQ * SS
    twigs = [((0.5, 1.0), (0.5, 0.03))]
    for i in range(15):
        t = i / 15
        y = 0.96 - 0.84 * t
        for side in (-1, 1):
            long = 0.46 * (1 - t) ** 0.8 + 0.05
            twigs.append(((0.5, y), (0.5 + side * long, y - long * 0.52)))
    for (x0, y0), (x1, y1) in twigs:
        steps = int(np.hypot(x1 - x0, y1 - y0) * 150)
        for layer in (0, 1):
            for k in range(steps):
                q = k / steps
                x, y = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + 0.02 * q * q
                a = np.arctan2(y1 - y0, x1 - x0)
                for side in (-1, 1):
                    n = 0.036 * (1 - 0.45 * q) * rng.uniform(0.7, 1.15)
                    b = a + side * rng.uniform(0.6, 1.1)
                    v = int(np.clip((70, 128)[layer] + 60 * q + rng.normal() * 20, 25, 240))
                    line = [(x * s, y * s), ((x + np.cos(b) * n) * s, (y + np.sin(b) * n) * s)]
                    p.line(line, fill=v, width=4)
                    m.line(line, fill=255, width=4)
    return Image.merge("LA", (tone, mask)).resize((SQ, SQ), Image.LANCZOS)


def tuft():
    tone, mask = Image.new("L", (SQ * SS, SQ * SS), 90), Image.new("L", (SQ * SS, SQ * SS), 0)
    p, m = ImageDraw.Draw(tone), ImageDraw.Draw(mask)
    s = SQ * SS
    for i in range(74):
        x = rng.uniform(0.07, 0.93)
        tall = rng.uniform(0.42, 0.97) * (1 - 0.5 * abs(x - 0.5))
        lean = rng.normal() * 0.13
        wide = rng.uniform(0.009, 0.017)
        base = 0.34 + 0.42 * i / 74 + rng.normal() * 0.05
        last = None
        for k in range(15):
            q = k / 14
            cx, cy = x + lean * q * q, 1 - tall * q
            w = wide * (1 - q**2.2)
            now = ((cx - w) * s, (cx + w) * s, cy * s)
            if last:
                shape = [(last[0], last[2]), (last[1], last[2]), (now[1], now[2]), (now[0], now[2])]
                p.polygon(shape, fill=int(np.clip(base * (0.45 + 0.75 * q), 0.05, 1) * 255))
                m.polygon(shape, fill=255)
            last = now
    return Image.merge("LA", (tone, mask)).resize((SQ, SQ), Image.LANCZOS)


def leaves():
    sheet = Image.new("LA", (SQ * 2, SQ * 2), (0, 0))
    for i, picture in enumerate([spray(210, 0.8, (58, 88), 0.22, 0.72), bough(), tuft(), spray(520, 0.86, (28, 44), 0.2, 0.74)]):
        # A thin empty rim, so far-away sizes don't leak into each other.
        shade, mask = [np.asarray(c).astype(float) for c in picture.split()]
        rim = np.zeros((SQ, SQ))
        rim[4:-4, 4:-4] = 1
        if i in (1, 2):
            rim[-4:, 4:-4] = 1
        # The gray carries on past the edge, so no dark line shows around a leaf.
        solid = (mask > 128).astype(float)
        near = nd.distance_transform_edt(solid == 0, return_distances=False, return_indices=True)
        shade = shade[tuple(near)]
        cut = Image.fromarray(np.dstack([shade, mask * rim]).astype(np.uint8), "LA")
        sheet.paste(cut, ((i % 2) * SQ, (i // 2) * SQ))
    sheet.convert("RGBA").save(OUT / "leaves.webp", quality=74, alpha_quality=80, method=6, exact=True)


# ---- Clouds ------------------------------------------------------------------------------
def clouds():
    w, h = 2048, 512
    Y, X = np.mgrid[0:h, 0:w].astype(float)
    # Billows: noise folded over, so it bulges outward the way vapor does.
    fold = sum(np.abs(noise(20 * 2**i, 5 * 2**i, w, h) - 0.5) * 2 * 0.56**i for i in range(7))
    fold = (fold.mean() - fold) / fold.std()
    body = np.zeros((h, w))
    groups = [(cx, rng.uniform(190, 400), rng.uniform(0.55, 1.35)) for cx in np.linspace(0, w, 12)[:-1] + rng.normal(size=11) * 50]
    groups += [(rng.uniform(0, w), rng.uniform(424, 456), rng.uniform(0.25, 0.5)) for _ in range(18)]
    for cx, cy, s in groups:
        one = np.zeros((h, w))
        for _ in range(16):
            u = np.clip(rng.normal() * 0.45, -1, 1)
            r = s * rng.uniform(26, 46) * (1 - 0.4 * abs(u))
            py = cy - r * 0.7 - rng.random() * 62 * s * (1 - abs(u)) ** 1.3
            dx = (X - cx - u * 165 * s + w / 2) % w - w / 2
            one = np.maximum(one, 1 - (dx**2 + ((Y - py) * 1.1) ** 2) / (r * r * 1.9))
        # Flat underneath, where the air turns warm.
        one = one - np.clip((Y - cy) / (16 * s), 0, 3)
        body = np.maximum(body, one)
    solid = np.clip((body - 0.2 + 0.17 * fold * np.clip(1.3 - body, 0.3, 1)) * 2.5, 0, 1) * (body > 0)
    solid = solid * solid * (3 - 2 * solid)
    # Light comes from the upper left. The more cloud it has crossed, the dimmer it gets.
    crossed = np.zeros((h, w))
    for k in range(1, 26):
        crossed += np.roll(nd.shift(solid, (k * 3.2, 0), order=1), int(k * 1.6), axis=1)
    light = 0.5 + 0.5 * np.exp(-crossed * 0.115) + 0.055 * fold * solid
    wisps = np.clip(rough(3, 7, 2, w, h, 0.62) - 0.08, 0, 1) * np.clip(1 - Y / 330, 0, 1) * 0.6
    light = np.where(solid > 0.02, light, 1)
    solid = np.maximum(solid * 0.97, wisps)
    # Nothing at the very top, where the picture ends.
    solid *= np.clip(Y / 60, 0, 1)
    Image.fromarray((np.vstack([light, solid]).clip(0, 1) * 255).astype(np.uint8)).convert("RGB").save(OUT / "clouds.webp", quality=74, method=6)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[1:] or ["skins", "leaves", "clouds"]:
        globals()[name]()
