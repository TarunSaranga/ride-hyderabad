"""Buildings that stand in the open height map of mid 2023 but on no map: their outlines, traced from the heights.

    HYD_AREA=<id> python pipeline/section/trace.py          -> pipeline/<id>/traced.json {id: corners}, read by section/buildings.py
    HYD_AREA=<id> python pipeline/section/trace.py test     how well the same tracing finds the outlines that the map does have

OpenStreetMap and Overture often draw what stood here years ago, and towers built since are missing or are still small houses. The height map (Google Open Buildings 2.5D
Temporal, CC BY 4.0) shows them as soft blocks on a 1 m grid, true to about 4 m. An outline is the block at half its height, squared up along the street or the houses beside it.
It is an estimate: good for place, size and height, not for the corners of a single wall. guess: where one house ends and the next begins in a closed row."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely import LineString, Point, Polygon, box
from shapely.affinity import rotate
import geo, buildings_lib as lib
from section import buildings as sec

LOW, TALL = 4.5, 20.        # metres: what counts as a building at all, and as a tall one whose old outlines are not trusted
LEAN = .03                  # the height map leans west by up to 0.17 m per metre of height (buildings_shift.py); Lanco Hills shows 5 m at 120 m, 2 m of it common to all. guess: the same everywhere

def mask(polys, H, x0, z0):
    """Number of the outline that covers each square of the height map, from 1; 0 where none does."""
    im = Image.new('I', (H.shape[1], H.shape[0])); D = ImageDraw.Draw(im)
    for i, p in enumerate(polys, 1): D.polygon([(x - x0, z - z0) for x, z in p.exterior.coords], fill=i)
    return np.array(im)

def shift(H, C):
    """Metres (east, south) by which the height map has to move to lie on the outlines."""
    M = H > 4; C = C > 0; best = max((int((np.roll(np.roll(M, dz, 0), dx, 1) & C).sum()), dx, dz) for dx in range(-6, 7) for dz in range(-6, 7)); return best[1], best[2]

def split(M):
    """Cuts a patch at its waists: one label for each piece that is about as wide as it is long."""
    d = nd.gaussian_filter(nd.distance_transform_edt(M), 1.); top = (d == nd.maximum_filter(d, size=13)) & (d > 2.2); mk, n = nd.label(nd.binary_dilation(top, iterations=2) & M)
    if n < 2: return M.astype(int)
    near = nd.distance_transform_edt(mk == 0, return_distances=False, return_indices=True); L = np.zeros(M.shape, int); L[M] = mk[near[0][M], near[1][M]]      # nearest middle
    ix = np.arange(1, n + 1); r = np.concatenate([[0], nd.maximum(d, mk, ix)]); size = np.bincount(L.ravel(), minlength=n + 1).astype(float); W = {}
    for A, B, D, E in ((L[1:], L[:-1], d[1:], d[:-1]), (L[:, 1:], L[:, :-1], d[:, 1:], d[:, :-1])):      # how wide the waist between two pieces is
        k = (A != B) & (A > 0) & (B > 0)
        for p, q, v in zip(A[k].tolist(), B[k].tolist(), np.minimum(D[k], E[k]).tolist()): p, q = min(p, q), max(p, q); W[p, q] = max(W.get((p, q), 0), v)
    up = list(range(n + 1))
    def root(i):
        while up[i] != i: i = up[i]
        return i
    for (p, q), v in sorted(W.items(), key=lambda t: -t[1]):      # pieces grow together again where the waist is nearly as wide as they are, unless that makes a long row
        a, b = root(p), root(q)
        if a != b and v > .8 * min(r[p], r[q]) and size[a] + size[b] < 420: up[b] = a; size[a] += size[b]
    return np.array([root(i) for i in range(n + 1)])[L]

def square(M, ox, oz, near):
    """Outline of a patch with right angles: a rectangle where that fits or the house is small, else steps of 3 m. `near(x, z)`: directions of the street and of the houses beside it, degrees."""
    E = np.diff(np.pad(M, ((0, 0), (1, 1))).astype(int), axis=1); q = shapely.union_all([box(i + ox, j + oz, k + ox, j + oz + 1) for (j, i), (_, k) in zip(np.argwhere(E == 1), np.argwhere(E == -1))]); q = max(getattr(q, 'geoms', [q]), key=lambda g: g.area); q = Polygon(q.exterior); c = q.centroid
    r = np.array(q.simplify(1.2).minimum_rotated_rectangle.exterior.coords); own = np.degrees(np.arctan2(r[1][1] - r[0][1], r[1][0] - r[0][0])) % 90
    def turned(a):
        s = rotate(q, -a, origin=c); X = shapely.get_coordinates(s.segmentize(.5)); b = [np.percentile(X[:, 0], 3), np.percentile(X[:, 1], 3), np.percentile(X[:, 0], 97), np.percentile(X[:, 1], 97)]; f = box(*b); return s.intersection(f).area / s.union(f).area, a, s, b
    N = near(c.x, c.y); N = [*N, own] if q.area > 400 or not N else N      # a small block is too blurred to show a direction of its own
    fill, a, s, b = max((turned(a) for a in N), key=lambda t: t[0] - (.06 if t[1] == own else 0)); f = box(*b); w, h = b[2] - b[0], b[3] - b[1]
    if fill > .84 or q.area < 350 or min(w, h) < 8:
        if fill < .62 or not f.area: return None      # no house: leftovers between others, trees
        k = np.sqrt(q.area / f.area); m = f.centroid; f = box(m.x - w * k / 2, m.y - h * k / 2, m.x + w * k / 2, m.y + h * k / 2)
    else:
        G = 3.; nx, nz = max(1, round(w / G)), max(1, round(h / G)); gx, gz = np.linspace(b[0], b[2], nx + 1), np.linspace(b[1], b[3], nz + 1); K = np.zeros((nz, nx), bool)
        for j in range(nz):
            for i in range(nx): t = box(gx[i], gz[j], gx[i + 1], gz[j + 1]); K[j, i] = t.intersection(s).area > .5 * t.area
        K = nd.binary_closing(np.pad(K, 3), np.ones((3, 3))); K = nd.binary_opening(K, np.ones((3, 3)))[3:-3, 3:-3]
        if not K.any(): return None
        f = shapely.union_all([box(gx[i], gz[j], gx[i + 1], gz[j + 1]) for j, i in np.argwhere(K)]); f = max(getattr(f, 'geoms', [f]), key=lambda g: g.area); f = Polygon(f.exterior).simplify(.01)
    return rotate(f, a, origin=c)

def ways(polys):
    """Directions of what is near a place: the houses on the map within 30 m where they agree, and the nearest road."""
    W = []
    for p in polys:
        r = np.array(p.minimum_rotated_rectangle.exterior.coords); e = np.diff(r, axis=0)[:2]; l = np.hypot(*e.T); W.append((np.degrees(np.arctan2(e[l.argmax()][1], e[l.argmax()][0])) % 90, l.max() * l.min()))
    T = shapely.STRtree(polys); R = [LineString([(q[0], q[2]) for q in e['pts']]) for e in json.loads(Path(geo.WORLD, 'roads.json').read_text())['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1]; S = shapely.STRtree(R)
    def f(x, z):
        out = []; at = Point(x, z); ix = [i for i in T.query(at.buffer(30), predicate='intersects') if W[i][1] > 50]; v = sum(W[i][1] * np.exp(4j * np.radians(W[i][0])) for i in ix)
        if len(ix) > 1 and abs(v) > .8 * sum(W[i][1] for i in ix): out.append(np.degrees(np.angle(v)) / 4 % 90)
        i = S.nearest(at)
        if R[i].distance(at) < 45: s = R[i].project(at); a, b = R[i].interpolate(max(s - 6, 0)), R[i].interpolate(min(s + 6, R[i].length)); out.append(np.degrees(np.arctan2(b.y - a.y, b.x - a.x)) % 90)
        return out
    return f

def patches(H, C):
    """(mask, column, row, height) of every block without an outline. C: which outline covers a place (0: none) on the height map's grid."""
    done = np.zeros(H.shape, bool); lab, n = nd.label(nd.binary_opening(H > TALL, iterations=3))
    for i, s in enumerate(nd.find_objects(lab), 1):      # tall ones whole, also where an old outline takes up part of them
        m = lab[s] == i
        if m.sum() < 200: continue
        have = np.bincount(C[s][m], minlength=1) / m.sum(); one = have[1:].max(initial=0)
        if 1 - have[0] > .62 and (one > .45 or np.percentile(H[s][m], 80) < 30): continue      # ten storeys never stand on many small outlines
        s = tuple(slice(max(q.start - 12, 0), q.stop + 12) for q in s); m = lab[s] == i; h = float(np.percentile(H[s][m], 80)); w = (H[s] > .5 * h) & nd.binary_dilation(m, iterations=9) & ~nd.binary_dilation((lab[s] > 0) & ~m, iterations=2)
        w = nd.binary_opening(w, iterations=3); q, k = nd.label(w)
        if not k: continue
        w = q == np.bincount(q[q > 0]).argmax(); done[s] |= nd.binary_dilation(w, iterations=3); yield w, s[1].start, s[0].start, h
    U = nd.binary_opening((H > LOW) & ~nd.binary_dilation(C > 0, iterations=1) & ~done, iterations=2); lab, n = nd.label(U)
    for i, s in enumerate(nd.find_objects(lab), 1):
        m = lab[s] == i
        if m.sum() < 55: continue
        L = split(np.pad(m, 1))[1:-1, 1:-1]
        at = s
        for k, t in enumerate(nd.find_objects(L), 1):
            if t is None: continue
            s = tuple(slice(p.start + q.start, p.start + q.stop) for p, q in zip(at, t)); w = L[t] == k; h = float(np.percentile(H[s][w], 80)); w = nd.binary_opening(w & (H[s] > .45 * h), iterations=1); q, c = nd.label(w)
            if not c: continue
            w = q == np.bincount(q[q > 0]).argmax()
            if w.sum() >= (55 if h < 25 else 250) and h > 5.5: yield w, s[1].start, s[0].start, h

