"""Roads of a new section in plan: they begin where the neighbours' roads end. Called by roads_graph.py.

What a section knows of its own roads goes into pipeline/<area>/facts.py: WAYS {OpenStreetMap way: {lanes, w, fix, name, bridge, emb, tunnel, layer, surf,
grade (steepest slope allowed, where a lane climbs a real hillside); for an underpass also head (free height in metres, else 5.5) and dip (steepest slope, radius of its bends)}},
SIGNALS [((x, z), radius, source)], and shape(E, pos, split, c) for anything else. All of it is optional."""
from geo import *
import shapely
from shapely import LineString, Point
from shapely.ops import substring
from . import seam

FACTS = own('facts')
SIGNALS = getattr(FACTS, 'SIGNALS', [])
SEAM_LEN = 14.      # metres over which a road keeps its neighbour's width behind a border
SAME, NEXT, SHIFTED = 9., 3., 20.      # how far an end may lie from a neighbour's: on a road of the same name, on another one of the same sort, on a named road that the neighbour moved

def split(E, pos, e, cuts, name):
    """Cuts an edge at the given distances; returns the pieces in order. `name` keeps the new crossings apart from others."""
    ln = LineString(e['p']); L = ln.length; s = [0.] + [c for c in sorted(cuts) if 2 < c < L - 2] + [L]
    if len(s) == 2: return [e]
    n = [e['a']] + [(name, k) for k in range(len(s) - 2)] + [e['b']]; out = []
    for k, (u, v) in enumerate(zip(s, s[1:])):
        p = shapely.get_coordinates(substring(ln, u, v)); out.append({**e, 'a': n[k], 'b': n[k + 1], 'p': p}); pos[n[k]], pos[n[k + 1]] = p[0], p[-1]
    i = next(k for k, f in enumerate(E) if f is e); E[i:i + 1] = out; return out

def _ends(E, pos, edge_nodes, near, R, c):
    """Our roads begin at exactly the points where the neighbours' end: the end is moved there and the shift fades out over 45 m. The nearest pair goes first, and each end is used once."""
    C, ends = [], []; line = shapely.boundary(R); FAST = ('trunk', 'primary', 'secondary', 'tertiary', 'link')
    for e in E:
        if e.get('given') or e['out']: continue
        for key, k in (('a', 0), ('b', -1)):
            q = e['p'][k]
            if e[key] not in edge_nodes or line.distance(Point(q)) > .05: continue
            ends.append((e, key, k)); m = len(ends) - 1
            for node, (f, _k) in near.items():
                d = np.hypot(*(pos[node] - q)); lim = SHIFTED if line.distance(Point(pos[node])) > .06 else SAME
                if d > lim or (e['cls'] == 'foot') != (f['cls'] == 'foot') or e['bridge'] != f['bridge'] and d > NEXT: continue
                same = bool(e['name']) and e['name'] == f['name']; like = e['cls'] == f['cls'] or (e['cls'] in FAST) == (f['cls'] in FAST)
                if same or like and d <= NEXT or d < .5: C.append((d + (0 if same else 1) + (0 if e['cls'] == f['cls'] else 1), m, str(node), node, d))
    got, taken = {}, set()
    for _, m, _s, node, d in sorted(C, key=lambda t: t[:3]):
        if m not in got and node not in taken: got[m] = (node, d); taken.add(node)
    for m, (e, key, k) in enumerate(ends):
        if m not in got: continue
        node, _ = got[m]; f, fk = near[node]; to = f['p'][fk]; q = e['p'][k]; p = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); sc = cum(p); sc = sc if k == 0 else sc[-1] - sc; reach = min(max(45., 5 * np.hypot(*(to - q))), sc.max()); t = np.clip(1 - sc / reach, 0, 1)
        p = p + (t * t * (3 - 2 * t))[:, None] * (to - q); u = f['p'][1 if fk == 0 else -2] - to; u = -u / np.hypot(*u)      # straight on from their last piece for a few metres
        on = to + u * sc[:, None]; w = np.clip(1 - (sc - 2) / 22, 0, 1) * (np.hypot(*(on - p).T) < 3.5); w = (w * w * (3 - 2 * w))[:, None]; p = on * w + p * (1 - w); p[k] = to
        e['p'] = p; e[key] = node; pos[node] = to.copy(); edge_nodes.add(node); e.setdefault('seam', {})[key] = f
    c(f'borders: {len(got)} of {len(ends)} roads begin where a neighbour\'s ends, moved by up to {max((d for _, d in got.values()), default=0):.2f} m')
    for m, (e, key, k) in enumerate(ends):
        if m not in got: print('    ours without a partner:', e['cls'], e['name'], e['ways'][:3], e['p'][k].round(1).tolist())
    for node, (f, fk) in near.items():
        if node not in taken and TX0 - .1 < f['p'][fk][0] < TX1 + .1 and TZ0 - .1 < f['p'][fk][1] < TZ1 + .1: print('    theirs without a partner:', f['given'][0], f['cls'], f['name'], f['p'][fk].round(1).tolist())

