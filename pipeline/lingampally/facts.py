"""What is known of the roads of Lingampally, Chandanagar's west and BHEL Township beyond the map; read by pipeline/section/roads.py and level.py. `guess:` marks what nobody measured.
Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's.

Read on photographs of Mapillary (CC BY-SA 4.0, looked at only), with cars and lanes as the scale. Drives: 6pApro82 (15 September 2018, Old Bombay Road and the underpass), id0lrifv (12 August 2018, Nallagandla
Road and its flyover), ym601a9k (11 February 2020, the flyover's divider), rjdfha1j (11 February 2020, Old Bombay Road after it was widened), a8dzohtp (28 December 2019, NH 65), kajun75t (7 February 2021, NH 65
and BHEL's avenue), tuehtdm7 and bh67tndj (7 February 2021, station road), rPshtbTf (7 April 2025, Old Bombay Road, BHEL Flyover from the service road)."""
from geo import *
import numpy as np, shapely, shapely.ops
from shapely import LineString
from section.dual import spread

NH, BHEL_FLY, SIDE = 'Mumbai Highway · NH 65', 'BHEL Flyover', 'Mumbai Highway Service Road'
NAL_FLY, NR, OBR = 'Nallagandla Flyover', 'Nallagandla Road', 'Old Bombay Road'

# BHEL Flyover: 1.65 km with its ramps, six lanes, opened on 5 May 2025 (telanganatoday.com, 5 May 2025; hyderabadnewshunt.com). Photographs of 7 April 2025 show ramps between walls of ribbed concrete up to an
# abutment at x -7238 on the west side. guess: the eastern abutment, beyond the turning lane that passes below at x -6815.
FLY = (310919331, 310919332, 708208470, 1288239521, 1305763841, 1382910681)
FLY_OPEN = (-7238., -6785.)

# Nallagandla Flyover: three arms that meet at a crossing with signals up in the air. Joints of the deck on the photographs: spans over the station's tracks, ramps of tar between walls outside them.
ARM_E, ARM_N, ARM_SW = (378337291, 378351059), (378351061, 434944717), (378351084, 378351088, 378351089, 378351091)
FEET = (1201443819, 1201443820, 1201443821, 1201443823, 1201443824, 378351087)      # the first 45 m of each ramp, called Nallagandla Road on the map
ARM_E_X, ARM_N_Z, ARM_SW_Z = -7503., -5066., -4613.
CROSS = (-7654., -4687., -7624., -4650.)      # the crossing up in the air with the first metres of each arm: open tar, no divider and no footway
FOOT = 24.      # metres at the foot of each ramp that lie level: a side road that starts at the same point runs beside the ramp there

# Heights of the decks. NASA's laser (ICESat-2) met them on four passes: (structure, x, z, height, weight). The BHEL Flyover's west ramp climbs 2 % all the way, which leads to the same 1.0 m over the spans.
DECK = [(BHEL_FLY, -7313.4, -6657.2, -2.41, 2500.), (BHEL_FLY, -7314.9, -6639.4, -2.37, 2500.), (BHEL_FLY, -6909.5, -6324.8, 1.04, 2500.), (NAL_FLY, -7510.8, -4666.5, 8.68, 2500.), (NAL_FLY, -7511.7, -4654.2, 9.12, 2500.)]
# Height at the upper end of each ramp; between it and the road at its foot the ramp climbs evenly (photographs: walls already higher than a lorry 300 m before the abutment).
# guess: the north ramp, from the free height over the railway's wires, and the south-western one, from the crossing.
# ---- lakes: level of the water by laser, 2 November 2022 (Gopi Cheruvu stays at its neighbour's level: it crosses the border)
LAKES = {'water 1309519150': -.45}

TOP = {'bhel': 1.0, 'east': 8.7, 'north': 8.4, 'west': 11.6}

