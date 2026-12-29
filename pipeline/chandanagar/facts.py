"""What is known of Chandanagar's roads beyond the map; read by pipeline/section/roads.py.

Sources: photographs of KartaView, sequences 2437302 and 2437310 (June 2020, driving west on NH 65) and 2056794 (August 2019), read, not copied;
Miyapur's carriageway of the same highway, measured on aerial pictures (pipeline/miyapur/level.py)."""
import numpy as np
from shapely import LineString, Point
import shapely

NH = 'Mumbai Highway · NH 65'                            # the name it has next door
W, LANES = 11.2, 3                                       # photographs: three lanes each way, tar 8 to 13 m wide between the divider and the earth beside it
NEXT_W, NEXT_LANES = 13.4, 4                             # Miyapur's side of the border
KERB = 1.3                                               # the divider: two rows of black and white kerb stones with the lamp posts between them (photographs)
BORDER, FADE = -3958.45, 90.                             # metres behind the border over which the highway passes from their width to ours
TREE = (-5745., -5668.)                                  # the big tree with a shrine stands between the carriageways here, x -5705: the map's distance is kept

WAYS = {w: dict(lanes=LANES, w=W, fix=True, name=NH) for w in (310904466, 310919322, 311690841, 702376526, 1203853288, 1203856052)}
WAYS[656504197] = dict(lanes=2, w=7.6)                   # a gap in the divider; the map gives it the six lanes of the highway
WAYS[1040420624] = dict(tunnel=False, layer=0)          # a lane through the railway bank: the laser saw the land beside it 3.5 m below the rails, so it runs level
STAIRS = {351897593: 10.72, 351897594: 10.58}           # the stairs of the station's foot bridge lead down on to the two platforms; height of the ground at their feet, below the platforms' floor
for w in STAIRS: WAYS[w] = dict(bridge=True, layer=1, keep=True)

GANGARAM = (-5380.4, -6319.9), (-5377.0, -6336.0)        # MMTS Road comes out here; the two halves of the highway were cut at these points in the map
SIGNALS = [((-5380, -6328), 16, 'Gangaram junction: signals on arms in the divider on both sides of the opening, KartaView 2437302_0036 to 0040 and 2437310_0000')]
# One road under several spellings in the map: the one with the most metres is kept.
SPELL = {'Manjeera Pipe Line Road': 'Manjeera Pipeline Road', 'Manjira Pipeline Road': 'Manjeera Pipeline Road', 'Deepthisree Nagar Road': 'Deepthi Sree Nagar Road', 'Aparna Hill Park Approach Road': 'Aparna Hillpark Approach Road', 'Allwyn - Gangaram Road Mumbai Highway': 'Allwyn - Gangaram Road'}
STUBS = {721534567, 1459522938}                          # a private lane of the houses next door that swings 3 m over the border and back


