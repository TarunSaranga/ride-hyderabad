"""What is known of Khanamet's roads (docs/research/areas/khanamet.md). Ways are OpenStreetMap's numbers. Every value says where it comes from; `guess:` marks the others."""
from geo import *
import shapely
from shapely import LineString, Point
from khanamet import rail

KPHB = (365066131, 434906556)
ROB_N, ROB_S = (1066016620, 1066016622, 1066016625, 1201844403, 1201849147), (1066016623, 1066016624, 1201844405, 1201849149, 1236220048)
WAYS = {
    # Kaithalapur bridge over the railway, opened 21 June 2022: four lanes, 675.5 m long and 16.6 m wide (The News Minute). guess: 0.7 m of that are the parapets of each half
    **{w: dict(name='Kaithalapur Bridge', lanes=2, w=7.5, fix=True) for w in ROB_N + ROB_S},
    # KPHB Road's flyover: two lanes each way with a kerbed median between them (KartaView pictures); OpenStreetMap has three. guess: 3.7 m a lane
    **{w: dict(lanes=2, w=7.4, fix=True) for w in KPHB},
}
MAIN = {'Hitec - Kukatpally Main Road': 'HITEC City–Kukatpally Main Road'}      # one road, one name: as it is written south of our border
SIDES = [(315420569, 563741060)]        # its two halves up the hill past Lodha Bellezza. guess: they lie at one height; the radar map tilts them by up to 1.9 m over 11 m

# The road under the railway at HITEC City station, opened 5 April 2021: four lanes, 20.60 m wide, 410 m long with its approaches; a service road of 9 m on HITEC City's side and one of
# 11 m on Kukatpally's (NewsMeter, 5 April 2021). OpenStreetMap draws its two halves 2 m apart.
# guess: two boxes side by side with three walls of 0.9 m, so 8.95 m clear in each and 9.85 m from middle to middle. The map lets the western approach meet the crossing 95 m from the
# rails, so the trench is shorter than the 410 m.
RUB_N, RUB_S = (826148930, 826148931, 826148932, 826148933), (29050825, 434906531, 129208713, 563599459, 434906534)
RUB_W, RUB_APART = 8.35, 9.85
RUB_AT = (139.5, -3727.5)
# The two older crossings 200 m further west: one way north (way 29251791, in use since January 2024 by OpenStreetMap's note) and a pair of halves.
OLD = {29251791: (-107., -4026.), 1198917114: (-71., -3995.), 1198917116: (-63., -3987.)}
OLD_NEAR = {563608103: 'b', 29251788: 'a', 693139597: 'b', 1198917113: 'a', 1198917115: 'b', 29251786: 'a'}      # the roads that lead into them, and which end does
OLD_LONG = 95.      # metres of approach that may dip
# Free height. guess: 5.5 m at the station, as the city builds four-lane underpasses; 3.6 m in the old ones, the usual size of the railway's small subways
STATION = {129208706, 129208707, 129208711, 340127487, 354536756}      # the old footbridge of the station, its stairs and the paths on the platforms: src/landmarks/hitec-rail draws them
FREE = {'new': 5.5, 'old': 3.6}
COVER = .35         # metres of ballast over the slab. guess


def deck_more(o):
    """Cross-section of KPHB Road's flyover: about 2.2 m of raised median with pots and lamps on it, yellow and black walls outside (KartaView). guess: the widths, from the axes 9.8 m apart.
    Over the platforms of HITEC City station src/landmarks/hitec-rail draws what carries it: `held`, from and to along the deck."""
    if o['name'] != 'KPHB Road': return
    o.update(w=9.0, median=1); p = np.array(o['pts']); s = cum(p[:, [0, 2]]); u, v = rail.station(p[:, 0], p[:, 2]); k = (u > 280) & (u < 390) & (v > -30) & (v < 9)
    if k.any(): o['held'] = [[round(float(s[k][0]), 1), round(float(s[k][-1]), 1)]]


POND = (305., -2575.)
DRIVE, DRIVE_END = 129198044, (254.3, -3531.8)


