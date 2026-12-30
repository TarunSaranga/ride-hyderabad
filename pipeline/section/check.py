"""Does a new section fit the areas round it? Compares its bake (HYD_WORLD, or public/world) with the neighbours' published files. Exit code 1 when a check fails.
    HYD_AREA=<id> HYD_WORLD=data/build/world python pipeline/section/check.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
from shapely import Point
from section import seam

bad = []
def say(ok, what, *got): print(' ok ' if ok else 'BAD ', what, *got); bad.append(what) if not ok else None
def js(n): return json.load(open(f'{WORLD}/{n}.json'))
def rim(world, i, j, axis, at):
    """Heights of the ground's corners along one edge of a tile, as a function of the place: {(place): height}. Upright faces (kerbs) are left out by their level normal; a steep bank stays in."""
    seam.PUB, keep = world, seam.PUB
    try: m = seam._mesh('ground', i, j)
    finally: seam.PUB = keep
    if m is None: return None
    import struct; b = seam.raw(f'{world}/ground/t_{i}_{j}.bin'); _, nv, _, y0, ys = struct.unpack('<4sIIff', b[:20]); v = np.frombuffer(b, seam._dt, nv, 20); X = m[0]; rise = np.array([next((r for q, r in seam.SURF.values() if q == s), 0) for s in range(256)])
    k = (np.abs(X[:, axis] - at) < 1e-6) & (np.hypot(v['nx'].astype(int), v['nz'].astype(int)) < 118) & ~np.isin(v['s'], [seam.SURF[n][0] for n in ('kerb', 'kerb_yb', 'kerb_bw', 'median', 'median_hard')]); o = np.argsort(X[k, 1 - axis]); return X[k, 1 - axis][o], (v['y'][k] * ys + y0 - rise[v['s'][k]])[o]      # every surface without its own thickness: one left out would be bridged by a straight line

_R = {}
def meet(i, j, X, H):
    """Along the border with a tile that stays as it is our corners lie on that tile's edge: its own corners there may be 48 m apart, and up to 13 cm of air stood between the two (Tolichowki's south, x 4475). From ground_mesh.py."""
    if 'on' not in _R: _R['on'] = shapely.union(seam.built().buffer(-1), seam.on_edge()); shapely.prepare(_R['on'])
    for di, dj, axis, at in ((-1, 0, 0, i * TILE), (1, 0, 0, (i + 1) * TILE), (0, -1, 1, j * TILE), (0, 1, 1, (j + 1) * TILE)):
        if TI0 <= i + di <= TI1 and TJ0 <= j + dj <= TJ1: continue
        k = np.flatnonzero((np.abs(X[:, axis] - at) < 1e-6) & shapely.contains_xy(_R['on'], X[:, 0], X[:, 1])); b = rim(seam.PUB, i + di, j + dj, axis, at) if len(k) else None
        if b is None or len(b[0]) < 2: continue
        t = X[k, 1 - axis]; y = np.interp(t, *b); ok = (t > b[0][0]) & (t < b[0][-1]) & (np.abs(y - H[k]) < .3); H = H.copy(); H[k[ok]] = y[ok]
    return H

