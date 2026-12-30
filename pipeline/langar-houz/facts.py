"""What is known of the roads and the ground of Langar Houz, Rethibowli and Attapur beyond OpenStreetMap; read by pipeline/section/. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's
(metres above sea less 560). Sources and how sure each is: docs/research/areas/langar-houz.md; `guess:` marks what nobody measured."""
from geo import *
from pathlib import Path
import numpy as np, shapely
from shapely import LineString
import sys; sys.path.insert(0, f'{ROOT}/pipeline')
from section import expressway as X
from section.dual import spread

LHF, LHR, GR, IRR = 'Langar House Flyover', 'Langar House Road', 'Golconda Road', X.BELOW

# Levels of the water, from NASA's laser on it (pipeline/section/laser.py) and from Golconda next door, where both sections share a lake
LAKES = {'water 642471507': -65.2, 'Langar Hauz': -51.8, 'water 147232592': -51.9, 'Shah Hatim Talab': -40.2}
# The Musi fills its bed only after rain; most of the year hyacinth and grass stand on it (photos of June 2020; Sentinel-2 of 7 April 2026: mats.json, made by pipeline/moosapet/mats.py)
RIVER = 'water 642471507'; KEEP = (RIVER, 'Langar Hauz')
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}

SPELL = {'Golkonda Road': GR, 'Golconda Rd': GR, 'Easwer Theattre Road': 'Eashwar Theatre Road', 'Amina Masjid': 'Amina Masjid Road', '\\': '', 'Number 8A': 'Street No. 8A', 'Dwarakami': '', 'K M G Road': 'KMG Road', 'Gudi Malkapur Road': 'Gudimalkapur Road',
         'Janapriya Utopia Road': 'Jana Priya Utopia Road', 'Gudimalkapur Basthi Road': 'Gudimalkapur Basti Road', 'P.V. Narasimha Rao Flyover': X.NAME, 'Flyover': X.RAMP}

UP, DOWN = (1124070421, 1203042050, 375640707), (1203042052, 1203042048, 1203042049)      # the ramps of Laxmi Nagar: up on the east side, down on the west side (opened in March 2022: 195 m long, 7 m wide)
SOUTH = (1124359191, 1203886569)      # the ramps of Upparpally begin at our southern border
SERVICE = (238304702, 238304703, 1134451121)      # beside the Langar House Flyover

WAYS = {
    # The bridges over the Musi: two lanes and a half each, a low kerb between them, a footway and a white railing of concrete on the outer sides (Mapillary 143304997777452, 490011235575461, June 2020)
    431916192: dict(lanes=2, w=8.6, fix=True), 431916193: dict(lanes=2, w=8.6, fix=True), 1291209874: dict(lanes=2, w=8.6, fix=True),
    **{w: dict(lanes=2, w=7.) for w in SERVICE}, 380186812: dict(fix=True), 380186814: dict(fix=True),
    **{w: dict(lanes=1, w=6.3, fix=True, over=True, name=X.RAMP) for w in (*UP[1:], *DOWN[:2], *SOUTH)},
    1203042051: dict(lanes=1, w=5.), 1124070421: dict(lanes=1, w=5.5), 1203042049: dict(lanes=1, w=5.5),
}

DUAL = [dict(names=(LHF,), w=7.1, lanes=2, median=.76, bridge=True),                                                       # beams on single round piers, a wall of concrete between the halves
        dict(names=(LHR,), w=8.6, lanes=2, median=1.4, where=lambda x, z: not (6380 < z < 7020)),                           # flower beds between yellow and black kerbs, cars stand along both sides
        dict(names=(IRR,), w=8.6, lanes=2, median=.8, bridge=True, where=lambda x, z: 7080 < z < 7265)]

