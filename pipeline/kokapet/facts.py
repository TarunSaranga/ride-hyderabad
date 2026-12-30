"""What is known of Kokapet's roads and lakes; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's.

Sources: NASA ICESat-2 laser points (ground_points.csv, pipeline/section/laser.py), the radar map between them; 99 photographs of Mapillary along Shankarpalli Road (drive btNREg8rCaLVJvyZ6epBwu, 3 December 2026,
CC BY-SA 4.0, looked at only). `guess:` marks what nobody measured."""
from geo import *
from scipy.interpolate import PchipInterpolator
import shapely
from shapely import LineString, Point
from section.dual import spread

# The Outer Ring Road between the Financial District's border and Narsingi's. Laser at ten places; its ends are the neighbours' own numbers (WEST and RING in their facts.py).
RING = [(-5230, 3604, -9.3), (-5170, 3632, -9.2), (-5130, 3657, -10.0), (-5035, 3705, -10.9), (-4835, 3810, -11.9), (-4404, 4035, -15.3), (-4321, 4075, -16.3), (-4243, 4112, -16.9), (-4117, 4182, -18.0), (-3950, 4268, -19.9), (-3840, 4328, -21.3), (-3746, 4381, -22.6)]
# Two streets of Kokapet pass below it. Laser on the ground beside both: -23.3 to -23.6 at the western one, -22.0 on the tar beside the eastern one.
# guess: that they dip as far as the 4.5 m of free height ask for which such an opening has under a deck of 1.2 m
UNDER_W = [(-4222, 4056, -23.3), (-4236, 4082, -23.4), (-4249, 4108, -23.4), (-4262, 4128, -23.4), (-4275, 4148, -23.3)]
TRUNK = 'trunk'
PROFILES = [(TRUNK, RING, 26.), ({348677246}, UNDER_W, 6.)]
WALL = 32.      # guess: length of the walls that hold the bank beside an opening, as at Nanakramguda
OPENINGS = {529191383, 529191384, 529191386, 529191399}

RINGNAME, SERVICE, MAIN, WEST_MAIN = 'Outer Ring Road', 'ORR Service Road', 'Gandipet Road', 'Shankarpalli Road'
SPELL = {'Service Road': SERVICE, 'Golden Mile Extention Road': 'Golden Mile Road', 'Golden Mile Extention road': 'Golden Mile Road', 'Pavani Boulevard Rd': 'Pavani Boulevard Road', 'Kokapet Grampanchayath Road': 'Kokapet Grampanchayat Road', 'MyHome Tarkshya Road': 'My Home Tarkshya Road', 'Flyover': MAIN}
CIRCLE = -5575.      # the roundabout, where the road from Narsingi goes on as the one to Shankarpalli
WAYS = {      # streams pass below these in a pipe or box: the mapped "bridges" of 4 to 23 m are ordinary bank on top of it
    **{w: dict(bridge=False, layer=0) for w in (1371971363, 1371971365, 1021657662, 1021657656, 1021657658, 1078501511, 1302411376, 965656652, 1192060143)},
    **{w: dict(emb=False) for w in (431816045, 529191374, 1206397810, 718323223)},      # ramps on ordinary slopes, as next door
    # guess: these two "tunnels" of 111 and 137 m are covered walks inside the GAR office park, not cuttings in its ground
    **{w: dict(tunnel=False, layer=0) for w in (1131471863, 1131471864)}}
# Laser: Kokapet Lake -23.70 and -23.56 in April 2024 and 2025, the pond south of it -27.7 on three days of 2021 to 2026. Osman Sagar lay between -14.2 and -19.4 on six days; its full level is 1,790 feet (-14.4).
# guess: one metre below that on 13 December 2026, when a strip of bare sand some 25 m wide ran along its shore on the satellite picture
LAKES = {'Kokapet Lake': -23.6, 'water 1120726034': -27.75, 'Osman Sagar': -15.4}
# Two lanes and a strip of tar outside the line on each side, between them a divider with a hedge, some 4.5 m (photographs)
DUAL = [dict(names=(WEST_MAIN,), w=8.2, lanes=2, median=4.5)]


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['cls'] == 'primary' and not e['name']: e['name'] = WEST_MAIN if LineString(e['p']).interpolate(.5, normalized=True).x < CIRCLE else MAIN
    n = 0
    for w in OPENINGS:
        b = next(e for e in E if w in e['ways'] and not e.get('given'))
        for key in 'ab':
            e = next((e for e in E if e is not b and e['cls'] == TRUNK and not e.get('given') and not e['bridge'] and not e['emb'] and b[key] in (e['a'], e['b'])), None)
            if e is None: continue
            first = e['a'] == b[key]; L = cum(e['p'])[-1]
            if L < WALL + 12: e.update(emb=True, layer=1); n += 1; continue
            parts = split(E, pos, e, [WALL if first else L - WALL], f'open{w}{key}'); parts = parts if first else parts[::-1]
            parts[0].update(bridge=False, emb=True, layer=1); n += 1
    c('Outer Ring Road:', n, 'pieces of bank between walls beside its openings'); return spread(E, pos, c, DUAL)


def _profiles(e):
    """Profiles that an edge follows: (points along the edge, their heights)."""
    l = LineString(e['p'])
    for ways, pts, lim in PROFILES:
        if e['cls'] != ways if isinstance(ways, str) else not ways & set(e['ways']): continue
        q = np.array(pts, float); line = LineString(q[:, :2]); f = PchipInterpolator(cum(q[:, :2]), q[:, 2])
        for s in np.linspace(0, l.length, max(2, int(l.length / 12) + 1)):
            p = l.interpolate(s); t = line.project(p)
            if .5 < t < line.length - .5 and line.distance(p) < lim: yield float(s), float(f(t))


# Streets of the new quarter that were laid on earth heaped up after most laser passes: only the pass of 26 January 2026 counts there, not the one of 2020, seven metres lower
FILLED = [(-7168., 4484., -5.1), (-7166.7, 4500., -5.1), (-7165.5, 4512.7, -5.)]


def known(E):
    """Heights of roads on the ground: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel'] or e['emb']: continue
        l = LineString(e['p']); out += [(i, s, y, 60.) for s, y in _profiles(e)] + [(i, float(l.project(Point(x, z))), y, 60.) for x, z, y in FILLED if l.distance(Point(x, z)) < 6]
    return out


def pins(E, e, p):
    """The same for decks and for the banks between walls: (sample, share of the way to the next one, height, weight)."""
    sc = cum(p); out = []
    for s, y in _profiles(e):
        k = min(int(np.searchsorted(sc, s, 'right')) - 1, len(sc) - 2); out.append((k, float((s - sc[k]) / (sc[k + 1] - sc[k])), y, 2500.))
    return out


def hold(E, goal, wr, near):
    """No ground below the water beside a lake: the radar map saw all three of them lower than they are."""
    X, Z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); P = shapely.points(X, Z); bare = Grid(load('dem')['bare']).at(X, Z)
    for w in load('dem')['water']:
        if w['name'] not in LAKES: continue
        d = shapely.distance(P, w['poly']); y = w['y'] + .35 + .03 * np.minimum(d, 40); m = (near > 5.7) & (d > 0) & (d < 90) & (bare < y) & (wr < 300); goal[m], wr[m] = y[m], 60
