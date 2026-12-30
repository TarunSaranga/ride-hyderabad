"""The edges of a section's streets: footpath or bare earth, posts with their bundles of cable, bushes at the kerb.

    HYD_AREA=<id> python pipeline/section/edges.py <out folder>        the ground of the section's roads from above, out of open street photos, to read pipeline/<id>/edges.json from

Needs what photos.py leaves behind (list and fit; photos.py is run first). Every piece of road that well placed photos pass becomes a strip, REACH metres to both sides, 16 pixels a metre, going east or
south, its left side up; the dashes are the edges of our road. Paving, kerbs, earth and lines show plainly; what stands up (cars, walls, trees) is smeared outwards. pieces.json says where each strip lies.
The pictures come from Mapillary (CC BY-SA 4.0): looked at, never shipped, not in the repository.

edges.json, all optional, is used by the ground (ground_polys.py, ground_paint.py) and by the street furniture (streets.py):
  "seen"   [{"line": [[x, z], ...], "left": w, "right": w}]      what was seen along a road, left and right in the direction of `line`: 0 bare earth without a kerb, a number: a footpath so many
                                                                metres wide; left out: not seen
  "old"    [name of a road]           main roads with light, worn, patched tarmac and no lines on it; [name, [x0, z0, x1, z1]] for the part of a road inside a box
  "green"  [name of a road]           main roads with grass or a hedge right behind the kerb, such as an expressway and its service roads: no bare earth, no posts with cables
  "share"  {class of road: share}     how much of the other roads' edges have a footpath (default: SHARE)
  "roads"  {name of a road: share}    the same for one main road, where photos along it were counted but do not tell every piece
  "earth"  metres                     how far the bare earth reaches where there is no footpath (default: EARTH)

guess: roads without a photo are like those with one. The camera is 1.25 m above the road (the four longest drives in Manikonda fit best with 1.2 to 1.5 m)."""
import json, math, os, sys, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
import geo

REACH, EYE, PIECE = 10., 1.25, 40.
SHARE = {'secondary': .3, 'tertiary': .08}      # read along 1.5 km of Road No. 10 in Jubilee Hills (one edge) and on 3 km of edges of Manikonda's main road, 2019 and 2020. guess: elsewhere it is the same; not in the office quarters, there give "share"
EARTH = 3.
_f = Path(geo.ROOT, 'pipeline', geo.AREA, 'edges.json'); KNOWN = json.loads(_f.read_text()) if _f.exists() else {}; EARTH = KNOWN.get('earth', EARTH)


# ---- the ground
def footpaths():
    """[(polygon, width)] for local.py: beside the roads that were seen, on each side; width 0: bare earth."""
    out = []
    for s in KNOWN.get('seen', []):
        l = LineString(s['line'])
        for side, k in ((-1, 'left'), (1, 'right')):      # south is the positive axis, so shapely's left is our right
            if s.get(k) is not None: out.append((l.buffer(side * 14, single_sided=True, quad_segs=2), float(s[k])))
    return out


def missing(rule):
    """The share of each class of road that has no footpath, where nobody has looked."""
    return {**rule, **{k: 1 - v for k, v in {**SHARE, **KNOWN.get('share', {})}.items()}}


def bare(e, rule):
    """The share of this road's edges without a footpath; rule: by class of road, from missing()."""
    s = KNOWN.get('roads', {}).get(e['name']); return rule[e['cls']] if s is None else 1 - s


def old(e):
    """Is this a main road of old tarmac without lines?"""
    if e['cls'] not in ('primary', 'secondary', 'tertiary'): return False
    def here(q): (x, z), = shapely.get_coordinates(LineString(e['p']).interpolate(.5, normalized=True)); return q[1][0] <= x <= q[1][2] and q[1][1] <= z <= q[1][3]
    return any(e['name'] == (q if isinstance(q, str) else q[0]) and (isinstance(q, str) or here(q)) for q in KNOWN.get('old', ()))


def green(e):
    """Does grass or a hedge begin right behind the kerb of this main road?"""
    return e['name'] in KNOWN.get('green', ()) and e['cls'] in ('trunk', 'primary', 'secondary', 'tertiary')


# ---- the street furniture
def _runs(t, classes=('trunk', 'primary', 'secondary', 'tertiary')):
    """Roads as long lines, over their crossings: (line, half the width, sides with an outer edge)."""
    by = {}
    for i in t.low:
        e = t.edges[i]
        if e['cls'] in classes and t.lines[i].length > 1: by.setdefault((e['name'], e['cls'], bool(e['oneway']), e['w']), []).append(t.lines[i])
    for (name, cls, one, w), L in sorted(by.items(), key=lambda q: (q[0][0], q[0][1], q[0][2], q[0][3])):
        for l in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(L), directed=one)): yield name, l, w / 2, (1,) if one else (1, -1)


