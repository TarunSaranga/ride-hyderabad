"""NTR Marg's plan: the painted barrier between the two ways, and on the lake's side the paved walk, its railing over the water, lamps and palms.

    HYD_AREA=hussain-sagar data/.venv/bin/python pipeline/hussain-sagar/marg.py        after the bake step `level` -> src/landmarks/ntr-marg/site.ts, data/dossier/clear/ntr-marg.json, "rows" and "trees" of streets.json; then bake from `streets`

Lines follow the northern carriageway as it lies in the game and the shore on OpenStreetMap. What stands there: street photos of 13 October 2025 (Mapillary, CC BY-SA 4.0, looked at only). guess: lamps every 34 m, palms every 23 m, cones every 5.4 m, all without their true phase."""
import importlib, json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
import geo
facts = importlib.import_module('hussain-sagar.facts')


def main():
    G = geo.load('level'); E = G['edges']; at = geo.Grid(G['h'], geo.TX0, geo.TZ0, geo.STEP).at; road = LineString(next(e for e in E if 313219653 in e['ways'] and abs(e['w'] - 9.6) < .1)['p']).simplify(.04); lake = max(G['water'], key=lambda w: w['poly'].area)['poly']
    others = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2, cap_style='flat') for e in E if e['name'] != 'NTR Marg' and e['cls'] != 'foot' and LineString(e['p']).distance(road) < 40])
    ways = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2, cap_style='flat') for e in E if e['cls'] != 'foot' and LineString(e['p']).distance(road) < 40])
    y = lambda q: round(float(at(np.array(q[0]), np.array(q[1]))) / 100, 2)
    def off(s, d):
        """`d` metres to the lake's side of the carriageway's middle line, and which way the road runs."""
        p, a, b = road.interpolate(s), np.array(road.interpolate(max(s - 4, 0)).coords[0]), np.array(road.interpolate(min(s + 4, road.length)).coords[0]); t = (b - a) / np.hypot(*(b - a)); return np.array([p.x + t[1] * d, p.y - t[0] * d]), t
    def runs(d, a, b, ok, step=3., least=3):
        o, r = [], []
        for s in [*np.arange(a, b, step), None]:
            q = None if s is None else off(s, d)[0]
            if q is not None and ok(q): r.append(q); continue
            if len(r) >= least: o.append([[round(v, 2) for v in c] for c in LineString(r).simplify(.05).coords])
            r = []
        return o
    tall = lambda l: [[*c, y(c)] for c in l]; S0, S1 = 66, road.length - 330      # from the end of the round place to the Secretariat's north gate
    barrier = [tall(l) for l in runs(-5.15, S0, S1, lambda q: others.distance(Point(q)) > 3 and ways.distance(Point(q)) > .25)]
    side = Polygon([*(off(s, 6.6)[0] for s in np.arange(60, road.length, 6)), *(off(s, 27)[0] for s in np.arange(60, road.length, 6)[::-1])]).buffer(0)
    edge = lake.buffer(.2).boundary.intersection(side); edge = shapely.line_merge(edge) if edge.geom_type != 'LineString' else edge
    rail = [tall([[round(v, 2) for v in c] for c in l.simplify(.25).coords]) for l in getattr(edge, 'geoms', [edge]) if l.length > 9]
    # south of the lake's corner the railing goes on along the road, 5.6 m from its edge
    last = min((road.project(Point(l[k][:2])) for l in rail for k in (0, -1)), key=lambda s: abs(s - 860)); rail += [tall(l) for l in runs(8.4, last + 2, road.length - 4, lambda q: others.distance(Point(q)) > 1.2 and lake.distance(Point(q)) > .3)]
    lamps = []
    for s in np.arange(18, road.length - 6, 34):
        q, t = off(s, 6.)
        if others.distance(Point(q)) > 1.: lamps.append([round(q[0], 2), round(q[1], 2), y(q), round(np.degrees(np.arctan2(t[0], -t[1])) + 90, 1) % 360])
    wet = lambda q, d: lake.distance(Point(q)) > d and others.distance(Point(q)) > 1.5
    beds, rows, palms = [], [], []
    for s in np.arange(76, S1, 23):
        q, _ = off(s, 9.3)
        if wet(q, 2): beds.append([round(q[0], 2), round(q[1], 2), y(q)]); palms.append(['foxtail', round(q[0], 2), round(q[1], 2), 1.])
    for l in runs(6.35, 205, 505, lambda q: wet(q, 1.5) and all(np.hypot(q[0] - a[0], q[1] - a[1]) > 1.2 for a in lamps)): rows += [['cypress', a, b, 5.4, .55] for a, b in zip(l, l[1:])]
    walk = shapely.union_all([Polygon([off(a, 5.1)[0], off(a + 5, 5.1)[0], off(a + 5, w)[0], off(a, w)[0]]) for a in np.arange(96, road.length - 8, 5) for w in ((27 if a < S1 - 8 else 8.4),)]).difference(lake.buffer(.1)).difference(ways.buffer(.4)).buffer(-.2).buffer(.2)
    ring = lambda g: [[[round(a, 1), round(b, 1)] for a, b in p.simplify(.25).exterior.coords] for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 4]
    wall = shapely.union_all([LineString([c[:2] for c in l]).buffer(9) for l in rail]).intersection(lake.buffer(.1)).difference(ways.buffer(1))      # no ground there: the model draws the wall down to the bed
    site = dict(barrier=barrier, rail=rail, lamps=lamps, beds=beds); T = {'barrier': '(readonly (readonly [number, number, number])[])', 'rail': '(readonly (readonly [number, number, number])[])', 'lamps': '(readonly [number, number, number, number])', 'beds': '(readonly [number, number, number])'}
    Path(geo.ROOT, 'src/landmarks/ntr-marg').mkdir(exist_ok=True); Path(geo.ROOT, 'src/landmarks/ntr-marg/site.ts').write_text('// Written by pipeline/hussain-sagar/marg.py; do not edit by hand. World metres: x, z, height of the ground, and for a lamp the way its arms point in degrees (0 north, 90 east).\n' + ''.join(f'export const {k.upper()}: readonly {T[k]}[] = {json.dumps(v, separators=(",", ":"))}\n' for k, v in site.items()))
    spots = [Point(b[:2]).buffer(1.1, quad_segs=2) for b in beds] + [Point(l[:2]).buffer(.6, quad_segs=2) for l in lamps]; bridge = [Polygon([(9161, 2616), (9168.5, 2616), (9168.5, 2622), (9161, 2622)]), Polygon([(9145, 2614), (9166, 2614), (9166, 2621.5), (9145, 2621.5)]), Polygon([(9159, 2642), (9184, 2642), (9184, 2650), (9159, 2650)])]
    Path(geo.ROOT, 'data/dossier/clear/ntr-marg.json').write_text(json.dumps(dict(id='ntr-marg', why='foot bridge with its stairs, painted barrier, railing over the water, lamps and planters are drawn by the model; palms and cones come from the common step', source='pipeline/hussain-sagar/marg.py',
        props=ring(shapely.union_all([*spots, *bridge, *(LineString([c[:2] for c in l]).buffer(.6) for l in rail + barrier)])), plants=ring(shapely.union_all([walk.buffer(.3), *bridge])), paved=ring(walk), hole=ring(wall))) + '\n')
    f = Path(geo.ROOT, 'pipeline', geo.AREA, 'streets.json'); K = json.loads(f.read_text()) if f.exists() else {}; K['rows'] = [r for r in K.get('rows', []) if r[0] not in ('foxtail', 'cypress')] + rows; K['trees'] = [r for r in K.get('trees', []) if r[0] != 'foxtail'] + palms; f.write_text(json.dumps(K, ensure_ascii=False, indent=1) + '\n')
    L = lambda l: sum(LineString([c[:2] for c in r]).length for r in l); print(f'barrier {len(barrier)} runs {L(barrier):.0f} m, railing {len(rail)} runs {L(rail):.0f} m, {len(lamps)} lamps, {len(beds)} palms, {len(rows)} rows of cones, walk {walk.area:.0f} m2')


if __name__ == '__main__': main()