# Rails, from west to east: NASA's laser on the stones on eight passes, and .3 m more; the first place lies on the slope between the next ones. The radar's ground beside the line is 1 to 2 m too high.
RAIL = [((-8960, -4437), 9.6), ((-8395, -4674), 7.7), ((-8258, -4710), 6.4), ((-8197, -4719), 5.8), ((-7945, -4743), 3.8), ((-7866, -4749), 3.3), ((-7498, -4787), 1.4), ((-7100, -4926), 1.15), ((-6776, -5083), 1.2), ((-6590, -5175), 1.75),
        ((-6266, -5343), 2.7), ((-5888, -5414), 4.93)]
# The road below the railway: rails about 5 m over it, by the height of cars and of the gauges before it on photographs of 2018 and 2021 (guess: +-.5 m; two boxes of concrete, 1.3 m of deck, 3.4 m of free height). North of it
# the land lies as low as the road, to the south the road climbs.
LOW = [((-6597, -5175), -3.2, 14), ((-6587, -5178), -3.2, 14), ((-6641, -5197), -3.1, 8), ((-6624, -5204), -3.1, 8), ((-6652, -5205), -3.05, 6), ((-6670, -5244), -3.0, 8), ((-6679, -5239), -3.0, 8), ((-6683, -5290), -3.05, 8),
       ((-6587, -5157), -2.9, 6), ((-6578, -5160), -2.95, 6), ((-6583, -5150), -2.75, 5), ((-6629, -5123), -1.5, 8), ((-6613, -5110), -1.6, 14), ((-6654, -5065), .3, 8)]

DUAL = [
    dict(names=(NH,), w=11.2, lanes=3, median=1.6),                                                                    # three lanes a side; striped kerbs, lamps and a railing in the divider
    dict(names=(BHEL_FLY,), w=11.0, lanes=3, median=.9, bridge=True),                                                  # published: six lanes. guess: width
    dict(names=(NAL_FLY,), w=7.6, lanes=2, median=1.9, bridge=True),                                                   # two lanes a side, a footway behind a kerb, a divider with flower pots
    dict(names=(NR,), w=7.4, lanes=2, median=2.2),                                                                     # trees and shrubs between striped kerbs
    dict(names=(OBR,), w=10.2, lanes=3, median=3.2, where=lambda x, z: z > -4590),                                     # widened by February 2020: three lanes, hedge and peepal trees
    dict(names=(OBR,), w=8.4, lanes=2, median=.7, where=lambda x, z: -5150 < z <= -4590),                              # striped concrete blocks between the shops
    dict(names=('Old Mumbai Highway',), w=8.8, lanes=3, median=1.2),
    dict(names=('Ameenpur Road',), w=7.0, lanes=2, median=1.2),                                                        # as Ameenpur next door has it
]
SPELL = {'Chandanagar - RC Puram BHEL Rd Mumbai Highway': NH, 'RC Puram BHEL - Beeramguda Rd Mumbai Highway': NH, 'Gangaram - Chandanagar Road - Mumbai highway': NH, 'Gangaram - Chandanagar Road - Mumbai Highway': NH, 'Bhel Road': 'BHEL Road', 'Bhel MIG Road': 'BHEL MIG Road',
         'Lingampalli Station Road': 'Lingampally Station Road', 'Lingampally Underpass': OBR, 'G BALRAJ ROAD': 'G Balraj Road', 'Sridevi Theater Road': 'Sridevi Theatre Road', 'Rss': '', 'residential area': '', 'Residential Area': '', 'Aparna Cyberscape': '', 'Diamonds block walkway': '',
         'Guru Balaji Apartments': '', 'Water Tank': ''}

WAYS = {
    # The two pieces of Candeur Crescent's southern gate point at each other on the map, so nobody could ride in. The ring behind it leads inwards there and out at the northern gate.
    1472585391: dict(oneway=False),
    # The road below the railway: two openings of a concrete bridge, with height gauges before them; the road runs on nearly level (photographs of 2018 and 2021). The map has them as tunnels.
    31611560: dict(tunnel=False, layer=0, name=OBR, lanes=2, w=6.6, fix=True), 472153832: dict(tunnel=False, layer=0, name=OBR, lanes=2, w=6.0, fix=True),
}
# The junction below the BHEL Flyover had its signals on the highway before the flyover was built.
NO_SIGNAL = {3164250083, 4328527382}
SIGNALS = [((-7118, -6124), 14, 'junction of Old Bombay Road and Nallagandla Road: signals on an arm, Mapillary 1009896480685562, 7 April 2025')]


