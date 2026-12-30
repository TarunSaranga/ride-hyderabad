"""The wall round KBR Park, from OpenStreetMap's outline of the park and the roads round it.

    HYD_AREA=jubilee-hills HYD_WORLD=data/build/world python pipeline/jubilee-hills/park.py      after the bake's `streets`
        -> src/landmarks/kbr-park/fence.json     the line of the wall in world metres, a corner at each bend, and which stretches carry a hedge
        -> data/dossier/clear/kbr-park.json      a strip of 1.4 m along it without trees
        -> pipeline/jubilee-hills/edges.json     a footpath of 2.2 m on the park's side of every road beside it

The map draws the park's edge up to 5 m into Road No. 10. On photos of all four sides (Mapillary MMr2uHajQhSrkw0MXIdE9w, DFqlp3dBT2-FX5f5FGpeDg, nz9fulh22jo10qxc5ssiqg, KartaView 2447286) the wall stands behind a tiled
footpath, so it is kept 2.7 m off the tarmac. guess: the single metres."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np, shapely
from shapely import LineString, Point, Polygon
from shapely.ops import unary_union
from geo import *
OFF = 2.7
E = json.load(open(f'{ROOT}/data/build/world/areas/{AREA}/roads.json'))['edges']; K = next(Polygon(way_xz(e)) for e in load_osm('land') if e['id'] == 28268610)
ln = [LineString([(p[0], p[-1]) for p in e['pts']]) for e in E]; near = [i for i, l in enumerate(ln) if l.distance(K.exterior) < 45 and E[i]['cls'] in ('primary', 'secondary', 'tertiary', 'secondary_link', 'primary_link', 'residential')]
road = unary_union([ln[i].buffer(E[i]['w'] / 2 + OFF, cap_style='flat', join_style='round') for i in near]).buffer(6).buffer(-6)
p = max(shapely.get_parts(K.difference(road)), key=lambda g: g.area).buffer(-4).buffer(8, join_style='round').buffer(-4).simplify(.35); ring = np.array(p.exterior.coords); print('wall', round(p.exterior.length), 'm, corners', len(ring), 'park', round(p.area), 'of', round(K.area), 'm2')
json.dump({'_': 'pipeline/jubilee-hills/park.py', 'ring': [[round(float(a), 1), round(float(b), 1)] for a, b in ring[:-1]]}, open(f'{ROOT}/src/landmarks/kbr-park/fence.json', 'w'))
parts = [shapely.LineString(ring[i:i + 9]).buffer(.7, cap_style='square', quad_segs=1) for i in range(0, len(ring) - 1, 8)]
json.dump({'id': 'kbr-park', 'why': 'the wall round the park', 'source': 'pipeline/jubilee-hills/park.py', 'plants': [[[round(float(a), 1), round(float(b), 1)] for a, b in q.exterior.coords[:-1]] for q in parts]}, open(f'{ROOT}/data/dossier/clear/kbr-park.json', 'w'))
# footpath on the park's side
F = f'{ROOT}/pipeline/{AREA}/edges.json'; J = json.load(open(F)) if os.path.exists(F) else {}; J['seen'] = [q for q in J.get('seen', []) if q.get('by') != 'park']
for i in near:
    l = ln[i]
    if l.length < 8 or E[i]['cls'] == 'residential': continue
    for a in range(0, max(1, int(l.length // 60)) ):
        n = max(1, int(l.length // 60)); q = shapely.ops.substring(l, l.length * a / n, l.length * (a + 1) / n); m = q.interpolate(.5, normalized=True); w = p.exterior.interpolate(p.exterior.project(m)); d = m.distance(w)
        if d > E[i]['w'] / 2 + 16 or any(j != i and LineString([m, w]).crosses(ln[j]) for j in near): continue
        u = np.subtract(q.interpolate(.52, normalized=True).coords[0], q.interpolate(.48, normalized=True).coords[0]); right = u[0] * (w.y - m.y) - u[1] * (w.x - m.x) > 0
        J['seen'].append({'line': [[round(x, 1), round(z, 1)] for x, z in q.coords], 'right' if right else 'left': 2.2, 'by': 'park'})
json.dump(J, open(F, 'w'), ensure_ascii=False); print('footpath beside the park on', len(J['seen']), 'pieces')
