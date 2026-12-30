"""Large buildings of Gachibowli that the open height map of mid 2023 shows but no map has an outline for. Made before pipeline/section/trace.py was there, which does this for
every section and finds small houses too: use that one elsewhere. Here these outlines stay, because the readings and fronts in known.py were made on them; trace.py finds the rest.

    HYD_AREA=gachibowli python pipeline/gachibowli/mass.py        writes mass.json, which known.py puts into readings.json; then bake from `buildings`

OpenStreetMap misses new buildings, and the outlines that Overture takes from satellite pictures break tall ones into crumbs. The height map (Google Open Buildings 2.5D Temporal,
CC BY 4.0, 4 m sharp on a 1 m grid) shows their mass. Its half-height line is taken as the wall and squared. On 128 buildings of Gachibowli that OpenStreetMap has too, that line lies
1.6 m west and 2.6 m north of the outline and half a metre outside it; both are taken off. What is left is good to about 2 m, corners to 3 m. Outlines set by hand in readings.json win over these.
Nothing below 12 m: there trees and sheds look the same."""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import Polygon, box
from shapely.affinity import rotate, translate

import buildings_lib as lib
import geo

LOW, SMALL = 12., 150.      # metres of height, square metres of plan
SHIFT, FAT = (1.6, 2.6), .5
BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)


def shapes(m, x0, z0):
    """The filled cells of a mask as polygons."""
    out = []
    for r in range(m.shape[0]):
        d = np.diff(np.r_[0, m[r].astype(np.int8), 0])
        out += [box(x0+a, z0+r, x0+b, z0+r+1) for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1))]
    return lib.polys(shapely.union_all(out)) if out else []


def under(R, p):
    a, b, c, d = (int(v) for v in p.bounds)
    x, z = np.meshgrid(np.arange(a, c+1), np.arange(b, d+1)); m = shapely.contains_xy(p, x+.5, z+.5)
    return R.h[np.clip(z[m]-R.z0, 0, R.h.shape[0]-1), np.clip(x[m]-R.x0, 0, R.h.shape[1]-1)]


def parts(R, p, low=LOW, deep=0):
    """A mass falls apart into the tower and what stands lower beside it."""
    v = under(R, p)
    if len(v) < SMALL or p.buffer(-3).is_empty: return
    top = float(np.percentile(v, 92))
    if top < 1.9*low or deep > 3: yield p, top; return
    a, b, c, d = (int(q) for q in p.bounds); x, z = np.meshgrid(np.arange(a, c+1), np.arange(b, d+1))
    m = shapely.contains_xy(p, x+.5, z+.5) & (R.h[np.clip(z-R.z0, 0, R.h.shape[0]-1), np.clip(x-R.x0, 0, R.h.shape[1]-1)] > top/2)
    tall = [q for q in shapes(m, a, b) if q.area >= 80]
    for q in tall: yield from parts(R, q, top/2, deep+1)
    for q in lib.polys(p.difference(shapely.union_all(tall).buffer(4)).buffer(-1.5).buffer(1.5)):
        if q.area > SMALL: yield q, float(np.percentile(under(R, q), 92))


