"""Street furniture and planting of an area, by rule: what pipeline/kondapur/streets.py and plants.py build on, and any later area can.

What was read from pictures or stands in OpenStreetMap is put down first, at its place (`hand=True`). The rest is set dressing: spacings and shares are
guesses that look like these streets (docs/research/street/), never an inventory. Nothing solid may stand in a lane, in a house or in a bridge pillar.
The recipe of an area gives a `Plan`; HITEC City (scatter_props.py, scatter_plants.py) and Miyapur (miyapur/streets.py, plants.py) keep their own."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip, json, math, random, re, subprocess

import numpy as np
import shapely
from shapely import LineString, Point, Polygon, STRtree, box

from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree

import geo
from geo import RAW, ROOT, TILE, TILES, TX0, TX1, TZ0, TZ1, WORLD, heading, ll2xz, way_xz
import scatter_pack, species

OUT = Path(WORLD) / 'scatter'
KINDS = Path(ROOT, 'src/core/kinds.ts').read_text()
PROPS = {k: 100 + i for i, k in enumerate(re.findall(r"'(\w+)'", KINDS.split('export const PROPS = [')[1].split('] as const')[0]))}
PLANTS = {m[2]: (int(m[1]), float(m[3])) for m in re.finditer(r"\{ id: (\d+), key: '(\w+)', h: ([\d.]+)", KINDS)}
SURF = {k: v[0] for k, v in geo.surfaces().items()}
sid = lambda *names: {SURF[n] for n in names}
LANES, SOFT = sid('asphalt', 'asphalt_old', 'concrete', 'dirt'), sid('plot', 'soil', 'grass', 'scrub')
MEDIAN, NOTHING = sid('median', 'median_hard'), {0} | sid('water', 'hole')
FLAT = {'manhole', 'manhole_sq', 'drain_grate', 'leaf_litter', 'litter', 'rangoli_a', 'rangoli_b', 'rangoli_c'}
MAIN = ('trunk', 'primary', 'secondary', 'tertiary')

WIDE = {p['key']: p['box'][0] / p['H'] for p in json.loads(Path(ROOT, 'public/assets/veg/veg.json').read_text())['plants']}      # half the width of a kind's crown to its height
NARROW = {'ashoka', 'coconut', 'royalpalm', 'foxtail', 'areca', 'cypress', 'datepalm', 'goldcone'}
TREE = ('neem', 'neem', 'neem', 'gulmohar', 'copperpod', 'copperpod', 'peepal', 'pongamia', 'fig', 'raintree', 'alstonia', 'mantaly')
SMALL = ('ashoka', 'foxtail', 'coconut', 'frangipani', 'tecoma', 'areca', 'conocarpus', 'bougpink', 'oleander')
SHRUB = ('oleander', 'ixora', 'duranta', 'lantana', 'castor', 'bougpink', 'bougwhite', 'areca')
WILD = ('prosopis', 'lantana', 'castor', 'banyan', 'neem')
LOW = ('frangipani', 'tecoma', 'areca', 'bougpink', 'bougwhite', 'oleander', 'duranta', 'castor', 'lantana')      # what grows below the height map's trees
BUSH = ('lantana', 'lantana', 'castor', 'oleander')


def raw(path):
    data = Path(path).read_bytes()
    return gzip.decompress(data) if data[:2] == b'\x1f\x8b' else data


def sample(line, at, offset=0.):
    """Place and compass heading on a line. A positive offset lies to the rider's left, where the kerb is."""
    a, b = line.interpolate(max(at - .25, 0)), line.interpolate(min(at + .25, line.length))
    dx, dz = b.x - a.x, b.y - a.y
    r = offset / max(.001, math.hypot(dx, dz)); p = line.interpolate(at)
    return p.x + dz * r, p.y - dx * r, heading(dx, dz)


