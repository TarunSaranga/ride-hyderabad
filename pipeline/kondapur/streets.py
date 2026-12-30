"""Street furniture and plants of Kondapur and Hafeezpet.   HYD_AREA=kondapur data/.venv/bin/python pipeline/kondapur/streets.py

SEEN: things read from pictures of the main road taken from the street in October and November 2026, placed to about 2 to 4 m. All else follows the rules
of town.py. docs/research/areas/kondapur-ground.md says what the main road looks like."""
import json, math, os, sys
from pathlib import Path
os.environ.setdefault('HYD_AREA', 'kondapur'); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import LineString, Point, Polygon
from geo import WORLD, Clock, heading, load_osm, way_xz
from kondapur.rail import ANGLE, LAWNS, front, place, yard
from section import roadside
from town import MAIN, MEDIAN, PLANTS, SURF, Town, pillars, sample

ROAD = 'Gachibowli–Miyapur Road'
WALL_FACE = .34      # metres from the deck's edge to the face of the walls over the rails (src/landmarks/hafeezpet-rail/road.ts)
# kind, x, z, room round it in metres
SEEN = [
    ('transformer_dp', -1697, -3200, 1.1), ('transformer_dp', -1968, -3818, 1.1), ('transformer_dp', -1754, -2538, 1.1), ('transformer', -1781, -3338, 1.9),
    ('sign_sp50', -1669, -3086, .28), ('cctv_pole', -1692, -2889, .3), ('cctv_pole', -1945, -3786, .3),
    ('auto_stand', -1704, -2694, 1.6), ('auto_stand', -1898, -3600, 1.6),
    ('fastfood', -1770, -2505, 2.), ('fastfood', -1774, -2512, 2.), ('juice_stand', -1768, -2516, 1.65),
    ('fruit_cart', -1786, -3358, 1.65), ('banana_table', -1789, -3363, 1.65), ('tea_stall', -1792, -3368, 1.65), ('fruit_cart', -1796, -3376, 1.65), ('chaat_cart', -1800, -3384, 1.65),
    ('fruit_cart', -1864, -3524, 1.65), ('juice_stand', -1867, -3530, 1.65), ('tiffin_cart', -1869, -3536, 1.65),
    ('fruit_cart', -1897, -3596, 1.65), ('fruit_cart', -1900, -3603, 1.65),
    ('tyre', -1955, -3755, .4), ('tyre', -1956, -3757, .4), ('stall_shut', -1953, -3760, 1.6),
    ('fruit_cart', -1893, -3722, 1.65), ('tiffin_cart', -1890, -3716, 1.65), ('chaat_cart', -1888, -3711, 1.65),
    ('tea_stall', -1859, -3636, 1.65), ('tyre', -1861, -3627, .5), ('tyre', -1861.3, -3626, .5),
    ('stall_shut', -1786, -3460, 1.65), ('tiffin_cart', -1752, -3400, 1.65), ('tea_stall', -1757, -3410, 1.65),
    ('chaat_cart', -1733, -3364, 1.65), ('umbrella_stand', -1738, -3376, 1.2), ('juice_stand', -1731, -3360, 1.65),
    ('tyre', -1701, -3303, .5), ('tyre', -1702, -3301, .5),
    # The Kondapur signal and north of it, November 2026
    ('police_booth', -1925, -3800, 1.2), ('lamp_mast', -1927, -3807, .5), ('pylon', -1939, -3846, 1.2), ('umbrella_stand', -1938, -3838, 1.2),
    ('bus_shelter', -1950, -3873, 1.8), ('bus_shelter', -1954, -3888, 1.8), ('tea_stall', -1997, -3989, 1.65), ('coconut_cart', -1999, -3994, 1.65),
    ('tea_stall', -2079, -4158, 1.65), ('bollard', -2106, -4285, .2), ('bollard', -2106.6, -4286.2, .2), ('bollard', -2107.2, -4287.4, .2),
    ('tyre', -2158, -4392, .5), ('tyre', -2158.6, -4393, .5), ('brick_pile', -2163, -4402, 1.2),
    # Aditya Nagar to the ramp, October and November 2026
    ('transformer', -2286, -4596, 1.9), ('tea_stall', -2305, -4643, 1.65), ('tea_stall', -2309, -4652, 1.65), ('fruit_cart', -2312, -4660, 1.65), ('transformer_dp', -2322, -4757, 1.1),
    ('water_barrier', -1946, -3800, .6), ('water_barrier', -1947.5, -3803, .6), ('cone', -1944.5, -3797, .2), ('cone', -1943.5, -3794, .2),
]
# Fences of coloured sheet along the road: from, to; tint 0 and 3 blue, 1 green, 2 grey (src/props/kinds/barriers.ts)
FENCES = [((-1779, -2487), (-1770, -2512), 0), ((-1722, -3278), (-1741, -3318), 0), ((-1897, -3585), (-1888, -3565), 2), ((-1921, -3655), (-1940, -3708), 2), ((-1950, -3750), (-1956, -3764), 0), ((-1901, -3734), (-1914, -3766), 1)]
# Trees read from the pictures: kind, x, z, size against the usual one
TREES = [('banyan', -1722, -3266, 1.25), ('raintree', -1786, -3458, 1.05), ('copperpod', -1792, -3468, 1.1), ('raintree', -1798, -3478, 1.05),
         ('copperpod', -1863, -3520, 1.), ('copperpod', -1870, -3540, 1.), ('ashoka', -1948, -3729, 1.), ('ashoka', -1950, -3741, 1.)]