def trace(H, x0, z0, polys, C, near):
    out = {}; dx, dz = shift(H, mask(polys, H, x0, z0)); print(f'the height map moves {dx} m east and {dz} m south to lie on the outlines'); back = np.roll(np.roll(C, -dz, 0), -dx, 1)
    for w, i, j, h in patches(H, back):
        f = square(w, x0 + i + dx + LEAN * max(h - 15, 0), z0 + j + dz, near)
        if f is None or not f.is_valid or f.area < 55 or lib.width(f) < 6: continue
        c = f.representative_point(); out[f's{round(c.x)}x{round(c.y)}'] = (f, h)
    return out

def main(test=False):
    if (Path(geo.BUILD) / 'level.pkl').exists(): water = [w['poly'] for w in geo.load('level')['water']]
    else: water = []
    sec.SEEN.pop('traced', None); sec.TRACED.clear(); size = sec.Heights(); bs = [b for b in sec.footprints(water) if size.stands(b)]; z = np.load(f'{geo.RAW}/open_buildings/height_2023.npz'); H, x0, z0 = z['h'].astype('f4'), float(z['x0']), float(z['z0'])
    polys = [b['poly'] for b in bs]; polys += sec.neighbours(); near = ways(polys); zone = sec.BOX.buffer(5)
    dx, dz = shift(H, mask(polys, H, x0, z0))
    if test:      # as if the map were empty; compared with outlines that stand alone and have a clear block in the height map
        T = trace(H, x0, z0, polys, np.zeros(H.shape, int), near); tree = shapely.STRtree(polys); I = []; G = shapely.STRtree([f for f, _ in T.values()]); F = [f for f, _ in T.values()]
        for b in bs:
            p = b['poly']; r = b['r']
            if b['src'] != 'osm' or p.area < 80 or not b['seen'] or r[3] < .9 or len(tree.query(p, predicate='dwithin', distance=4)) > 1: continue
            a = np.array(p.buffer(7).bounds) - [x0, z0, x0, z0]; X, Z = np.meshgrid(np.arange(int(a[0]), int(a[2])), np.arange(int(a[1]), int(a[3]))); k = shapely.contains_xy(p.buffer(6).difference(p.buffer(4)), X + x0 + dx + .5, Z + z0 + dz + .5)
            h = H[Z, X]; ins = shapely.contains_xy(p, X + x0 + dx + .5, Z + z0 + dz + .5)
            if np.median(h[k]) > .3 * r[1] or not ins.any(): continue      # more stands beside it than the map knows
            M = (h > .45 * np.percentile(h[ins], 80)) & shapely.contains_xy(p.buffer(6), X + x0 + dx + .5, Z + z0 + dz + .5)
            I.append(((M & ins).sum() / (M | ins).sum(), max((F[i].intersection(p).area / F[i].union(p).area for i in G.query(p, predicate='intersects')), default=0)))
        I = np.array(I); ok = I[:, 0] > .65; print(len(I), 'houses of the map that stand alone in the height map too. Overlap with their outline, median: the height map itself', round(float(np.median(I[:, 0])), 2), 'traced', round(float(np.median(I[:, 1])), 2))
        print(int(ok.sum()), 'of them where height map and map agree (over 0.65): traced', round(float(np.median(I[ok, 1])), 2)); return
    T = {i: (f, h) for i, (f, h) in trace(H, x0, z0, polys, mask(polys, H, x0, z0), near).items() if zone.contains(f.representative_point())}
    # What was set by hand stays as it is. Flyovers and lorries on a road are no houses, nor is anything much higher than it is wide: masts, cranes, single trees.
    hand = shapely.union_all([Polygon(p) for p in sec.SEEN.get('outlines', {}).values()] + [b['poly'] for b in bs if 'h' in sec.SEEN.get('buildings', {}).get(b['id'], {})]); road = shapely.union_all([LineString([(q[0], q[2]) for q in e['pts']]).buffer(e['w'] / 2, cap_style='flat') for e in json.loads(Path(geo.WORLD, 'roads.json').read_text())['edges'] if e['cls'] != 'foot' and len(e['pts']) > 1])
    shapely.prepare(hand); shapely.prepare(road); n = len(T); T = {i: (f, h) for i, (f, h) in T.items() if f.intersection(hand).area < .3 * f.area and f.intersection(road).area < .3 * f.area and h < 2.4 * f.area ** .5}; print(n - len(T), 'left out: drawn by hand already, on a road, or a mast')
    P = {i: [[round(x, 1), round(y, 1)] for x, y in list(f.exterior.coords)[:-1]] for i, (f, h) in sorted(T.items())}; a = sum(f.area for f, _ in T.values())
    head = dict(about='Outlines of buildings that no map has, traced from the open height map of mid 2023 (Google Open Buildings 2.5D Temporal, CC BY 4.0) by pipeline/section/trace.py. Estimated: good to about 3 m.')
    (sec.HERE / 'traced.json').write_text(json.dumps({'_': head})[:-1] + ''.join(f',\n"{i}": {json.dumps(p, separators=(",", ":"))}' for i, p in P.items()) + '\n}\n'); h = np.array([h for _, h in T.values()])
    print(len(P), 'buildings traced,', round(a / 1e4, 1), 'ha beside', round(sum(p.area for p in polys) / 1e4, 1), 'ha on the maps; taller than 20 m:', int((h > 20).sum()), ', than 30 m:', int((h > 30).sum()))

if __name__ == '__main__': main('test' in sys.argv)