def _join(E, pos, name, c):
    """Pieces of a flyover that meet at a point where no other road does become one: its ramp is then one ramp."""
    n = 0
    while True:
        at = {}
        for e in E:
            for k in 'ab': at.setdefault(e[k], []).append(e)
        hit = next((v for v in at.values() if len(v) == 2 and v[0] is not v[1] and all(e['name'] == name and e['oneway'] and not e.get('given') for e in v)), None)
        if hit is None: c(name, 'joints taken out:', n); return
        a, b = hit if hit[0]['b'] == hit[1]['a'] else hit[::-1]; a.update(b=b['b'], p=np.vstack([a['p'], b['p'][1:]]), ways=sorted({*a['ways'], *b['ways']})); E[:] = [e for e in E if e is not b]; n += 1


def _cut(E, pos, split, ways, at, axis, name, ramp):
    """Cuts the pieces of a flyover at one line (axis 0: x, 1: z); `ramp(middle)` says which side of it is a ramp between walls instead of spans."""
    for w in ways:
        for e in [e for e in E if w in e['ways'] and not e.get('given')]:
            p = e['p'] = shapely.get_coordinates(LineString(e['p']).segmentize(6.)); s = cum(p); v = p[:, axis]; cuts = []
            for q in at:
                k = np.flatnonzero((v[:-1]-q)*(v[1:]-q) < 0); cuts += [float(s[i]+(q-v[i])/(v[i+1]-v[i])*(s[i+1]-s[i])) for i in k]
            for g in split(E, pos, e, cuts, f'{name}{w}{round(float(p[0, 0]))}'):
                m = LineString(g['p']).interpolate(.5, normalized=True).coords[0]
                g.update(bridge=not ramp(m), emb=ramp(m), layer=1)


# Colony lanes that the map lets run on into the highway, where a ramp of the flyover stands now: they end at the service road.
LANES = (212725547, 212725440)
NORTH_SIDE = (1224762943, 1225372231)


def _lanes(E, pos, split, c):
    fly = {e[k] for e in E if e['name'] == BHEL_FLY for k in 'ab'}
    for w in LANES:
        for e in [e for e in E if w in e['ways'] and (e['a'] in fly or e['b'] in fly)]:
            key, i = ('a', 0) if e['a'] in fly else ('b', -1); l = LineString(e['p']); f = min((f for f in E if f['name'] == SIDE and not f.get('given')), key=lambda f: LineString(f['p']).distance(l)); r = LineString(f['p']); q = l.intersection(r)
            if q.is_empty: ends = {f['a'], f['b']} & {e['a'], e['b']}; c('lane', w, 'ends at the service road' if ends else 'does not reach the service road'); E[:] = [o for o in E if o is not e] if ends else E; continue
            q = getattr(q, 'geoms', [q])[0]; s = r.project(q); near = min((f['a'], 0.), (f['b'], r.length), key=lambda t: abs(t[1]-s)); node = near[0]
            if abs(near[1]-s) > 3: parts = split(E, pos, f, [s], f'lane{w}'); node = parts[0]['b']
            t = l.project(q)
            if (l.length-t if i == 0 else t) < 3: E[:] = [o for o in E if o is not e]; c('lane', w, 'ends at the service road already'); continue
            p = shapely.get_coordinates(shapely.ops.substring(l, t, l.length) if i == 0 else shapely.ops.substring(l, 0, t)); p[i] = pos[node]
            e['p'] = p; e[key] = node
            c('lane', w, 'ends at the service road at', np.round(pos[node], 1).tolist())


