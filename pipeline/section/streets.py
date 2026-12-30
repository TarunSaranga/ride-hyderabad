"""Street furniture and plants of a new section, by the rules of town.py.   HYD_AREA=<id> python pipeline/section/streets.py

What was seen on the spot goes into pipeline/<area>/streets.json, all optional: "names" {road: [Telugu, English]} for the street signs, "places" [[Telugu, English, x, z]] (a road without
a name gets the nearest one within a kilometre), "seen" [[kind, x, z, room in metres, compass turn if it should not face the road]], "trees" [[kind, x, z, size]], "rows" [[kind, [x, z], [x, z], step, size]],
"along" [[kind, road, metres from its kerb (below 0: in the divider), step, size, [x0, z0, x1, z1]]] for trees all along a road, "pylons" [[[x, z], ...]] for a power line that the map lacks.
"bare" [[[x, z], ...]] ground where no tree or bush stands but those of "trees" and "rows", "lawns" [[[x, z], ...]] kept ground, such as a park round a monument: only trees of the height map stand there, none drawn by lot.
What a landmark keeps free stands in data/dossier/clear/<landmark>.json: rings "plants" and "props" (nothing grows or stands there), "paved" (no grass either)."""
import json, os, sys, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
from geo import AREA, ROOT, TX0, TX1, TZ0, TZ1, WORLD, Clock, heading, load, load_osm, own, way_xz
from town import MEDIAN, PLANTS, Town, pillars, sample
from section import edges, roadside
from section.planters import planters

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

def power(t):
    """Lattice towers and wires of the overhead power lines: OpenStreetMap's lines (a tower at every corner of the line) and those of "pylons". The model is one of 24 m with three pairs of arms;
    guess: towers of 220,000 volts and more are 1.35 times as large. A line that goes on next door ends at its last tower here.
    A section whose towers are models of their own (`power.py`, src/landmarks/<id>-power) gets only the smaller ones of 33,000 volts from here: {"p": [[x, z], ...], "k": size} in "pylons"."""
    models = Path(ROOT, 'src/landmarks', f'{AREA}-power', 'lines.json').exists(); known = KNOWN.get('pylons', [])
    L = [] if models else [(way_xz(w), 1.35 if any(v.isdigit() and int(v) >= 200000 for v in w['tags'].get('voltage', '').split(';')) else 1.) for w in load_osm('lines') if w['type'] == 'way' and w.get('tags', {}).get('power') == 'line' and len(w.get('geometry') or []) > 1]
    L += [(np.array(p['p'] if isinstance(p, dict) else p, float), p['k'] if isinstance(p, dict) else 1.) for p in known if isinstance(p, dict) or not models]; n = 0
    for p, k in L:
        last = None
        for i, (x, z) in enumerate(p):
            a, b = p[max(i - 1, 0)], p[min(i + 1, len(p) - 1)]; h = heading(*(b - a)); at = None
            if t.ours(x, z):
                for r, w in [(0, 0)] + [(r, w) for r in (1, 2, 3, 4.5, 6, 8) for w in range(0, 360, 30)]:
                    u, v = x + r * np.cos(np.radians(w)), z + r * np.sin(np.radians(w)); q = t.missed.copy()
                    if t.add('pylon', u, v, h, 1.75 * k, scale=k): at = (u, v, h, t.height(u, v)); n += 1; break
                    t.missed = q
            if at and last:
                far = float(np.hypot(at[0] - last[0], at[1] - last[1])); same = np.cos(np.radians(at[2] - last[2])) > 0
                for y, r in ((16.3, 2.6), (18.9, 2.3), (21.5, 2.)):
                    for s in (-1, 1):
                        (x0, z0), (x1, z1) = ((q[0] + np.cos(np.radians(q[2])) * r * k * d, q[1] + np.sin(np.radians(q[2])) * r * k * d) for q, d in ((last, s), (at, s if same else -s)))
                        if far < 420: t.put('wire', x0, last[3] + y * k, z0, heading(x1 - x0, z1 - z0), float(np.hypot(x1 - x0, z1 - z0)), (at[3] - last[3], 1))
            last = at
    print(n, 'towers of', len(L), 'power lines', flush=True)


