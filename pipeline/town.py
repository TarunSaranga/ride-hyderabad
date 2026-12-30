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

import geo
from geo import RAW, ROOT, TILE, TILES, TX0, TX1, TZ0, TZ1, WORLD, heading, ll2xz, way_xz
import scatter_pack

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

NARROW = {'ashoka', 'coconut', 'royalpalm', 'foxtail', 'areca', 'cypress', 'datepalm', 'goldcone'}
TREE = ('neem', 'neem', 'neem', 'gulmohar', 'copperpod', 'copperpod', 'peepal', 'pongamia', 'fig', 'raintree', 'alstonia', 'mantaly')
SMALL = ('ashoka', 'foxtail', 'coconut', 'frangipani', 'tecoma', 'areca', 'conocarpus', 'bougpink', 'oleander')
SHRUB = ('oleander', 'ixora', 'duranta', 'lantana', 'castor', 'bougpink', 'bougwhite', 'areca')
WILD = ('prosopis', 'lantana', 'castor', 'banyan', 'neem')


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
        decks = json.loads(Path(WORLD, 'decks.json').read_text())
        self.decks = shapely.union_all([LineString([(p[0], p[2]) for p in d['pts']]).buffer(d['w'] / 2 + .6, cap_style='flat') for d in decks]) if decks else Polygon(); shapely.prepare(self.decks)
        self.taken = defaultdict(list); self.items = defaultdict(list); self.count = Counter(); self.missed = Counter()
        self.stops, self.stalls, self.plants, self.names = [], [], [], [['', '']]
        self.lift = {}       # number in plants: height of what stands on a deck
        self.clear = []      # polygons in which only what is put by hand may stand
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
        """Bus stops of OpenStreetMap on the carriageway whose left edge they stand at; signal arms where the road data has signals."""
        for n in geo.load_osm('nodes'):
            t = n.get('tags', {})
            if t.get('highway') != 'bus_stop': continue
            q = self.beside(*ll2xz(n['lat'], n['lon']), 24)
            if not q: continue
            line, e, s, _, _ = q; i = self.edges.index(e)
            for ds in (0, 5, -5, 10, -10, 16, -16, 21, -21):
                if not 4 < s + ds < line.length - 4: continue
                x, z, h = sample(line, s + ds, e['w'] / 2 + 2.7)
                if self.add('bus_shelter', x, z, h - 90, 2.42):
                    self.stops.append(dict(name=t.get('name', ''), kind='bus_shelter', x=round(x, 2), z=round(z, 2), h=round(h, 1), edge=i, s=round(s + ds, 1), dir=1))
                    a, b, _ = sample(line, s + ds + 3.5, e['w'] / 2 + .55); self.add('bus_pole', a, b, h, .21); break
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
            for at in np.arange(rng.uniform(7, 22), length - 5, 29 if major else 36): x, z, h = sample(line, at, side * (hw + .75)); self.add('lamp_single' if major else 'lamp_lane', x, z, h + turn, .38)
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
    def plant(self, name, x, z, k=1., h=None, hand=False):
        if not self.ours(x, z) or self.surface(x, z) in NOTHING | LANES | sid('kerb', 'kerb_yb', 'kerb_bw', 'path'): return False
        if not hand and any(shapely.contains_xy(c, x, z) for c in self.clear): return False
        idx, size = PLANTS[name]; tall = size * k > 3.6; narrow = name in NARROW; r = (1.2 if narrow else 2.2) * k if tall else .51 if size > 1.2 else .31
        if not self.free(x, z, r if not hand else min(r, .8)): return False
        q = Point(x, z)
        if len(self.houses.query(q, predicate='dwithin', distance=r + .45 if not hand else .5)): return False
        if len(self.lanes.query(q, predicate='dwithin', distance=(1.7 if tall and not narrow else .72) if size > 1.1 and not hand else .3)): return False
        if tall and self.covered(x, z, 1.4 if narrow else 3.4): return False
        self.reserve(x, z, r); self.plants.append((x, z, idx, 0 if h is None else h, k, h is None)); return True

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
                        for o in (1.2, 2.6, 4.2):      # as far as the strip is planted: under a flyover it is wide
                            x, z, h = sample(line, s + rng.uniform(-.8, .8), -(e['w'] / 2 + o))
                            if self.surface(x, z) != SURF['median']: break
                            self.plant(rng.choice(median), x, z, rng.uniform(.7, 1.1))
                            for q in (1.4, 2.6):
                                a, b, _ = sample(line, s + q, -(e['w'] / 2 + o - .3))
                                if self.surface(a, b) == SURF['median']: self.plant(low, a, b, 1.2, h + 90)
                        continue
                    x, z, h = sample(line, s, side * (e['w'] / 2 + rng.uniform(1.15, 3.8)))
                    if rng.random() < (.5 if main else .32): self.plant(rng.choice(TREE if rng.random() < .58 else SMALL), x, z, rng.uniform(.73, 1.12))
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
        a = np.load(f'{RAW}/sat/s2_2026-12-13.npz'); red, ir = a['B04'].astype(float), a['B08'].astype(float); self.green = geo.Grid((ir - red) / np.maximum(ir + red, 1))
        rng = np.random.default_rng(seed); x, z = np.meshgrid(np.arange(TX0 + 2, TX1, 4), np.arange(TZ0 + 2, TZ1, 4)); x = x + rng.uniform(-1.8, 1.8, x.shape); z = z + rng.uniform(-1.8, 1.8, z.shape)
        cover = np.clip((self.green.at(x, z) - .2) / .44, 0, 1); lot = rng.random(x.shape); go = lot <= .06 + .67 * cover
        for u, v, d, q in zip(x[go], z[go], cover[go], lot[go]):
            sf = self.surface(u, v)
            if sf not in SOFT or q > .015 + .35 * d and sf not in sid('grass', 'scrub'): continue
            self.plant(self.rng.choice(TREE if self.rng.random() < min(.65, .18 + d * .56) else WILD if sf in sid('soil', 'scrub') else (*SMALL, *SHRUB)), u, v, self.rng.uniform(.72, 1.23))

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
