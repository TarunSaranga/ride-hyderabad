"""Rocks, dam and fence at Ameenpur's lakes for src/landmarks/ameenpur-lake.   HYD_AREA=ameenpur HYD_WORLD=data/build/world python pipeline/ameenpur/rocks.py      -> shore.ts, data/dossier/clear/ameenpur-lake.json

Known: the shape of the two low hills between the lake and the pond south of it (height maps), pale bare patches on them (Sentinel-2, 13 December 2026), "boulders and small hills" all round the lake
(The Federal, 2025). The line of the dam: DAM in facts.py. The fence along Bandam Kommu Lake: Mapillary, 11 February 2020.
guess: where each single rock lies, and its size; no open source shows them one by one. They keep clear of houses and of the track."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon, STRtree
from shapely.ops import substring
import geo
from ameenpur import facts

HILLS = [[(-5760, -8990), (-5740, -8925), (-5650, -8912), (-5580, -8915), (-5520, -8940), (-5470, -8990), (-5490, -9050), (-5560, -9075), (-5690, -9050), (-5745, -9040)], [(-5900, -8960), (-5790, -8965), (-5735, -8915), (-5712, -8880), (-5740, -8820), (-5860, -8810), (-5920, -8880)]]
EDGE = [(-5790, -9066), (-5740, -9070), (-5690, -9098), (-5600, -9128), (-5520, -9095), (-5470, -9040)]      # the shore below the northern hill
WALL = [[-5164.2, -8712.9], [-5161.8, -8715.1], [-5139.8, -8691.1], [-5142.2, -8688.9]]      # the wall at the end of HMT Swarnapuri: src/landmarks/ameenpur-lake/index.ts
MOST, GAP = 120, 2.      # metres from the edge of the road to the fence


def main():
    rng = np.random.default_rng(20261230); level = geo.load('level'); G = geo.Grid(level['h'] / 100); E = [e for e in level['edges'] if e['cls'] != 'foot']
    area = shapely.union_all([Polygon(h) for h in HILLS] + [LineString(EDGE).buffer(9)]); water = shapely.union_all([w['poly'] for w in level['water']])
    no = STRtree([p for b in json.loads(Path(geo.WORLD, 'buildings/all.json').read_text()) if (p := Polygon(b['p'])).dwithin(area, 20)] + [LineString(e['p']).buffer(e['w'] / 2 + 1.6) for e in E if LineString(e['p']).dwithin(area, 20)]); x0, z0, x1, z1 = area.bounds; out = []
    size = np.sort(np.exp(rng.normal(-.05, .55, 4000)).clip(.45, 3.1))[::-1][::4000 // MOST][:MOST]
    for r in size:
        best = None
        for _ in range(70):      # the best of many places: high on the hill, and touching others without lying in them
            x, z = rng.uniform(x0, x1), rng.uniform(z0, z1); p = Point(x, z)
            if not area.contains(p) or len(no.query(p, predicate='dwithin', distance=r * 1.3)) or water.contains(p) and water.boundary.distance(p) > 7: continue
            d = min((np.hypot(x - q[0], z - q[1]) - .84 * (r + q[2]) for q in out), default=30.)
            if d < 0: continue
            s = .8 * float(G.at(x, z)) - .16 * min(d, 30) + rng.uniform(0, 8)
            if best is None or s > best[0]: best = (s, x, z)
        if best: out.append((best[1], best[2], r, r * rng.uniform(.6, .95), r * rng.uniform(.75, 1.15), rng.uniform(0, 60)))
    road = LineString(np.concatenate([e['p'] for e in sorted((e for e in E if e['name'] == facts.MAIN and e['p'][:, 1].max() < -8000 and e['p'][:, 1].min() > -8600), key=lambda e: -e['p'][0][1])])); w = next(e['w'] for e in E if e['name'] == facts.MAIN and -8400 < e['p'][:, 1].mean() < -8200)
    line = road.offset_curve(w / 2 + GAP); line = line if line.centroid.x > road.centroid.x else road.offset_curve(-w / 2 - GAP)
    a, b = sorted(line.project(Point(q)) for q in ((-6883, -8168), (-6801, -8452))); fence = substring(line, a, b).segmentize(12)
    num = lambda P: '[' + ', '.join('[' + ', '.join(f'{v:g}' for v in q) + ']' for q in P) + ']'
    Path(geo.ROOT, 'src/landmarks/ameenpur-lake/shore.ts').write_text('// Written by pipeline/ameenpur/rocks.py. Dam: its crest from north to south, half its width. Rocks: x, z, half sizes along x, up and z, seed. Fence: its line.\n'
        f'export const DAM: readonly (readonly [number, number])[] = {num(facts.DAM)}\nexport const HALF = {facts.WIDE:g}\nexport type Rock = readonly [x: number, z: number, rx: number, ry: number, rz: number, seed: number]\n'
        f'export const FENCE: readonly (readonly [number, number])[] = {num(np.round(fence.coords, 1).tolist())}\nexport const ROCKS: readonly Rock[] = [\n' + ''.join('[' + ','.join(f'{v:.{k}f}' for v, k in zip(r, (1, 1, 2, 2, 2, 1))) + '],\n' for r in out) + ']\n')
    ring = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords[:-1]]
    Path(geo.ROOT, 'data/dossier/clear/ameenpur-lake.json').write_text(json.dumps({'id': 'ameenpur-lake', 'why': 'crest and stone face of the dam, rocks, fence, wall', 'source': 'pipeline/ameenpur/rocks.py',
        'plants': [WALL, ring(LineString(facts.DAM).buffer(facts.WIDE + .8).simplify(.3))],
        'props': [ring(LineString(facts.DAM).buffer(facts.WIDE + .8).simplify(.3)), ring(fence.buffer(.8).simplify(.2)), WALL] + [ring(Point(r[0], r[1]).buffer(r[2] + .3, quad_segs=2)) for r in out if r[2] > .9]}, indent=1) + '\n')
    print(len(out), 'rocks;', round(LineString(facts.DAM).length), 'm of dam;', round(fence.length), 'm of fence, road', w, 'm wide')


if __name__ == '__main__': main()