# Inner Ring Road below the expressway: three lanes a side and a divider 7 m wide between walls with yellow and black bars, in which the piers stand (photos of 2016 to 2020). Beside the ramps of Laxmi Nagar two lanes and a
# hard shoulder a side. (z on the axis, metres from it to the middle of the carriageway, share). At both ends of the bridges the carriageway that goes north passes under the expressway (frames 109, 110, 118 and 119): OpenStreetMap's line
WIDE, NARROW, SQUEEZED = 10.5, 7.6, (5868., 6096.)
WEST = [(4790., 8.75, 0), (4850., 8.75, 1), (5830., 8.75, 1), (5880., 7.2, 1), (6085., 7.2, 1), (6135., 8.75, 1), (6925., 8.75, 1), (6975., 8.75, 0), (7365., 8.75, 0), (7425., 8.75, 1), (8540., 8.75, 1), (8700., 8.75, 1)]
EAST = [(4850., 8.75, 0), (4940., 8.75, 1), (5830., 8.75, 1), (5880., 7.2, 1), (6085., 7.2, 1), (6135., 8.75, 1), (6955., 8.75, 1), (7018., 11., 1), (7054., 16., 1), (7084., 15.5, 0), (7375., 8.75, 0), (7435., 8.75, 1), (8540., 8.75, 1), (8700., 8.75, 1)]
# The ramps of Laxmi Nagar: walls beside the carriageway at their feet, higher up at the edge of the deck, and in the end into the outer lane of the expressway
RAMP = [(5862., 9., 0), (5896., 14.6, 1), (6110., 14.4, 1), (6200., 12.4, 1), (6274., 4.26, 1)]
# Their heights. The eastern one climbs from z 5885 on, 1.5 m by 5935 (photos of June and July 2020: the wall beside a rider's head) and 3 m of free height by 6012; the western one was met by the laser at -49.9 by z 6028.
# guess: that both reach the expressway's height by z 6150 and run level with it from there on
CLIMB = {**{w: [(5880., -52.05), (5900., -51.7), (5935., -50.6), (5973., -49.3), (6012., -47.9), (6060., -46.5), (6100., -45.6), (6150., -45.05), (6200., -44.95), (6274., -45.25)] for w in UP[1:]},
         **{w: [(5933., -52.25), (5958., -52.35), (5975., -52.0), (6000., -51.0), (6028., -49.9), (6060., -48.4), (6100., -46.7), (6135., -45.5), (6170., -45.1), (6200., -44.95), (6274., -45.25)] for w in DOWN[:2]}}
MUSI_BRIDGE = {431916192, 431916193, 1291209874}

X.FRAMES.update({'109': (4922.6, 4907.0), '110': (4923.2, 4907.8), '118': (4914.6, 4896.4), '119': (4915.6, 4897.4)})


# The strip below the expressway in which the piers stand: green shrubs behind walls, north of the Musi of concrete with yellow bars, south of it of grey stone (photos of June 2020). No walls between the frames at the river
UNDER = dict(wide=8.2, step=1.9, rows=[.75, 1.75, 2.9], bushes=[('duranta', 1.3, 1.9), ('duranta', 1.4, 2.), ('conocarpus', .24, .36), ('conocarpus', .2, .3), ('conocarpus', .26, .4), ('conocarpus', .2, .34), ('lantana', .8, 1.2), ('castor', .5, .8), ('areca', .4, .6), ('oleander', .45, .65)])
PLANTERS = {IRR: [dict(UNDER, kind='planter_bars', where=lambda x, z: z < 6935), dict(UNDER, kind='planter_stone', where=lambda x, z: z > 7420)]}

