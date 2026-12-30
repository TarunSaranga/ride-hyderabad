"""Tank Bund's plan: where the wall over the water, the lamps, the 34 statues, the pavilions and the railings stand.

    HYD_AREA=hussain-sagar data/.venv/bin/python pipeline/hussain-sagar/bund.py        after the bake step `level` -> src/landmarks/tank-bund/site.ts, data/dossier/clear/tank-bund.json, "rows" of streets.json; then bake from `streets`

Everything is measured from the two carriageways as they lie in the game. A statue stands where the line of sight from one or two street photos of 22 August 2025 (Mapillary, CC BY-SA 4.0; looked at only; the camera looked
sideways) meets the row of statues, 12.6 m from the middle of the eastern carriageway, 15 m north of z = 1850: +-1.5 m along the road, +-1 m across. guess: lamps every 29 m, counted between two crossings, their phase not."""
import json, math, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import importlib
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
import geo
local, facts = importlib.import_module('hussain-sagar.local'), importlib.import_module('hussain-sagar.facts')

# name: [(camera x, z, heading of the line of sight in degrees)], from north to south
SEEN = json.loads(Path(__file__).with_name('bund.json').read_text())
ROW, NORTH, BACK, LAMP = 12.2, 14.9, 17.2, 29.


def main():
    E = geo.load('level')['edges']; west, east = (LineString(p) for p in local.lanes(E)); W, X = west.simplify(.05), east.simplify(.05); _, at = facts.crest()
    side = [LineString(e['p']).buffer(e['w'] / 2) for e in E if e['cls'] != 'foot' and e['name'] != facts.BUND and not e['bridge'] and LineString(e['p']).distance(X) < 25]; side = shapely.union_all(side)
    def off(l, s, d):
        """The point `d` metres east of the line at metre s, and the heading of the road there (from north to south)."""
        p, a, b = l.interpolate(s), np.array(l.interpolate(max(s - 3, 0)).coords[0]), np.array(l.interpolate(min(s + 3, l.length)).coords[0]); t = (b - a) / np.hypot(*(b - a)); return np.array([p.x + t[1] * d, p.y - t[0] * d]), t
    head = lambda t: round(math.degrees(math.atan2(t[0], -t[1])) % 360, 1)
    y = lambda q: round(float(at(np.array(q[0]), np.array(q[1]))), 2)
    row = lambda l, d, a, b, step=8.: [off(l, s, d)[0] for s in np.arange(a, b + .01, step)]
    lo, hi = (lambda l: (l.project(Point(l.interpolate(0))), l.length))(W)
    top = min((s for s in np.arange(0, W.length, 1.) if W.interpolate(s).y >= local.BUND[0]), default=0); end = max(s for s in np.arange(0, W.length, 1.) if W.interpolate(s).y <= local.BUND[1])
    wall = LineString(row(W, -facts.SHORE, top, end, 6.)).simplify(.06); site = {'wall': [[round(a, 2), round(b, 2), y((a, b))] for a, b in wall.coords]}
    # lamps on both sides, not in the mouth of a road
    L = []
    for l, d, turn in ((W, -4.45, 0), (X, 4.35, 180)):
        a, b = (l.project(l.interpolate(0)), l.length); n = 0
        for s in np.arange(9 if turn else 22, l.length - 4, LAMP):
            q, t = off(l, s, d)
            if not local.BUND[0] < q[1] < local.BUND[1] or side.distance(Point(q)) < 1.2: continue
            L.append([round(q[0], 2), round(q[1], 2), y(q), round((head(t) + 90 + turn) % 360, 1)])      # the arm points over the road
    site['lamps'] = L
    # statues and pavilions
    S, used = [], []
    for name, rays in SEEN['statues'].items():
        got = []
        for x, z, h in rays:
            far = LineString([(x, z), (x + 60 * math.sin(math.radians(h)), z - 60 * math.cos(math.radians(h)))]); d = NORTH if z < 1850 and name not in ('bheem',) else ROW
            line = LineString(row(X, d, max(X.project(Point(x, z)) - 40, 0), min(X.project(Point(x, z)) + 40, X.length), 4.)); g = line.intersection(far)
            if not g.is_empty: got.append(shapely.get_coordinates(g)[0])
        if not got: print('  no line of sight for', name); continue
        q = np.mean(got, 0); s = X.project(Point(q)); _, t = off(X, s, 0); S.append([name, round(q[0], 2), round(q[1], 2), y(q), round((head(t) + 90) % 360, 1)]); used.append(Point(q)); print(f'{name:18s} {q.round(1)} between its photos {max((np.hypot(*(np.array(a) - q)) for a in got)):.1f} m, to the next road {side.distance(Point(q)):.0f} m')
    site['statues'] = S; P = []
    for x, z, h in SEEN['pavilions']:
        far = LineString([(x, z), (x + 60 * math.sin(math.radians(h)), z - 60 * math.cos(math.radians(h)))]); s0 = X.project(Point(x, z)); g = LineString(row(X, 13.6, max(s0 - 40, 0), min(s0 + 40, X.length), 4.)).intersection(far)
        if g.is_empty: print('  no line of sight for a pavilion', x, z); continue
        q = shapely.get_coordinates(g)[0]; s = X.project(Point(q)); near = min(used, key=lambda u: u.distance(Point(q)))
        while near.distance(Point(q)) < 5.2: s += .4 * (1 if s > X.project(near) else -1); q = off(X, s, 13.6)[0]
        P.append([round(q[0], 2), round(q[1], 2), y(q), round((head(off(X, s, 0)[1]) + 90) % 360, 1)])
    site['pavilions'] = P
    # the blue railing at the back, with gaps where roads and stairs go down
    R, run = [], []
    for s in np.arange(X.project(Point(row(X, 0, 0, 0)[0])), X.length, 4.):
        q = off(X, s, BACK)[0]
        if local.BUND[0] + 20 < q[1] < local.BUND[1] - 6 and side.distance(Point(q)) > 1.: run.append(q)
        elif len(run) > 2: R.append(run); run = []
        else: run = []
    if len(run) > 2: R.append(run)
    site['back'] = [[[round(a, 2), round(b, 2), y((a, b))] for a, b in LineString(r).simplify(.08).coords] for r in R]
    out = Path(geo.ROOT, 'src/landmarks/tank-bund/site.ts'); out.parent.mkdir(exist_ok=True)
    T = lambda v: json.dumps(v, separators=(',', ':'))
    out.write_text('// Written by pipeline/hussain-sagar/bund.py; do not edit by hand. World metres: x, z, height of the ground, and the way a thing faces in degrees (0 north, 90 east).\n'
        + ''.join(f'export const {k.upper()}: readonly {"(readonly [string, number, number, number, number])" if k == "statues" else "(readonly (readonly [number, number, number])[])" if k == "back" else "(readonly [number, number, number])" if k == "wall" else "(readonly [number, number, number, number])"}[] = {T(v)}\n' for k, v in site.items()))
    # what the common steps leave free: no lamps, huts and posts on the dam; nothing grows on the promenade, the footpath, round statues and pavilions
    ring = lambda g: [[round(a, 1), round(b, 1)] for a, b in g.exterior.coords]; G = local.strips(E); one = lambda g: [ring(p) for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 2 for p in [p.simplify(.2)]]
    dam = shapely.union_all([G[k] for k in ('kerb_w', 'walk_w', 'wall', 'kerb_e', 'bed', 'walk_e', 'garden')] ).buffer(.3).buffer(-.3)
    stand = [Point(q[1], q[2]).buffer(2.6, quad_segs=2) for q in S] + [Point(q[0], q[1]).buffer(4.2, quad_segs=2) for q in P]
    Path(geo.ROOT, 'data/dossier/clear/tank-bund.json').write_text(json.dumps(dict(id='tank-bund', why='promenade, wall, lamps, statues, pavilions and railings of the dam are drawn by the model; hedge and trees come from the common step', source='pipeline/hussain-sagar/bund.py',
        props=one(dam), plants=one(shapely.union_all([G['walk_w'], G['wall'], G['bed'], G['walk_e']]).buffer(.3)) + one(shapely.union_all(stand)), paved=one(G['walk_w']) + one(G['walk_e']))) + '\n')
    # hedge of white oleander behind the kerb, low golden border behind the footpath
    f = Path(geo.ROOT, 'pipeline', geo.AREA, 'streets.json'); K = json.loads(f.read_text()) if f.exists() else {}; rows = []
    for d, kind, step, size in ((4.75, 'oleander', 1.08, .46), (local.WALK + .45, 'duranta', .75, .75)):
        run = []
        for s in [*np.arange(1, X.length - 1, 3.), None]:
            q = None if s is None else off(X, s, d)[0]
            if q is not None and local.BUND[0] < q[1] < local.BUND[1] and side.distance(Point(q)) > 1.6: run.append(q); continue
            if len(run) > 2:
                l = LineString(run).simplify(.12).coords; rows += [[kind, [round(v, 2) for v in a], [round(v, 2) for v in b], step, size] for a, b in zip(l, l[1:])]
            run = []
    K['rows'] = [r for r in K.get('rows', []) if r[0] not in ('oleander', 'duranta')] + rows; f.write_text(json.dumps(K, ensure_ascii=False, indent=1) + '\n')
    print(len(site['wall']), 'corners of the wall,', len(L), 'lamps,', len(S), 'statues,', len(P), 'pavilions,', len(R), 'pieces of blue railing,', len(rows), 'pieces of hedge')


if __name__ == '__main__': main()