def along(t):
    """Trees seen all along a road (its name, or OpenStreetMap's number for one without a name), one row on each side of it or in its divider. A row has a gap where a landmark keeps the ground free (data/dossier/clear, "plants")."""
    free = shapely.union_all([Polygon(r).buffer(0) for r in kept('plants')]); shapely.prepare(free)
    for kind, road, off, step, size, *where in KNOWN.get('along', []):
        n, done, low = 0, [], kind in ('hedge', 'ixora', 'duranta')      # clipped hedges stand in line and turn with the road
        way = shapely.union_all([LineString(e['p']) for e in load('graph')['edges'] if road in e['ways']]).buffer(.5) if isinstance(road, int) else None
        for i in t.low:
            e, line = t.edges[i], t.lines[i]
            if (e['name'] != road if way is None else not way.contains(line.interpolate(.5, normalized=True))) or off < 0 and not e['oneway']: continue
            for d in np.arange(t.rng.uniform(2, step), line.length - 3, step):
                for side in ((-1,) if off < 0 else (1,) if e['oneway'] else (1, -1)):
                    x, z, h = sample(line, d + (0 if low else t.rng.uniform(-1, 1)), side * (e['w'] / 2 + abs(off)))
                    if where and not (where[0][0] < x < where[0][2] and where[0][1] < z < where[0][3]) or off < 0 and t.surface(x, z) not in MEDIAN or any((x - u) ** 2 + (z - v) ** 2 < (.8 * step) ** 2 for u, v in done[-400:]) or shapely.contains_xy(free, x, z): continue
                    if t.plant(kind, x, z, size * (t.rng.uniform(.95, 1.05) if low else t.rng.uniform(.85, 1.15)), h if low else None, hand=True): n += 1; done.append((x, z))
        print(n, kind, 'along', road, flush=True)


def floating(t):
    """Beds of water hyacinth, with reeds in patches and at the shore, where MATS in facts.py has green ground on a lake (level.py), or REEDS, if they grow only on a part of that. On large beds MATS_NEAR = metres thins them out where
    no road and no shore is so near: there they are farther from every rider than plants of this size are drawn, and only the tall patches of reed stay. REEDS_FAR = (metres from the shore, share of the plants that stand further out)
    keeps some of all kinds there, for a bed that is seen from a flyover or a dam."""
    n = 0; F = own('facts'); far, thin = getattr(F, 'REEDS_FAR', (1e9, 1.)); close = getattr(F, 'MATS_NEAR', None); roads = shapely.STRtree([t.lines[i] for i in t.low]) if close else None
    for p in getattr(F, 'REEDS', getattr(F, 'MATS', {})).values():
        shapely.prepare(p); x0, z0, x1, z1 = p.bounds; edge = p.boundary
        for x in np.arange(x0, x1, 3.6):
            for z in np.arange(z0, z1, 3.6):
                u, v = x + t.rng.uniform(-1.7, 1.7), z + t.rng.uniform(-1.7, 1.7)
                if not shapely.contains_xy(p, u, v) or far < 1e9 and t.rng.random() > thin and edge.distance(Point(u, v)) > far: continue
                k = np.sin(u * .043 + 1.3) * np.sin(v * .057) + .5 * np.sin(u * .11 - v * .09); tall = k > .8 or edge.distance(Point(u, v)) < 9 and t.rng.random() < .3
                if close and not (tall and t.rng.random() < .25) and not len(roads.query(Point(u, v), predicate='dwithin', distance=close)): continue
                if (tall or t.rng.random() < .8) and t.plant('reeds' if tall else 'hyacinth', u, v, t.rng.uniform(.4, .75) if tall else t.rng.uniform(.9, 1.7), hand=True): n += 1
    if n: print(n, 'floating plants and reeds', flush=True)


