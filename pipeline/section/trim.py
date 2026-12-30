"""What a neighbour drew inside a new section, because nobody had it yet, is taken out of its published tables; called by `join.py start`.

Areas made with these scripts end at their border. Miyapur does not: it goes on for up to 300 m, with 34 km of roads and 2,900 houses. Without this they would be there twice.
Its roads are cut at the new border and get an end there that the section's roads can join. Houses go from 40 m behind the border on; nearer ones stay (BEYOND in buildings.py), and
the new section builds round them. Trees and street furniture are left out by the game itself (givesWay in src/core/geo.ts). Running it twice changes nothing."""
import glob, gzip, json, os, re, struct
import numpy as np
import shapely
from shapely import LineString, Polygon

EDGE, KEEP, TILE = 8, 40., 256

def _raw(f):
    with open(f, 'rb') as h: b = h.read()
    return (gzip.decompress(b), True) if b[:2] == b'\x1f\x8b' else (b, False)

def roads(R, X):
    """Cuts the roads R (roads.json) out of the box X. Returns the new table, old edge -> [(new edge, first and last metre of it on the old one)], and old node -> new node; or None if nothing lies there."""
    play = shapely.box(*X); core = play.buffer(-.06); shapely.prepare(core); nodes = [list(n) for n in R['nodes']]; new, where, hit, ends = [], {}, False, {}
    def end(p):      # one node for all roads that are cut at the same point
        k = (round(p[0], 1), round(p[2], 1))
        if k not in ends: ends[k] = len(nodes); nodes.append([round(float(p[0]), 2), round(float(p[1]), 2), round(float(p[2]), 2), EDGE])
        return ends[k]
    for i, e in enumerate(R['edges']):
        P = np.array(e['pts'], float); L = LineString(P[:, [0, 2]])
        if not core.intersects(L): new.append(dict(e)); where[i] = [(len(new) - 1, 0., L.length)]; continue
        hit = True; where[i] = []; s = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, [0, 2]], axis=0).T))]; at = lambda q: np.array([np.interp(q, s, P[:, k]) for k in range(3)])
        cross = shapely.get_coordinates(shapely.extract_unique_points(L.intersection(play.exterior))); cut = sorted({0., s[-1], *(round(float(L.project(shapely.Point(c))), 3) for c in cross)}); run = []
        for a, b in zip(cut, cut[1:]):
            m = at((a + b) / 2)
            if core.covers(shapely.Point(m[0], m[2])) or b - a < .5: continue
            if run and abs(run[-1][1] - a) < 1e-6: run[-1][1] = b
            else: run.append([a, b])
        for a, b in run:
            q = [[round(float(v), 2) for v in p] for p in (at(a), *P[(s > a + .02) & (s < b - .02)], at(b))]; n = {**e, 'pts': q}
            if a > 0: n['a'] = end(at(a))
            if b < s[-1]: n['b'] = end(at(b))
            new.append(n); where[i].append((len(new) - 1, a, b))
    if not hit: return None
    lost = {R['edges'][i][k] for i, w in where.items() for k in 'ab' if not w or (w[0][1] > 0 if k == 'a' else w[-1][2] < LineString(np.array(R['edges'][i]['pts'])[:, [0, 2]]).length)}
    used = sorted({e[k] for e in new for k in 'ab'}); to = {n: i for i, n in enumerate(used)}
    for n in lost & set(used):      # a crossing on the border itself: its other road went, so it is an end now
        if play.buffer(.06).covers(shapely.Point(nodes[n][0], nodes[n][2])): nodes[n][3] |= EDGE
    for e in new: e['a'], e['b'] = to[e['a']], to[e['b']]
    return {**R, 'nodes': [nodes[n] for n in used], 'edges': new}, where, to

def things(f, X, where, to, signals):
    """props.bin (src/props/pack.ts tells the form): those inside the box go, and signals get the new numbers of their crossing and road."""
    b, z = _raw(f); n, nt = struct.unpack_from('<2I', b, 4); T = [struct.unpack_from('<2hI', b, 12 + 8 * k) for k in range(nt)]; o = 12 + 8 * nt
    extra = np.frombuffer(b, '<f4', n, o).copy(); C = np.frombuffer(b, '<u2', 8 * n, o + 4 * n).reshape(8, n).copy(); ti, tj = (np.repeat([t[k] for t in T], [t[2] for t in T]) for k in (0, 1)); x, y = (ti + C[1] / 65535) * TILE, (tj + C[2] / 65535) * TILE
    ok = ~((x > X[0]) & (x < X[2]) & (y > X[1]) & (y < X[3])); second = C[7].astype('<i2')
    for q in np.flatnonzero(ok & np.isin(C[0], signals)):
        node = to.get(int(extra[q])); road = where.get(int(second[q])) if second[q] != -32768 else None
        if node is None or road == []: ok[q] = False; continue
        extra[q] = node
        if road: second[q] = road[0][0]
    C[7] = second.astype('<u2'); k = np.repeat(np.arange(nt), [t[2] for t in T])[ok]; left = np.bincount(k, minlength=nt)
    out = b'PRP1' + struct.pack('<2I', int(ok.sum()), int((left > 0).sum())) + b''.join(struct.pack('<2hI', t[0], t[1], int(c)) for t, c in zip(T, left) if c) + extra[ok].tobytes() + C[:, ok].tobytes()
    with open(f, 'wb') as h: h.write(gzip.compress(out, 9, mtime=0) if z else out)
    return int((~ok).sum())

