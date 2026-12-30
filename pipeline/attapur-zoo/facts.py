"""What is known of the roads, the ground and the water between Attapur and Bahadurpura beyond OpenStreetMap; read by pipeline/section/. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's
(metres above sea less 560). Sources and how sure each is: docs/research/areas/attapur-zoo.md; `guess:` marks what nobody measured."""
from geo import *
from pathlib import Path
import numpy as np, shapely
from shapely import LineString, Point
from shapely.ops import substring
import sys; sys.path.insert(0, f'{ROOT}/pipeline')
from section import expressway as X
from section.dual import spread

IRR, MMS, BF, RN, ZOO = X.BELOW, 'Dr. Manmohan Singh Flyover', 'Bahadurpura Flyover', 'Rajendranagar Road', 'Zoo Park Road'
TANK, SINGOS = 'Mir Alam Tank', 'Singos Tank'

# Levels of the water: NASA's laser met the tank at -41.5 to -41.9 and Singos Tank, below its dam, at -56.5 (pipeline/section/laser.py). Both are full to their mapped shore; water hyacinth stood on the western half on
# 13 December 2026 (Sentinel-2: mats.json, made by tank.py). In April 2026 it covered the whole tank
LAKES = {TANK: -41.75, SINGOS: -56.5}; KEEP = tuple(LAKES)

# The new bridge over the tank, to be finished in January 2028, is built from a bank of earth heaped into the water: its middle, off the satellite scene of 13 December 2026, +-6 m.
# guess: 1.3 m over the water and 9 m wide on top. Beside it to the north-east stand the working platforms of the piers, one every 34 m
BANK = [(5626., 9746.), (5700., 9822.), (5790., 9905.), (5860., 9972.), (5950., 10060.), (6050., 10170.), (6150., 10282.), (6250., 10378.), (6350., 10473.), (6450., 10570.), (6540., 10662.), (6620., 10730.), (6700., 10815.),
        (6750., 10900.), (6782., 10985.), (6788., 11060.), (6766., 11130.)]
BANK_TOP, PADS = 1.3, (150., 1010., 34.)      # platforms: from, to and step in metres along the bank
def bank():
    l = LineString(BANK); G = [l.buffer(8.5, cap_style='flat')]
    for s in np.arange(*PADS): a, b = l.interpolate(s), l.interpolate(s + 1); u = np.array([b.x - a.x, b.y - a.y]); n = np.array([u[1], -u[0]]); G.append(LineString([(a.x, a.y), tuple(np.array([a.x, a.y]) + n * 27)]).buffer(7, cap_style='flat'))
    return shapely.union_all(G).buffer(1.5).buffer(-1.5)
DAM_BANK = bank()
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}      # with the bank, on which no water stands either; hold() below lifts it (tank.py)
REEDS = {k: v.difference(DAM_BANK.buffer(1.5)) for k, v in MATS.items()}      # where the plants grow: section/streets.py
REEDS_FAR = (70., .3)

SPELL = {'P.V. Narasimha Rao Flyover': X.NAME, 'Dr.Manmohan Singh Flyover': MMS, 'Rajendra Nagar Road': RN, 'Rajendra nagar road': RN, 'Flyover': '', 'Hacker Location Found': '', 'Left Street Number 1': '', 'AI Noor Masjid Road': 'Al Noor Masjid Road'}      # the last ones: a slip road, a joke, a note by a mapper, a misspelling

