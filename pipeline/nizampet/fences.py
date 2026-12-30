"""Fences of corrugated sheet and chain-link beside Pragathi Nagar Road from the arch to the causeway of Amber Cheruvu -> src/landmarks/pragathi-nagar/plan.json and data/dossier/clear/pragathi-nagar.json.   python pipeline/nizampet/fences.py
Run it after a bake that changed the roads, then `bake from streets`. Seen on Mapillary (CC BY-SA 4.0, looked at only), 12 April 2026: 1426899985383352 and 1868400507171518 (sheets east of the road south of the arch, chain-link west of it),
1663843684747899, 1618021216127444, 925413630335740 (chain-link east of the road, the sheets again in between). HYDRAA set up 1.5 km of fence along the road through the lake in early 2026 (newsmeter.in, 11 February 2026), so it runs over the whole causeway on both sides. guess: where each kind begins to 5 m, 2.4 m from the lane to the fence, the gaps at drives and houses."""
import json
from pathlib import Path
import numpy as np
import shapely
from shapely import LineString, Point, Polygon, box
from shapely.ops import linemerge
ROOT = Path(__file__).resolve().parents[2]; W = ROOT / 'data/build/world/areas/nizampet'; OUT = 2.4
E = [e for e in json.loads((W / 'roads.json').read_text())['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1]; ln = [LineString(np.array(e['pts'])[:, [0, 2]]) for e in E]
MAIN = [i for i, e in enumerate(E) if e['name'] == 'Pragathi Nagar Road' and e['oneway'] and 1380 < ln[i].centroid.x < 1540 and -8480 < ln[i].centroid.y < -7880]
other = shapely.union_all([ln[i].buffer(e['w'] / 2 + .9, cap_style='flat') for i, e in enumerate(E) if i not in MAIN]); own = shapely.union_all([ln[i].buffer(E[i]['w'] / 2 + 1.6) for i in MAIN])
house = shapely.union_all([Polygon(b['p']).buffer(.5) for b in json.loads((W / 'buildings/all.json').read_text())])
# z from, z to, side (1 east), kind, height
ROWS = [(-8287, -8238, 1, 'sheet', 2.7), (-8232, -8186, 1, 'chain', 2.6), (-8184, -8160, 1, 'sheet', 2.4), (-8158, -7830, 1, 'chain', 2.6), (-8287, -7830, -1, 'chain', 2.4), (-8470, -8392, -1, 'chain', 1.5)]
F = []
def merged(l): u = shapely.union_all(l); return linemerge(u) if u.geom_type == 'MultiLineString' else u
for z0, z1, side, kind, high in ROWS:
    lines, off = [], []
    for i in MAIN:      # keep left: the lanes that lead north lie west; the outer side is the left one of the direction of travel
        north = ln[i].coords[0][1] > ln[i].coords[-1][1]
        if north == (side < 0): lines.append(ln[i])
    for l in lines:
        if l.coords[0][1] > l.coords[-1][1]: l = l.reverse()      # from north to south, so that in x and z east is on the right hand
        off.append(l.offset_curve(-(3.6 + OUT) * side).intersection(box(1300, z0, 1700, z1)).difference(shapely.union_all([other, own, house])))
    for g in shapely.get_parts(merged(off)):
        if g.length < 5: continue
        g = g.simplify(.12); F.append({'kind': kind, 'high': high, 'side': side, 'line': [[round(float(a), 2) for a in p] for p in g.coords]})
F.sort(key=lambda f: (f['side'], f['line'][0][1])); print(len(F), 'fences', {k: round(sum(LineString(f['line']).length for f in F if f['kind'] == k)) for k in ('sheet', 'chain')}, 'm')
for f in F: print(f['kind'], f['side'], f['line'][0], f['line'][-1])
(ROOT / 'src/landmarks/pragathi-nagar/plan.json').write_text(json.dumps({'_': 'Written by pipeline/nizampet/fences.py', 'fences': F}))
def ring(g): return [[round(float(a), 1) for a in p] for p in g.exterior.coords]
def rect(x, z, w, d, turn=0): return shapely.affinity.rotate(box(x - w / 2, z - d / 2, x + w / 2, z + d / 2), turn, origin=(x, z))
strips = [ring(LineString(f['line']).buffer(.8, cap_style='flat', join_style='mitre')) for f in F]
SPOTS = {'statue': rect(1413.5, -9162.2, 4.8, 17), 'elephant': rect(1413.8, -9182, 5, 11), 'corner': rect(1411.3, -8917, 5.4, 13), 'kiosk': rect(1411.3, -8938.4, 5.4, 16.4), 'shrine': rect(1408.1, -8678, 5.6, 9), 'column': rect(1408.2, -8706, 3, 3),
         'arch west': rect(1496.6, -8295, 5.2, 4, 0), 'arch east': rect(1516.4, -8295, 5.2, 4, 0), 'arch middle': rect(1506.4, -8295, 2, 7)}
R = [ring(g) for g in SPOTS.values()] + strips
(ROOT / 'data/dossier/clear/pragathi-nagar.json').write_text(json.dumps({'id': 'pragathi-nagar', 'why': 'the statue, the elephants, the small house and the shrine in the garden of the divider, the feet of the arch, and the fences beside the lake', 'source': 'pipeline/nizampet/fences.py', 'plants': R, 'props': R}))