def trim(d, own, X, root):
    """d: folder with the neighbour's tables; own: its box; X: the new section's. Returns what was taken out, or None."""
    J = lambda n: json.load(open(f'{d}/{n}.json'))
    def put(n, o):
        with open(f'{d}/{n}.json', 'w') as h: json.dump(o, h, separators=(',', ':'), ensure_ascii=False)
    inside = lambda x, z: X[0] < x < X[2] and X[1] < z < X[3]; mid = lambda p: shapely.Point(p[0]) if len(p) < 3 else Polygon(p).representative_point(); said = {}
    near = shapely.box(own[0] - KEEP, own[1] - KEEP, own[2] + KEEP, own[3] + KEEP); gone = lambda p: inside((c := mid(p)).x, c.y) and not near.covers(c)
    H = J('buildings/all'); left = [b for b in H if b.get('lm') or not gone(b['p'])]
    if len(left) < len(H):
        put('buildings/all', left); said['houses'] = len(H) - len(left)
        for t in sorted(glob.glob(f'{d}/buildings/t_*.json')):      # HITEC City keeps its houses in tiles too, and src/build/pack.mjs writes all.json from them again
            n = 'buildings/' + os.path.basename(t)[:-5]; q = J(n); k = [b for b in q if b.get('lm') or not gone(b['p'])]
            if len(k) < len(q): put(n, k)
    T = J('towers'); left = [t for t in T['towers'] if not gone(t['p'])]
    if len(left) < len(T['towers']): put('towers', {**T, 'towers': left}); said['towers'] = len(T['towers']) - len(left)
    R = J('roads'); r = roads(R, X)
    if not r: return said
    N, where, to = r; put('roads', N); said['roads'] = len(R['edges']) - len(N['edges'])
    D = J('decks')
    for q in D:
        if q.get('edge', -1) >= 0: w = where[q['edge']]; q['edge'] = w[0][0] if w else -1
        if q.get('edges'): q['edges'] = [w[0] for i in q['edges'] for w in where[i][:1]]
    put('decks', D)
    P = J('scatter/props_places')
    for k in ('gates', 'stops'):
        keep = []
        for q in P[k]:
            if inside(q['x'], q['z']): continue
            if q.get('edge', -1) >= 0:
                w = next((w for w in where[q['edge']] if w[1] <= q.get('s', 0) <= w[2]), None)
                if not w: continue
                q['edge'] = w[0]; q['s'] = round(q.get('s', 0) - w[1], 1)
            keep.append(q)
        P[k] = keep
    put('scatter/props_places', P)
    K = re.search(r'export const PROPS = \[(.*?)\] as const', open(f'{root}/src/core/kinds.ts').read(), re.S)[1]; K = [100 + i for i, k in enumerate(re.findall(r"'(\w+)'", K)) if k.startswith('signal')]
    said['things'] = things(f'{d}/scatter/props.bin', X, where, to, K)
    B = J('bumps'); put('bumps', [b for b in B if not inside(b[0], b[1])])
    if os.path.exists(f'{d}/crowd.json'):
        C = J('crowd'); c = C['cell']; C['grid'] = [g for g in C['grid'] if not inside((g[0] + .5) * c, (g[1] + .5) * c)]
        for k in ('gates', 'bus', 'metro', 'parks', 'it', 'shore'): C[k] = [q for q in C.get(k, []) if not inside(q[0], q[1])]
        C['paths'] = [q for q in C.get('paths', []) if not inside(*q[1 + 2 * ((len(q) - 1) // 4):][:2])]; put('crowd', C)
    if os.path.exists(f'{d}/map.json'):
        M = J('map')
        for k in ('water', 'parks'): M[k] = [q for q in M[k] if not gone(list(zip(q[::2], q[1::2])))]
        put('map', M)
    f = f'{d}/footprints.bin'
    if os.path.exists(f):
        b, _ = _raw(f); n, o, per = struct.unpack_from('<H', b)[0], 2, 8
        if not n: per, n = struct.unpack_from('<2H', b, 2); o = 6
        keep, head = [], b[:2] if o == 2 else b[:4]
        for _k in range(n):
            m = b[o]; q = b[o:o + 1 + 4 * m]; o += 1 + 4 * m
            if not gone((np.frombuffer(q, '<i2', 2 * m, 1).reshape(-1, 2) / per).tolist()): keep.append(q)
        with open(f, 'wb') as h: h.write(gzip.compress((b'' if head == b[:2] else head) + struct.pack('<H', len(keep)) + b''.join(keep), 9, mtime=0))
    return said