def shape(E, pos, split, c):
    own_ = lambda e: not e.get('given')
    for e in E:
        if not own_(e): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['cls'] == 'trunk' and not e['name'] and e['p'][:, 1].min() > 4640: e['name'] = LHR if e['p'][:, 0].min() < 4800 else GR      # NH 163 from Nanal Nagar through Langar Houz to Bapu Ghat has no name on the map
        if e['name'] == X.NAME: e.update(lanes=2, w=X.WAY, w0=X.WAY, fix=True, over=True)
        if e['name'] == LHF and not e['bridge']: e['name'] = LHR if e['p'][:, 1].max() < 6320 or e['p'][:, 1].min() > 7020 else LHF
    X.halves(E, pos, c)
    ring = lambda e: e['name'] == IRR and not e['bridge']
    for e in [e for e in E if ring(e) and own_(e)]:      # where the ramps take room the carriageway is narrower
        l = LineString(e['p']).segmentize(3.); q = shapely.get_coordinates(l); s = cum(q); cuts = [float(np.interp(z, *(v if q[0, 1] < q[-1, 1] else [a[::-1] for a in v]))) for z in SQUEEZED for v in [(q[:, 1], s)] if min(q[0, 1], q[-1, 1]) < z < max(q[0, 1], q[-1, 1])]
        for g in split(E, pos, e, cuts, f'ring{e["ways"][0]}{round(float(q[0, 1]))}'):
            z = shapely.get_coordinates(LineString(g['p']).interpolate(.5, normalized=True))[0, 1]; n = SQUEEZED[0] < z < SQUEEZED[1]; w = NARROW if n else WIDE; g.update(w=w, w0=w, lanes=2 if n else 3, fix=True)
    X.lay(E, pos, lambda e: ring(e) and e['p'][0][1] > e['p'][-1][1], 1, WEST, c, 'carriageway to the north')
    X.lay(E, pos, lambda e: ring(e) and e['p'][0][1] < e['p'][-1][1], -1, EAST, c, 'carriageway to the south')
    X.lay(E, pos, lambda e: set(UP) & set(e['ways']), -1, RAMP, c, 'ramp up'); X.lay(E, pos, lambda e: set(DOWN) & set(e['ways']), 1, RAMP, c, 'ramp down')
    # Beside the feet of the ramp up at Laxmi Nagar a lane goes on between its wall and the houses
    for e in X.lay(E, pos, lambda e: e['cls'] == 'tertiary' and not e['name'] and own_(e) and inside(e, 4950, 5860, 4965, 6110), -1, [(5862., 19.5, 0), (5890., 20.4, 1), (6035., 20.2, 1), (6078., 19., 0)], c, 'lane beside the ramp'): e.update(w=4.6, w0=4.6, lanes=1, fix=True)
    spread(E, pos, c, DUAL)
    # Where the Langar House Flyover comes down at Bapu Nagar the lane beside it keeps outside its wall; OpenStreetMap draws it through the ramp
    l = max((LineString(e['p']) for e in E if e['name'] == LHF and e['bridge'] and inside(e, 3700, 6300, 4100, 7100)), key=lambda l: l.interpolate(l.project(shapely.Point(3812, 7008))).distance(shapely.Point(3700, 6900)))
    def beside(q):
        s = shapely.line_locate_point(l, shapely.points(q)); a, b = (shapely.get_coordinates(shapely.line_interpolate_point(l, np.clip(s + k, 0, l.length))) for k in (-1., 1.)); u = b - a; n = np.stack([-u[:, 1], u[:, 0]], 1) / np.hypot(*u.T)[:, None]; n *= np.sign(n[:, 1:]); d = ((q - (a + b) / 2) * n).sum(1)
        t = np.clip((np.hypot(*(q - q[np.hypot(*(q - np.array([3763.5, 7035.])).T).argmin()]).T)) / 26, 0, 1); return n * (np.clip(7.7 - d, 0, None) * t * t * (3 - 2 * t))[:, None]
    nudge(E, pos, lambda e: e['name'] == LHR and not e['bridge'] and inside(e, 3785, 7000, 3825, 7030), beside, c, 6., 'lane beside the flyover')
    # A path below the expressway at the river runs between the leg of a frame and the carriageway
    nudge(E, pos, lambda e: 281984583 in e['ways'] and max(q[0] for q in e['p']) > 4910, lambda q: np.stack([np.clip(4910. - q[:, 0], 0, 5) * np.clip((7072 - q[:, 1]) / 14, 0, 1), 0 * q[:, 0]], 1), c, 2.4, 'path at the river')
    return E

def inside(e, x0, z0, x1, z1): x, z = LineString(e['p']).interpolate(.5, normalized=True).coords[0]; return x0 < x < x1 and z0 < z < z1

def nudge(E, pos, pick, by, c, w, what):
    """Pieces of road pushed aside: `by` gives the way for an array of points. Side roads follow."""
    mine, moved = [e for e in E if not e.get('given') and pick(e)], {}
    for e in mine:
        q = shapely.get_coordinates(LineString(e['p']).segmentize(3.)); g = q + by(q); e.update(w=w, w0=w, lanes=1, fix=True)
        for k, i in ((e['a'], 0), (e['b'], -1)): g[i] = moved.setdefault(k, (np.array(pos[k], float), g[i].copy()))[1]
        e['p'] = g
    X.follow(E, pos, mine, moved); c(what + ':', len(mine), 'pieces, moved by up to', round(max((float(np.hypot(*(b - a))) for a, b in moved.values()), default=0), 1), 'm at the ends')


def ground():
    """Streets that the radar map lays too high, because it saw the viaduct over them; 55 m to both sides the usual .9 m remains."""
    return X.STREET

def pins(E, e, p):
    if MUSI_BRIDGE & set(e['ways']): return [(k, 0., -60.7, 2500.) for k in range(0, len(p) - 1, 3)]      # 10 m of free height and the girder below a deck that the laser met at -47.7; +-.7 m
    return X.pins(E, e, p, CLIMB)

def road_more(o):
    X.road_more(o)
    if o['name'] == IRR and o['bridge']: o['w'] = 7.4

def deck_more(o):
    X.deck_more(o)
    if o['name'] == LHF: o['pipe'] = 'red'
    if o['name'] == IRR: o.update(walk=[1.5, 0], rail='beams', paint=1)

POTS = {X.NAME: (7.2, 5, X.middle)}      # shrubs in clay pots on the median, every 7.2 m, and a lamp with two arms every 36 m (KartaView 9024217, June 2024, +-1 m)