# The ramps of Upparpally (up on the east side, down on the west side) and those at the Rajendranagar crossing: walls of earth at their feet, then beams on T-shaped piers
UPPAL, UPPAL_W = (1124359191, 1203886571, 1203886570), (1203886569, 1203886568)
RAJ_E, RAJ_W = (1203837191, 375637992, 1203837192), (1203837190, 375637993, 1203837189)
BAHADUR = (1065027774, 1065027775, 1310034681, 1310034682, 1310034684, 1310034685)
NH = (312713945, 312714947, 312725710, 312725719)      # National Highway 44 from Hassan Nagar past the zoo to the Bahadurpura crossing: no name on the map
_ramp = dict(lanes=1, w=6.3, fix=True, over=True, name=X.RAMP)
WAYS = {**{w: dict(_ramp) for w in (1124359191, 1203886569, 1203837192, 1203837189)}, **{w: dict(_ramp, emb=True) for w in (1203886571, 1203886568, 375637992, 375637993)},
        1203886570: dict(lanes=1, w=5.5), 1124359190: dict(lanes=1, w=5.5), 1203837191: dict(lanes=1, w=5.5), 1203837190: dict(lanes=1, w=5.5),
        **{w: dict(w=5.6) for w in (635236285, 1046413989, 1271892619, 1046413987, 1046413988)}, 1050691859: dict(w=9.2), 432208672: dict(w=9.2), 432208673: dict(w=9.2),
        **{w: dict(name=BF) for w in BAHADUR}, **{w: dict(name=ZOO) for w in NH},
        # The road round the tank: a track of earth on its bank (Mapillary, 30 April 2023)
        1243380180: dict(surf='dirt', w=4.2), 398856138: dict(surf='dirt', w=4.2)}

DUAL = [dict(names=(MMS,), w=11.1, lanes=3, median=.8, bridge=True), dict(names=(BF,), w=11.1, lanes=3, median=.8, bridge=True),      # six lanes each
        dict(names=(RN,), w=9.2, lanes=3, median=1.2)]                                                                                    # yellow and black kerbs with lamps (Mapillary, June 2020)

# Inner Ring Road below the expressway: three lanes a side and a divider 7 m wide in which the piers stand. Beside the feet of the ramps two lanes. (z on the axis, metres from it to the middle of the carriageway, share).
# At the crossing for Rajendranagar the carriageway to the north keeps OpenStreetMap's line, which swings out
WIDE, NARROW, SQUEEZED = 10.5, 7.6, [(8766., 8880.), (9478., 10045.)]
_in = [(8700., 8.75, 1), (8748., 8.75, 1), (8784., 7.2, 1), (8866., 7.2, 1), (8900., 8.75, 1), (9455., 8.75, 1), (9500., 7.2, 1), (10025., 7.2, 1), (10065., 8.75, 1)]
EAST = _in + [(11264., 8.75, 1)]
WEST = _in + [(10100., 8.75, 1), (10135., 8.75, 0), (10315., 8.75, 0), (10350., 8.75, 1), (11264., 8.75, 1)]
# Heights of the ramps. Laser: -26.4 at (3578, 9826) on the western one, -23.4 at (3585, 9896) on the eastern one of Rajendranagar. guess: even slopes from the street to there and on to the expressway
CLIMB = {1124359191: [(8698., -25.1), (8704., -25.3), (8730., -26.5), (8765., -28.3), (8810., -30.6)], 1203886571: [(8810., -30.6), (8840., -32.0), (8862., -33.0), (8873., -33.35)],
         1203886569: [(8698., -26.1), (8704., -26.4), (8730., -27.6), (8761., -29.1)], 1203886568: [(8761., -29.1), (8800., -30.9), (8840., -32.6), (8862., -33.3)],
         **{w: [(9508., -41.45), (9530., -40.6), (9560., -38.9), (9600., -36.2), (9621., -34.9), (9700., -31.4), (9826., -26.4), (9896., -23.6), (9960., -21.7), (10040., -19.8), (10116., -18.58)] for w in (*RAJ_E[1:], *RAJ_W[1:])}}

# The ramps stand between the carriageway, whose edge is 11 m from the axis, and the lane of the shops: 14.6 m from the axis to their middle, wall to wall 7 m. OpenStreetMap has them up to 3 m further in or out, over a lane.
# (ways, side, table as above); the lanes of the shops are 5.6 m wide there. guess: all of it within +-1.5 m, no photo is taken from straight above
BESIDE = [({*RAJ_W}, 1, [(9462., 14.6, 0), (9492., 14.6, 1), (9700., 14.6, 1), (9780., 14.6, 0)]), ({*RAJ_E}, -1, [(9473., 14.6, 0), (9509., 14.6, 1), (9700., 14.6, 1), (9780., 14.6, 0)]),
          ({*UPPAL}, -1, [(8706., 14.7, 0), (8745., 14.7, 1), (8866., 14.7, 1), (8877., 14.7, 0)]), ({*UPPAL_W}, 1, [(8757., 14.7, 0), (8775., 14.7, 1), (8862., 14.7, 1), (8886., 14.7, 0)]), ({1124359190}, 1, [(8840., 14.7, 1), (8862., 14.7, 1), (8886., 14.7, 0)]),
          ({1271892619, 1046413987, 1046413988}, -1, [(8745., 21.4, 0), (8785., 21.4, 1), (8806., 21.9, 1), (8816., 22.4, 0)]),
          ({635236285}, 1, [(9445., 18.4, 0), (9470., 18.6, 1), (9492., 21.1, 1), (9640., 21.1, 1), (9710., 21.1, 0)]), ({1046413989}, -1, [(9468., 21.1, 0), (9503., 21.1, 1), (9640., 21.1, 1), (9710., 21.1, 0)])]
