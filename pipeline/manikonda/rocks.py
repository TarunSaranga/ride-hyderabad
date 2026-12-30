"""Boulders of the rock hill of Khajaguda (Fakhruddin Gutta) for its model in src/landmarks/khajaguda-rocks.   HYD_AREA=manikonda HYD_WORLD=data/build/world python pipeline/manikonda/rocks.py

Measured: the edge of the bare rock (OpenStreetMap way 789317820, 78,167 m2) and the shape of the hill (Copernicus). From the photo "Khajagudahyderabad.jpg" (Wikimedia Commons): rounded
granite boulders of two to about twelve metres, in heaps on the tops and strewn over the slopes, with dry grass and shrubs between them.
guess: where each single boulder lies, and its size; no open source shows them one by one. They keep clear of houses, lanes and the path."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon, STRtree
from scipy.ndimage import uniform_filter
import geo

ROCK = 789317820
MOST = 330

def main():
    rng = np.random.default_rng(20261229); level = geo.load('level'); h = level['h'] / 100; G = geo.Grid(h)
    area = Polygon(geo.way_xz(next(w for w in geo.load_osm('land') if w['id'] == ROCK))).buffer(0)
    crest = geo.Grid(h - uniform_filter(h, 23))      # how far a place stands above the 90 m round it: heaps lie on the tops
    houses = [Polygon(b['p']) for b in json.loads(Path(geo.WORLD, 'buildings/all.json').read_text())]
    lanes = [LineString(e['p']).buffer(e['w'] / 2 + 1.5) for e in geo.load('graph')['edges'] if LineString(e['p']).dwithin(area, 20)]
    no = STRtree([p for p in houses if p.dwithin(area, 20)] + lanes); x0, z0, x1, z1 = area.bounds; out = []
    size = np.sort(np.exp(rng.normal(.45, .72, 6000)).clip(.8, 6.2))[::-1]; size = size[::6000 // MOST][:MOST]
    for r in size:
        best = None
        for _ in range(90):      # the best of many places: high up, and touching others without lying in them
            x, z = rng.uniform(x0, x1), rng.uniform(z0, z1); p = Point(x, z)
            if not area.buffer(-r * .7).contains(p) or len(no.query(p, predicate='dwithin', distance=r * 1.35)): continue
            d = min((np.hypot(x - q[0], z - q[2]) - .82 * (r + q[3]) for q in out), default=30.)
            if d < 0: continue
            s = 1.1 * float(crest.at(x, z)) - .16 * min(d, 30) + rng.uniform(0, 7)
            if best is None or s > best[0]: best = (s, x, z)
        if best is None: continue
        _, x, z = best; out.append((x, float(G.at(x, z)), z, r, r * rng.uniform(.6, .95), r * rng.uniform(.75, 1.1), rng.uniform(0, 60)))
    # some lie on top of two big ones, as on the crest in the photo
    big = [q for q in out if q[3] > 3.4]
    for a in big[:26]:
        r = a[3] * rng.uniform(.38, .6); out.append((a[0] + rng.uniform(-.2, .2) * a[3], a[1] + a[4] * .72 + r * .55, a[2] + rng.uniform(-.2, .2) * a[3], r, r * rng.uniform(.7, 1.), r * .95, rng.uniform(0, 60), 1))
    rows = [[round(q[0], 1), round(q[2], 1), round(q[3], 2), round(q[4], 2), round(q[5], 2), round(q[6], 1), *([round(q[1] - float(G.at(q[0], q[2])), 2)] if len(q) > 7 else [])] for q in out]
    f = Path(geo.ROOT, 'src/landmarks/khajaguda-rocks/rocks.ts'); f.parent.mkdir(exist_ok=True)
    f.write_text('// Written by pipeline/manikonda/rocks.py: x, z, half sizes along x, up and z, seed, and how high it lies above the ground where it rests on others.\nexport type Rock = readonly [x: number, z: number, rx: number, ry: number, rz: number, seed: number, lift?: number]\nexport const ROCKS: readonly Rock[] = [\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + ',\n]\n')
    a = np.array([r[2] for r in rows]); print(len(rows), 'boulders, radius median', np.median(a), 'largest', a.max(), '; over 3 m:', int((a > 3).sum()))

if __name__ == '__main__': main()
