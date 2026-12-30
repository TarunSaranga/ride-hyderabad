"""What is known of the roads in the Financial District and Nanakramguda; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's.

Sources: NASA ICESat-2 laser points (ground_points.csv, pipeline/section/laser.py), the radar map between them; photographs of Mapillary (CC BY-SA 4.0, looked at only): drives of September 2018, June and
November 2020, April, July and October 2025 along the Ring Road, below it at Nanakramguda and at the Kokapet junction. `guess:` marks what nobody measured."""
from geo import *
from scipy.interpolate import PchipInterpolator
import shapely
from shapely import LineString, Point

# The Outer Ring Road from Gachibowli's border south to Narsingi's. The radar map of 2011 to 2015 has the finished bank, but blurs its 30 m of width with the land beside it, so its reading is the least the
# road can have. Laser at z 3537 to 3567. guess: where a road passes below, as high as 5.5 m of free height and a deck of 1.7 m ask for (photographs: lorries and buses pass below both).
STEM = [(-2632, 1280, 16.6), (-2642, 1319, 15.7), (-2661, 1396, 14.2), (-2680, 1474, 12.9), (-2699, 1551, 11.9), (-2718, 1629, 11.2), (-2745, 1745, 10.5), (-2774, 1862, 10.2), (-2803, 1978, 9.4), (-2832, 2095, 8.4), (-2850, 2173, 7.2),
        (-2868, 2250, 5.7), (-2887, 2328, 4.3), (-2905, 2406, 2.7), (-2923, 2484, .9), (-2935, 2563, -.6), (-2946, 2642, -1.9), (-2956, 2721, -3.5), (-2969, 2800, -5.2), (-2985, 2878, -6.8), (-3000, 2957, -8.2), (-3015, 3035, -9.6),
        (-3030, 3114, -10.3), (-3045, 3192, -10.4), (-3059, 3271, -9.7), (-3074, 3349, -9.1), (-3090, 3427, -8.4), (-3106, 3506, -7.8), (-3127, 3560, -7.7), (-3131, 3610, -8.0)]
# Its branch to Patancheru through the Kokapet junction, where two lanes of the roundabout pass below. Laser at x -5932. guess: the crown of 1.5 m over what the radar map shows between the two openings
WEST = [(-5975, 3232, -14.2), (-5932, 3255, -13.9), (-5882, 3273, -13.3), (-5836, 3295, -12.4), (-5790, 3316, -11.2), (-5744, 3338, -9.7), (-5700, 3360, -8.5), (-5661, 3379, -7.9), (-5608, 3406, -7.7), (-5556, 3434, -8.0), (-5519, 3454, -9.2),
        (-5474, 3477, -10.2), (-5429, 3501, -10.6), (-5384, 3525, -10.4), (-5339, 3548, -9.9), (-5294, 3572, -9.5), (-5230, 3604, -9.3), (-5170, 3632, -9.2)]
# The lane that climbs to it beside a wall of concrete blocks: 1.3 m below the road at z 1805, 2.8 m at 1829, 3.8 m at 1852 (Mapillary 1224990929379821, 2073958183411900, 1858131414757801; read by eye, good to half a metre)
CLIMB = [(-2840, 2005, 2.8), (-2810, 1915, 4.8), (-2795, 1852, 6.6), (-2790, 1829, 7.6), (-2786, 1805, 8.9), (-2771, 1754, 10.3), (-2764, 1725, 10.6), (-2745, 1680, 10.9)]
# The roads below, at the height of the land on both sides of the bank
BELOW_S = [(-2790, 2097, 1.4), (-2832, 2087, 1.2), (-2876, 2075, 1.7)]
BELOW_N = [(-2785, 2109, 1.3), (-2832, 2098, 1.2), (-2879, 2086, 1.7)]
UNDER_A = [(-5662, 3429, -15.3), (-5664, 3409, -15.4), (-5657, 3381, -15.4), (-5637, 3359, -15.2), (-5624, 3353, -14.9)]
UNDER_B = [(-5548, 3405, -14.9), (-5551, 3425, -15.3), (-5560, 3444, -15.4), (-5574, 3457, -15.3), (-5592, 3466, -15.2)]
# The track on the dam of Wipro Lake. The radar map blurs it with the low land behind it. guess: one metre above the water, which it holds back
DAM = [(-4540, 1467, 12.0), (-4525, 1460, 12.0), (-4500, 1459, 12.0), (-4439, 1471, 12.0), (-4374, 1489, 12.0), (-4308, 1508, 12.0), (-4262, 1519, 12.0), (-4239, 1524, 12.0), (-4193, 1534, 12.1)]
TRUNK = 'trunk'
PROFILES = [(TRUNK, STEM, 40.), (TRUNK, WEST, 26.), ({433544168, 589252274, 117032491, 433544165}, CLIMB, 14.), ({433544166}, STEM, 40.),
            ({157809622}, BELOW_S, 6.), ({163910840}, BELOW_N, 6.), ({431816062}, UNDER_A, 5.), ({431816062}, UNDER_B, 5.),
            ({419675388, 1347947587, 1347947586, 1148807607, 1347947585}, DAM, 5.)]
