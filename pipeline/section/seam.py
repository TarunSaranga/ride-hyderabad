"""Where a new section touches the areas that are in the game already.

The neighbours stay as they are. Inside their boxes everything is theirs: roads with their heights, decks, the height grid, the ground's polygons and the paint.
All of it is read from the published files (public/world), so a section can be baked on any computer: the stages' own results (data/build) of the areas before it
are not in the repository. Those files hold metres to 1 cm, the ground's corners on its grid of 1/256 m."""
from geo import *
import struct
import shapely
from shapely import LineString, Point, STRtree

QU, PUB, EDGE = 1 / 256, f'{ROOT}/public/world', 8      # EDGE: the flag WORLD_EDGE of a road's end at a border
SHORT = 12.     # some of their roads were moved after they were cut at the border, and end up to 9 m before it
NEAR = 60.      # metres beyond our tiles up to which a neighbour's roads still matter
SURF = surfaces(); KEY = {v[0]: k for k, v in SURF.items()}
_dt = np.dtype([('x', '<u2'), ('z', '<u2'), ('y', '<u2'), ('s', 'u1'), ('ao', 'u1'), ('nx', 'i1'), ('nz', 'i1'), ('u', 'u1'), ('w', 'u1')])

class Side:
    """One neighbour, read from its published files."""
    def __init__(s, a):
        s.area = a['id']; s.dir = PUB if s.area == 'hitec' else f'{PUB}/areas/{s.area}'; s.box = borders(a); s._ = {}
        q = lambda v: round(v / QU) * QU; g = shapely.box(*(q(v) for v in s.box)).intersection(shapely.box(TX0, TZ0, TX1, TZ1)); s.region = g if g.area else shapely.Polygon()      # their part of our tiles, on the plan's own grid; none where the border lies on the edge of a tile
    def __call__(s, name):
        if name not in s._:
            with open(f'{s.dir}/{name}.json') as f: s._[name] = json.load(f)
        return s._[name]
    def grid(s):
        m = s('height'); return Grid(np.frombuffer(raw(f"{s.dir}/{m.get('file', 'height.bin')}"), '<i2').reshape(m['nz'], m['nx']) / 100., m['x0'], m['z0'], m['step'])

_S = []
def sides():
    """The areas in the game that touch ours or whose ground lies on our tiles, in the order of areas.json."""
    if not _S:
        play = shapely.box(PX0, PZ0, PX1, PZ1).buffer(.01); _S.append([s for s in (Side(a) for a in AREAS['areas'] if a['id'] != AREA) if s.region.area > 0 or shapely.box(*s.box).intersects(play)]); print('    neighbours:', [s.area for s in _S[0]] or 'none, every border stays open')
    return _S[0]

def far():
    """All that is theirs on our tiles."""
    return shapely.union_all([s.region for s in sides()]) if sides() else shapely.Polygon()

def built():
    """The boxes of all neighbours, past our tiles as well."""
    return shapely.union_all([shapely.box(*s.box) for s in sides()]) if sides() else shapely.Polygon()

def on_edge():
    """Strips along those borders that run exactly on the edge of our tiles: beyond them begins a tile that stays as it is."""
    rim = shapely.boundary(shapely.box(TX0, TZ0, TX1, TZ1)); L = [g for s in sides() for g in shapely.get_parts(shapely.box(*s.box).intersection(rim)) if s.region.is_empty and g.length > 4]; return shapely.union_all(L).buffer(.01) if L else shapely.Polygon()