def main():
    R = js('roads'); N = np.array(R['nodes'], float); S = seam.sides(); mine = np.flatnonzero(N[:, 3].astype(int) & seam.EDGE); play = shapely.box(PX0, PZ0, PX1, PZ1); theirs = []
    for s in S: n = np.array(s('roads')['nodes'], float); theirs.append(n[n[:, 3].astype(int) & seam.EDGE > 0])
    T = np.vstack(theirs) if theirs else np.zeros((0, 4)); line = shapely.boundary(seam.built()); on = [i for i in mine if S and line.distance(Point(N[i, 0], N[i, 2])) < seam.SHORT]
    ends = lambda x, z: any(abs(v - at) < .02 and not shapely.contains_xy(seam.built(), *(np.array([x, z]) + n)) for v, at, n in ((x, PX0, (-1, 0)), (x, PX1, (1, 0)), (z, PZ0, (0, -1)), (z, PZ1, (0, 1))))
    on = [i for i in on if not ends(N[i, 0], N[i, 2])]      # a road that leaves our box a few metres past the neighbour's corner has nobody to meet yet (Tappachabutra's south-west corner)
    d = [np.abs(T[:, [0, 2]] - N[i, [0, 2]]).max(1) for i in on]; lost = [N[i, [0, 2]].tolist() for i, q in zip(on, d) if not ((q < .3) & (np.abs(T[:, 1] - N[i, 1]) < 1)).any()]; say(len(lost) <= .05 * len(on), f'roads that go through at the borders: {len(on) - len(lost)} of {len(on)}', 'without a partner:', lost[:8])
    dy = [float(np.abs(T[q.argmin(), 1] - N[i, 1])) for i, q in zip(on, d) if q.min() < .3]; say(max(dy, default=0) < .03, f'steps in the road there: at most {max(dy, default=0) * 100:.1f} cm')
    h = np.frombuffer(seam.raw(f'{WORLD}/height.bin'), '<i2').reshape(NZ, NX) / 100.; q, own_ = seam.heights()[:2]; e = float(np.abs(h - q)[own_].max(initial=0)); say(e < .011, f'heights inside the neighbours\' borders: off by at most {e * 100:.1f} cm')
    Far = seam.far(); n = same = 0
    if not Far.is_empty:
        shapely.prepare(Far)
        for i, j in tiles():
            if Far.intersection(shapely.box(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)).area < 1e-6: continue      # a border that only touches the tile does not count, as in seam.py
            a, b = (np.frombuffer(seam.raw(f'{w}/surf/t_{i}_{j}.bin'), np.uint8).reshape(1024, 1024) for w in (TILES, seam.PUB)); x, z = np.meshgrid(i * TILE + (np.arange(1024) + .5) / 4, j * TILE + (np.arange(1024) + .5) / 4); k = shapely.contains_xy(Far, x, z); n += k.sum(); same += (a[k] == b[k]).sum()
        say(same > .995 * n, f'surfaces inside the neighbours\' borders: {same / max(n, 1):.3%} the same')
    worst, where = 0., None      # the outer edges of our tiles against the tiles beside them that stay as they are
    for i, j in tiles():
        for di, dj, axis, at in ((-1, 0, 0, i * TILE), (1, 0, 0, (i + 1) * TILE), (0, -1, 1, j * TILE), (0, 1, 1, (j + 1) * TILE)):
            if TI0 <= i + di <= TI1 and TJ0 <= j + dj <= TJ1: continue
            a, b = rim(TILES, i, j, axis, at), rim(seam.PUB, i + di, j + dj, axis, at)
            if a is None or b is None or min(len(a[0]), len(b[0])) < 2: continue
            t = np.arange(max(a[0][0], b[0][0]), min(a[0][-1], b[0][-1]), 1.); P = np.stack([np.full(len(t), at), t] if axis == 0 else [t, np.full(len(t), at)], 1); k = shapely.contains_xy(shapely.union(seam.built().buffer(-1), seam.on_edge()), *P.T)
            if not k.any(): continue
            g = np.abs(np.interp(t, *a) - np.interp(t, *b))[k]; m = int(g.argmax())
            if g[m] > worst: worst, where = float(g[m]), P[k][m].tolist()
    say(worst < .1, f'gap between our tiles and the unchanged ones beside them, inside and on the neighbours\' borders: at most {worst * 100:.1f} cm', where or '')
    D = js('decks'); O = [(s, d) for s in S for d in s('decks') if not seam.stub(d, s.box)]; joints = 0; off = 0.
    for d in D:
        p = np.array(d['pts'])
        for k, m in ((0, 1), (-1, -2)):
            for s, o in O:
                r = np.array(o['pts'])
                for u, v in ((0, 1), (-1, -2)):
                    if np.hypot(*(r[u] - p[k])[[0, 2]]) < .3 and line.distance(Point(p[k][0], p[k][2])) < seam.SHORT: joints += 1; off = max(off, abs(float(r[u][1] - p[k][1])))
    say(off < .03, f'flyovers that go on across a border: {joints}, height off by at most {off * 100:.1f} cm')
    gone = {s.area: [d['id'] for d in s('decks') if seam.stub(d, s.box) and play.contains(Point(d['pts'][len(d['pts']) // 2][0], d['pts'][len(d['pts']) // 2][2]))] for s in S}
    if any(gone.values()): print('     ends of the neighbours\' flyovers on our side, taken out by pipeline/section/join.py:', {k: v for k, v in gone.items() if v})
    print('fits' if not bad else f'{len(bad)} checks failed'); sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
