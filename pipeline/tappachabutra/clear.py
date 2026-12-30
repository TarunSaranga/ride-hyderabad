"""Ground on which nothing stands or grows, for the models of this section: Toli Masjid with its terrace and steps, the Maisamma Temple with its awning, and the forecourts of the petrol stations.
    data/.venv/bin/python pipeline/tappachabutra/clear.py      -> data/dossier/clear/{toli-masjid,maisamma-temple,petrol-stations-tappachabutra}.json, then bake from streets"""
import json, re, sys
from pathlib import Path
import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
ROOT = Path(__file__).resolve().parents[2]

def square(at, turn, u0, v0, u1, v1):
    a = np.radians(turn); return Polygon([(at[0] + u * np.cos(a) - v * np.sin(a), at[1] + u * np.sin(a) + v * np.cos(a)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])

def write(id, plants, props, why, source):
    ring = lambda q: [[[round(x, 1), round(z, 1)] for x, z in p.exterior.coords[:-1]] for g in [unary_union(q).simplify(.2)] for p in getattr(g, 'geoms', [g])]
    (ROOT / f'data/dossier/clear/{id}.json').write_text(json.dumps(dict(id=id, why=why, source=source, plants=ring(plants), props=ring(props)), indent=1) + '\n'); print(id, len(plants), 'rings')

T = (5944.8, 7006.5)      # as in src/landmarks/toli-masjid/index.ts, turned by 93.5 degrees: the terrace and the steps on its north, south and east side
t = [square(T, 93.5, -14.5, -15, 15.5, 27)]
write('toli-masjid', t, t, 'the hall, the terrace with tank and grave, the steps', 'src/landmarks/toli-masjid/index.ts')
M = (6442.2, 6995.4)      # as in src/landmarks/maisamma-temple/index.ts
m = [square(M, 8.5, -9, -7.5, 9, 8.5)]
write('maisamma-temple', m, m, 'the hall, its plinth, awning and the two columns', 'src/landmarks/maisamma-temple/index.ts')
A = {(a['id']): a['box'] for a in json.loads((ROOT / 'src/core/areas.json').read_text())['areas']}['tappachabutra']; P = []
for l in (ROOT / 'src/landmarks/petrol-stations/stations.ts').read_text().splitlines():
    m = re.search(r"\{ id: '\w+', brand: '\w+', x: ([-\d.]+), z: ([-\d.]+), f: ([\d.]+), L: ([\d.]+), W: ([\d.]+)", l)
    if not m: continue
    x, z, f, L, W = map(float, m.groups())
    if not (A[0] <= x < A[2] and A[1] <= z < A[3]): continue
    P.append(Point(x, z).buffer(.1).union(square((x, z), f, -L / 2 - 1, -W / 2 - 1, L / 2 + 1, W / 2 + 1)))
    for k in ('board', 'air'):
        q = re.search(k + r': \[([-\d.]+), ([-\d.]+)\]', l)
        if q: P.append(Point(float(q[1]), float(q[2])).buffer(1.6, 2))
    q = re.search(r'office: \{ u: ([-\d.]+), v: ([-\d.]+), w: ([\d.]+), d: ([\d.]+)', l)
    if q: u, v, w, d = map(float, q.groups()); P.append(square((x, z), f, u - w / 2 - .5, v - d / 2 - .5, u + w / 2 + .5, v + d / 2 + .5))
write('petrol-stations-tappachabutra', P, P, 'canopies, pumps, offices, price boards and air points of the stations in this section', 'src/landmarks/petrol-stations/stations.ts')