def square(p):
    """Right angles along the building's own long side; as it is if that does not fit."""
    c = np.asarray(p.minimum_rotated_rectangle.exterior.coords); e = np.diff(c, axis=0); k = int(np.hypot(*e.T).argmax()); t = float(np.degrees(np.arctan2(e[k][1], e[k][0])))
    q = rotate(p, -t, origin=(0, 0)).simplify(2.2); x = np.asarray(q.exterior.coords)[:-1]; runs = []
    for a, b in zip(x, np.roll(x, -1, 0)):
        d = b-a; flat = abs(d[0]) >= abs(d[1]); n = float(np.hypot(*d)); v = (a[1]+b[1])/2 if flat else (a[0]+b[0])/2
        if runs and runs[-1][0] == flat: r = runs[-1]; r[1], r[2] = (r[1]*r[2]+v*n)/(r[2]+n), r[2]+n
        else: runs.append([flat, v, n])
    if len(runs) > 2 and runs[0][0] == runs[-1][0]: r, s = runs[0], runs.pop(); r[1], r[2] = (r[1]*r[2]+s[1]*s[2])/(r[2]+s[2]), r[2]+s[2]
    while len(runs) > 4 and min(r[2] for r in runs) < 3.5:        # a step shorter than the map is sharp
        i = min(range(len(runs)), key=lambda j: runs[j][2]); n = len(runs); a, b = runs[i-1], runs[(i+1) % n]; a[1], a[2] = (a[1]*a[2]+b[1]*b[2])/(a[2]+b[2]), a[2]+b[2]
        for j in sorted({i, (i+1) % n}, reverse=True): runs.pop(j)
    if len(runs) >= 4 and len(runs) % 2 == 0:
        o = Polygon([(b[1], a[1]) if a[0] else (a[1], b[1]) for a, b in zip(runs, runs[1:]+runs[:1])])
        if o.is_valid and o.symmetric_difference(q).area < .14*q.area: return rotate(o, t, origin=(0, 0))
    return p.simplify(2.)


def main():
    R = lib.Raster(); h = R.h; log = lambda *a: print('  ', *a)
    old = [b for b in lib.load(set(), log) if b['src'] == 'osm' or b.get('conf', 1) >= .62]
    old = [b for b in old if b['poly'].intersects(BOX.buffer(90))]; tree = shapely.STRtree([b['poly'] for b in old]); hand = {b['id'] for b in old if b['src'] == 'osm'}
    a, b, c, d = int(geo.PX0)-R.x0-60, int(geo.PZ0)-R.z0-60, int(geo.PX1)-R.x0+60, int(geo.PZ1)-R.z0+60
    mass = shapes(h[max(b, 0):d, max(a, 0):c] > LOW, max(a, 0)+R.x0, max(b, 0)+R.z0); out, tops = {}, {}
    for m in mass:
        if m.area < SMALL: continue
        for p, top in parts(R, m):
            p = Polygon(p.exterior); p = translate(p, *SHIFT).buffer(-FAT, join_style='mitre')
            if p.is_empty or p.geom_type != 'Polygon' or p.area < SMALL or lib.width(p) < 8 or not BOX.contains(p.representative_point()): continue
            near = [old[i] for i in tree.query(p, predicate='intersects')]; have = shapely.union_all([q['poly'] for q in near]) if near else Polygon(); share = have.intersection(p).area/p.area
            mapped = shapely.union_all([q['poly'] for q in near if q['id'] in hand]).intersection(p).area/p.area if near else 0
            if share > .62 or mapped > .2 or top < 35 and share > .25: continue        # somebody drew it, or most of it; low rows are several houses wall to wall
            q = square(p)
            if q.area < SMALL or not q.is_valid: continue
            g = q.representative_point(); i = f'm{round(g.x)}_{round(g.y)}'.replace('-', 'n'); out[i] = [[round(x, 1), round(z, 1)] for x, z in q.exterior.coords[:-1]]; tops[i] = round(top, 1)
    f = Path(geo.ROOT)/'pipeline'/geo.AREA/'mass.json'
    f.write_text(json.dumps({'_': 'Made by pipeline/gachibowli/mass.py from Google Open Buildings 2.5D Temporal, mid 2023, CC BY 4.0. Do not edit; corrections go into known.py.'})[:-1]+',\n"outlines": {\n'+',\n'.join(f'{json.dumps(i)}: {json.dumps(r)}' for i, r in out.items())+'\n}}\n')
    log(len(out), 'buildings without an outline;', sum(v > 30 for v in tops.values()), 'over 30 m')
    for i in sorted(out, key=lambda i: -tops[i]*Polygon(out[i]).area**.5)[:40]: log(i, f'{tops[i]} m', f'{Polygon(out[i]).area:.0f} m2', len(out[i]), 'corners')


if __name__ == '__main__': main()
