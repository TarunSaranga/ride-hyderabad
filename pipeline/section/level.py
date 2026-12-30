"""Heights of a new section at its borders; called by roads_profile.py. A section's own readings go into pipeline/<area>/facts.py: known(E), pins(E, e, p), survey(), hold(E, goal, wr, near), below(under, g), MATS, each as described there; all optional."""
from geo import *
import shapely
from shapely import LineString, Point
from scipy.ndimage import distance_transform_edt
from . import seam

FACTS = own('facts')
BLEND = 52.      # metres over which the ground passes from the neighbours' heights to ours

def water(W):
    """Lakes that a border cuts have one level, the neighbour's; what lies inside its borders is in its own tables. Where the neighbour already draws such a lake on beyond the border, its
    water stands here too, even if the satellite saw a dry bed: half a lake would end in a straight line."""
    R = seam.built(); out = []; own_ = shapely.box(PX0, PZ0, PX1, PZ1)
    theirs = [(shapely.Polygon(w['rings'][0], w['rings'][1:]).buffer(0), w) for s in seam.sides() for w in s('water')]
    on = [dict(name=o['name'], y=o['y'], raw=o['y'], bank=o['y'], poly=g, bed=g, given=True) for g, o in theirs if not R.is_empty and g.difference(R.buffer(.01)).intersection(own_).area > 60]
    for w in on: print(f"    {w['name']} goes on from next door, level {w['y']}")
    for w in W:
        o = next((o for o in on if w['bed'].intersection(o['poly']).area > .3 * w['bed'].area), None)
        if o:      # the neighbour's tables may stop before the shore does: what is left is ours
            q = w['poly'].difference(o['poly'].buffer(.01).union(R)).buffer(-3).buffer(3).intersection(w['poly'].difference(o['poly']))
            if q.area > 60: out.append(dict(w, poly=q, y=o['y'])); print(f"    {w['name']}: {q.area:.0f} m2 beyond what is drawn next door")
            continue
        if R.is_empty or not w['poly'].intersects(R): out.append(w); continue
        q = w['poly'].difference(R.buffer(.01)); hit = sorted(((g.intersection(w['bed'].buffer(2)).area, o['y']) for g, o in theirs if g.intersects(w['bed'].buffer(2))), reverse=True); w = dict(w, y=hit[0][1] if hit else w['y'])
        if q.area > 60: out.append(dict(w, poly=q)); print(f"    {w['name']} goes on beyond the border, level {w['y']}")
    if hasattr(FACTS, 'MATS'):      # floating plants, {name of the lake: polygon}: no open water there, but green ground a hand's breadth over it (hold() below, land() of the section's local.py)
        out = [{**w, 'poly': w['poly'].difference(FACTS.MATS[w['name']])} if w['name'] in FACTS.MATS else w for w in out]; _H['mats'] = [(FACTS.MATS[w['name']].intersection(w['bed']), w['y'] + .08) for w in W if w['name'] in FACTS.MATS and not w.get('given')]; out = [w for w in out if w['poly'].area > 60]
    return on + out

def known(E):
    """Heights of the neighbours' roads, vertex by vertex: they are not solved again."""
    out = [(i, float(k), float(y), 60.) for i, e in enumerate(E) if e.get('given') and not (e['bridge'] or e['tunnel'] or e['emb']) for k, y in zip(cum(e['p']), e['y0'])]
    return out + (FACTS.known(E) if hasattr(FACTS, 'known') else [])

_H = {}
def _theirs():
    if 'h' not in _H: _H['h'], _H['own'] = seam.heights(); _H['d'] = distance_transform_edt(~_H['own']) * STEP if _H['own'].any() else np.full((NZ, NX), 1e9)
    return _H['h'], _H['own'], _H['d']

def hold(E, goal, wr, near):
    h, own_, d = _theirs(); t = np.clip(1 - d / BLEND, 0, 1); w = np.where(np.isnan(h), 0, 400 * t ** 3 * (near > 5.7)); m = (w > wr) & ~own_
    goal[m], wr[m] = h[m], w[m]; goal[own_], wr[own_] = h[own_], 1e7
    if hasattr(FACTS, 'RAIL') or hasattr(FACTS, 'RAILS'): from .rail import bed; bed(E, goal, wr, near)
    for p, y in _H.get('mats', []):
        x, z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); k = shapely.contains_xy(p, x, z) & (near > 5.7) & ~own_; goal[k], wr[k] = y, 2e4
    if hasattr(FACTS, 'hold'): FACTS.hold(E, goal, wr, near)      # levels of this section's own ground, such as a railway's bed

def force(h):
    q, own_, _ = _theirs(); out = np.where(own_, q, h)
    if own_.any(): print(f'    heights inside the borders kept; largest change undone {np.abs(out - h).max():.2f} m')
    return out

_D = {}
def decks(E):
    _D['d'] = seam.decks(E); return list(_D['d'])

def ends(E, st):
    """Heights where our decks go on from a neighbour's deck."""
    return {n: float(d['y'][0 if d['e']['a'] == n else -1]) for s in st for n in (s['a'], s['b']) for d in _D.get('d', []) if d['e'] is not None and n in (d['e']['a'], d['e']['b'])}

def pins(E, e, p):
    """The same slope behind the border as in front of it: the first two samples of ours lie on the tangent of their last ones."""
    out = list(FACTS.pins(E, e, p)) if hasattr(FACTS, 'pins') else []; sc = cum(p)
    for d in _D.get('d', []):
        f = d['e']
        if f is None or e.get('given'): continue
        for n, k, m in ((f['a'], 0, 1), (f['b'], -1, -2)):
            if n not in (e['a'], e['b']): continue
            u = np.hypot(*(d['p'][k] - d['p'][m])); g = (d['y'][k] - d['y'][m]) / u; q = range(1, min(3, len(p))) if e['a'] == n else range(len(p) - 2, max(len(p) - 4, -1), -1)
            for i in q: a = min(i, len(p) - 2); s = sc[i] if e['a'] == n else sc[-1] - sc[i]; out.append((a, float(i - a), float(d['y'][k] + g * s), 8000.))
    return out

def metro(g, under, given, c):
    from . import metro as line
    return line.build(g, under, given, c)

def survey(): return FACTS.survey() if hasattr(FACTS, 'survey') else []

def below(under, g):
    """Railway tracks count as something to pass over: 6.5 m free height (guess: electrified line, 6.25 m is the least the railway asks for)."""
    if hasattr(FACTS, 'below'): return FACTS.below(under, g)
    from .rail import given; R = given()
    for e in load_osm('roads'):
        if e['tags'].get('railway') != 'rail' or len(e.get('geometry', [])) < 2 or e['tags'].get('bridge') or e['tags'].get('tunnel'): continue
        p = resample(way_xz(e), 8.); k = np.flatnonzero((p[:, 0] > TX0) & (p[:, 0] < TX1) & (p[:, 1] > TZ0) & (p[:, 1] < TZ1))
        if len(k) < 2: continue
        p = p[k[0]:k[-1] + 1]; under.items.append((LineString(p), p, R.height(p[:, 0], p[:, 1]) if R else g.at(p[:, 0], p[:, 1]) + 1.0, 3.2, {'cls': 'rail', 'w': 3.2, 'a': None, 'b': None}, 0.0))
    under.t = None