# Bridge, how long the walls are that hold its bank beside the opening (photographs: concrete blocks or panels up to the edge of the road, some 30 m, then a slope with bushes)
WALL = 32.
OPENINGS = {207842281, 207842292, 207842287, 207842295, 431816050, 431816051, 431816054, 431816057}
# Below the bridge at z 1745 the map has no road. guess: a path of the Boulder Hills golf course, which lies on both sides; as low as the land west of the bank, rising again towards the pond in the east.
PATH = [(-2812, 1729, 5.0), (-2790, 1734, 4.4), (-2740, 1746, 4.2), (-2708, 1754, 4.6), (-2672, 1763, 8.9)]
PATH_W = 7.

RING, SERVICE, HALF = 'Outer Ring Road', 'ORR Service Road', 'Narsingi - Nanakramguda Service Road'
SPELL = {'Service Road': SERVICE, 'Narsing Nanakramkuda Service Road': HALF, 'Road No 2': 'Road No. 2', 'Road No.2': 'Road No. 2', 'Road No 1': 'Road No. 1', 'Road No.1': 'Road No. 1', 'MySpace Road': 'Myscape Road', 'Wave Rock Road': 'WaveRock Road',
         'Khajaguda Nanakramguda Road': 'Khajaguda - Nanakramguda Road', 'Golden Mile Extention Road': 'Golden Mile Road', 'ADP Blvd': 'ADP Boulevard', 'ADP BLVD': 'ADP Boulevard', 'Walkway, JOC': '', 'HMWSSB': '', 'Right 1': '', 'Right 3': '',
         **{v: '' for v in ('Residents Parking Entry', 'Visitor Parking Entry', 'Parking Entry', 'District 1 Entry', 'District 1 Exit', 'Sumadhura Acropolis Entry', 'Brigade Towers Driveway', 'Wipro SEZ Parking Route')}}
WAYS = {      # streams pass below these in a pipe or box: the mapped "bridges" of 9 to 16 m are ordinary bank on top of it
    **{w: dict(bridge=False, layer=0) for w in (1234675454, 1234675456, 1021657672)},
    **{w: dict(emb=False) for w in (431816043, 529461439, 718323223)}}      # ramps of the Kokapet junction on ordinary slopes: as "embankments" they lost their own height and got the slope of the bank beside them
LAKES = {'Wipro Lake': 10.95}      # laser: 11.06, 10.93 and 10.88 on three days of 2019 to 2021


def shape(E, pos, split, c):
    for e in E:
        if not e.get('given'): e['name'] = SPELL.get(e['name'], e['name'])
    n = 0
    for w in OPENINGS:
        b = next(e for e in E if w in e['ways'] and not e.get('given'))
        for key in 'ab':
            e = next((e for e in E if e is not b and e['cls'] == 'trunk' and not e.get('given') and not e['bridge'] and not e['emb'] and b[key] in (e['a'], e['b'])), None)
            if e is None: continue
            first = e['a'] == b[key]; L = cum(e['p'])[-1]
            if L < WALL + 12: e.update(emb=True, layer=1); n += 1; continue
            parts = split(E, pos, e, [WALL if first else L - WALL], f'open{w}{key}'); parts = parts if first else parts[::-1]
            parts[0].update(bridge=False, emb=True, layer=1); n += 1
    c('Outer Ring Road:', n, 'pieces of bank between walls beside its openings'); return E


def _profiles(e):
    """Profiles that an edge follows: (points along the edge, their heights)."""
    l = LineString(e['p'])
    for ways, pts, lim in PROFILES:
        if e['cls'] != ways if isinstance(ways, str) else not ways & set(e['ways']): continue
        q = np.array(pts, float); line = LineString(q[:, :2]); f = PchipInterpolator(cum(q[:, :2]), q[:, 2])
        for s in np.linspace(0, l.length, max(2, int(l.length / 12) + 1)):
            p = l.interpolate(s); t = line.project(p)
            if .5 < t < line.length - .5 and line.distance(p) < lim: yield float(s), float(f(t))


def known(E):
    """Heights of roads on the ground: (edge, metres along it, height, weight)."""
    return [(i, s, y, 60.) for i, e in enumerate(E) if not (e.get('given') or e['bridge'] or e['tunnel'] or e['emb']) for s, y in _profiles(e)]


def pins(E, e, p):
    """The same for decks and for the banks between walls: (sample, share of the way to the next one, height, weight)."""
    sc = cum(p); out = []
    for s, y in _profiles(e):
        k = min(int(np.searchsorted(sc, s, 'right')) - 1, len(sc) - 2); out.append((k, float((s - sc[k]) / (sc[k + 1] - sc[k])), y, 2500.))
    return out


def hold(E, goal, wr, near):
    """The cut below the bridge that no mapped road uses."""
    X, Z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); q = np.array(PATH, float); l = LineString(q[:, :2]); P = shapely.points(X, Z); d = shapely.distance(P, l); m = (d < PATH_W + 10) & (near > 1.5) & (wr < 1e6)
    y = np.interp(shapely.line_locate_point(l, P[m]), cum(q[:, :2]), q[:, 2]); w = np.where(d[m] < PATH_W, 2e4, 400 * np.exp(-(d[m] - PATH_W) / 2)); g, r = goal[m], wr[m]; k = w > r; g[k], r[k] = y[k], w[k]; goal[m], wr[m] = g, r
