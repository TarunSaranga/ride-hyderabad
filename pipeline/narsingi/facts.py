"""What is known of Narsingi's and Manchirevula's roads; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's.

Sources: NASA ICESat-2 laser points on tar and decks (ground_points.csv, pipeline/section/laser.py), the radar map between them; photographs of KartaView (CC BY-SA 4.0, looked at only):
drives 10069929 (October 2024, service road beside the Ring Road), 2080658 and 2079814 (February 2020, the Ring Road). `guess:` marks what nobody measured."""
from geo import *
from scipy.interpolate import PchipInterpolator
import shapely
from shapely import LineString, Point

# The Ring Road from Kokapet's border round the bend and south: both carriageways lie within .3 m of each other. Laser, except where marked.
RING = [(-3840, 4328, -21.3), (-3746, 4381, -22.6), (-3640, 4445, -24.2),      # guess: the middle two, an even slope
        (-3552, 4505, -25.6), (-3515, 4540, -26.0), (-3480, 4578, -26.4), (-3445, 4622, -27.1),      # one laser point beside the ramps' bridge says -25.7, one -27.2
        (-3349, 4778, -28.4), (-3335, 4816, -29.2), (-3318, 5086, -32.9), (-3314, 5290, -35.4), (-3347, 5649, -39.6), (-3388, 5844, -40.0), (-3413, 5915, -39.7), (-3450, 6066, -39.7), (-3470, 6195, -39.8),
        (-3487, 6273, -39.3), (-3505, 6351, -38.9), (-3514, 6390, -38.4), (-3523, 6429, -38.0), (-3549, 6546, -35.2), (-3584, 6690, -31.6), (-3602, 6780, -30.0), (-3609, 6819, -29.4), (-3622, 6899, -27.6), (-3628, 6978, -25.4),
        (-3626, 7058, -23.4), (-3614, 7137, -21.3), (-3600, 7215, -19.4), (-3592, 7245, -19.2), (-3553, 7327, -19.2), (-3523, 7402, -19.1), (-3509, 7439, -19.9), (-3494, 7476, -20.8), (-3455, 7574, -23.2), (-3422, 7680, -25.7)]
