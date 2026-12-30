"""Ground on which nothing stands or grows, for the models of this section: the fisheries building, the zoo's gate and roundabout, Mantra Mall, and the forecourts of the petrol stations.
    data/.venv/bin/python pipeline/attapur-zoo/clear.py      -> data/dossier/clear/{nfdb-fish,zoo-gate,mantra-mall,petrol-stations-attapur-zoo}.json, then bake from streets"""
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

N = (3996.3, 10653.6)      # as in src/landmarks/nfdb-fish/index.ts, turned by 104.5 degrees: the fish with its columns and tail, the gate house
n = [square(N, 104.5, -13, -30, 13, 32), Polygon([(4030, 10604), (4052, 10609), (4050, 10622), (4028, 10617)])]
write('nfdb-fish', n, n, 'the building, its columns, fin and tail, the gate house', 'src/landmarks/nfdb-fish/index.ts')
G, O = (7273.2, 9652.2), (7298.7, 9663.5)      # as in src/landmarks/zoo-gate/index.ts
g = [square(G, 101.5, -15, -4, 15, 28), Point(O).buffer(19.6), square(G, 101.5, -15, -9, 15, 0)]
FORE = Polygon([(7274, 9634), (7284, 9630), (7318, 9628), (7336, 9640), (7330, 9670), (7326, 9692), (7300, 9698), (7278, 9690), (7262, 9668)])      # the open ground before it, as on the photos
write('zoo-gate', [*g, FORE], g, 'the gate with its shed, the roundabout with hedges, terrace and tubes', 'src/landmarks/zoo-gate/index.ts')
M = [(4022.7, 9325.3), (4010.9, 9334.2), (3994.2, 9318.3), (3980.1, 9328), (4004.5, 9365.1), (4021.7, 9385.2), (4045.8, 9363.3), (4032.9, 9342)]
write('mantra-mall', [Polygon(M).buffer(1.5)], [Polygon(M).buffer(1.5)], 'the mall', 'src/landmarks/mantra-mall/index.ts')
H = [(4365.5, 10656), (4386, 10703.5), (4411, 10696), (4420, 10672), (4415, 10653), (4402, 10643.5)]      # as in src/landmarks/palace-hall/index.ts, with the yard inside its fence
h = [Polygon(H).buffer(1), Polygon([(4371.5, 10669), (4385.5, 10703), (4376.5, 10707), (4362.5, 10673)])]
write('palace-hall', h, h, 'the hall and the yard inside its fence', 'src/landmarks/palace-hall/index.ts')
A = {(a['id']): a['box'] for a in json.loads((ROOT / 'src/core/areas.json').read_text())['areas']}['attapur-zoo']; P = []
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
write('petrol-stations-attapur-zoo', P, P, 'canopies, pumps, offices, price boards and air points of the stations in this section', 'src/landmarks/petrol-stations/stations.ts')