def stub(d, box):
    """A deck that an area carried on past its own border, because nobody had the other side yet: the new area has the whole of it. The metro's line is one piece and stays."""
    p = d['pts'][len(d['pts']) // 2]; x0, z0, x1, z1 = box; return 'edge' not in d and d['kind'] != 'metro' and not (x0 - 1 < p[0] < x1 + 1 and z0 - 1 < p[2] < z1 + 1)

def edges(s):
    """Their roads on our tiles and up to 60 m beyond, as edges of our graph, and the ends that lie on a border with us: {node: (edge, 0 or -1)}. Node names: ('<area>', number)."""
    R = s('roads'); win = shapely.box(TX0 - NEAR, TZ0 - NEAR, TX1 + NEAR, TZ1 + NEAR); play = shapely.box(PX0, PZ0, PX1, PZ1); out, near = [], {}
    for i, r in enumerate(R['edges']):
        P = np.array(r['pts'], float); p = P[:, [0, 2]]; p = p + 0.
        if not LineString(p).intersects(win): continue
        k = KEY.get(r.get('surf'), 'asphalt'); e = {'hw': r['cls'], 'cls': r['cls'], 'name': r['name'], 'lanes': r['lanes'], 'oneway': r['oneway'], 'width': None, 'w': float(r['w']), 'w0': float(r['w']), 'kmh': r['kmh'], 'layer': r['layer'], 'bridge': r['bridge'], 'tunnel': r['tunnel'], 'emb': False,
             'steps': r.get('steps', False), 'rab': False, 'passage': False, 'surf': k if k in ('dirt', 'concrete') else 'asphalt', 'ways': [], 'a': (s.area, r['a']), 'b': (s.area, r['b']), 'p': p, 'y0': P[:, 1].copy(), 'out': True, 'fix': True, 'given': (s.area, i)}
        if 'park' in r: e['park'] = r['park']
        out.append(e)
        for key, k in (('a', 0), ('b', -1)):
            if R['nodes'][r[key]][3] & EDGE and play.distance(Point(p[k])) < SHORT: near.setdefault(e[key], (e, k))
    return out, near

def decks(E):
    """Their decks that reach our tiles, linked to the edges of our graph."""
    win = shapely.box(TX0 - 30, TZ0 - 30, TX1 + 30, TZ1 + 30); by = {e['given']: e for e in E if e.get('given')}; out = []
    for s in sides():
        g = s.grid()
        for d in s('decks'):
            P = np.array(d['pts'], float); p = P[:, [0, 2]] + 0.
            if not LineString(p).intersects(win) or stub(d, s.box): continue
            out.append(dict(kind=d['kind'], name=d['name'] or ('foot bridge' if d['kind'] == 'foot' else 'ramp'), p=p, y=P[:, 1].copy(), gy=g.at(p[:, 0], p[:, 1]), w=float(d['w']), cover=[list(c) for c in d.get('cover', [])], level=d['level'], draw=d.get('draw', True), lift=False,
                            fill=d.get('fill'), e=by.get((s.area, d.get('edge'))), i=-1, given=s.area))
    return out

def heights():
    """Their heights on our grid (nan where nobody has one yet), and which nodes are theirs: every node of a cell that a border cuts is, so that heights on the line agree."""
    h, own = np.full((NZ, NX), np.nan), np.zeros((NZ, NX), bool); X, Z = TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP
    for s in sides():      # of two that know a point the later one counts, as in the game (src/core/join.ts)
        g = s.grid(); nz, nx = g.h.shape; i = np.rint((X - g.x0) / STEP).astype(int); j = np.rint((Z - g.z0) / STEP).astype(int); ii, jj = (i >= 0) & (i < nx), (j >= 0) & (j < nz)
        h[np.ix_(jj, ii)] = g.h[np.ix_(j[jj], i[ii])]
    for s in sides():      # inside a box its owner counts: a later one's lattice may reach a border it has no part in, with ground that was never fitted there (Borabanda's along Khanamet's edge at x 2048)
        g = s.grid(); nz, nx = g.h.shape; x0, z0, x1, z1 = s.box; a, b = np.flatnonzero((X > x0 - 1e-6) & (X < x1 + 1e-6)), np.flatnonzero((Z > z0 - 1e-6) & (Z < z1 + 1e-6)); i = np.rint((X[a] - g.x0) / STEP).astype(int); j = np.rint((Z[b] - g.z0) / STEP).astype(int); a, i, b, j = a[(i >= 0) & (i < nx)], i[(i >= 0) & (i < nx)], b[(j >= 0) & (j < nz)], j[(j >= 0) & (j < nz)]
        if len(a) and len(b): h[np.ix_(b, a)] = g.h[np.ix_(j, i)]
    for s in sides():
        x0, z0, x1, z1 = s.box; own |= ((Z > z0 - STEP + 1e-6) & (Z < z1 + STEP - 1e-6))[:, None] & ((X > x0 - STEP + 1e-6) & (X < x1 + STEP - 1e-6))[None]
    return h, own & ~np.isnan(h)

def _mesh(kind, i, j):
    """(vertices x, z in metres; their surface or colour; u; wear; triangles) of a published tile, or None."""
    f = f'{PUB}/{kind}/t_{i}_{j}.bin'
    if not os.path.exists(f): return None
    b = raw(f); magic, nv, ni, y0, ys = struct.unpack('<4sIIff', b[:20]); assert magic == b'HGR1', f
    if not nv: return None
    v = np.frombuffer(b, _dt, nv, 20); T = np.frombuffer(b, '<u4' if nv > 65535 else '<u2', ni, 20 + nv * 12).reshape(-1, 3).astype(np.int64)
    return np.stack([np.rint(v['x'].astype(float) * 65536 / 65535) * QU + i * TILE, np.rint(v['z'].astype(float) * 65536 / 65535) * QU + j * TILE], 1), v['s'], v['u'], v['w'], T

def _area(X, T):
    a, b, c = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; return np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])) / 2

def _tris(X, T): return shapely.polygons(X[np.concatenate([T, T[:, :1]], 1)])
def _polys(g): return [p for p in shapely.get_parts(np.atleast_1d(g)) if p.geom_type == 'Polygon' and p.area > 1e-6]