# Rows of trees: kind, from, to, step, size
ROWS = [('neem', (-1698, -2740), (-1697, -2868), 32, .95), ('pongamia', (-1788, -3352), (-1812, -3404), 5.5, .95), ('raintree', (-1741, -3385), (-1762, -3425), 11, 1.),
        ('neem', (-1922, -3660), (-1938, -3706), 12, .8), ('prosopis', (-1886, -3562), (-1893, -3582), 7, .8)]
NAMES = {ROAD: ('గచ్చిబౌలి - మియాపూర్ రోడ్డు', 'Gachibowli – Miyapur Road'), 'Seshadri Marg': ('శేషాద్రి మార్గ్', 'Seshadri Marg')}
PLACES = [((-2435, -3150), ('కొత్తగూడ', 'Kothaguda')), ((-3150, -4300), ('కొండాపూర్', 'Kondapur')), ((-4300, -5301), ('హఫీజ్‌పేట్', 'Hafeezpet'))]


def main_road(t):
    """What the main road has that others lack: arched railings on the median, masts in it, thick bundles of cable, sheds and stalls that were seen."""
    for kind, x, z, r in SEEN: t.seen(kind, x, z, r)
    for a, b, tint in FENCES:
        l = LineString([a, b])
        for s in np.arange(.5, l.length, 1.): x, z, h = sample(l, s); t.add('wall_site', x, z, h - 90, .12, tint=tint)
    n = 0
    for i in t.low:
        e, line = t.edges[i], t.lines[i]
        if e['name'] != ROAD or not e['oneway'] or line.length < 20: continue
        for s in np.arange(4, line.length - 4, 2.4):
            # The picture of the strip under the flyover (z -2570, September 2026) shows the railing 0.4 m behind the kerb; further north it is a plain black one, here drawn by the same arch.
            x, z, h = sample(line, s, -(e['w'] / 2 + .62))
            if t.surface(x, z) in MEDIAN and t.free(x, z, .2): t.put('rail_arch', x, t.height(x, z), z, h - 90, tint=0 if z > -3560 else 1); t.reserve(x, z, .1); n += 1
        if min(p[2] for p in e['pts']) < -3560:      # north of the flyover lamps stand in the median (pictures of the Kondapur signal); under the deck they cannot
            for s in np.arange(12, line.length - 6, 30.): x, z, _ = sample(line, s, -(e['w'] / 2 + 1.4)); _, _, h = sample(line, s); t.surface(x, z) in MEDIAN and t.add('lamp_bow2', x, z, h, .4)
        t.poles(line, e['w'] / 2 + 1.15, 31)
    print('  railing panels on the median', n, flush=True)


def flyover_foot(t):
    """The median between Aditya Nagar and the ramp of the Hafeezpet flyover (October 2026): hedge, young trees every 6 to 8 m and one dark railing to z -4690, a gap with a crossing
    from -4697 to -4715, north of it flat with big pots of shrubs every 3 to 4 m. guess: which trees and shrubs, single places."""
    pots = trees = rails = 0
    for i in t.low:
        e, line = t.edges[i], t.lines[i]
        if e['name'] != 'Hafeezpet Flyover' or e['pts'][-1][2] < e['pts'][0][2] or min(p[2] for p in e['pts']) < -4753: continue      # one of the two halves is enough
        for s in np.arange(.8, line.length - .8, .8):
            x, z, h = sample(line, s, -(e['w'] / 2 + (8.2 - e['w']) / 2)); k = int(round(s / .8))
            if t.surface(x, z) not in MEDIAN: continue
            if z > -4692:
                if k % 3 == 0: t.put('rail_arch', x, t.height(x, z), z, h - 90, tint=1); rails += 1
                if k % 9 == 4: trees += t.plant('alstonia', x, z, float(t.rng.uniform(.5, .66)), hand=True)      # upright, its crown stays off the lanes
                elif k % 9 not in (3, 5): t.plant('hedge', x, z, float(t.rng.uniform(.7, .9)), h, hand=True)
            elif z < -4716 and k % 4 == 0: pots += t.plant('potcroton', x, z, float(t.rng.uniform(1.25, 1.5)), hand=True)
    print('  median before the flyover: pots', pots, 'trees', trees, 'railing panels', rails, flush=True)


