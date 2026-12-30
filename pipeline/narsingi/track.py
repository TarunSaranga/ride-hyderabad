"""The covered cycle track beside the Outer Ring Road ("Healthway"): its line in pieces for src/landmarks/healthway.

    HYD_AREA=narsingi python pipeline/narsingi/track.py        after the bake step `level` -> src/landmarks/healthway/line.ts, data/dossier/clear/healthway.json

Line and roofed stretches: OpenStreetMap (`covered=yes`), as the baked roads have them. A roofed stretch is cut into bays of about 10 m, one pair of posts each (counted on KartaView drive 10069929,
photographs 142 to 168: about ten bays to 100 m of road). The high side of the roof is the one at the service road (same photographs)."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
from shapely import LineString, Point
from shapely.ops import linemerge, substring

LONG, BAY = 118., 10.

def main():
    E = [e for e in load('level')['edges'] if not e.get('given')]; box = shapely.box(PX0, PZ0, PX1, PZ1)
    L = linemerge([LineString(e['p']) for e in E if e['name'] == 'Healthway' and not e['bridge']]); L = list(getattr(L, 'geoms', [L]))
    roof = shapely.union_all([LineString(way_xz(e)).buffer(1.2, cap_style='flat') for e in load_osm('roads') if e['tags'].get('name') == 'Healthway' and e['tags'].get('covered') == 'yes'])
    roads = shapely.union_all([LineString(e['p']) for e in E if e['name'] == 'ORR Service Road']); cross = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2 + 1.2) for e in E if e['cls'] != 'foot'])
    out, keep = [], []
    for l in L:
        l = shapely.intersection(l, box)
        for g in getattr(l, 'geoms', [l]):
            for covered, part in ((1, g.intersection(roof)), (0, g.difference(roof))):
                part = part.difference(cross) if covered else part
                for q in getattr(part, 'geoms', [part]):
                    if q.geom_type != 'LineString' or q.length < 4: continue
                    n = max(1, round(q.length / LONG))
                    for k in range(n):
                        a, b = q.length * k / n, q.length * (k + 1) / n; m = max(1, round((b - a) / (BAY if covered else 6.))); p = [q.interpolate(a + (b - a) * i / m) for i in range(m + 1)]
                        mid = q.interpolate((a + b) / 2); t = q.interpolate((a + b) / 2 + .5); u = np.array([t.x - mid.x, t.y - mid.y]); r = shapely.shortest_line(mid, roads).coords[1]; v = np.array(r) - [mid.x, mid.y]
                        out.append(dict(roof=covered, side=1 if u[0] * v[1] - u[1] * v[0] > 0 else -1, p=[[round(c.x, 1), round(c.y, 1)] for c in p]))
                    if covered: keep.append(q.buffer(4.6, cap_style='flat'))
    out.sort(key=lambda o: (-o['roof'], o['p'][0][1])); f = Path(ROOT, 'src/landmarks/healthway'); f.mkdir(exist_ok=True)
    (f / 'line.ts').write_text('// Made by pipeline/narsingi/track.py from OpenStreetMap (ODbL). `roof`: under the solar roof; `side`: 1 when the service road lies to the right of the direction of the points; `p`: x, z of every pair of posts.\n'
        'export interface Piece { roof: number; side: number; p: number[][] }\nexport const PIECES: Piece[] = [\n' + ',\n'.join(f"  {{ roof: {o['roof']}, side: {o['side']}, p: {json.dumps(o['p'], separators=(',', ':'))} }}" for o in out) + '\n]\n')
    g = shapely.union_all(keep); rings = [[[round(x, 1), round(z, 1)] for x, z in q.simplify(.4).exterior.coords] for q in getattr(g, 'geoms', [g])]
    Path(ROOT, 'data/dossier/clear/healthway.json').write_text(json.dumps(dict(plants=rings, props=rings)) + '\n'); print(len(out), 'pieces,', sum(o['roof'] for o in out), 'with a roof,', round(sum(LineString(o['p']).length for o in out if o['roof'])), 'm of roof; sides', [o['side'] for o in out if o['roof']])

if __name__ == '__main__': main()