def _aside(E, pos, c):
    """The service roads run beside the flyover, not below its edge: the map has them as near as 5 m to its axis, from the time before it was built."""
    T = shapely.union_all([LineString(e['p']) for e in E if e['name'] == BHEL_FLY]); axis = LineString([(-7470, -6935), (-7345, -6690), (-7255, -6500), (-7200, -6425), (-7110, -6362), (-6985, -6325), (-6880, -6314), (-6430, -6312)]); need = 5.5+.8+4.2+.4; most = 0.
    S = [e for e in E if e['name'] == SIDE and not e.get('given')]; moved = {}
    for e in S:
        p = e['p'] = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); q = shapely.points(p); near = shapely.get_coordinates(shapely.shortest_line(q, T)).reshape(-1, 2, 2)[:, 1]
        d = np.hypot(*(p-near).T); a = shapely.get_coordinates(shapely.shortest_line(q, axis)).reshape(-1, 2, 2)[:, 1]; u = (p-a)/np.maximum(np.hypot(*(p-a).T), .1)[:, None]      # away from the axis of the flyover
        x = p[:, 0]; k = np.clip(np.minimum((x+7452)/25, (-6455-x)/25), 0, 1); s = np.clip(need-d, 0, 7)*k; s = np.convolve(np.pad(s, 4, 'edge'), np.ones(9)/9, 'valid') if len(s) > 9 else s; e['p'] = p+u*s[:, None]; most = max(most, float(s.max()))
        for n, i in (('a', 0), ('b', -1)): moved.setdefault(e[n], []).append(e['p'][i])
    for n, v in moved.items(): pos[n] = np.mean(v, 0)
    for e in E:
        if e.get('given') or e['name'] == BHEL_FLY: continue
        for n, i in (('a', 0), ('b', -1)):
            if e[n] not in moved: continue
            p = np.array(e['p'], float); to = pos[e[n]]-p[i]
            if np.hypot(*to) < .01: continue
            p = shapely.get_coordinates(LineString(p).segmentize(4.)); s = cum(p); s = s if i == 0 else s[-1]-s; t = np.clip(1-s/min(30., max(s.max(), .1)), 0, 1); e['p'] = p+(t*t*(3-2*t))[:, None]*to; e['p'][i] = pos[e[n]]
    c(f'service roads moved away from the BHEL Flyover by up to {most:.1f} m')


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        n = SPELL.get(e['name'], e['name'])
        if set(FLY) & set(e['ways']): n = BHEL_FLY
        elif n == NH and e['cls'] == 'tertiary' or set(NORTH_SIDE) & set(e['ways']): n = SIDE
        elif set(FEET) & set(e['ways']): n = NAL_FLY
        elif n == NAL_FLY and not (e['bridge'] or e['emb']): n = NR
        e['name'] = n
        if n == OBR and not e['oneway'] and e['cls'] == 'secondary': e.update(lanes=2, w=8., w0=8.)
        if n == 'BHEL Road' and not e['oneway']: e.update(lanes=2, w=9.4, w0=9.4)                 # kerbs in yellow and black, no divider (February 2021)
        if n == 'Lingampally Station Road': e.update(lanes=2, w=8.6, w0=8.6)                      # February 2021
        if n == SIDE: e.update(lanes=2, w=8.4, w0=8.4)                                            # April 2025: room for three rows of cars
    E = spread(E, pos, c, DUAL); _lanes(E, pos, split, c); _aside(E, pos, c)
    for n in (BHEL_FLY, NAL_FLY): _join(E, pos, n, c)
    _cut(E, pos, split, FLY, FLY_OPEN, 0, 'bhel', lambda m: not FLY_OPEN[0] < m[0] < FLY_OPEN[1])
    _cut(E, pos, split, ARM_E, (ARM_E_X, CROSS[2]), 0, 'east', lambda m: m[0] > ARM_E_X)
    _cut(E, pos, split, ARM_N, (ARM_N_Z, CROSS[1]), 1, 'north', lambda m: m[1] < ARM_N_Z)
    _cut(E, pos, split, ARM_SW, (ARM_SW_Z, CROSS[3]), 1, 'west', lambda m: m[1] > ARM_SW_Z)
    T = shapely.union_all([LineString(e['p']) for e in E if e['name'] == NAL_FLY]); n = 0
    for e in E:      # guess: the lanes beside the ramps have 6.2 m between the wall of the ramp and the plots; the map draws them as near as 7 m to its axis
        if e['cls'] == 'tertiary' and not e['name'] and not e.get('given') and LineString(e['p']).intersection(T.buffer(9.6)).length > 15 and e['w'] > 6.2: e.update(w=6.2, w0=6.2, lanes=2); n += 1
    c(n, 'lanes beside the ramps of the Nallagandla Flyover made 6.2 m wide')
    c('BHEL Flyover: spans from x', *FLY_OPEN, '; Nallagandla Flyover: spans to x', ARM_E_X, 'and z', ARM_N_Z, ARM_SW_Z); return E


