"""The footpaths of the citadel for src/landmarks/golconda-fort: walls that a path of OpenStreetMap crosses get a doorway there.
    data/.venv/bin/python pipeline/golconda/paths.py      -> src/landmarks/golconda-fort/paths.ts"""
import os, sys, json; os.environ['HYD_AREA'] = 'golconda'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import geo
from shapely.geometry import LineString, box
B = box(1670, 5770, 2150, 6300); TOP = {1446914332, 1446914333, 1446914334, 1446914335, 1446914336, 1446914337, 1446914338, 1446914339, 1446914340, 1446914341}      # the walk on top of the barbican
out = []
for e in json.load(open(f'{geo.RAW}/osm_roads.json'))['elements']:
    if 'geometry' not in e or e['id'] in TOP or e['tags'].get('highway') not in ('footway', 'steps', 'path', 'pedestrian', 'service'): continue
    g = LineString([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']]).intersection(B)
    out += [[[round(x, 1), round(z, 1)] for x, z in p.coords] for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and not p.is_empty]
open('src/landmarks/golconda-fort/paths.ts', 'w').write('// Written by pipeline/golconda/paths.py from OpenStreetMap (ODbL): the footpaths of the citadel.\nexport const PATHS: [number, number][][] = [\n' + ',\n'.join('  ' + json.dumps(p, separators=(',', ':')) for p in out) + '\n]\n'); print(len(out))
