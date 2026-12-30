"""Walls and fences along Gandipet Road that the common kinds of edges.py do not have, laid along the kerbs of this section's road.
    data/.venv/bin/python pipeline/neknampur/walls.py      -> src/landmarks/gandipet-road/lines.json      (after `make.py neknampur bake`)
Seen on photos of 13 June 2020, one every 45 m on each side (Mapillary, CC BY-SA 4.0, looked at only); ends good to 10 m. The army land is drawn as anybody sees it from the road: a plain wall, no gates or signs."""
import os, sys, json, pickle; os.environ['HYD_AREA'] = 'neknampur'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np, geo
G = pickle.load(open(f'{geo.ROOT}/data/build/neknampur/graph.pkl', 'rb')); E = G['edges'] if isinstance(G, dict) else G; SIDES = {'N': [], 'S': []}
for e in E:
    if e['name'] == 'Gandipet Road' and e['oneway']: p = np.asarray(e['p']); SIDES['N' if p[-1][0] > p[0][0] else 'S'].append(p if p[-1][0] > p[0][0] else p[::-1])
def at(side, x, off):
    """The point `off` metres outside the kerb at `x`."""
    for q in SIDES[side]:
        if q[0][0] - .5 <= x <= q[-1][0] + .5:
            k = min(max(int(np.searchsorted(q[:, 0], x)) - 1, 0), len(q) - 2); d = q[k + 1] - q[k]; z = q[k][1] + (x - q[k][0]) * d[1] / max(d[0], 1e-6); d = d / np.hypot(*d); n = np.array([d[1], -d[0]]) * (1 if side == 'N' else -1); o = 3.95 + off
            return [round(float(x + n[0] * o), 2), round(float(z + n[1] * o), 2)]
W = [('red', 'N', 516, 640, 5.2), ('red', 'N', 640, 766, 5.2), ('red', 'S', 599, 655, 5.2), ('stone', 'S', -690, -640, 1.4),
     ('posts', 'S', -1640, -1465, 4.6), ('posts', 'S', -1465, -1290, 4.6), ('bent', 'S', -1290, -1115, 4.8), ('bent', 'S', -1115, -942, 4.8), ('posts', 'S', -780, -742, 4.6)]
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
ROADS = unary_union([LineString(np.asarray(e['p'])).buffer(e['w'] / 2 + .9, cap_style=2) for e in E if e['cls'] != 'foot' and len(e['p']) > 1 and e['name'] != 'Gandipet Road'])
P = []
for i, (k, s, a, b, o) in enumerate(W):      # a lane that goes in leaves a gap: `gaps` are the pieces of the line that are not drawn
    L = LineString([at(s, x, o) for x in np.linspace(a, b, max(2, int((b - a) / 9) + 1))]); hit = L.intersection(ROADS); cuts = [sorted((L.project(Point(g.coords[0])), L.project(Point(g.coords[-1])))) for g in getattr(hit, 'geoms', [hit]) if g.length > .3]
    ds = sorted({round(L.project(Point(c)), 2) for c in L.coords} | {round(v, 2) for c in cuts for v in c}); ds = [d for j, d in enumerate(ds) if not j or d - ds[j - 1] > .05 or any(abs(d - v) < .02 for c in cuts for v in c)]; q = [L.interpolate(d) for d in ds]
    P.append(dict(id=f"gandipet-road-{i}", kind=k, side=s, p=[[round(g.x, 2), round(g.y, 2)] for g in q], gaps=[j for j in range(len(ds) - 1) if any(c[0] - .03 < (ds[j] + ds[j + 1]) / 2 < c[1] + .03 for c in cuts)]))
json.dump({'_': 'made by pipeline/neknampur/walls.py', 'pieces': P}, open(f'{geo.ROOT}/src/landmarks/gandipet-road/lines.json', 'w'), separators=(',', ':')); print(len(P), 'pieces', [(len(q['p']), q['gaps']) for q in P])
