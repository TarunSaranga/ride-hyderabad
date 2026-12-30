"""Ground on which nothing stands or grows, for the petrol stations and water tanks of this section and for the Gandhi statue.
    data/.venv/bin/python pipeline/nizampet/clear.py      -> data/dossier/clear/{petrol-stations-nizampet,nizampet-tanks}.json, then bake from streets"""
import json, re
from pathlib import Path
import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
ROOT = Path(__file__).resolve().parents[2]
def square(at, turn, u0, v0, u1, v1):
    a = np.radians(turn); return Polygon([(at[0] + u * np.cos(a) - v * np.sin(a), at[1] + u * np.sin(a) + v * np.cos(a)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])
def write(id, rings, why, source):
    r = [[[round(x, 1), round(z, 1)] for x, z in p.exterior.coords[:-1]] for g in [unary_union(rings).simplify(.2)] for p in getattr(g, 'geoms', [g])]
    (ROOT / f'data/dossier/clear/{id}.json').write_text(json.dumps(dict(id=id, why=why, source=source, plants=r, props=r)) + '\n'); print(id, len(r), 'rings')
A = {a['id']: a['box'] for a in json.loads((ROOT / 'src/core/areas.json').read_text())['areas']}['nizampet']; P = []
for l in (ROOT / 'src/landmarks/petrol-stations/stations.ts').read_text().splitlines():
    m = re.search(r"\{ id: '[\w-]+', brand: '\w+', x: ([-\d.]+), z: ([-\d.]+), f: ([\d.]+), L: ([\d.]+), W: ([\d.]+)", l)
    if not m: continue
    x, z, f, L, W = map(float, m.groups())
    if not (A[0] <= x < A[2] and A[1] <= z < A[3]): continue
    P.append(square((x, z), f, -L / 2 - 1.5, -W / 2 - 1.5, L / 2 + 1.5, W / 2 + 1.5))
    for k in ('board', 'air'):
        q = re.search(k + r': \[([-\d.]+), ([-\d.]+)\]', l)
        if q: P.append(Point(float(q[1]), float(q[2])).buffer(1.6, 2))
write('petrol-stations-nizampet', P, 'canopies, pumps, price boards and air points of the three stations in this section', 'src/landmarks/petrol-stations/stations.ts')
T = [(float(a), float(b), float(d)) for a, b, d in re.findall(r"at: \[([-\d.]+), ([-\d.]+)\], d: ([\d.]+)", (ROOT / 'src/landmarks/nizampet-tanks/index.ts').read_text())]
write('nizampet-tanks', [Point(x, z).buffer(d / 2 + 1, 4) for x, z, d in T], 'the feet of the tanks', 'src/landmarks/nizampet-tanks/index.ts')
write('yellammabanda-gandhi', [square((2536.1, -8041.2), 157, -1.2, -1.6, 1.2, 1.6)], 'the statue in the divider', 'src/landmarks/pragathi-nagar/index.ts')