# Two crossings below the viaduct that the map draws through piers 181 and 216: moved 8 m along the road, into the gap. guess: which gap
SLIDE = [(1050691859, (4018.8, 9217.2), (4032.4, 9228.6)), (432208672, (3514.6, 10260.8), None)]

# The strip below the expressway in which the piers stand: green shrubs behind walls of grey stone over yellow and black kerbs (photos of June 2020)
UNDER = dict(wide=8.2, step=1.9, rows=[.75, 1.75, 2.9], bushes=[('duranta', 1.3, 1.9), ('duranta', 1.4, 2.), ('conocarpus', .24, .36), ('conocarpus', .2, .3), ('conocarpus', .26, .4), ('conocarpus', .2, .34), ('lantana', .8, 1.2), ('castor', .5, .8), ('areca', .4, .6), ('oleander', .45, .65)])
PLANTERS = {IRR: [dict(UNDER, kind='planter_stone')]}


def shape(E, pos, split, c):
    own_ = lambda e: not e.get('given')
    for e in E:
        if not own_(e): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['name'] == X.NAME: e.update(lanes=2, w=X.WAY, w0=X.WAY, fix=True, over=True)
        if e['name'] in (MMS, BF) and e['cls'] == 'trunk': e.update(lanes=3, w=11.1, w0=11.1, fix=True, over=bool(e['bridge']))
    X.halves(E, pos, c)
    ring = lambda e: e['name'] == IRR and e['cls'] == 'primary' and not e['bridge']
    for e in [e for e in E if ring(e) and own_(e)]:      # where the ramps take room the carriageway is narrower
        l = LineString(e['p']).segmentize(3.); q = shapely.get_coordinates(l); s = cum(q); mono = q[0, 1] < q[-1, 1]; v = (q[:, 1], s) if mono else (q[::-1, 1], s[::-1])
        cuts = [float(np.interp(z, *v)) for r in SQUEEZED for z in r if min(q[0, 1], q[-1, 1]) < z < max(q[0, 1], q[-1, 1])]
        for g in split(E, pos, e, cuts, f'ring{e["ways"][0]}{round(float(q[0, 1]))}'):
            z = LineString(g['p']).interpolate(.5, normalized=True).y; n = any(a < z < b for a, b in SQUEEZED); w = NARROW if n else WIDE; g.update(w=w, w0=w, lanes=2 if n else 3, fix=True)
    X.lay(E, pos, lambda e: ring(e) and e['p'][0][1] > e['p'][-1][1], 1, WEST, c, 'carriageway to the north')
    X.lay(E, pos, lambda e: ring(e) and e['p'][0][1] < e['p'][-1][1], -1, EAST, c, 'carriageway to the south')
    for ways, side, table in BESIDE: X.lay(E, pos, lambda e: bool(ways & set(e['ways'])), side, table, c, 'ramps and the lanes beside them')
    for way, *at in SLIDE: slide(E, pos, way, at, ring)
    return spread(E, pos, c, DUAL)