def fix(E, pos, edge_nodes, c):
    W = getattr(FACTS, 'WAYS', {})
    for e in E:
        e['given'] = None; r = next((W[w] for w in e['ways'] if w in W), {}); e.update(r)
        if 'w' in r: e['w0'] = r['w']
    R = seam.built(); keep = []
    for e in E:                                              # our own stubs beyond a border give way to the neighbour's roads
        if not e['out'] or R.is_empty: keep.append(e); continue
        l = LineString(e['p']); r = l.difference(R)
        if r.length > l.length - .1: keep.append(e); continue
        for g in getattr(r, 'geoms', [r]):                      # what goes on past a corner of theirs stays
            if g.length < 12: continue
            p = shapely.get_coordinates(g); q = {**e, 'p': p}
            for key, k in (('a', 0), ('b', -1)):
                if np.hypot(*(p[k] - e['p'][k])) > .02: q[key] = ('cut', len(pos)); pos[q[key]] = p[k]
            keep.append(q)
    E[:] = keep; near = {}; G = []
    for s in seam.sides():
        g, n = seam.edges(s); G += g; near.update(n); c(s.area, len(g), 'edges taken over,', len(n), 'ends at our borders')
    for g in G:
        for key, k in (('a', 0), ('b', -1)): pos.setdefault(g[key], g['p'][k].copy())
    _ends(E, pos, edge_nodes, near, R, c); E += G
    return FACTS.shape(E, pos, split, c) if hasattr(FACTS, 'shape') else E

def after(E, pos, c):
    """Widths at the borders, and kerb blocks and lane dashes that run on in the same beat."""
    n = 0
    for e in list(E):
        for key, k in (('a', 0), ('b', -1)):
            f = e.get('seam', {}).get(key)
            if f is None or abs(e['w'] - f['w']) < .06 or e['bridge']: continue
            L = cum(e['p'])[-1]; m = min(SEAM_LEN, .4 * L); other = 'b' if key == 'a' else 'a'; parts = split(E, pos, e, [m if k == 0 else L - m], ('width', len(pos))); rest = e.get('seam', {}); n += 1
            for q in parts: q['seam'] = {}
            g, h = (parts[0], parts[-1]) if k == 0 else (parts[-1], parts[0]); g['w'] = f['w']; g['seam'] = {key: f}
            if other in rest: h['seam'] = {**h['seam'], other: rest[other]}
            e = h      # the other end may lie on a border as well
    for e in E:      # metres along the neighbour's edge carry on along ours
        for key, k in (('a', 0), ('b', -1)):
            f = (e.get('seam') or {}).get(key)
            if f is None: continue
            L, Lf = float(cum(e['p'])[-1]), float(cum(f['p'])[-1]); at_end = np.hypot(*(f['p'][-1] - e['p'][k])) < .05; sf = Lf if at_end else 0.
            if (k == 0) == at_end: o = sf - (0. if k == 0 else L); e['s0'] = o % 32; d = (3. - o) % 6; e['dash'] = d - 6. if d > 3 else d
    c('roads that take a neighbour\'s width at the border:', n); return E