def shape(E, pos, split, c):
    for e in E:
        if not e.get('given'): e['name'] = 'HITEC City Underpass' if set(e['ways']) & {*RUB_N, *RUB_S} else MAIN.get(e['name'], e['name'])      # a name of its own: roads of one name dip together
    E[:] = [e for e in E if not STATION & set(e['ways'])]
    for e in E:      # the drive to the old booking hall ends on its forecourt, not on the platform as the map has it
        if DRIVE in e['ways'] and not e.get('given'):
            for key, k in (('a', 0), ('b', -1)):
                if np.hypot(*(e['p'][k] - (237.6, -3533.5))) > 6: continue
                q = LineString(e['p'][::1 if k else -1]); t = q.project(Point(DRIVE_END)); p = np.array([*[v for v in q.coords if q.project(Point(v)) < t - .5], q.interpolate(t).coords[0]]); e['p'] = p if k else p[::-1]; pos[e[key]] = e['p'][k].copy(); c('drive to the old booking hall cut by', round(q.length - t, 1), 'm')
    M = _middle(E); S = cum(M); line = LineString(M); at = line.project(Point(RUB_AT)); moved = {}
    def shift(p, side):
        """Pushes a point of one half sideways until it lies half of RUB_APART from the middle; eased in where the halves part."""
        t = line.project(Point(p)); a, b = np.array(line.interpolate(max(t - 1, 0)).coords[0]), np.array(line.interpolate(min(t + 1, S[-1])).coords[0]); u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]]) * side
        o = np.array(line.interpolate(t).coords[0]); f = min(np.clip(t / 45, 0, 1), np.clip((S[-1] - t) / 14, 0, 1)); f = f * f * (3 - 2 * f); return p + ((o + n * RUB_APART / 2) - p) * f
    for ways, side in ((RUB_N, 1), (RUB_S, -1)):
        for e in E:
            if e.get('given') or not set(e['ways']) & set(ways): continue
            p = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); q = np.array([shift(v, side) for v in p]); e['p'] = q; e['lanes'], e['w'], e['w0'], e['fix'] = 2, RUB_W, RUB_W, True
            for key, k in (('a', 0), ('b', -1)): moved[e[key]] = q[k]
    for e in E:      # roads that end at a crossing that moved follow it over their first metres
        for key, k in (('a', 0), ('b', -1)):
            if e[key] not in moved or e.get('given') or np.hypot(*(e['p'][k] - moved[e[key]])) < .01: continue
            d = moved[e[key]] - e['p'][k]; p = shapely.get_coordinates(LineString(e['p']).segmentize(3.)); s = cum(p); s = s if k == 0 else s[-1] - s; w = np.clip(1 - s / min(20., s.max()), 0, 1); e['p'] = p + d * w[:, None]
    for n, p in moved.items(): pos[n] = p.copy()
    c('underpass at the station: halves', RUB_APART, 'm apart, crossings moved', len(moved))
    for w, end in OLD_NEAR.items():
        for e in [e for e in E if w in e['ways'] and not e.get('given') and not e['name']]:
            hit = [k for k, v in (('a', 0), ('b', -1)) if min(np.hypot(*(e['p'][v] - q)) for q in OLD.values()) < 60]
            if end not in hit: continue
            L = cum(e['p'])[-1]; parts = split(E, pos, e, [OLD_LONG if end == 'a' else L - OLD_LONG], f'under{w}') if L > OLD_LONG + 20 else [e]; (parts[0] if end == 'a' else parts[-1])['name'] = 'Underpass'
    return E


def _middle(E):
    """The line between the two halves of the underpass, from the station's side road in the east to the crossing in the west."""
    def chain(ways):
        P = [e['p'] for w in ways for e in E if w in e['ways'] and not e.get('given')]; P = [p for i, p in enumerate(P) if not any(p is q for q in P[:i])]; return np.vstack(P)
    a, b = LineString(chain(RUB_N)), LineString(chain(RUB_S)); t = np.linspace(0, 1, 80); return np.array([(np.array(a.interpolate(v, normalized=True).coords[0]) + np.array(b.interpolate(b.project(a.interpolate(v, normalized=True))).coords[0])) / 2 for v in t])


# Places where the ground of the radar map (30 m to a point) cannot be right: a road that dives under the rails begins to fall before the crossing in front of it. x, z, height, radius.
# guess: every height, the highest that lets the road pass with FREE and no slope over 6 %
LOW = [((49., -3695.), 6.1, 22.), ((33., -3689.), 6.2, 14.), ((-131.5, -3991.5), 7.1, 10.), ((-94., -4065.), 7.1, 12.), ((-141., -3985.), 7.6, 9.),
       (DRIVE_END, 7.9, 9.), (tuple(rail.world(-12, 13)), 10.85, 5.)]      # the forecourts of the old booking hall and of the new hall


def known(E):
    out = []
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel'] or e['emb'] or e['cls'] == 'foot': continue
        s = cum(e['p'])
        for (x, z), y, r in LOW: out += [(i, float(s[k]), y, 60.) for k in np.flatnonzero(np.hypot(*(e['p'] - (x, z)).T) < r)]
    bare = Grid(load('dem')['bare'])
    for a, b in SIDES:
        A, B = ([i for i, e in enumerate(E) if w in e['ways'] and not e.get('given')] for w in (a, b))
        for mine, other in ((A, B), (B, A)):
            line = shapely.union_all([LineString(E[i]['p']) for i in other])
            for i in mine:
                p = resample(E[i]['p'], 8.); s = cum(p); near = shapely.get_coordinates(shapely.shortest_line(shapely.points(p), line)).reshape(-1, 2, 2)[:, 1]; k = np.hypot(*(near - p).T) < 15
                if k.sum() > 1: out += [(i, float(t), float(y), 60.) for t, y in zip(s[k], ((bare.at(*p.T) + bare.at(*near.T)) / 2)[k])]
    return out


