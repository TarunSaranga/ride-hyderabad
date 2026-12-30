"""Power lines on lattice towers and switchyards of a section, for the models in src/landmarks/power.ts.   HYD_AREA=<id> python pipeline/section/power.py   -> src/landmarks/<id>-power/lines.json

Run it after the first `bake`, then `bake from buildings` (it keeps plants, street furniture and traced houses off the feet of the towers: data/dossier/clear/<id>-power.json). Everything is OpenStreetMap's: power=line, power=tower,
power=substation. A bend of a line without a tower of its own counts as one when the next tower is more than 60 m away. A tower belongs to the section it stands in, a stretch of wire to the section
that has its first tower, or its second if nobody has drawn it yet. guess: which outline is a yard with gantries (one of more than 400 m2).
Lines that the map lacks and street photos show: "pylons" in pipeline/<id>/streets.json, a list of places [x, z] one after the other. Those with a size, {"p": [...], "k": .75}, are smaller ones that streets.py sets up."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon, box
import geo

ROOT = Path(geo.ROOT); AREA = os.environ['HYD_AREA']; HOME = ROOT / f'src/landmarks/{AREA}-power'
HITEC, TILES = box(-2230, -2435, 2230, 2435), box(-2304, -2560, 2304, 2560)      # its border, and the ground its scripts worked on
SIDE, FOOT, SLIM = 2.7, .45, (.95, .3)      # half the distance of the feet, and their radius, as in power.ts; the same of a tower with a narrow foot


def beside(lines, seen):
    """The map has towers in the middle of a lane, for its places are a few metres off and a lane's width is a guess. A tower with a foot on a road moves to the nearest place where all four stand
    beside it (a lane may pass between them), at most 14 m, and into no house that it did not touch before. One in the divider of a road stays there if a narrow foot
    has room within 3 m: street photos of High Tension Line Road in Miyapur show them so. Needs the roads of the first bake. -> {old place: new place}, places of the narrow ones"""
    f = Path(geo.WORLD, 'roads.json')
    if not f.exists(): print('no roads yet: run it again after the bake'); return {}, []
    ways = [(LineString(np.array(e['pts'])[:, [0, 2]]), e['w'] / 2) for e in json.loads(f.read_text())['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1 and not e['bridge']]
    road, tight = (shapely.union_all([l.buffer(w + r) for l, w in ways]) for r in (FOOT + .3, SLIM[1] + .15)); slim = []
    house = shapely.union_all([Polygon(geo.way_xz(w)).buffer(FOOT) for w in geo.load_osm('buildings') if w['type'] == 'way' and len(w.get('geometry') or []) > 3]); out = {}
    for q in seen:
        l, i = next((l, i) for l in lines for i, p in enumerate(l['p']) if p == q); P = np.array(l['p']); u = P[i] - P[i - 1] if i else P[1] - P[0]; v = P[i + 1] - P[i] if i + 1 < len(P) else u
        d = u / np.hypot(*u) + v / np.hypot(*v); d /= np.hypot(*d); n = np.array([-d[1], d[0]])      # as `turnAt` in power.ts
        def cost(c): F = shapely.points([c + a * n * SIDE + b * d * SIDE for a in (-1, 1) for b in (-1, 1)]); return 10 * int(shapely.intersects(road, F).sum()) + int(shapely.intersects(house, F).sum())
        c0 = cost(np.array(q)); best = (c0, 0., q)
        if c0 < 10: continue
        pair = [l for l, w in ways if l.distance(Point(q)) < w + 5]      # a divider: roads on both sides of the line
        side = {np.sign(np.dot(n, np.subtract(l.interpolate(l.project(Point(q))).coords[0], q))) for l in pair}
        narrow = next((c for r in np.arange(0, 3.1, .25) for w in (np.arange(0, 2 * np.pi, np.pi / 12) if r else (0,)) for c in [np.array(q) + r * np.array([np.cos(w), np.sin(w)])]
                       if not shapely.intersects(tight, shapely.points([c + a * n * SLIM[0] + b * d * SLIM[0] for a in (-1, 1) for b in (-1, 1)])).any()), None) if len(side) > 1 else None
        if narrow is not None: out[tuple(q)] = [round(float(e), 1) for e in narrow]; slim.append(out[tuple(q)]); print(f'  tower at {q[0]:.0f}, {q[1]:.0f} stands in the divider'); continue
        for r in np.arange(1, 14.5, .5):
            for w in np.arange(0, 2 * np.pi, np.pi / 12):
                c = np.array(q) + r * np.array([np.cos(w), np.sin(w)]); k = max(cost(c), c0 % 10)
                if k < best[0]: best = (k, r, [round(float(e), 1) for e in c])
            if best[0] <= c0 % 10: break
        out[tuple(q)] = best[2]; print(f'  tower at {q[0]:.0f}, {q[1]:.0f} stood on a road: {best[1]:.0f} m aside' + (', still on one' if best[0] >= 10 else ''))
    return out, slim


def clear_of_roads(yard):
    """The yard's outline drawn back to 1.2 m from the asphalt where the bake lays a road wider than the map leaves room for; untouched where no road reaches it. Needs the roads of the first bake."""
    f = Path(geo.WORLD, 'roads.json')
    if not f.exists(): return yard
    ways = [LineString(np.array(e['pts'])[:, [0, 2]]).buffer(e['w'] / 2 + 1.2) for e in json.loads(f.read_text())['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1 and not e['bridge']]; lanes = shapely.union_all([w for w in ways if w.intersects(yard)])
    if lanes.intersection(yard).area < 1: return yard
    return max(shapely.get_parts(yard.difference(lanes)), key=lambda g: g.area).buffer(-.5, join_style='mitre').simplify(.6).buffer(.4, join_style='mitre')

def main():
    zone = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1); at = lambda n: ((n['lon'] - geo.LON0) * geo.MX, -(n['lat'] - geo.LAT0) * geo.MZ)
    towers = np.array([at(n) for n in geo.load_osm('nodes') if n.get('tags', {}).get('power') in ('tower', 'portal')]).reshape(-1, 2); drawn = set()
    for f in (ROOT / 'src/landmarks').glob('*-power/lines.json'):
        if f.parent != HOME: drawn |= {(l['way'], s) for l in json.loads(f.read_text())['lines'] for s in l['spans']}
    lines, yards = [], []
    for w in geo.load_osm('lines'):
        t = w.get('tags', {})
        if w['type'] != 'way' or not w.get('geometry'): continue
        p = geo.way_xz(w)
        if t.get('power') == 'line' and t.get('location') != 'underground':
            tower = np.array([len(towers) > 0 and np.hypot(*(towers - q).T).min() < 1 for q in p]); keep = tower.copy()
            for i in np.flatnonzero(~tower):
                if not keep.any() or np.hypot(*(p[keep] - p[i]).T).min() > 60: keep[i] = True
            p = p[keep]; mine = [bool(zone.contains(Point(q))) for q in p]
            spans = [i for i in range(len(p) - 1) if (mine[i] or mine[i + 1]) and (w['id'], i) not in drawn and not (HITEC.intersects(LineString(p[i:i + 2])) and TILES.contains(LineString(p[i:i + 2])))]      # HITEC City's own scripts strung those
            if not spans and not any(mine): continue
            lo, hi = max(0, min([i for i, m in enumerate(mine) if m] + spans) - 1), min(len(p), max([i for i, m in enumerate(mine) if m] + [s + 1 for s in spans]) + 2)      # one more on both sides for the turn of the arms
            lines.append(dict(way=w['id'], kv=int(t.get('voltage', '132000').split(';')[0]) // 1000, from_=lo, p=[[round(float(v), 1) for v in q] for q in p[lo:hi]], towers=[i for i, m in enumerate(mine) if m], spans=spans))
        elif t.get('power') == 'substation' and len(p) > 3 and zone.contains(Polygon(p).centroid) and Polygon(p).area > 400:
            half = Polygon(p).buffer(0).intersection(box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1))      # beyond the border the neighbour's trees and lamps stand, so the yard ends there
            half = clear_of_roads(half)
            if half.area < 400 or half.geom_type != 'Polygon': continue
            if half.area < Polygon(p).area - 1: o = half.exterior; p = np.array((o if o.is_ccw == Polygon(p).exterior.is_ccw else o.reverse()).coords)
            yards.append(dict(way=w['id'], name=t.get('name', ''), kv=int(t.get('voltage', '33000').split(';')[0]) // 1000, ring=[[round(float(v), 1) for v in q] for q in p[:-1]]))
    f = ROOT / 'pipeline' / AREA / 'streets.json'
    for n, p in enumerate(q for q in (json.loads(f.read_text()).get('pylons', []) if f.exists() else []) if isinstance(q, list)):
        lines.append(dict(way=-1 - n, kv=132, from_=0, p=[[round(float(v), 1) for v in q] for q in p], towers=[i for i, q in enumerate(p) if zone.contains(Point(q))], spans=list(range(len(p) - 1))))
    # two lines that meet at one tower have it once
    seen = []
    for l in lines:
        l['from'] = l.pop('from_'); own = []
        for i in l['towers']:
            q = l['p'][i - l['from']]
            if any(np.hypot(q[0] - s[0], q[1] - s[1]) < 1 for s in seen): continue
            seen.append(q); own.append(i)
        l['towers'] = own
    move, slim = beside(lines, seen)
    for l in lines:
        l['p'] = [move.get(tuple(q), q) for q in l['p']]; narrow = [i for i in l['towers'] if l['p'][i - l['from']] in slim]
        if narrow: l['slim'] = narrow
    seen = [move.get(tuple(q), q) for q in seen]
    HOME.mkdir(exist_ok=True); (HOME / 'lines.json').write_text(json.dumps(dict(lines=lines, yards=yards), separators=(',', ':')) + '\n')
    ring = lambda q, r: [[round(q[0] + a * r, 1), round(q[1] + b * r, 1)] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    (ROOT / f'data/dossier/clear/{AREA}-power.json').write_text(json.dumps(dict(id=f'{AREA}-power', why='feet of the towers of the power lines, and the switchyards', source='pipeline/section/power.py', plants=[ring(q, 4.5) for q in seen] + [y['ring'] for y in yards], props=[ring(q, 3.5) for q in seen] + [y['ring'] for y in yards]), indent=1) + '\n')
    print(f"{AREA}: {len(lines)} lines, {len(seen)} towers, {sum(len(l['spans']) for l in lines)} stretches of wire, {len(yards)} yards")


if __name__ == '__main__': main()