def shape(E, pos, split, c):
    n = len(E); E = [e for e in E if e.get('given') or not (set(e['ways']) <= STUBS and LineString(e['p']).length < 60)]
    c('stubs of a private lane left out:', n-len(E))
    for e in E:
        if not e.get('given'): e['name'] = SPELL.get(e['name'], e['name'])
    trunk = [e for e in E if e['cls'] == 'trunk' and not e.get('given')]
    side = lambda e: e['p'][-1, 0] > e['p'][0, 0]        # going east, the northern half
    lines = {s: shapely.union_all([LineString(e['p']) for e in E if e['cls'] == 'trunk' and side(e) == s]) for s in (True, False)}
    moved = {}
    for e in trunk:
        p = e['p'] = shapely.get_coordinates(LineString(e['p']).segmentize(12.)); other = lines[not side(e)]
        q = shapely.get_coordinates(shapely.shortest_line(shapely.points(p), other)).reshape(-1, 2, 2); d = q[:, 1]-q[:, 0]; gap = np.hypot(*d.T)
        tree = np.clip(np.minimum(p[:, 0]-TREE[0], TREE[1]-p[:, 0])/25+1, 0, 1); near = np.clip((BORDER-p[:, 0])/FADE, 0, 1)
        want = W+KERB; want = want+(np.maximum(gap, want)-want)*tree; s = np.clip((gap-want)/2, -1.8, 1.8)*np.clip((BORDER-p[:, 0]-2)/FADE, 0, 1)
        s[(gap > 25) | (gap < 5)] = 0; e['p'] = p+d/np.maximum(gap, .1)[:, None]*s[:, None]
        for k, i in (('a', 0), ('b', -1)):
            if near[i] > 0: moved.setdefault(e[k], []).append(e['p'][i])
    far = 0.
    for k, v in moved.items(): v = np.mean(v, 0); far = max(far, np.hypot(*(v-pos[k]))); pos[k] = v
    for e in E:
        for k, i in (('a', 0), ('b', -1)):
            if e[k] in moved and not e.get('given'): e['p'] = np.array(e['p'], float); e['p'][i] = pos[e[k]]
    c(f'NH 65: halves moved by up to {far:.2f} m to leave a divider of {KERB} m')
    for e in [e for e in trunk if np.min(BORDER-e['p'][:, 0]) < FADE]:      # the width passes over in steps of half a metre
        l = LineString(e['p']); L = l.length; at = [l.project(Point(l.intersection(LineString([(BORDER-m, -6400), (BORDER-m, -6200)])))) for m in (16, 34, 52, 70, 88) if l.intersects(LineString([(BORDER-m, -6400), (BORDER-m, -6200)]))]
        seam = e.get('seam', {}); parts = split(E, pos, e, at, ('nh65', len(pos)))
        for g in parts:
            m = BORDER-LineString(g['p']).interpolate(.5, normalized=True).x; t = np.clip(1-m/FADE, 0, 1); g['w'] = g['w0'] = round(float(W+(NEXT_W-W)*t), 2); g['lanes'] = NEXT_LANES if m < 34 else LANES
            g['seam'] = {k: seam[k] for k, i in (('a', 0), ('b', -1)) if k in seam and abs(g['p'][i, 0]-BORDER) < .1}
    ends = [min((k for k in pos if any(k in (e['a'], e['b']) for e in trunk)), key=lambda k: np.hypot(*(pos[k]-np.array(q)))) for q in GANGARAM]
    f = next(e for e in E if e['cls'] == 'link' and 1240071817 in e['ways'])
    E.append({**f, 'a': ends[0], 'b': ends[1], 'p': np.array([pos[ends[0]], pos[ends[1]]]), 'oneway': False, 'lanes': 2, 'w': 14., 'w0': 14., 'fix': True, 'ways': [], 'name': '', 'seam': {}})      # the opening, 14 m wide on the photographs
    c('Gangaram junction: opening in the divider between', *(np.round(pos[k], 1).tolist() for k in ends)); return E


# The covered cycle and foot path below the railway west of the station (ways 1273618025, 846896037, 846896041). guess: 2.7 m of headroom below a deck of .9 m;
# the rails lie at 8.2 there. The northern ramp is 20 m long on the map ("cutting"), the southern one 65 m.
PASS, FLOOR = {1273618025, 846896037, 846896041, 1273618024}, 4.6


def pins(E, e, p):
    """Where a deck is held: (sample, share of the way to the next one, height, weight)."""
    foot = next((STAIRS[w] for w in e['ways'] if w in STAIRS), None)
    return [] if foot is None else [(len(p)-2, 1., foot, 6000.)]


def known(E):
    """Heights of the path below the railway: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        if not PASS & set(e['ways']) or e.get('given'): continue
        l = LineString(e['p'])
        for s in np.arange(0, l.length+.1, 2.):
            q = l.interpolate(s); south = q.y+5414
            y = FLOOR+max(0, -south-5)*.145 if south < 0 else FLOOR+max(0, south-9)*.13 if q.x > -5492 else FLOOR+1.9+(-5492-q.x)*.025
            out.append((i, float(s), float(min(y, 7.6)), 60.))
    return out