# The branch to Gachibowli. No laser point lies on it south of z 3700; the radar map smears its bank over the culvert at z 4045 and over the road that passes below at z 4150.
# guess: an even slope at the height of the bank beside those two places; the road below then has the 5.5 m of free height that such openings are built with.
STEM = [(-3143, 3697, -8.7), (-3160, 3780, -9.5), (-3177, 3860, -10.4), (-3194, 3940, -11.4), (-3211, 4040, -12.3), (-3233, 4148, -12.5), (-3280, 4260, -12.8), (-3330, 4340, -13.3), (-3368, 4393, -14.0)]
EAST_RAMPS = [(-3368, 4393, -14.0), (-3390, 4410, -14.3), (-3440, 4465, -16.6), (-3491, 4515, -18.4)]      # laser at the middle two
FROM_WEST = [(-3747, 4369, -22.3), (-3640, 4428, -20.8), (-3548, 4455, -18.8), (-3460, 4430, -16.6), (-3376, 4391, -14.0)]      # laser in the middle; guess: the rest
OUTER = [(-3548, 4562, -18.4), (-3570, 4590, -19.2), (-3600, 4650, -21.4), (-3628, 4755, -25.0)]      # loop on the west side; laser but for the first
LOOPS = [(-3549, 4562, -18.4), (-3522, 4537, -18.3), (-3491, 4515, -18.4)]      # their bridge over the Ring Road. guess: level, so that 6 m stay free below it
INNER = [(-3539, 4571, -18.4), (-3562, 4597, -19.2), (-3579, 4793, -25.3)]
BELOW_N = [(-3338, 4137, -18.4), (-3280, 4142, -18.6), (-3262, 4142, -19.3), (-3252, 4144, -19.8), (-3214, 4153, -19.8), (-3189, 4157, -19.9)]      # guess: dug a metre deeper than the land beside it, as the photographs show it dip
CROSS = [(-3660, 7245, -25.9), (-3636, 7242, -26.2), (-3612, 7236, -26.6), (-3585, 7227, -26.6), (-3552, 7212, -26.5), (-3538, 7204, -26.6), (-3534, 7195, -26.8)]      # Manchirevula's road below the Ring Road: laser at three points
TRUNK = 'trunk'
# Low bridges over the Musi beside the Ring Road's viaduct: the two ramps of the junction, the western service road, the cycle track. Laser on the western ones, z 5901 to 5990, and on the ground
# north of the eastern ones. guess: the rest, and that the cycle track's bridge lies as high as the road beside it (photographs)
LINK_W = [(-3443, 5898, -45.7), (-3451, 5935, -45.9), (-3459, 5970, -45.8), (-3465, 5995, -45.1), (-3468, 6016, -44.1), (-3477, 6055, -42.1), (-3486, 6094, -40.4), (-3495, 6133, -39.9)]
LINK_E = [(-3387, 5951, -45.3), (-3400, 6000, -45.2), (-3410, 6046, -44.7), (-3421, 6094, -43.9), (-3429, 6132, -43.0), (-3437, 6171, -41.9), (-3446, 6210, -40.8), (-3454, 6249, -40.0), (-3462, 6289, -39.6)]
SERVICE_W = [(-3445, 5860, -44.0), (-3452, 5897, -45.6), (-3457, 5917, -45.9), (-3462, 5940, -45.5), (-3473, 5987, -44.7), (-3484, 6033, -42.8), (-3495, 6086, -40.3)]
TRACK = [(-3402, 6085, -44.4), (-3373, 5961, -45.3)]
PROFILES = [      # ways (or the class of road), points, how far beside the line an edge may lie
    (TRUNK, RING, 26.), (TRUNK, STEM, 26.), ({207842318, 1213736073, 393009748, 1213736072}, EAST_RAMPS, 12.), ({393009742, 1206397811, 1213736071}, FROM_WEST, 12.), ({207842293}, OUTER, 12.), ({207842305, 1206397793}, INNER, 12.), ({157809621, 207842311}, LOOPS, 12.),
    ({1151973008, 1151973006}, LINK_W, 9.), ({1151970876, 1151970874}, LINK_E, 9.), ({434881563, 434881553, 434881575}, SERVICE_W, 9.), ({1223709864}, TRACK, 9.), ({433544176, 1212217734, 824133048}, BELOW_N, 14.), ({434881547, 346324555, 346324556}, CROSS, 14.)]

# The flyover at Narsingi junction. Photographs of drive 10069929: spans only over the Ring Road and its two lanes, from about x -3450 to the eastern abutment beside the service road at x -3322;
# on both sides of them ramps between walls of patterned concrete blocks. guess: the two places to 10 m.
FLYOVER, OPEN = (208562898, 208562915), (-3450., -3322.)
# Laser on its deck and ramps: x, z, height
DECK = [(-3701, 5702, -39.5), (-3665, 5708, -38.4), (-3617, 5718, -37.0), (-3591, 5722, -36.2), (-3469, 5729, -32.3), (-3438, 5737, -31.6)]

ORR_SERVICE, MAIN, PUPPAL = 'ORR Service Road', 'Gandipet Road', 'Narsingi - Puppalaguda Main Road'
SPELL = {'Service Road': ORR_SERVICE, 'Narsing Nanakramkuda Service Road': 'Narsingi - Nanakramguda Service Road', 'APPA-Manchirevula-narsingI rOAD': 'APPA - Manchirevula - Narsingi Road', 'APPA-Manchirevula-Narsingi Road': 'APPA - Manchirevula - Narsingi Road'}
# Bridge of the Ring Road, how far its opening reaches past the mapped ends (the cycle track passes there too), and how long the walls are that hold its bank beside the road below.
# guess: 32 m of wall; earth would need a slope of 1 in 4 there
OPENINGS = {393009744: 8., 393009745: 8., 585928391: 1., 585928393: 1.}
WALL = 32.