class Town:
    """The baked ground, roads and houses of the area, and what stands there already."""

    def __init__(self, seed, posts=()):
        self.rng = random.Random(seed)
        self.level = geo.load('level'); self.ground = geo.Grid(self.level['h'] / 100)
        mine = [a for a in geo.AREAS['areas'] if a['id'] != geo.AREA]; self.others = shapely.union_all([box(*a['box']) for a in mine]); shapely.prepare(self.others)
        roads = json.loads(Path(WORLD, 'roads.json').read_text())
        self.edges, self.signals = roads['edges'], {i for i, n in enumerate(roads['nodes']) if n[3] & 1}
        self.lines = [LineString([(x, z) for x, y, z in e['pts']]) for e in self.edges]; self.tree = STRtree(self.lines)
        self.up = [bool(e['bridge'] or e['tunnel'] or e['layer'] > 0) for e in self.edges]
        self.low = [i for i, u in enumerate(self.up) if not u]
        self.lanes = STRtree([self.lines[i].buffer(self.edges[i]['w'] / 2, quad_segs=4) for i in self.low if self.edges[i]['cls'] != 'foot'])
        self.houses = STRtree([Polygon(b['p']) for b in json.loads(Path(WORLD, 'buildings/all.json').read_text())])
        self.homes = self.houses      # roadside_add.py puts walls among the houses
        decks = json.loads(Path(WORLD, 'decks.json').read_text())
        self.decks = shapely.union_all([LineString([(p[0], p[2]) for p in d['pts']]).buffer(d['w'] / 2 + .6, cap_style='flat') for d in decks]) if decks else Polygon(); shapely.prepare(self.decks)
        self.taken = defaultdict(list); self.items = defaultdict(list); self.count = Counter(); self.missed = Counter()
        self.stops, self.stalls, self.plants, self.names = [], [], [], [['', '']]
        self.lift = {}       # number in plants: height of what stands on a deck
        self.lit = set()     # names of roads that have their lamps in the divider (section/planters.py)
        self.planted = {}    # name of a road whose divider planters.py has planted already: its width there; only where it is wider do bushes of the common kind stand
        self.clear = []      # polygons in which only what is put by hand may stand
        self.bare = []       # polygons in which not even a tree of the height map may stand
        self.mapped = False  # True once the trees come from the height map: the rules add none then
        self.green = None
        self.raised = np.zeros(256)
        for k, r in geo.surfaces().values(): self.raised[k] = r
        self.grid = {}
        for i, j in geo.tiles():
            f = Path(TILES, f'surf/t_{i}_{j}.bin')
            if f.exists(): self.grid[i, j] = np.frombuffer(raw(f), np.uint8).reshape(1024, 1024)
        for x, z, r in posts: self.reserve(x, z, r + .25)

    # ---- asking
    def surface(self, x, z):
        i, j = int(x // TILE), int(z // TILE); a = self.grid.get((i, j))
        return 0 if a is None else int(a[int((z - j * TILE) * 4), int((x - i * TILE) * 4)])

    def ours(self, x, z): return TX0 + .1 < x < TX1 - .1 and TZ0 + .1 < z < TZ1 - .1 and not shapely.contains_xy(self.others, x, z)
    def height(self, x, z): return float(self.ground.at(x, z)) + self.raised[self.surface(x, z)]
    def covered(self, x, z, r=0.): return self.decks.dwithin(Point(x, z), r) if r else shapely.contains_xy(self.decks, x, z)
    def reserve(self, x, z, r): self.taken[int(x // 8), int(z // 8)].append((x, z, r))
    def free(self, x, z, r):
        i, j = int(x // 8), int(z // 8)
        return all((px - x) ** 2 + (pz - z) ** 2 > (r + pr) ** 2 for a in range(i - 1, i + 2) for b in range(j - 1, j + 2) for px, pz, pr in self.taken.get((a, b), ()))

    def beside(self, x, z, reach=40., cls=MAIN):
        """The nearest carriageway on the ground: line, edge, distance along it, side (+1 left of its direction), heading."""
        p = Point(x, z); best = None
        for i in self.tree.query(p, predicate='dwithin', distance=reach):
            if self.up[i] or self.edges[i]['cls'] not in cls: continue
            d = self.lines[i].distance(p) - self.edges[i]['w'] / 2
            if best is None or d < best[0]: best = (d, int(i))
        if not best: return None
        i = best[1]; line = self.lines[i]; s = line.project(p); a, b, h = sample(line, s)
        side = 1 if (x - a) * math.cos(math.radians(h)) + (z - b) * math.sin(math.radians(h)) < 0 else -1
        return line, self.edges[i], s, side, h

    # ---- things
    def add(self, kind, x, z, h=0., r=.32, scale=1., extra=(), y=None, hand=False, tint=None):
        if not self.ours(x, z): return False
        surf = self.surface(x, z)
        if kind != 'wire':
            p = Point(x, z); why = None
            if surf in NOTHING: why = 'nothing there'
            elif not hand and any(shapely.contains_xy(c, x, z) for c in self.clear): why = 'kept clear'
            elif kind not in FLAT:
                if not self.free(x, z, r): why = 'taken'
                elif surf in LANES or len(self.lanes.query(p, predicate='dwithin', distance=max(.15, r - .07))): why = 'in a lane'
                elif len(self.houses.query(p, predicate='dwithin', distance=r + .1)): why = 'in a house'
                elif kind.startswith(('lamp_', 'pole_')) and kind != 'lamp_bow1' and self.covered(x, z, .5): why = 'under a deck'
            if why:
                self.missed[why] += 1
                if hand: print('   not put:', kind, round(x, 1), round(z, 1), why)
                return False
            if kind not in FLAT: self.reserve(x, z, r)
        self.put(kind, x, self.height(x, z) if y is None else y, z, h, scale, extra, tint); return True

    def put(self, kind, x, y, z, h, scale=1., extra=(), tint=None):
        self.items[int(x // TILE), int(z // TILE)].append([PROPS[kind], x, y, z, h % 360, scale, self.rng.randrange(65536) if tint is None else tint, *extra]); self.count[kind] += 1

    def seen(self, kind, x, z, r=.4, turn=None, reach=6., **k):
        """Something read from a picture: at its place, or as near to it as it fits, facing the road unless `turn` gives a heading."""
        q = self.beside(x, z); h = turn if turn is not None else 0. if q is None else q[4] + (0 if q[3] > 0 else 180) - (0 if kind.startswith(('lamp_', 'pole_', 'sign_', 'signal_')) else 90)
        for d in np.arange(0, reach + .1, .5):
            for a in range(0, 360, 45) if d else (0,):
                u, v = x + d * math.cos(math.radians(a)), z + d * math.sin(math.radians(a))
                n = self.missed.copy()
                if self.add(kind, u, v, h, r, **k): return u, v, h
                self.missed = n
        print('   no room:', kind, round(x, 1), round(z, 1)); return None

    def wire(self, a, b, high, n=1):
        x, z, _ = a; u, v, _ = b; length = math.hypot(x - u, z - v)
        if not 4 < length < 43 or self.decks.dwithin(LineString([(x, z), (u, v)]), 1.): return
        y = self.height(x, z) + high; self.add('wire', x, z, heading(u - x, v - z), scale=length, extra=(self.height(u, v) + high - y, n), y=y)

    def board(self, telugu, english):
        """Number of a name for the boards on the streets."""
        if [telugu, english] not in self.names: self.names.append([telugu, english])
        return self.names.index([telugu, english])

    def stall(self, x, z, h, kind=None):
        rng = self.rng; kind = kind or rng.choice(['tea_stall', 'tiffin_cart', 'fruit_cart', 'coconut_cart', 'pan_shop', 'juice_stand', 'flower_stall', 'chaat_cart', 'mirchi_cart', 'idli_bike', 'banana_table'])
        if not self.add(kind, x, z, h, 1.65): return False
        c, s = math.cos(math.radians(h)), math.sin(math.radians(h))
        for side in (-1, 1):
            if rng.random() < .8: self.add(rng.choice(['stool', 'crate', 'bottle_crate', 'water_can', 'basket', 'sack']), x + 2.12 * c * side, z + 2.12 * s * side, h + rng.uniform(-13, 13), .36)
        self.stalls.append([round(x, 1), round(z, 1), round(h, 1), kind]); return True

    def transit(self):
        """Bus stops on the side of the road where they are mapped; signal arms where the road data has signals."""
        for u, v, name in geo.bus_stops():
            q = self.beside(u, v, 24)
            if not q: continue
            line, e, s, side, _ = q; i = self.edges.index(e); side = 1 if e['oneway'] else side
            for ds in (0, 5, -5, 10, -10, 16, -16, 21, -21):
                if not 4 < s + ds < line.length - 4: continue
                x, z, h = sample(line, s + ds, side * (e['w'] / 2 + 2.7)); h = (h if side == 1 else h + 180) % 360
                if self.add('bus_shelter', x, z, h - 90, 2.42):
                    self.stops.append(dict(name=name, kind='bus_shelter', x=round(x, 2), z=round(z, 2), h=round(h, 1), edge=i, s=round(s + ds, 1), dir=side))
                    a, b, _ = sample(line, s + ds + 3.5 * side, side * (e['w'] / 2 + .55)); self.add('bus_pole', a, b, h, .21); break
            else:      # no room for a roof: the pole alone, as at most stops in narrow streets
                for ds in (0, 4, -4, 8, -8, 13, -13):
                    if not 4 < s + ds < line.length - 4: continue
                    x, z, h = sample(line, s + ds, side * (e['w'] / 2 + .55)); h = (h if side == 1 else h + 180) % 360
                    if self.add('bus_pole', x, z, h, .21): self.stops.append(dict(name=name, kind='bus_pole', x=round(x, 2), z=round(z, 2), h=round(h, 1), edge=i, s=round(s + ds, 1), dir=side)); break
        for i in self.low:
            e = self.edges[i]; line = self.lines[i]
            if e['cls'] not in MAIN: continue
            for n, way in ((e['b'], 1), (e['a'], -1)):
                if n not in self.signals or way < 0 and e['oneway'] or line.length < 20: continue
                for move in (9, 13, 18, 6):
                    x, z, h = sample(line, line.length - move if way == 1 else move, way * (e['w'] / 2 + .72))
                    if self.add('signal_arm', x, z, h if way == 1 else h + 180, .45, extra=(n, i)): break

    def streets(self, name_of, busy=.35):
        """Lamps, name boards, signs, poles with wires, stalls, lids. `name_of(edge, x, z)`: number of the name on the board there, or None."""
        rng = self.rng
        for i in self.low:
            e, line, cls = self.edges[i], self.lines[i], self.edges[i]['cls']; length = line.length; major = cls in MAIN
            if cls in ('foot', 'service', 'link') or length < 15: continue
            hw = e['w'] / 2; side = 1 if e['oneway'] or rng.random() < .5 else -1; turn = 0 if side == 1 else 180
            if length > 37 and (major or rng.random() < .08):
                x, z, h = sample(line, 9 if side == 1 else length - 9, side * (hw + .8)); n = name_of(e, x, z)
                if n is not None: self.add('name_board', x, z, h + turn, .64, extra=(0, n))
            if major and length > 48: x, z, h = sample(line, 18, hw + .7); self.add(rng.choice(['sign_sp50' if cls == 'primary' else 'sign_sp40', 'sign_nopark', 'sign_pedwarn', 'sign_hump']), x, z, h, .28)
            if length > 24 and rng.random() < (busy if major else .07):
                for at in np.arange(15, length - 7, rng.uniform(33, 66)): sd = 1 if e['oneway'] or rng.random() < .5 else -1; x, z, h = sample(line, at, sd * (hw + 2.4)); self.stall(x, z, h - 90 * sd)
            for at in np.arange(rng.uniform(7, 22), length - 5, 29 if major else 36) if e['name'] not in self.lit else (): x, z, h = sample(line, at, side * (hw + .75)); self.add('lamp_single' if major else 'lamp_lane', x, z, h + turn, .38)
            if not major and length > 44 and rng.random() < .62:      # concrete posts with their drooping wires, on the other side; a run ends before a crossing
                prev = None
                for at in np.arange(8, length - 5, 28):
                    x, z, h = sample(line, at, -side * (hw + .89))
                    if self.add('pole_psc', x, z, h, .32):
                        if prev: self.wire(prev, (x, z, h), 7.95, 2); self.wire(prev, (x, z, h), 6.1, 4)
                        prev = (x, z, h)
                    else: prev = None
            for at in np.arange(11, length - 7, 23):
                sd = 1 if rng.random() > .5 else -1; x, z, h = sample(line, at, sd * (hw + .77))
                if rng.random() < .3: self.add(rng.choice(['bin_wet', 'bin_dry', 'bin_pair', 'feeder_box', 'telecom_box', 'post_red']), x, z, h - 90 * sd, .45)
                if rng.random() < .45: x, z, h = sample(line, at, sd * (hw - .46)); self.add(rng.choice(['manhole', 'manhole_sq', 'drain_grate']), x, z, h)
                if rng.random() < .36: x, z, h = sample(line, at + 4, sd * (hw + 1.06)); self.add(rng.choice(['rangoli_a', 'rangoli_c', 'leaf_litter', 'leaf_litter', 'litter']), x, z, h - 90 * sd)

    def poles(self, line, offset, step, kind='pole_tube', wires=((7.95, 3), (6.1, 6), (5.4, 4))):
        """A run of posts with wires along a line, for the main road: thick bundles of cable from post to post."""
        prev = None
        for at in np.arange(6, line.length, step):
            for d in (0, 2.5, -2.5, 5, -5):
                x, z, h = sample(line, min(max(at + d, 0), line.length), offset)
                if self.add(kind, x, z, h, .32):
                    y = self.height(x, z)
                    for _ in range(self.rng.choice((0, 1, 1, 2))):      # loops of spare cable hang on the post
                        self.put('coil_' + self.rng.choice('abcd'), x, y + 3 + 2.2 * self.rng.random(), z, h + 90 * self.rng.randrange(4), self.rng.uniform(.7, 1.3))
                    if prev:
                        for high, n in wires: self.wire(prev, (x, z, h), high, n)
                    prev = (x, z, h); break
            else: prev = None

    # ---- plants
    def plant(self, name, x, z, k=1., h=None, hand=False, real=False):
        """`hand`: seen on the spot. `real`: a tree of the height map, which may stand closer to a wall, to the lane and to the next tree than one drawn by lot."""
        if not self.ours(x, z) or self.surface(x, z) in NOTHING | LANES | sid('kerb', 'kerb_yb', 'kerb_bw', 'path'): return False
        if not hand and any(shapely.contains_xy(c, x, z) for c in (self.bare if real else self.clear)): return False
        idx, size = PLANTS[name]; tall = size * k > 3.6; narrow = name in NARROW; r = (1.2 if narrow else 2.2) * k if tall else .51 if size > 1.2 else .31
        if not self.free(x, z, min(r, .8) if hand or real else r): return False
        q = Point(x, z)
        if len(self.houses.query(q, predicate='dwithin', distance=.5 if hand else 1.1 if real else r + .45)): return False
        if len(self.lanes.query(q, predicate='dwithin', distance=(.75 if real else 1.7 if tall and not narrow else .72) if size > 1.1 and not hand else .3)): return False
        if tall and self.covered(x, z, 1.4 if narrow else 3.4): return False
        self.reserve(x, z, r); self.plants.append((x, z, idx, 0 if h is None else h, k, h is None)); return True

    def small(self, name, x, z):
        """A bush or a young tree, lower than what the height map shows."""
        size = PLANTS[name][1]; return self.plant(name, x, z, self.rng.uniform(.72, 1.15) * min(1., 2.2 / size))

    def see(self):
        if self.green is None: a = np.load(f'{RAW}/sat/s2_2026-12-13.npz'); red, ir = a['B04'].astype(float), a['B08'].astype(float); self.green = geo.Grid((ir - red) / np.maximum(ir + red, 1))

    def crowns(self):
        """Trees where the 1 m height map of crowns shows them (Meta and WRI, tools/assets-veg-chm.py; made from pictures of 2016), if the satellite
        still saw green there in December 2026. Place and height are measured. The kind is drawn by lot from the shares of docs/research/street/plants.md.
        Woods that have grown since 2016 come from the satellite alone (grown())"""
        f = Path(RAW, 'chm/chm_v2.npz')
        if not f.exists(): print('  no height map of crowns: trees are placed by rule'); return
        self.see(); c = np.load(f); ch, cx, cz = c['h'], c['x'], c['z']; sm = nd.gaussian_filter(ch, .8); J, I = np.nonzero((sm == nd.maximum_filter(sm, 3)) & (ch > 2.2)); o = np.argsort(-sm[J, I], kind='stable'); J, I = J[o], I[o]
        hh = np.maximum(nd.maximum_filter(ch, 3)[J, I], 2.2); x, z = cx[I], cz[J]; narrow = nd.minimum_filter(sm, footprint=np.hypot(*np.mgrid[-2:3, -2:3]) > 1.7)[J, I] / np.maximum(hh, .1)
        ok = (x > TX0 + 2) & (x < TX1 - 2) & (z > TZ0 + 2) & (z < TZ1 - 2); J, I, hh, x, z, narrow = (a[ok] for a in (J, I, hh, x, z, narrow)); alive = self.green.at(x, z) > np.where(hh > 6, .13, .17)
        # The map smears the edges of towers into trees of 18 to 25 m: within 40 m of a building over 35 m a crown is 12 m at most (guess, as in scatter_plants.py)
        B = json.loads(Path(WORLD, 'buildings/all.json').read_text()); high = STRtree([Polygon(b['p']) for b in B if b['h'] >= 35] or [Point(9e9, 9e9)]); near = np.zeros(len(x), bool)
        near[high.query(shapely.points(x, z), predicate='dwithin', distance=40)[0]] = True; hh = np.where(near, np.minimum(hh, 12), hh)
        # Room for a trunk, in cells of half a metre; a crown over a roof or a lane belongs to the nearest one within 5 m
        W, H = int((TX1 - TX0) * 2), int((TZ1 - TZ0) * 2); bad = np.zeros(256, bool); bad[list(NOTHING | LANES | sid('kerb', 'kerb_yb', 'kerb_bw', 'path'))] = True; room = np.zeros((H, W), bool)
        for (i, j), a in self.grid.items():
            u, v = int((i * TILE - TX0) * 2), int((j * TILE - TZ0) * 2); q = ~bad[a].reshape(512, 2, 512, 2).any((1, 3)); m = 512; a0, b0, a1, b1 = max(u, 0), max(v, 0), min(u + m, W), min(v + m, H)
            if a1 > a0 and b1 > b0: room[b0:b1, a0:a1] = q[b0 - v:b1 - v, a0 - u:a1 - u]
        im = Image.new('1', (W, H)); d = ImageDraw.Draw(im)
        for b in B: d.polygon([((p[0] - TX0) * 2, (p[1] - TZ0) * 2) for p in b['p']], fill=1, outline=1)
        roof = np.asarray(im).copy(); room &= nd.distance_transform_edt(~roof) > 3.2; im = Image.new('1', (W, H)); d = ImageDraw.Draw(im)
        for i in self.low:
            if self.edges[i]['cls'] != 'foot': d.line([((q[0] - TX0) * 2, (q[1] - TZ0) * 2) for q in self.lines[i].coords], fill=1, width=int(round(self.edges[i]['w'] * 2 + 4.6)), joint='curve')
        room &= ~np.asarray(im); u, v = np.meshgrid(TX0 + (np.arange(W) + .5) / 2, TZ0 + (np.arange(H) + .5) / 2); room &= ~shapely.contains_xy(self.others, u, v); d, (b, a) = nd.distance_transform_edt(~room, return_indices=True); n, m = ((z - TZ0) * 2).astype(int), ((x - TX0) * 2).astype(int); d = d[n, m] / 2
        X = np.where(d > 0, TX0 + (a[n, m] + .5) / 2, x); Z = np.where(d > 0, TZ0 + (b[n, m] + .5) / 2, z)
        size = shapely.area(self.homes.geometries); HT = cKDTree(shapely.get_coordinates(shapely.centroid(self.homes.geometries))); wet = shapely.union_all([w['poly'] for w in self.level['water']]) if self.level['water'] else Polygon(); shapely.prepare(wet)
        tally, no = Counter(), Counter(); shade = np.zeros((H, W), bool); yy, xx = np.mgrid[-14:15, -14:15]      # shade: what the crowns of the models cover, in the same cells
        def put(u, v, h, thin, wide=1.):
            sf = self.surface(u, v); q = self.beside(u, v, 14.); name = ''
            if sf in MEDIAN: place = species.MEDIAN
            elif q: place = species.STREET; name = q[1]['name'] or ''
            elif not wet.is_empty and wet.dwithin(Point(u, v), 90): place = species.LAKE
            else:      # guess: large houses with gardens are planted as in Jubilee Hills
                a = size[HT.query_ball_point((u, v), 50)]; place = species.WILD if len(a) < 3 and sf in sid('scrub', 'rock', 'soil') else species.HILLS if len(a) < 3 or np.median(a) > 200 else species.LANES
            t = species.table(place, h, thin < .32 and h > 5)
            if not t: no['no kind so high'] += 1; return
            # streets are planted in stretches of one kind
            kind = species.pick(t, species.hsh(len(name) * 3.7 + sum(map(ord, name)), int(v // 240) + int(u // 240)) if place in (species.MEDIAN, species.STREET) and self.rng.random() < .7 else self.rng.random())
            if not self.plant(kind, u, v, (h + .6) / PLANTS[kind][1] * self.rng.uniform(.93, 1.08), real=True): no['in the way'] += 1; return
            r = min(7., WIDE[kind] * h * wide) * 2; n, m = int((v - TZ0) * 2), int((u - TX0) * 2); a0, a1, b0, b1 = max(n - 14, 0), min(n + 15, H), max(m - 14, 0), min(m + 15, W)
            shade[a0:a1, b0:b1] |= (xx ** 2 + yy ** 2 <= r * r)[a0 - n + 14:a1 - n + 14, b0 - m + 14:b1 - m + 14]; tally[place] += 1
        for k in range(len(x)):      # one tree under every top, the highest first
            if not alive[k]: no['no green in 2026'] += 1; continue
            if d[k] > 5: no['no room for a trunk'] += 1; continue
            if shade[min(int((Z[k] - TZ0) * 2), H - 1), min(int((X[k] - TX0) * 2), W - 1)]: no['part of a larger crown'] += 1; continue
            put(float(X[k]), float(Z[k]), float(hh[k]), narrow[k])
        # Crowns that have grown together show few tops: what the map covers and no tree shades yet is filled with trees of the height it has there
        tops = sum(tally.values()); jx, jz = np.clip(np.searchsorted(cx, u[0]), 0, len(cx) - 1), np.clip(np.searchsorted(cz, v[:, 0]), 0, len(cz) - 1); H2 = nd.median_filter(ch, 5)[np.ix_(jz, jx)]
        n, m = np.nonzero(room & (H2 > 3.6) & (self.green.at(u, v) > .2)); lot = np.random.default_rng(20261230).permutation(len(n))
        for q in lot:
            if not shade[n[q], m[q]]: put(float(u[0, m[q]]), float(v[n[q], 0]), min(float(H2[n[q], m[q]]), 12. if len(high.query(Point(u[0, m[q]], v[n[q], 0]), predicate='dwithin', distance=40)) else 99.), 1.)
        was = sum(tally.values()); n, m = np.nonzero(room & ~shade & self.grown(u, v, wet)); lot = np.random.default_rng(20160407).permutation(len(n))
        for q in lot:      # guess: thickets of ten years, 4 to 7.5 m high as on the street photos of Kondapur; one tree stands for a clump, or there would be 500 on a hectare
            if not shade[n[q], m[q]]: put(float(u[0, m[q]]), float(v[n[q], 0]), 4. + 3.5 * self.rng.random(), 1., 1.5)
        print(f'  grown since the map was made: {sum(tally.values()) - was} trees')
        want = (H2 > 3) & ~roof & (self.green.at(u, v) > .13); print(f'  tops {tops}, filled in {sum(tally.values()) - tops}; the map shows crowns over {want.mean():.0%} of the section, trees shade {(want & shade).sum() / max(want.sum(), 1):.0%} of that')
        self.mapped = True; names = ('median', 'main street', 'campus', 'lake', 'gardens', 'lanes', 'wild'); print('  trees from the height map:', sum(tally.values()), {names[a]: n for a, n in sorted(tally.items())}, 'left out:', dict(no), flush=True)

    def grown(self, u, v, wet):
        """Where a wood has come up since the height map's pictures of 2016: green in December and at the end of the dry season too (April), in patches wider than 12 m. Watered lawns are as green
        and lakes are full of weeds, so parks, gardens, pitches, golf courses, office grounds and water are left out. Looked at in Kondapur (thickets beside the road, Mapillary 2024)."""
        f, no = Path(RAW, 'sat/s2_2026-04-07.npz'), np.zeros(u.shape, bool)
        if not f.exists(): return no
        a = np.load(f); red, ir = a['B04'].astype(float), a['B08'].astype(float); x, z = u[4::8, 4::8], v[4::8, 4::8]; m = (self.green.at(x, z) > .5) & (geo.Grid((ir - red) / np.maximum(ir + red, 1)).at(x, z) > .5); L = []
        for e in json.loads(Path(RAW, 'osm_land.json').read_text())['elements'] if Path(RAW, 'osm_land.json').exists() else ():
            t = e.get('tags') or {}; lawn = t.get('leisure') in ('pitch', 'golf_course', 'garden', 'park', 'stadium', 'playground', 'sports_centre') and t.get('landuse') != 'forest' or t.get('landuse') in ('grass', 'commercial', 'retail', 'cemetery', 'farmland', 'allotments', 'plant_nursery') or t.get('natural') in ('water', 'wetland')
            for g in ([e['geometry']] if e.get('geometry') else [q['geometry'] for q in e.get('members', ()) if q.get('geometry') and q.get('role') != 'inner']) if lawn else ():
                if len(g) > 3: L.append(Polygon([geo.ll2xz(q['lat'], q['lon']) for q in g]).buffer(0))
        if L: m &= ~shapely.contains_xy(shapely.union_all(L), x, z)
        if not wet.is_empty: m &= ~shapely.contains_xy(wet.buffer(8), x, z)
        lab, n = nd.label(nd.binary_opening(m, np.ones((3, 3)))); m = np.concatenate([[False], nd.sum(np.ones(lab.shape), lab, range(1, n + 1)) * 16 >= 500])[lab] if n else np.zeros(m.shape, bool)      # guess: 500 m2 and more
        big = np.repeat(np.repeat(m, 8, 0), 8, 1); no[:big.shape[0], :big.shape[1]] = big[:no.shape[0], :no.shape[1]]; return no

    def curbs(self, median=('oleander', 'tecoma', 'duranta', 'bougpink'), low='ixora'):
        rng = self.rng
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            if e['cls'] in ('foot', 'service', 'link'): continue
            main = e['cls'] in MAIN
            for side in (1, -1):
                mid = side == -1 and e['oneway'] and main
                for s in np.arange(rng.uniform(6, 11), line.length - 6, 4 if mid else 8):
                    if mid:
                        if e['name'] in self.planted and self.surface(*sample(line, s, -(e['w'] / 2 + self.planted[e['name']]))[:2]) != SURF['median']: continue
                        for o in (1.2, 2.6, 4.2):      # as far as the strip is planted: under a flyover it is wide
                            x, z, h = sample(line, s + rng.uniform(-.8, .8), -(e['w'] / 2 + o))
                            if self.surface(x, z) != SURF['median']: break
                            self.plant(rng.choice(median), x, z, rng.uniform(.7, 1.1))
                            for q in (1.4, 2.6):
                                a, b, _ = sample(line, s + q, -(e['w'] / 2 + o - .3))
                                if self.surface(a, b) == SURF['median']: self.plant(low, a, b, 1.2, h + 90)
                        continue
                    x, z, h = sample(line, s, side * (e['w'] / 2 + rng.uniform(1.15, 3.8)))
                    if rng.random() < (.5 if main else .32):
                        tree = rng.random() < .58
                        if not self.mapped: self.plant(rng.choice(TREE if tree else SMALL), x, z, rng.uniform(.73, 1.12))
                        elif not tree: self.small(rng.choice(LOW), x, z)
                    if rng.random() < .28:
                        name = rng.choice(SHRUB)
                        for q in (0, 1.35, 2.7): a, b, _ = sample(line, s + q, side * (e['w'] / 2 + 1.7)); self.plant(name, a, b, rng.uniform(.65, 1.1))

    def shores(self):
        rng = self.rng
        for w in self.level['water']:
            if w.get('given') or w['poly'].is_empty: continue
            for p in getattr(w['poly'], 'geoms', [w['poly']]):
                for d, step, names, lo, hi, wide in ((1.8, 1.8, ('reeds',), .6, 1.08, 1.1), (6, 5.4, ('prosopis', 'neem', 'datepalm', 'lantana', 'castor'), .68, 1.11, 2.3)):
                    line = p.buffer(d).exterior
                    for s in np.arange(.2, line.length, step):
                        x, z, _ = sample(line, s, rng.uniform(-wide, wide))
                        if self.surface(x, z) in SOFT: self.plant(rng.choice(names), x, z, rng.uniform(lo, hi))

    def wild(self, seed):
        """The satellite picture of 13 December 2026 (10 m) says how green a spot is, not where a single tree stands: places are drawn by lot within it."""
        self.see(); rng = np.random.default_rng(seed); x, z = np.meshgrid(np.arange(TX0 + 2, TX1, 4), np.arange(TZ0 + 2, TZ1, 4)); x = x + rng.uniform(-1.8, 1.8, x.shape); z = z + rng.uniform(-1.8, 1.8, z.shape)
        cover = np.clip((self.green.at(x, z) - .2) / .44, 0, 1); lot = rng.random(x.shape); go = lot <= .06 + .67 * cover
        for u, v, d, q in zip(x[go], z[go], cover[go], lot[go]):
            sf = self.surface(u, v)
            if sf not in SOFT or q > .015 + .35 * d and sf not in sid('grass', 'scrub'): continue
            tree = self.rng.random() < min(.65, .18 + d * .56)
            if not self.mapped: self.plant(self.rng.choice(TREE if tree else WILD if sf in sid('soil', 'scrub') else (*SMALL, *SHRUB)), u, v, self.rng.uniform(.72, 1.23))
            elif not tree and self.rng.random() < .55: self.small(self.rng.choice(BUSH if sf in sid('soil', 'scrub') else LOW), u, v)

    # ---- files
    def write_props(self):
        OUT.mkdir(exist_ok=True); put = lambda name, o: (OUT / name).write_text(json.dumps(o, separators=(',', ':'), ensure_ascii=False))
        rows = [(i, j, sorted(self.items[i, j], key=lambda v: (v[0], v[1], v[3]))) for i, j in sorted(self.items)]
        (OUT / 'props.bin').write_bytes(gzip.compress(scatter_pack.props(rows), 9, mtime=0)); put('props_places.json', dict(gates=[], stops=self.stops)); put('props_names.json', dict(names=self.names))
        geo.save('market', self.stalls); geo.save('taken', dict(self.taken))
        print(f'{sum(self.count.values())} things of {len(self.count)} kinds, {len(self.stops)} stops, {len(self.stalls)} stalls, {self.count["signal_arm"]} signals; left out: {dict(self.missed)}', flush=True)

    def write_plants(self, clear=(), strict=0):
        """clear: rings without weeds, from number `strict` on without grass too."""
        x, z, k, h, s, free = np.array(self.plants).T; k = k.astype(int); y = self.ground.at(x, z) + self.raised[[self.surface(u, v) for u, v in zip(x, z)]]
        for i, q in self.lift.items(): y[i] = q      # pots on a flyover
        u, v = np.meshgrid(np.arange(int((TX1 - TX0) / 16)) * 16 + TX0 + 8, np.arange(int((TZ1 - TZ0) / 16)) * 16 + TZ0 + 8); green = np.clip(self.green.at(u, v) * 255, 0, 255).astype(np.uint8)      # for the grass
        data = scatter_pack.plants(PLANTS, list(clear), strict, x, z, y, k, h, s, np.random.default_rng(8367).random(len(k)) < .057, green, False, free.astype(bool)); (OUT / 'plants_all.bin').write_bytes(data)
        names = {v[0]: n for n, v in PLANTS.items()}; print(len(k), 'plants', Counter(names[i] for i in k).most_common(8), len(data), 'bytes', flush=True)


def pillars(area):
    """Bridge pillars as the game puts them: [[x, z, radius], ...]."""
    own = Path(__file__).with_name(area) / 'posts.mjs'; run = [str(own)] if own.exists() else [str(Path(__file__).with_name('section') / 'posts.mjs'), str(WORLD)]
    return json.loads(subprocess.check_output(['node', *run], stderr=subprocess.DEVNULL))