def pots(t):
    """Clay pots with shrubs and lamps with two arms on the median between the two halves of a flyover: POTS = {name of the road: (metres from one to the next, every how many-th is a lamp)} in facts.py. The median itself
    comes from `median=1` in deck_more. For decks without a name the key is '' and a place on each pair of halves follows: the two decks nearest to it. A flyover of more than two pieces gives its middle itself, as a third thing: a function
    without arguments -> [[x, z, height of the deck], ...]"""
    P = getattr(own('facts'), 'POTS', {}); D = [(d['name'], [(p[0], p[2], p[1]) for p in d['pts']]) for d in json.loads(Path(WORLD, 'decks.json').read_text())] if P else []
    for name, step, lamp, q in ((k, v[0], v[1], q) for k, v in P.items() for q in v[2:] or [None]):
        if callable(q): a = b = q(); la = lb = LineString([p[:2] for p in a]); n = [0, 0]
        else:
            L = [p for m, p in D if m == name]; a, b = L if q is None else sorted((p for p in L if len(p) > 9), key=lambda p: LineString([r[:2] for r in p]).distance(Point(q)))[:2]; la, lb = LineString([p[:2] for p in a]), LineString([p[:2] for p in b]); n = [0, 0]
        s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.array(a)[:, :2], axis=0).T))]); mid = LineString([((q := la.interpolate(v)).x / 2 + (r := lb.interpolate(lb.project(q))).x / 2, q.y / 2 + r.y / 2) for v in np.arange(1, la.length, 3.)])
        for k, v in enumerate(np.arange(2. if q is None or callable(q) else 14., mid.length - (1 if q is None or callable(q) else 13), step)):
            x, z, h = sample(mid, v); y = float(np.interp(la.project(Point(x, z)), s, [p[2] for p in a])) + .3; n[k % lamp == lamp // 2] += 1
            if k % lamp == lamp // 2: t.put('lamp_twin', x, y, z, h, tint=0)
            else: t.lift[len(t.plants)] = y; t.plants.append((x, z, PLANTS['potcroton'][0], 0, float(t.rng.uniform(1.1, 1.5)), True))
        print(name, '- pots on the median', n[0], 'lamps', n[1], flush=True)


def grounds(t):
    """Where only what was seen may stand: yards, tracks, lakes. Gives the number of the first one that keeps the trees of the height map out too."""
    for w in load_osm('lines'):      # yards of schools, temples and hospitals stay as they are mapped; only what was seen stands there
        g, q = w.get('geometry') or [], w.get('tags', {})
        if w['type'] == 'way' and len(g) > 3 and q.get('amenity') in ('school', 'college', 'place_of_worship', 'hospital', 'grave_yard'): p = Polygon(way_xz(w)).buffer(0); p.is_empty or t.clear.append(p)
    yards = len(t.clear)
    for w in load_osm('lines') + load_osm('roads') + load_osm('land'):      # nothing stands on a railway's bank or on its platforms
        g, q = w.get('geometry') or [], w.get('tags', {})
        if w['type'] == 'way' and len(g) > 1 and q.get('railway') in ('rail', 'light_rail') and q.get('tunnel') != 'yes': t.clear.append(LineString(way_xz(w)).buffer(6.5))
        if w['type'] == 'way' and len(g) > 3 and q.get('railway') == 'platform': t.clear.append(Polygon(way_xz(w)).buffer(1.5))
    t.clear += [Polygon(way_xz(w)).buffer(-4) for w in load_osm('land') if w['type'] == 'way' and w.get('tags', {}).get('natural') == 'water' and len(w.get('geometry') or []) > 3 and w['id'] not in getattr(own('facts'), 'DRY', ())]      # no trees in the bed of a lake, also where it is dry today
    big = {w['tags'].get('name') for w in load_osm('land') if w['type'] == 'relation' and w.get('tags', {}).get('natural') == 'water'} - {None}; t.clear += [g for w in load('dem')['water'] if w['name'] in big for g in shapely.get_parts(w['poly'].buffer(-4).simplify(.5))]      # lakes with islands
    return yards


def main():
    c = Clock(); t = Town(zlib.crc32(AREA.encode()) % 10 ** 6, pillars(AREA)); c('ground, roads, houses, pillars')
    yards = grounds(t)
    weeds, paved = kept('plants'), kept('paved'); t.clear += [Polygon(r).buffer(0) for r in weeds + paved + kept('props')]
    t.bare += t.clear[yards:]      # in the yards the trees of the height map stand, on these grounds not even those
    t.clear += [Polygon(p) for p in KNOWN.get('lawns', [])]
    for kind, x, z, *r in KNOWN.get('seen', []): t.seen(kind, x, z, *r)
    power(t); roadside.seen(t)
    t.transit(); planters(t); edges.poles(t); t.streets(name_of(t)); roadside.walls(t); roadside.huts(t); pots(t); t.write_props(); c('furniture')
    bare = [Polygon(p) for p in KNOWN.get('bare', [])]; t.clear += bare; t.bare += bare
    for k, x, z, s in KNOWN.get('trees', []): t.plant(k, x, z, s, hand=True) or print('   no room for the', k, x, z)
    for k, a, b, step, s in KNOWN.get('rows', []):
        l = LineString([a, b])
        for d in np.arange(1, l.length, step): low = k in ('hedge', 'ixora', 'duranta'); x, z, h = sample(l, d, 0 if low else t.rng.uniform(-.8, .8)); t.plant(k, x, z, s * (t.rng.uniform(.95, 1.05) if low else t.rng.uniform(.85, 1.15)), h if low else None, hand=True)      # clipped hedges stand in line
    along(t); t.crowns(); edges.bushes(t); t.shores(); floating(t); t.wild(20261213); t.write_plants(weeds + paved, len(weeds)); c('plants')

if __name__ == '__main__': main()