def below(under, g):
    """The railway as something to pass under or over: under it the slab's top lies COVER below the stones; over it stay 6.5 m above the rails (guess: electrified line, the least is 6.25 m).
    KPHB Road's flyover is higher: its girders lie 8 m over platform 2, measured by the photographer's eyes in a picture of 23 February 2025, +-0.8 m."""
    spots = [(Point(RUB_AT), FREE['new'])] + [(Point(p), FREE['old']) for p in OLD.values()]; zone = shapely.union_all([p.buffer(24) for p, _ in spots])
    def add(p, y): under.items.append((LineString(p), p, y, 3.2, {'cls': 'rail', 'w': 3.2, 'a': None, 'b': None}, 0.0))
    for t in rail.tracks().values():
        p = resample(t, 6.); p = p[(p[:, 0] > TX0) & (p[:, 0] < TX1) & (p[:, 1] > TZ0) & (p[:, 1] < TZ1)]; y = rail.height(p[:, 0], p[:, 1]); low = shapely.contains_xy(zone, p[:, 0], p[:, 1]); cut = np.flatnonzero(np.diff(low.astype(int))) + 1
        for a, b in zip([0, *cut], [*cut, len(p)]):
            if b - a < 2: continue
            q = p[a:b]; free = min(spots, key=lambda s: s[0].distance(LineString(q)))[1]; add(q, y[a:b] - COVER + (5.5 - free) if low[a] else y[a:b] + 1.2 + 2.3 * (np.hypot(*(q - rail.world(333, -10)).T) < 45))
    under.t = None


def hold(E, goal, wr, near):
    """The ground lies at the foot of the ballast under the tracks and falls or rises from there within 9 m."""
    from geo import NX, NZ
    X, Z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); d = shapely.distance(rail.lines(), shapely.points(X, Z)); k = (d < 15) & (near > 1.5) & (wr < 1e6); y = np.zeros_like(d); y[k] = rail.height(X[k], Z[k]) - .35
    w = np.where(d < 6.5, 2e4, 60 * np.exp(-(d - 6.5) / 1.7)) * k; m = w > wr; goal[m], wr[m] = y[m], w[m]
    # HITEC City station: low under the platforms (the model has its own slabs), level with their floors behind them and under the new hall with its forecourt
    u, v = rail.station(X, Z); y = rail.height(X.ravel(), Z.ravel()).reshape(X.shape); free = (near > 1.5) & (wr < 1e6); on = (u > rail.ENDS[0]) & (u < rail.ENDS[1]) & free; W, L = v - rail.back(u), rail.BACK - v
    for m, h, f in ((on & (v > -5.2) & (W < 1), -.35, 2e4), (on & (v < -18) & (L < 1), -.35, 2e4), (on & (W >= 1) & (W < 14), .86, 4e3 * np.exp(-np.maximum(W - 6, 0) / 2)), (on & (L >= 1) & (L < 11), .86, 4e3 * np.exp(-np.maximum(L - 4, 0) / 2)), ((u > -8) & (u < 86) & (v > 5) & (v < 56) & free, None, 6e3)):
        goal[m], wr[m] = (y[m] + h) if h is not None else rail.height(*rail.world(38, 0))[0] + .86, f if np.isscalar(f) else f[m]
    # The old booking hall stands 0.85 m over its forecourt on Kukatpally's side (steps in the picture of its front)
    top = rail.height(*rail.world(66, -30))[0] + .86; slope = np.where((u > 51) & (u < 80), v < -38, np.clip((-31 - v) / 9, 0, 1))      # beside the hall the ground falls gently
    m = (u > 40) & (u < 92) & (v < -31) & (v > -66) & (slope > 0) & free; goal[m], wr[m] = (top - .81 * slope)[m], 5e3
    t = np.clip((-8 - u) / 14, 0, 1); m = (t > 0) & (t < 1) & (v > 6) & (v < 54) & free; goal[m], wr[m] = (rail.height(*rail.world(38, 0))[0] + .86) * (1 - t[m]) + Grid(load('dem')['bare']).at(X[m], Z[m]) * t[m], np.maximum(wr[m], 4e2)      # so does the new forecourt towards the north-west
    # The pond at the foot of the hill of rubble (way 1199771915): its banks rise no steeper than loose stones lie. The radar map gives a wall of 5 m. guess: 1 in 2
    for w in load('dem')['water']:
        if not w['poly'].dwithin(Point(POND), 1): continue
        P = shapely.points(X, Z); d = shapely.distance(P, w['poly']); m = (d > 0) & (d < 34) & (near > 5.7) & (wr < 1e6); b = Grid(load('dem')['bare']).at(X[m], Z[m]); goal[m], wr[m] = np.minimum(b, w['y'] + .35 + .5 * d[m]), 900 * np.clip((34 - d[m]) / 8, .05, 1)
