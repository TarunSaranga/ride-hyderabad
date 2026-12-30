"""Solar panels on the roofs of the ocean information institute (INCOIS), as OpenStreetMap draws them -> src/landmarks/incois/plan.json.   python pipeline/nizampet/solar.py      (after a bake that changed the houses)
guess: rows 2.4 m apart, 1.7 m deep, tilted by 17 degrees to the south, as usual at this latitude; a field that lies beside every house stands on the ground."""
import json, os, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'pipeline')); os.environ['HYD_AREA'] = 'nizampet'
import shapely
from shapely import LineString, Polygon
import geo
B = [(Polygon(b['p']).buffer(0), b) for b in json.loads((ROOT / 'data/build/world/areas/nizampet/buildings/all.json').read_text())]; out = []
for w in geo.load_osm('lines'):
    if (w.get('tags') or {}).get('generator:source') != 'solar' or w['type'] != 'way': continue
    p = Polygon(geo.way_xz(w)); on = max(((q.intersection(p).area, b) for q, b in B if q.intersects(p)), key=lambda t: t[0], default=(0, None)); roof = round(on[1]['y'] + on[1]['h'], 2) if on[0] > .5 * p.area else None
    x0, z0, x1, z1 = p.bounds; rows = []; z = z0 + 1
    while z < z1 - .8:      # a row runs from west to east, over the part of the field that is deep enough for it
        for g in shapely.get_parts(LineString([(x0 - 1, z), (x1 + 1, z)]).intersection(p.buffer(-.2)).intersection(shapely.affinity.translate(p.buffer(-.2), 0, -.8))):
            if g.length > 2: rows.append([round(float(v), 1) for v in (g.bounds[0], g.bounds[2], z)])
        z += 2.4
    out.append({'way': w['id'], 'roof': roof, 'rows': rows}); print(w['id'], on[1] and on[1]['id'], roof, len(rows), 'rows')
(ROOT / 'src/landmarks/incois/plan.json').write_text(json.dumps({'_': 'Written by pipeline/nizampet/solar.py', 'fields': out}))
