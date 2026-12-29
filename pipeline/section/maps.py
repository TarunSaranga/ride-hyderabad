"""What the map screen shows of a new section.   HYD_AREA=<id> python pipeline/section/maps.py

Its places stand in pipeline/<area>/places.json: {"places": [{"id", "name", "te", "kind", "x", "z", "r", "src"}], "areas": [{"name", "te", "x", "z"}], "streets": {English name: Telugu name}}.
Kinds: junction, bridge, metro, bus, hospital, temple, church, mosque, lake, school, park, ... as in the other areas' map.json; src says where the place is from (OpenStreetMap's number, or how it was seen)."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import LineString, Polygon
import geo, outlines

def main():
    f = Path(geo.ROOT, 'pipeline', geo.AREA, 'places.json'); K = json.loads(f.read_text()) if f.exists() else {}; level = geo.load('level'); flat = lambda l, d=1: np.round(np.asarray(l.simplify(d).coords), 1).ravel().tolist()
    inside = lambda p: geo.PX0 < p.centroid.x < geo.PX1 and geo.PZ0 < p.centroid.y < geo.PZ1
    parks = [Polygon(geo.way_xz(e)).buffer(0) for e in geo.load_osm('land') if e['type'] == 'way' and len(e.get('geometry') or []) > 3 and e.get('tags', {}).get('leisure') in ('park', 'garden')]
    data = dict(places=K.get('places', []), areas=[dict(pull=0, **a) for a in K.get('areas', [])], water=[flat(p.exterior) for w in level['water'] for p in getattr(w['poly'], 'geoms', [w['poly']]) if not p.is_empty and inside(p)],
                parks=[flat(p.exterior) for p in parks if p.geom_type == 'Polygon' and inside(p)], metro=[flat(LineString(d['p'])) for d in level['decks'] if d['kind'] == 'metro' and not d.get('given')], streets=K.get('streets', {}))
    Path(geo.WORLD, 'map.json').write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False)); print(len(data['places']), 'places,', len(data['parks']), 'parks,', len(data['water']), 'waters,', outlines.write(), 'outlines')

if __name__ == '__main__': main()