def known(E):
    """Heights of roads on the ground: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        if e['name'] != OBR or e.get('given') or e['bridge'] or e['emb'] or e['cls'] == 'foot': continue
        q = np.array(e['p'], float)[:, :2]; l = LineString(q)
        for (x, z), y, r in LOW:
            g = shapely.Point(x, z)
            if l.distance(g) < r: out.append((i, float(l.project(g)), y, 60.))
    return out


def pins(E, e, p):
    """Even slopes on the ramps: (sample, share of the way to the next one, height, weight). The first and last 40 m are left to the rounding."""
    if e['name'] not in (BHEL_FLY, NAL_FLY): return []
    w = set(e['ways']); s = cum(p)
    if e['bridge']: return [(k, 0., TOP['bhel'], 60.) for k in range(len(p)-1)] if w & set(FLY) else []
    top = TOP['bhel' if w & set(FLY) else 'east' if w & set(ARM_E) else 'north' if w & set(ARM_N) else 'west']; feet = {o[k] for o in E if not (o['bridge'] or o['emb'] or o['tunnel']) and o['cls'] != 'foot' for k in 'ab'}
    if (e['a'] in feet) == (e['b'] in feet): return []
    low = 0 if e['a'] in feet else -1; y0 = float(Grid(load('dem')['bare']).at(*p[low])); flat = FOOT if e['name'] == NAL_FLY else 0.
    d = np.maximum((s if low == 0 else s[-1]-s)-flat, 0); bow = 30. if flat else 0.; t = np.where(d < bow, d*d/2/max(bow, 1), d-bow/2)/(s[-1]-flat-bow/2)      # level, then a bow of 30 m, then an even slope
    return [(k, 0., float(y0+(top-y0)*t[k]), 60.) for k in range(len(p)-1) if (4 if flat else 40) < (s[k] if low == 0 else s[-1]-s[k]) < s[-1]-40]


def survey(): return DECK


def deck_more(o):
    """Cross-section of the Nallagandla Flyover: half of the divider with the flower pots on the right, a footway of 1.3 m behind a painted kerb on the left (photographs of 2018 and 2020)."""
    if o['name'] != NAL_FLY: return
    P = o['pts']; x, z = (P[0][0]+P[-1][0])/2, (P[0][2]+P[-1][2])/2
    if CROSS[0] < x < CROSS[2] and CROSS[1] < z < CROSS[3]: o.update(w=11.6 if all(CROSS[0]+6 < p[0] < CROSS[2]-6 and CROSS[1]+10 < p[2] < CROSS[3]-10 for p in P) else 9.5)      # the four pieces of the crossing itself reach to its middle
    else:
        o.update(w=9.5, walk=[1.3, 0], median=1)
        if o.get('fill'): long = sum(float(np.hypot(p[0]-q[0], p[2]-q[2])) for p, q in zip(P, P[1:])); o['kerb'] = [FOOT+4, round(long, 1)] if P[0][1] < P[-1][1] else [0, round(long-FOOT-4, 1)]      # no footway where the side roads leave the ramp