def poles(t):
    """Posts along the main roads, close together with thick bundles on one side, fewer on the other; from both a wire to the houses, now and then one across the road.
    Seen in Manikonda (June 2020): posts on both sides of the main road, Mapillary's own list has 12 to the 100 m, the same post often twice. guess: 25 m on the full side and 40 m on the other."""
    from town import sample
    n = 0; rng = t.rng
    for name, line, hw, sides in _runs(t):
        if line.length < 30 or name in KNOWN.get('green', ()): continue
        full = 1 if len(sides) == 1 or zlib.crc32(name.encode()) & 1 else -1; a, b = line.coords[0], line.coords[-1]; full = full if a <= b or len(sides) == 1 else -full      # the same side in every piece of a road
        for side in sides:
            step, wires = (25, ((7.95, 3), (6.35, 7), (5.7, 6), (5.3, 3))) if side == full else (40, ((6.3, 4), (5.6, 2))); prev = None
            for at in np.arange(rng.uniform(3, 12), line.length, step):
                for d in (0, 2.5, -2.5, 5, -5, 8, -8):
                    x, z, h = sample(line, min(max(at + d, 0), line.length), side * (hw + rng.uniform(.75, 1.15)))
                    if not t.add('pole_psc' if rng.random() < .8 else 'pole_tube', x, z, h, .32): continue
                    y = t.height(x, z); n += 1
                    for _ in range(rng.choice((0, 1, 1, 2, 2) if side == full else (0, 0, 1))): t.put('coil_' + rng.choice('abcd'), x, y + 3 + 2.2 * rng.random(), z, h + 90 * rng.randrange(4), rng.uniform(.7, 1.3))
                    if prev:
                        for high, k in wires: t.wire(prev, (x, z, h), high, k)
                    for i in t.houses.query(Point(x, z), predicate='dwithin', distance=17)[:3]:
                        if rng.random() < .6: _drop(t, x, z, y, t.houses.geometries[i], 6.4)
                    if rng.random() < .3:
                        u, v, _ = sample(line, min(at + rng.uniform(-9, 9), line.length), -side * (hw + 9)); i = t.houses.query_nearest(Point(u, v), max_distance=9)
                        if len(i) and len(sides) > 1: _drop(t, x, z, y, t.houses.geometries[i[0]], 6.9)
                    prev = (x, z, h); break
    print(n, 'posts along the main roads', flush=True)


def _drop(t, x, z, y, house, high):
    """One wire from a post to the wall of a house."""
    q = shapely.get_point(shapely.shortest_line(house, Point(x, z)), 0); l = math.hypot(q.x - x, q.y - z)
    if 3 < l < 30 and not t.decks.dwithin(LineString([(x, z), (q.x, q.y)]), 1.): t.add('wire', x, z, geo.heading(q.x - x, q.y - z), scale=l, extra=(t.height(q.x, q.y) + t.rng.uniform(3.6, 6.) - y - high, 1), y=y + high)


def bushes(t, keep=.05):
    """Town.curbs(), but on bare earth beside a road next to no bush stands: people walk, park and sell there."""
    from town import SHRUB, SURF
    plant = t.plant; t.plant = lambda name, x, z, *a, **k: False if name in SHRUB and t.surface(x, z) == SURF['shoulder'] and t.rng.random() > keep else plant(name, x, z, *a, **k)
    try: t.curbs()
    finally: t.plant = plant


