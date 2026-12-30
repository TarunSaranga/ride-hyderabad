"""Ground on which nothing stands or grows, for the models of this section: temple, theatre, gate of St. Theresa's, TIMS hospital, forecourts of the petrol stations.
    data/.venv/bin/python pipeline/sanathnagar/clear.py      -> data/dossier/clear/{balkampet-temple,sanathnagar-places,petrol-stations-sanathnagar}.json, then bake from streets"""
import json, re, sys
from pathlib import Path
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
ROOT = Path(__file__).resolve().parents[2]


def square(at, turn, u0, v0, u1, v1):
    a = np.radians(turn); return Polygon([(at[0] + u * np.cos(a) - v * np.sin(a), at[1] + u * np.sin(a) + v * np.cos(a)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])


def write(id, plants, props, why, source):
    ring = lambda q: [[[round(x, 1), round(z, 1)] for x, z in p.exterior.coords[:-1]] for g in [unary_union(q).simplify(.2)] for p in getattr(g, 'geoms', [g])]
    (ROOT / f'data/dossier/clear/{id}.json').write_text(json.dumps(dict(id=id, why=why, source=source, plants=ring(plants), props=ring(props)), indent=1) + '\n'); print(id, len(ring(plants)), 'rings')


# as in src/landmarks/balkampet-temple/index.ts: hall, prayer hall with the roofs before it, the seated figure, the stalls
t = [square((7008, -1030.7), 16.6, -15, -9.5, 15, 3.4), square((7027.7, -1054.2), -73, -10.5, -27, 10.5, 6.2), square((7029.3, -1037.6), -18, -3, -3, 3, 3)]
write('balkampet-temple', t, t, 'halls, sheet roofs over the queue, the seated figure and the stalls before the hall', 'src/landmarks/balkampet-temple/index.ts')
# as in src/landmarks/sanathnagar-places
yard = Polygon([(5480.9, -1721.7), (5472.5, -1740.7), (5497, -1753), (5508.5, -1732)]); fence = [LineString([(5507.2, -1733.2), (5500.6, -1745.4)]).buffer(1.2), LineString([(5500.2, -1746.2), (5496.9, -1752.2)]).buffer(1.5)]
T = (5699.2, -1464.5); tims = [box(5683.5, -960, 5798, -738), box(5642, -813, 5684, -738), box(5651, -878, 5680, -835), box(5806, -936, 5856, -903)]; mart = box(6535, -2076, 6573, -2022)
g = [yard, *fence, Polygon([(5429.1, -1721.2), (5437.3, -1703), (5482, -1720), (5472, -1742)]), square(T, 57, -15.5, -22, 5.5, 2.2), square((5917.5, -884), 90, -13, -2.5, 13, 2.5), mart, *tims]
g = [q for q in g if q.area > 5]
write('sanathnagar-places', g, g, "yard and fence of Gokul Theatre, hill and gate of St. Theresa's Hospital, the blocks of TIMS with the drives between them, its forecourt and gate, D Mart and its forecourt", 'src/landmarks/sanathnagar-places/index.ts, tims.ts')
A = {a['id']: a['box'] for a in json.loads((ROOT / 'src/core/areas.json').read_text())['areas']}['sanathnagar']; P = []
for l in (ROOT / 'src/landmarks/petrol-stations/stations.ts').read_text().splitlines():
    m = re.search(r"\{ id: '[\w-]+', brand: '\w+', x: ([-\d.]+), z: ([-\d.]+), f: ([\d.]+), L: ([\d.]+), W: ([\d.]+)", l)
    if not m: continue
    x, z, f, L, W = map(float, m.groups())
    if not (A[0] <= x < A[2] and A[1] <= z < A[3]): continue
    P.append(Point(x, z).buffer(.1).union(square((x, z), f, -L / 2 - 1, -W / 2 - 1, L / 2 + 1, W / 2 + 1)))
    for k in ('board', 'air'):
        q = re.search(k + r': \[([-\d.]+), ([-\d.]+)\]', l)
        if q: P.append(Point(float(q[1]), float(q[2])).buffer(1.6, 2))
    q = re.search(r'office: \{ u: ([-\d.]+), v: ([-\d.]+), w: ([\d.]+), d: ([\d.]+)', l)
    if q: u, v, w, d = map(float, q.groups()); P.append(square((x, z), f, u - w / 2 - .5, v - d / 2 - .5, u + w / 2 + .5, v + d / 2 + .5))
print(len(P), 'parts of petrol stations')
write('petrol-stations-sanathnagar', P, P, 'canopies, pumps, offices, price boards and air points of the stations in this section', 'src/landmarks/petrol-stations/stations.ts')