def slide(E, pos, way, at, ring):
    """Moves a crossing between two carriageways along them, to the points `at` (None: this end stays), so that it passes between two piers."""
    e = next(e for e in E if way in e['ways'])
    for key, to in zip('ab', at):
        if to is None: continue
        k = e[key]; f, g = next(f for f in E if ring(f) and f['b'] == k), next(g for g in E if ring(g) and g['a'] == k); l = LineString(np.concatenate([f['p'], np.asarray(g['p'])[1:]])); s = l.project(Point(to))
        f['p'], g['p'] = shapely.get_coordinates(substring(l, 0, s)), shapely.get_coordinates(substring(l, s, l.length)); pos[k] = g['p'][0]
        for o in E:
            for q, i in (('a', 0), ('b', -1)):
                if o[q] == k: o['p'] = np.array(o['p'], float); o['p'][i] = pos[k]
    e['p'] = shapely.get_coordinates(LineString([e['p'][0], e['p'][-1]]).segmentize(4.))

def inside(e, x0, z0, x1, z1): p = LineString(e['p']).interpolate(.5, normalized=True); return x0 < p.x < x1 and z0 < p.y < z1

def ground():
    """Streets that the radar map lays too high, because it saw the viaduct over them; 55 m to both sides the usual .9 m remains."""
    return X.STREET

# Mir Alam's dam of 1804 to 1806: where the arches meet, from the zoo's corner to the south-east (OpenStreetMap draws the shore along the arches, way 27937632). Between two of them the wall bulges into the lake. src/landmarks/mir-alam-dam
# draws it. Behind the wall the zoo lies 9 m lower: laser -45.9 at (6022, 9815), -50.35 at (6014, 9806), -50.7 at (6537, 10122) and (6549, 10121), -49.2 at (6446, 10124), -53 by 50 m, -56 by 120 m; it fell from -49.8 to -53.8 by (6031, 9642)
DAM = [(5928, 9614), (5939, 9665), (5952, 9696), (5978, 9742), (6000, 9780), (6027, 9818), (6058, 9853), (6084, 9887), (6114, 9924), (6145, 9957), (6183, 9987), (6220, 10010), (6259, 10037), (6299, 10063), (6338, 10082), (6383, 10100),
       (6432, 10120), (6475, 10129), (6508, 10139), (6551, 10138), (6588, 10139), (6621, 10140)]
FOOT = [(0., -49.2), (12., -50.6), (30., -52.2), (60., -53.6), (120., -55.9), (170., -56.2)]      # metres behind the line of the cusps, height

def hold(E, goal, wr, near):
    """The bank of earth in the tank, and the low ground behind the dam: the common step would draw the bank of the lake on behind it."""
    x, z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); k = shapely.contains_xy(DAM_BANK.buffer(-1.), x, z) & (near > 5.7); goal[k], wr[k] = LAKES[TANK] + BANK_TOP, 4e4
    l = LineString(DAM); lake = next(w['bed'] for w in load('dem')['water'] if w['name'] == TANK); box = (x > 5880) & (x < 6700) & (z > 9560) & (z < 10200); P = shapely.points(x[box], z[box]); d = shapely.distance(P, l); t = shapely.line_locate_point(l, P)
    out = ~shapely.contains(lake.buffer(2.6), P); y = np.interp(d, *zip(*FOOT)); bare = Grid(load('dem')['bare']).at(x[box], z[box]); ends = np.clip(np.minimum(t, l.length - t) / 25., 0, 1)      # at both ends the ground climbs to the shore
    y = np.minimum(y, np.where(d < 60, y, bare)) * ends + (LAKES[TANK] + 1.3) * (1 - ends); m = out & (d < 90) & (near[box] > 5.7); g, r = goal[box], wr[box]; g[m], r[m] = y[m], 3e3
    m = ~out & ~shapely.contains(lake.buffer(-4.4), P) & (ends > .3) & (d < 30); g[m], r[m] = (FOOT[0][1] * ends + (LAKES[TANK] - 3.) * (1 - ends))[m], 3e3; goal[box], wr[box] = g, r      # the water is as deep as the wall is high; so the ground's slope from the bed to the garden, two cells wide, stays behind the wall

def pins(E, e, p): return X.pins(E, e, p, CLIMB)

def road_more(o): X.road_more(o)

def deck_more(o):
    X.deck_more(o)
    if o['name'] in (MMS, BF): o.update(median=1, paint=1)

POTS = {X.NAME: (7.2, 5, X.middle)}      # shrubs in clay pots on the median, every 7.2 m, and a lamp with two arms every 36 m (Mapillary, 27 January 2025)
