"""Street furniture and plants of a new section, by the rules of town.py.   HYD_AREA=<id> python pipeline/section/streets.py

What was seen on the spot goes into pipeline/<area>/streets.json, all optional: "names" {road: [Telugu, English]} for the street signs, "places" [[Telugu, English, x, z]] (a road without
a name gets the nearest one within a kilometre), "seen" [[kind, x, z, room in metres]], "trees" [[kind, x, z, size]], "rows" [[kind, [x, z], [x, z], step, size]],
"bare" [[[x, z], ...]] ground where no tree or bush stands but those of "trees" and "rows".
What a landmark keeps free stands in data/dossier/clear/<landmark>.json: rings "plants" and "props" (nothing grows or stands there), "paved" (no grass either)."""
import json, os, sys, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import LineString, Polygon
from geo import AREA, ROOT, TX0, TX1, TZ0, TZ1, Clock, load_osm, way_xz
from town import Town, pillars, sample
from section import edges

f = Path(ROOT, 'pipeline', AREA, 'streets.json'); KNOWN = json.loads(f.read_text()) if f.exists() else {}

def name_of(t):
    N, P = KNOWN.get('names', {}), KNOWN.get('places', [])
    def f(e, x, z):
        if e['name'] in N: return t.board(*N[e['name']])
        near = min(P, key=lambda p: (p[2] - x) ** 2 + (p[3] - z) ** 2, default=None); return t.board(*near[:2]) if near and (near[2] - x) ** 2 + (near[3] - z) ** 2 < 1e6 else None
    return f

def kept(key):
    """Rings of the landmarks of this area."""
    R = [r for f in sorted(Path(ROOT, 'data/dossier/clear').glob('*.json')) for r in json.loads(f.read_text()).get(key, [])]
    return [r for r in R if any(TX0 <= x < TX1 and TZ0 <= z < TZ1 for x, z in r)]

def main():
    c = Clock(); t = Town(zlib.crc32(AREA.encode()) % 10 ** 6, pillars(AREA)); c('ground, roads, houses, pillars')
    for w in load_osm('lines'):      # yards of schools, temples and hospitals stay as they are mapped; only what was seen stands there
        g, q = w.get('geometry') or [], w.get('tags', {})
        if w['type'] == 'way' and len(g) > 3 and q.get('amenity') in ('school', 'college', 'place_of_worship', 'hospital', 'grave_yard'): p = Polygon(way_xz(w)).buffer(0); p.is_empty or t.clear.append(p)
    yards = len(t.clear)
    for w in load_osm('lines') + load_osm('roads') + load_osm('land'):      # nothing stands on a railway's bank or on its platforms
        g, q = w.get('geometry') or [], w.get('tags', {})
        if w['type'] == 'way' and len(g) > 1 and q.get('railway') in ('rail', 'light_rail') and q.get('tunnel') != 'yes': t.clear.append(LineString(way_xz(w)).buffer(6.5))
        if w['type'] == 'way' and len(g) > 3 and q.get('railway') == 'platform': t.clear.append(Polygon(way_xz(w)).buffer(1.5))
    t.clear += [Polygon(way_xz(w)).buffer(-4) for w in load_osm('land') if w['type'] == 'way' and w.get('tags', {}).get('natural') == 'water' and len(w.get('geometry') or []) > 3]      # no trees in the bed of a lake, also where it is dry today
    weeds, paved = kept('plants'), kept('paved'); t.clear += [Polygon(r).buffer(0) for r in weeds + paved + kept('props')]
    t.bare += t.clear[yards:]      # in the yards the trees of the height map stand, on these grounds not even those
    for kind, x, z, r in KNOWN.get('seen', []): t.seen(kind, x, z, r)
    t.transit(); edges.poles(t); t.streets(name_of(t)); t.write_props(); c('furniture')
    bare = [Polygon(p) for p in KNOWN.get('bare', [])]; t.clear += bare; t.bare += bare
    for k, x, z, s in KNOWN.get('trees', []): t.plant(k, x, z, s, hand=True) or print('   no room for the', k, x, z)
    for k, a, b, step, s in KNOWN.get('rows', []):
        l = LineString([a, b])
        for d in np.arange(1, l.length, step): low = k in ('hedge', 'ixora', 'duranta'); x, z, h = sample(l, d, 0 if low else t.rng.uniform(-.8, .8)); t.plant(k, x, z, s * (t.rng.uniform(.95, 1.05) if low else t.rng.uniform(.85, 1.15)), h if low else None, hand=True)      # clipped hedges stand in line
    t.crowns(); edges.bushes(t); t.shores(); t.wild(20261213); t.write_plants(weeds + paved, len(weeds)); c('plants')

if __name__ == '__main__': main()
