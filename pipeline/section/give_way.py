"""Houses that the sections next door built inside this one, up to 40 m past their border so that the last street had both its sides, know nothing of this section's lanes: here they are cut back
to the edge of the road, by the same rule as the section's own houses.   HYD_AREA=<id> python pipeline/section/give_way.py      -> buildings/all.json of the neighbours

Metro stations that a neighbour took for houses (stations.py) go as well.

`make.py publish` runs it. It may run again at any time; what is cut already stays as it is."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Polygon, box
import buildings_lib as lib
import geo
from section.stations import station

PUB = Path(geo.ROOT, 'public/world'); BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
LEAST = .1      # square metres on the road from which on a house is cut


def lanes():
    """The ground that this section's roads need, with a kerb's width beside it (`corridors` in buildings.py)."""
    E = json.loads((PUB / 'areas' / geo.AREA / 'roads.json').read_text())['edges']
    return shapely.STRtree([LineString([(q[0], q[2]) for q in e['pts']]).buffer(e['w'] / 2 + (.82 if e['cls'] in ('primary', 'trunk') else .43), quad_segs=3) for e in E if e['cls'] != 'foot' and len(e['pts']) > 1 and not e.get('tunnel') and not e.get('bridge')])


def main():
    T = lanes()
    for a in geo.AREAS['areas']:
        f = (PUB if a['id'] == 'hitec' else PUB / 'areas' / a['id']) / 'buildings/all.json'
        if a['id'] == geo.AREA or not f.exists() or not box(*geo.borders(a)).intersects(BOX.buffer(80)): continue
        L = json.loads(f.read_text()); out, cut, gone = [], 0, 0
        for b in L:
            p = Polygon(b['p'])
            if station(p) and b.get('lm') != 'metro-stations': gone += 1; continue
            near = T.query(p, predicate='intersects') if BOX.buffer(12).contains(p.representative_point()) else []
            road = shapely.union_all(T.geometries[near]) if len(near) else None
            if road is None or p.intersection(road.buffer(-.25)).area < LEAST: out.append(b); continue
            q = max(lib.polys(p.difference(road)), key=lambda q: q.area, default=None); q = q and lib.tidy(q, .18); q = q and lib.on_grid(q)
            if not q or not q.is_valid or q.area < 15 or q.area < 30 and lib.width(q) < 2.75: gone += 1; continue
            q = shapely.geometry.polygon.orient(Polygon(q.exterior), 1. if p.exterior.is_ccw else -1.); cut += 1
            b = dict(b, p=[[round(float(v), 1) for v in c] for c in q.exterior.coords[:-1]])
            if b.get('holes'): b['holes'] = [h for h in b['holes'] if q.contains(Polygon(h))]
            if 'holes' in b and not b['holes']: del b['holes']
            out.append(b)
        if cut or gone: f.write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False)); print(f"{a['id']}: {cut} houses cut back from the lanes, {gone} left out")
    print('done')


if __name__ == '__main__': main()