# The Musi. Satellite pictures of April and December 2026: a dark channel some 10 m wide on OpenStreetMap's line, between reeds. Laser: the same level, -48.9, on nine days along 300 m above
# the Ring Road; -53.0 beside the old bridge at x -2885. guess: the level between, and that the falls lie below the two bridges.
MUSI, MUSI_W = 27935408, 5.5
POOLS = [(-3900., -3434., -48.9), (-3422., -2911., -51.0), (-2901., -2200., -53.0)]
WAYS = {
    # A stream passes below the Ring Road and its service roads in a pipe or box: the mapped "bridges" of 10 to 15 m are ordinary bank on top of it
    **{w: dict(bridge=False, layer=0) for w in (431651326, 431651340, 1234964855, 1234964859)},
    # Names the map lacks, as the addresses of Overture's places along them have them
    **{w: dict(name=PUPPAL) for w in (215075752, 420193800, 420674620, 826039733, 826039734, 1193894662)}, 1365129065: dict(name='Market Road'),
}


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['name'] == 'Flyover': e['name'] = 'Narsingi Flyover' if e['bridge'] else MAIN
        elif e['cls'] == 'primary' and not e['name']: e['name'] = MAIN
    for w in FLYOVER:
        e = next(e for e in E if w in e['ways'] and not e.get('given')); p = e['p'] = shapely.get_coordinates(LineString(e['p']).segmentize(6.)); s = cum(p); x = p[:, 0]; o = 1 if x[-1] > x[0] else -1
        for g in split(E, pos, e, [float(np.interp(v * o, x * o, s)) for v in OPEN], f'flyover{w}'):
            m = LineString(g['p']).interpolate(.5, normalized=True).x
            if not OPEN[0] < m < OPEN[1]: g.update(bridge=False, emb=True, layer=1)
    for w, more in OPENINGS.items():
        b = next(e for e in E if w in e['ways'] and not e.get('given'))
        for key in 'ab':
            e = next(e for e in E if e is not b and e['cls'] == 'trunk' and b[key] in (e['a'], e['b'])); first = e['a'] == b[key]; L = cum(e['p'])[-1]; at = [more, more + WALL]
            parts = split(E, pos, e, at if first else [L - v for v in at], f'open{w}{key}'); parts = parts if first else parts[::-1]
            if more > 2: parts[0].update(bridge=True, layer=1); parts = parts[1:]
            parts[0].update(bridge=False, emb=True, layer=1)
    c('Narsingi Flyover: spans from', OPEN[0], 'to', OPEN[1], 'and ramps between walls outside them'); return E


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
    """The same for decks and for the ramps before them: (sample, share of the way to the next one, height, weight)."""
    sc = cum(p); out = []
    for s, y in _profiles(e):
        k = min(int(np.searchsorted(sc, s, 'right')) - 1, len(sc) - 2); out.append((k, float((s - sc[k]) / (sc[k + 1] - sc[k])), y, 2500.))
    return out


def survey():
    """Heights of decks: (structure, x, z, height, weight)."""
    return [('Narsingi Flyover', *q, 2500.) for q in DECK]


def water():
    """Water that OpenStreetMap has as a line only; called by terrain_dem.py."""
    l = LineString(way_xz(next(e for e in load_osm('land') if e['id'] == MUSI))); out = []
    for a, b, y in POOLS:
        g = l.buffer(MUSI_W).intersection(shapely.box(a, PZ0, b, PZ1)).intersection(shapely.box(PX0, PZ0, PX1, PZ1).buffer(40)); g = max(getattr(g, 'geoms', [g]), key=lambda v: v.area).simplify(.3); out.append(dict(name='Musi River', y=y, raw=y, bank=y, poly=g, bed=g, firm=True))
    return out