_K = {}
def ground():
    """Their ground inside the borders as (surface, polygon), 'hole' where they have none (ramps, trenches, pits); put together again from the triangles of the published tiles."""
    if 'P' in _K: return _K['P']
    R = far(); P = []; kerbs = {1: [], 2: []}
    if not R.is_empty: shapely.prepare(R)
    for i, j in tiles():
        cell = shapely.box(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)
        if R.is_empty or not R.intersects(cell) or R.intersection(cell).area < 1e-6: continue
        part = R.intersection(cell); m = _mesh('ground', i, j); whole = part.area > cell.area - 1e-6
        if m is None: raise SystemExit(f'public/world/ground/t_{i}_{j}.bin is missing, though a neighbouring area reaches there')
        X, s, _, w, T = m; k = _area(X, T) > 1e-7; T = T[k]; g = _tris(X, T); sf = s[T[:, 0]]; got = []
        if not whole: q = shapely.intersects(part, g); g, sf, T = g[q], sf[q], T[q]
        for n in np.unique(sf):
            u = shapely.union_all(g[sf == n], grid_size=QU); u = u if whole else shapely.intersection(u, part, grid_size=QU); L = _polys(u); P += [(KEY[int(n)], p) for p in L]; got += L
        P += [('hole', p) for p in _polys(shapely.difference(part, shapely.union_all(got, grid_size=QU), grid_size=QU)) if p.area > .01]
        c = np.where(np.isin(sf, (9, 10)), w[T[:, 0]] & 3, 0)      # the paint class of a kerb stands in the two low bits
        for n in kerbs:
            if (c == n).any(): kerbs[n].append(shapely.union_all(g[c == n], grid_size=QU))
    _K['P'] = P; _K['kerbs'] = {n: shapely.union_all(v).buffer(.01).intersection(R) if v else shapely.Polygon() for n, v in kerbs.items()}; return P

def kerbs():
    """Where their kerbs are black and white (1) or green and white (2)."""
    ground(); return _K['kerbs']

def bumps(): return [list(b) for s in sides() for b in s('bumps') if s.region.buffer(.01).contains(Point(b[:2]))]

def paint():
    """Their strokes inside the borders, as ground_paint.py keeps them: convex pieces with the start and the direction that give `u`, metres along the stroke times 16."""
    R = far(); O = {k: [] for k in ('geom', 'org', 'dir', 'col', 'wear')}; B = bumps(); near = shapely.union_all([Point(b[:2]).buffer(b[3] / 2 + 1) for b in B]) if B else shapely.Polygon()
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    for i, j in tiles():
        cell = shapely.box(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)
        if R.is_empty or R.intersection(cell).area < 1e-6: continue
        m = _mesh('paint', i, j)
        if m is None: continue
        X, s, u, w, T = m; n, lab = cc(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(X),) * 2), False)      # pieces: they share no corners in the file
        nv = np.bincount(lab, minlength=n); nt = np.bincount(lab[T[:, 0]], minlength=n); c = np.stack([np.bincount(lab, X[:, k], n) / nv for k in (0, 1)], 1); bump = (nv == 14) & (nt == 12) & shapely.contains_xy(near, *c.T) if B else np.zeros(n, bool)      # strips of a speed breaker are made again from its entry
        k = _area(X, T) > 1e-7; T = T[k]; T = T[~bump[lab[T[:, 0]]]]
        if not len(T): continue
        o = np.argsort(lab[T[:, 0]], kind='stable'); T = T[o]; L = lab[T[:, 0]]; st = np.flatnonzero(np.r_[True, L[1:] != L[:-1]]); g = _tris(X, T)
        for a, b in zip(st, np.r_[st[1:], len(T)]):
            p = shapely.union_all(g[a:b]) if b - a > 1 else g[a]; p = p if p.geom_type == 'Polygon' else p.convex_hull; q = np.unique(T[a:b]); x, v = X[q], u[q].astype(float); m_ = x.mean(0)
            e = np.linalg.lstsq(x - m_, v - v.mean(), rcond=None)[0] / 16; l = np.hypot(*e); d = e / l if .5 < l < 2 else np.array([1., 0.])      # metres along the stroke grow by one a metre; the smallest pieces do not show their direction
            O['geom'].append(p); O['dir'].append(d); O['org'].append(m_ - d * v.mean() / 16); O['col'].append(int(s[q[0]])); O['wear'].append(float(w[q].mean()))
    if not O['geom']: return {'geom': np.zeros(0, object), 'org': np.zeros((0, 2)), 'dir': np.zeros((0, 2)), 'col': np.zeros(0, np.uint8), 'wear': np.zeros(0), 'bumps': B}
    G = np.array(O['geom'], object); inside = shapely.contains(R, G); G = np.where(inside, G, shapely.intersection(G, R)); ok = shapely.area(G) > .0005
    return {'geom': G[ok], 'org': np.array(O['org'])[ok], 'dir': np.array(O['dir'])[ok], 'col': np.array(O['col'], np.uint8)[ok], 'wear': np.array(O['wear'])[ok], 'bumps': B}