# ---- looking
def look(out):
    import concurrent.futures as cf, multiprocessing, warnings
    from PIL import Image, ImageDraw, ImageFont
    from scipy import ndimage as nd
    import photos as P
    warnings.filterwarnings('ignore'); out = Path(out); out.mkdir(parents=True, exist_ok=True); L = {p['id']: p for p in json.loads((P.RAW/'list.json').read_text())}; A = []; Q = 16
    for i, (a, b, f) in json.loads((P.RAW/'fit.json').read_text()).items():
        if f >= .04: A.append(dict(L[i], x=L[i]['x'] + a, z=L[i]['z'] + b, R=P.matrix(L[i]['rot'])))
    at = np.array([[p['x'], p['z']] for p in A]); g = P.ground(); jobs = []
    for e in json.loads((P.WORLD/'roads.json').read_text())['edges']:
        if e['cls'] in ('foot', 'service') or e['bridge'] or e['tunnel']: continue
        p = np.array(e['pts'])[:, [0, 2]]; u = p[-1] - p[0]; p = p[::-1] if u[np.abs(u).argmax()] < 0 else p; d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; k = max(1, round(d[-1] / PIECE))
        if d[-1] < 14: continue
        for j in range(k):
            a, b = d[-1] * j / k, d[-1] * (j + 1) / k; s = np.r_[a, d[(d > a + .1) & (d < b - .1)], b]; l = np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1); m = np.array([np.interp((a + b) / 2, d, p[:, 0]), np.interp((a + b) / 2, d, p[:, 1])])
            if (np.hypot(*(at - m).T) < 14).sum() >= 5: jobs.append((l, m, e))
    jobs.sort(key=lambda t: (t[2]['name'], t[0][0][0])); (P.RAW/'full').mkdir(exist_ok=True)
    def full(i):
        f = P.RAW/'full'/f'{i}.jpg'
        if not f.exists():
            try: f.write_bytes(P.get(json.loads(P.get(f'https://graph.mapillary.com/{i}?fields=thumb_2048_url'))['thumb_2048_url']))
            except Exception: return
    need = {A[k]['id'] for _, m, _ in jobs for k in np.flatnonzero(np.hypot(*(at - m).T) < 34)}; print(len(jobs), 'pieces of road,', len(need), 'photos', flush=True)
    with cf.ThreadPoolExecutor(12) as pool: list(pool.map(full, need))
    def strip(n):
        l = jobs[n][0]; S = np.r_[0, np.cumsum(np.hypot(*np.diff(l, axis=0).T))]; s = (np.arange(int(S[-1] * Q)) + .5) / Q; x, z = np.interp(s, S, l[:, 0]), np.interp(s, S, l[:, 1])
        ux, uz = (np.gradient(nd.gaussian_filter1d(v, Q * 2, mode='nearest')) for v in (x, z)); h = np.hypot(ux, uz); ux, uz = ux / h, uz / h; t = ((np.arange(int(2 * REACH * Q)) + .5) / Q - REACH)[:, None]; X, Z = x - t * uz, z + t * ux
        Y = g(X.ravel(), Z.ravel()).reshape(X.shape); use = []
        for k in np.flatnonzero(np.hypot(at[:, :1] - x[::Q], at[:, 1:] - z[::Q]).min(1) < 16):
            p = A[k]; f = P.RAW/'full'/f"{p['id']}.jpg"
            if not f.exists(): continue
            im = np.asarray(Image.open(f).convert('RGB')); h, w = im.shape[:2]; m = max(h, w); u, v = P.project(p, np.stack([X - p['x'], Y - float(g(p['x'], p['z'])[0]) - EYE, Z - p['z']], -1)); px, py = u * m + w / 2 - .5, v * m + h / 2 - .5; far = np.hypot(X - p['x'], Z - p['z'])
            use.append((im, px, py, np.where((px >= 0) & (px <= w - 1) & (py >= 0) & (py <= h - 1) & (far < 18), far, np.inf)))
        if not use: return None
        D = np.stack([a[3] for a in use]); o = np.argsort(D, 0)[:5]; near = np.full((5, *X.shape, 3), np.nan, np.float32)      # the five nearest photos of each spot, and of these the middle colour: what drives by is gone
        for j, (im, px, py, d) in enumerate(use):
            r, a, b = np.nonzero((o == j) & np.isfinite(d))
            for c in range(3): near[r, a, b, c] = nd.map_coordinates(im[..., c], [py[a, b], px[a, b]], order=1, mode='nearest', output=np.float32)
        return np.nan_to_num(np.nanmedian(near, 0)).astype(np.uint8)
    global _job; _job = strip; font = ImageFont.load_default(15); W, H = int(PIECE * 1.3 * Q), int(2 * REACH * Q)
    with multiprocessing.get_context('fork').Pool(4) as pool:
        for s in range(0, len(jobs), 12):
            im = Image.new('RGB', (W * 2 + 10, (H + 26) * 6), (20, 20, 20)); D = ImageDraw.Draw(im)
            for m, a in enumerate(pool.map(_go, range(s, min(len(jobs), s + 12)), 1)):
                l, _, e = jobs[s + m]; x, y = m % 2 * (W + 10), m // 2 * (H + 26); D.text((x + 4, y + 3), f"{s + m}  {e['name'][:28] or '-'}, {e['cls']}, {e['w']} m wide, from {l[0][0]:.0f}, {l[0][1]:.0f}", fill=(255, 255, 255), font=font)
                if a is None: continue
                im.paste(Image.fromarray(a[:, :W]), (x, y + 22))
                for q in (-e['w'] / 2, e['w'] / 2): [D.line([(x + u, y + 22 + (q + REACH) * Q), (x + u + 8, y + 22 + (q + REACH) * Q)], fill=(255, 255, 0)) for u in range(0, min(W, a.shape[1]), 40)]
            im.save(out/f'edges_{s // 12:02d}.jpg', quality=85)
    (out/'pieces.json').write_text(json.dumps([dict(line=[[round(float(v), 1) for v in q] for q in l], name=e['name'], cls=e['cls'], w=e['w']) for l, _, e in jobs])); print(-(-len(jobs) // 12), 'sheets in', out)


def _go(n): return _job(n)


if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    look(sys.argv[1])