def flyover_top(t):
    """On the deck at Hafeezpet (October and November 2026): big clay pots with crotons every 3 m along the painted median, lamps with two arms between them, posters on the walls
    over the rails. src/landmarks/hafeezpet-rail draws the walls. guess: the lamps' distance (28 m), single pots."""
    decks = [d for d in json.loads(Path(WORLD, 'decks.json').read_text()) if d['name'] == 'Hafeezpet Flyover']; pots = lamps = bills = 0
    north = [d for d in decks if d['pts'][-1][2] < d['pts'][0][2]]; other = [LineString([(p[0], p[2]) for p in d['pts']]) for d in decks if d not in north]; rng = np.random.default_rng(4935)
    for d in decks:
        line = LineString([(p[0], p[2]) for p in d['pts']]); ys = [p[1] for p in d['pts']]; cum = np.concatenate([[0], np.cumsum([math.dist(a[::2], b[::2]) for a, b in zip(d['pts'], d['pts'][1:])])]); half = d['w'] / 2
        for k, s in enumerate(np.arange(2.6, line.length, 5.2)):      # posters in rows of four, traffic keeps left: the outer edge is on the left of both halves
            x, z, h = sample(line, s, half - WALL_FACE)
            if k % 3 != 1 and -4966 < z < -4936 and not (h > 270 or h < 90) * (-4951 < z < -4943): t.put('poster_row', x, float(np.interp(s, cum, ys)) + .1, z, h - 90, tint=k); bills += 1
        if d not in north: continue
        for k, s in enumerate(np.arange(1.6, line.length, 3.1)):
            x, z, h = sample(line, s); q = Point(x, z); o = min(other, key=q.distance); m = o.interpolate(o.project(q)); x, z, y = (x + m.x) / 2, (z + m.y) / 2, float(np.interp(s, cum, ys)) + .3
            if k % 9 == 4: t.put('lamp_twin', x, y, z, h, tint=0); lamps += 1
            else: t.lift[len(t.plants)] = y; t.plants.append((x, z, PLANTS['potcroton'][0], 0, float(rng.uniform(1.15, 1.6)), True)); pots += 1
    print('  on the flyover: pots', pots, 'lamps', lamps, 'rows of posters', bills, flush=True)


def forecourt(t):
    """Before the new hall of Hafizpet: young palms along the walk and the drive, low red flowers round the lawns, granite posts at the walk. guess: which palm, how many."""
    n = 0; at = lambda u, v: place(Point(u, v)).coords[0]; h = 90 + ANGLE
    for u in (43.6, 58.4): n += sum(bool(t.plant('foxtail', *at(u, v), float(t.rng.uniform(.5, .66)), hand=True)) for v in range(-88, -66, 5))
    n += sum(bool(t.plant('foxtail', *at(u, -68.2), float(t.rng.uniform(.48, .62)), hand=True)) for u in (14, 21, 28, 35, 66, 73, 80, 87, 94, 101))
    for u, v, r in LAWNS: n += sum(bool(t.plant('ixora', *at(u + (r + .6) * math.cos(a), v + (r + .6) * math.sin(a)), float(t.rng.uniform(.7, .95)), hand=True)) for a in np.arange(0, 2 * math.pi, 1.1 / (r + .6)))
    for v in (-92, -66.6):
        for u in np.arange(46.2, 56.4, 1.6): x, z = at(u, v); t.put('bollard_stone', x, t.height(x, z), z, h)
    print('  before the station hall: plants', n, flush=True)


def name_of(t):
    def f(e, x, z):
        if e['name'] in NAMES: return t.board(*NAMES[e['name']])
        return next((t.board(*n) for (a, b), n in PLACES if b < z <= a), None)
    return f


def main():
    c = Clock(); t = Town(551207, pillars('kondapur')); c('ground, roads, houses, pillars')
    # Yards of schools, temples and hospitals stay as they are mapped; only what was seen stands there.
    for w in load_osm('lines'):
        g = w.get('geometry') or []
        if w['type'] == 'way' and len(g) > 3 and w.get('tags', {}).get('amenity') in ('school', 'college', 'place_of_worship', 'hospital', 'grave_yard'): p = Polygon(way_xz(w)).buffer(0); p.is_empty or t.clear.append(p)
    t.clear += [yard()[2], front()['all']]      # tracks, platforms, the station's houses and their forecourt
    t.bare += t.clear[-2:]      # there not even the trees of the height map stand
    main_road(t); flyover_foot(t); flyover_top(t); forecourt(t); roadside.seen(t); t.transit(); t.streets(name_of(t)); roadside.walls(t); roadside.huts(t); t.write_props(); c('furniture')
    for k, x, z, s in TREES: t.plant(k, x, z, s, hand=True) or print('   no room for the', k, x, z)
    for k, a, b, step, s in ROWS:
        l = LineString([a, b])
        for d in np.arange(1, l.length, step): x, z, _ = sample(l, d, t.rng.uniform(-.8, .8)); t.plant(k, x, z, s * t.rng.uniform(.85, 1.15), hand=True)
    t.crowns(); t.curbs(); t.shores(); t.wild(20261213); t.write_plants(); c('plants')


if __name__ == '__main__': main()
