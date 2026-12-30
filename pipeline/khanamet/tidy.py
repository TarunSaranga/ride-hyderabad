"""Sorts the buildings that pipeline/section/trace.py found in the height map of 2023. Run it right after trace.py, on a world that was baked without traced.json:

    HYD_AREA=khanamet HYD_WORLD=$PWD/data/build/world data/.venv/bin/python pipeline/khanamet/tidy.py

Left out: what stands in place of a building that is known better (measured by laser, with floors on the map, set by hand, or a landmark), the rim of a large building that the height map shows wider than
its outline, the tents of a fair on HITEX's yard, and what lies on a road.
Cut: the lanes; and in the crowded quarter north of the railway a closed block into houses of about 15 by 17 m, because the height map does not show where one house ends. guess: those houses' sizes."""
import json, math, os, sys
from pathlib import Path
os.environ.setdefault('HYD_AREA', 'khanamet'); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Polygon, box
from shapely.affinity import rotate
import buildings_lib as lib
from geo import WORLD

HERE = Path(__file__).parent; FAIR = box(-930, -3790, -520, -3440); CROWDED = box(-1290, -5310, -150, -4540)
read = lambda f: json.loads(Path(f).read_text())
largest = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)


def houses(p):
    r = np.array(p.minimum_rotated_rectangle.exterior.coords); a = math.degrees(math.atan2(*(r[1] - r[0])[::-1])); c = p.centroid; q = rotate(p, -a, origin=c); x0, z0, x1, z1 = q.bounds
    X, Z = (np.linspace(u, v, max(1, round((v - u) / s)) + 1) for u, v, s in ((x0, x1, 15), (z0, z1, 17))); out = []
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            k = q.intersection(box(X[i], Z[j], X[i + 1], Z[j + 1])); out += [g for g in getattr(k, 'geoms', [k]) if g.geom_type == 'Polygon' and g.area > 1]
    for g in sorted(out, key=lambda g: g.area):      # a sliver joins the house with which it shares the longest wall
        if g.area > 75 and lib.width(g) > 6 or len(out) < 2: continue
        out.remove(g); k = max(range(len(out)), key=lambda k: out[k].intersection(g).length); u = out[k].union(g)
        if u.geom_type == 'Polygon': out[k] = u
    return [rotate(Polygon(g.exterior), a, origin=c) for g in out]


def main():
    raw = read(HERE / 'traced.json'); head = raw.pop('_'); T = {k: Polygon(p) for k, p in raw.items()}
    if head.get('sorted'): sys.exit('already sorted: run trace.py first')
    rows = read(f'{WORLD}/buildings/all.json'); known = set(read(HERE / 'readings.json')['buildings']) | set(read(HERE / 'laser.json')); better = [Polygon(b['p']) for b in rows if b['id'].split('.')[0] in known or b.get('lm') or b['src'] in ('tag', 'dossier', 'laser')]
    tree = shapely.STRtree(better); roads = shapely.union_all([LineString([(q[0], q[2]) for q in e['pts']]).buffer(e['w'] / 2 + .6, cap_style='flat') for e in read(f'{WORLD}/roads.json')['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1])
    olds = shapely.STRtree(list(T.values())); L = list(T.values()); large = [p for p in (Polygon(b['p']) for b in rows) if p.area > 450 and not any(L[k].intersection(p).area > .4 * p.area for k in olds.query(p, predicate='intersects'))]; halo = shapely.STRtree(large)
    out = {}; why = dict(better=0, rim=0, fair=0, road=0)
    for i, p in T.items():
        if p.intersects(FAIR): why['fair'] += 1; continue
        if any(better[k].intersection(p).area > .25 * min(p.area, better[k].area) for k in tree.query(p, predicate='intersects')): why['better'] += 1; continue
        if any(large[k].buffer(7).intersection(p).area > .5 * p.area for k in halo.query(p, predicate='dwithin', distance=6)): why['rim'] += 1; continue
        q = p.difference(roads); q = largest(q) if q.area else q
        if q.area < .6 * p.area or q.area < 60 or lib.width(q) < 6: why['road'] += 1; continue
        q = largest(q.simplify(.4)); L = houses(q) if q.area > 700 and CROWDED.contains(q.centroid) else [Polygon(q.exterior)]
        for g in L:
            g = largest(shapely.set_precision(shapely.make_valid(g.simplify(.2)), .1))
            if g.geom_type != 'Polygon' or g.area < 60: continue
            c = g.representative_point(); out[f's{round(c.x)}x{round(c.y)}'] = g
    head['sorted'] = 'by pipeline/khanamet/tidy.py'; P = {i: [[round(x, 1), round(y, 1)] for x, y in list(g.exterior.coords)[:-1]] for i, g in sorted(out.items())}
    (HERE / 'traced.json').write_text(json.dumps({'_': head})[:-1] + ''.join(f',\n"{i}": {json.dumps(p, separators=(",", ":"))}' for i, p in P.items()) + '\n}\n')
    print(len(T), 'found, left out', why, '->', len(P), 'outlines,', round(sum(g.area for g in out.values()) / 1e4, 1), 'ha')


if __name__ == '__main__': main()
