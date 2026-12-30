"""The fronts of a section's houses on open street photos: which photo shows which wall, cut out, straightened and to scale.

    HYD_AREA=<id> python pipeline/section/photos.py [list] [fit] [match] [cut] [out folder]        (all four steps without a word)

list   every Mapillary photo in the section with the camera as Mapillary solved it (place, direction, lens)   -> data/raw/<id>/photos/list.json
fit    how far each drive is off: Mapillary's 3D points of the walls are laid over our outlines                -> data/raw/<id>/photos/fit.json
match  for each house the walls that a photo shows from near by, with no other house in between                -> data/raw/<id>/photos/match.json
cut    the best three of each house, from different drives if possible, straightened and to scale                 -> <out>/fronts.json and <out>/*.jpg

fronts.json is {house: [cut, best first]}, the house by its number in the buildings of public/world/areas/<id>. A cut: photo, source, drive, date, hour; metres from the camera to the middle of the wall; angle
in degrees off square (0 is head-on); edge [x0, z0, x1, z1], the wall's ends, left and right as seen from the street; px_per_m; native, what the photo itself holds there; y_ground and y_roof, x_left and x_right:
where the wall ends in the cut by the place and height it has in the game, with SIDE metres beside it and OVER above, for a storey we do not know of; lit and sharp, measured on the wall; hidden, the
share of the wall outside the picture; shift [x, z], by how much `fit` moved the camera, and fit, by how much that place leads over every other (from .08 on sure to 1 or 2 m, from .04 on likely; below, the picture may show the house next door); green, the share that looks like leaves; free, the share that no other house hides; file.

Needs a Mapillary key that the network adds by itself (Authorization: OAuth ..., for graph.mapillary.com). The pictures are CC BY-SA 4.0: looked at, never shipped, and not in the repository.
guess: the camera is 1.7 m above our ground (Mapillary gives no height over the street). As they come, the places are off by up to 11 m, which beside a road
shows the house next door. Trees are not known to the tool."""
import collections, concurrent.futures as cf, json, math, multiprocessing, os, sys, time, urllib.error, urllib.request, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import geo

ROOT = Path(geo.ROOT); AREA = geo.AREA; WORLD = Path(os.environ.get('HYD_WORLD') or ROOT/'public/world')/('.' if AREA == 'hitec' else f'areas/{AREA}')
RAW = ROOT/'data/raw'/AREA/'photos'; NEAR, SLANT, EYE, SIDE, OVER, UNDER, KEEP = 38., 68., 1.7, 2., 4., 1., 3
FIELDS = 'id,captured_at,sequence,camera_type,camera_parameters,computed_geometry,computed_rotation,width,height,quality_score,sfm_cluster'


def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-research'}), timeout=45) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404): raise
            err = e
        except Exception as e: err = e
        time.sleep(1.5 * (i + 1))
    raise err


def world(lon, lat): return (lon - geo.LON0) * geo.MX, (geo.LAT0 - lat) * geo.MZ


def photos():
    def box(b, depth=0):
        s, w, n, e = b
        try: r = json.loads(get(f'https://graph.mapillary.com/images?fields={FIELDS}&bbox={w:.6f},{s:.6f},{e:.6f},{n:.6f}&limit=1000'))['data']
        except Exception:                                   # too much for one answer
            if depth > 5: raise
            r = [None] * 1000
        if len(r) < 1000: return r
        a, o = (s + n) / 2, (w + e) / 2
        return [x for q in ((s, w, a, o), (s, o, a, e), (a, w, n, o), (a, o, n, e)) for x in box(q, depth + 1)]
    pad = NEAR; lon = [geo.LON0 + x / geo.MX for x in np.linspace(geo.PX0 - pad, geo.PX1 + pad, max(2, int((geo.PX1 - geo.PX0) / 450) + 2))]; lat = [geo.LAT0 - z / geo.MZ for z in np.linspace(geo.PZ1 + pad, geo.PZ0 - pad, max(2, int((geo.PZ1 - geo.PZ0) / 450) + 2))]
    todo = [(lat[j], lon[i], lat[j + 1], lon[i + 1]) for i in range(len(lon) - 1) for j in range(len(lat) - 1)]
    with cf.ThreadPoolExecutor(6) as p: every = {r['id']: r for l in p.map(box, todo) for r in l}
    out = []
    for r in every.values():
        if r.get('camera_type') not in ('perspective', 'fisheye') or not r.get('computed_geometry') or not r.get('computed_rotation') or not r.get('camera_parameters'): continue
        x, z = world(*r['computed_geometry']['coordinates'])
        out.append(dict(id=r['id'], seq=r.get('sequence', ''), t=r['captured_at'], cloud=(r.get('sfm_cluster') or {}).get('id'), date=time.strftime('%Y-%m-%d', time.gmtime(r['captured_at'] / 1000)), hour=round((r['captured_at'] / 3.6e6 + 5.5) % 24, 1), x=round(x, 2), z=round(z, 2), rot=r['computed_rotation'], lens=r['camera_parameters'], kind=r['camera_type'], w=r['width'], h=r['height'], q=r.get('quality_score')))
    (RAW/'cloud').mkdir(parents=True, exist_ok=True); url = {c['id']: c['url'] for r in every.values() if (c := r.get('sfm_cluster')) and c.get('url')}
    def cloud(c):
        f = RAW/'cloud'/f'{c}.json'
        if not f.exists():
            try: j = json.loads(zlib.decompress(get(url[c]))); f.write_text(json.dumps(j[0] if isinstance(j, list) else j))
            except Exception as e: return repr(e)[:60]
        return 'there'
    with cf.ThreadPoolExecutor(8) as p: print('clouds of points:', dict(collections.Counter(p.map(cloud, url))))
    (RAW/'list.json').write_text(json.dumps(out))
    print(len(every), 'photos,', len(out), 'with a solved camera; years', sorted(collections.Counter(o['date'][:4] for o in out).items()))


def matrix(v):
    """Rodrigues: world (east, north, up) to camera (right, down, ahead)."""
    v = np.asarray(v, float); a = np.linalg.norm(v)
    if a < 1e-9: return np.eye(3)
    k = v / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K


def project(P, X):
    """Where points (east, up, south from the camera) fall in the picture, 0..1 of its longer side from the middle; nan behind the camera."""
    c = np.stack([X[..., 0], -X[..., 2], X[..., 1]], -1) @ P['R'].T; ahead = c[..., 2]
    with np.errstate(all='ignore'):
        x, y = c[..., 0] / ahead, c[..., 1] / ahead; f, k1, k2 = P['lens'][:3]
        if P['kind'] == 'fisheye': r = np.hypot(x, y); t = np.arctan(r); s = np.where(r > 1e-9, t * (1 + k1 * t**2 + k2 * t**4) / r, 1.)
        else: r2 = x * x + y * y; s = 1 + k1 * r2 + k2 * r2 * r2; s = np.where(1 + 3 * k1 * r2 + 5 * k2 * r2 * r2 > .15, s, np.nan)     # beyond that the lens formula folds back
        u, v = f * s * x, f * s * y
    bad = ahead < .5; u = np.where(bad, np.nan, u); v = np.where(bad, np.nan, v); return u, v


def ground():
    j = json.loads((WORLD/'height.json').read_text()); H = np.fromfile(WORLD/'height.bin', '<i2').reshape(j['nz'], j['nx']) / 100.
    return lambda x, z: nd.map_coordinates(H, [np.atleast_1d((np.asarray(z) - j['z0']) / j['step']), np.atleast_1d((np.asarray(x) - j['x0']) / j['step'])], order=1, mode='nearest')


def houses():
    seen = {}
    for f in sorted((WORLD/'buildings').glob('b_*.json')):
        for b in json.loads(f.read_text()): seen.setdefault(b['id'], b)
    return list(seen.values())


CELL, REACH = .5, 16                                       # metres: squares of the plan, and how far off a drive may be
_ = np.arange(-REACH, REACH + 1); MOVE = np.stack(np.meshgrid(_, _, indexing='ij'), -1).reshape(-1, 2).astype(float)      # the moves that are tried: whole metres (south, east)
SURE = .08                                                 # a drive counts as placed when its move leads by this much over every other


class Plan:
    """The section from above, in squares: where walls stand that can be seen from the road, and where houses are inside."""
    def __init__(self):
        self.B = houses(); self.T = shapely.STRtree([shapely.Polygon(b['p']).buffer(0) for b in self.B]); p = np.concatenate([np.array(b['p']) for b in self.B]); self.o = p.min(0) - 60; self.size = tuple(int(v) for v in (p.max(0) + 60 - self.o) / CELL)
        im = Image.new('1', self.size, 0); D = ImageDraw.Draw(im); W = []
        for b in self.B:
            q = np.array(b['p']); D.polygon([tuple(v) for v in (q - self.o) / CELL], fill=1); ccw = shapely.LinearRing(q).is_ccw
            for a, c in zip(q, np.roll(q, -1, 0)):
                n = np.hypot(*(c - a)); d = (c - a) / max(n, .01)
                if n > 1.5: W.append((*a, *c, *((d[1], -d[0]) if ccw else (-d[1], d[0]))))
        self.deep = nd.distance_transform_edt(np.array(im)) * CELL; self.W = np.array(W); self.WT = shapely.STRtree(shapely.linestrings(self.W[:, :4].reshape(-1, 2, 2)))

    def ground(self, track):
        """How well a wall point fits on each square: 1 on a wall that is seen from the track, below 0 inside a house."""
        t = shapely.points(track); W = self.W; a, w = self.WT.query(t, predicate='dwithin', distance=32); m = (W[w, :2] + W[w, 2:4]) / 2; f = ((track[a] - m) * W[w, 4:]).sum(1) > .5; a, w, m = a[f], w[f], m[f]
        ray = shapely.linestrings(np.stack([track[a], m + W[w, 4:] * .4], 1)); hit = np.zeros(len(ray), bool); hit[np.unique(self.T.query(ray, predicate='intersects')[0])] = True
        im = Image.new('1', self.size, 1); D = ImageDraw.Draw(im)
        for k in np.unique(w[~hit]): D.line([tuple((W[k, :2] - self.o) / CELL), tuple((W[k, 2:4] - self.o) / CELL)], fill=0, width=1)
        x0, z0 = np.maximum(0, (track.min(0) - 60 - self.o) / CELL).astype(int); x1, z1 = np.minimum(self.size, (track.max(0) + 60 - self.o) / CELL).astype(int); K = np.zeros(self.size[::-1], np.float32); e = np.array(im)[z0:z1, x0:x1]
        if not e.all(): far = nd.distance_transform_edt(e) * CELL; K[z0:z1, x0:x1] = np.exp(-(far / 1.1)**2 / 2) - .6 * ((self.deep[z0:z1, x0:x1] > 1.5) & (far > 1.5))
        return K


def clouds():
    for f in sorted((RAW/'cloud').glob('*.json')):
        j = json.loads(f.read_text())
        if len(j['points']) < 500 or len(j['shots']) < 6: continue
        r = j['reference_lla']; o = world(r['longitude'], r['latitude']); S = []
        for s in j['shots'].values(): c = -matrix(s['rotation']).T @ np.array(s['translation']); S.append((o[0] + c[0], o[1] - c[1], c[2], s.get('capture_time') or 0., s.get('skey') or ''))
        S.sort(key=lambda s: s[3]); P = np.array([p['coordinates'] for p in j['points'].values()]); yield f.stem, np.array([s[:4] for s in S]), [s[4] for s in S], np.stack([o[0] + P[:, 0], o[1] - P[:, 1], P[:, 2]], -1)


def walls(plan, C, P):
    """Squares with points one above the other: walls (and trees, poles). Their place, weight and nearest camera."""
    d, k = cKDTree(C[:, :2]).query(P[:, :2]); up = P[:, 2] - C[k, 2]; ok = (d < 34) & (d > 3) & (up > .8) & (up < 14); q = np.floor((P[ok, :2] - plan.o) / CELL).astype(int); up, k = up[ok], k[ok]
    if not len(q): return q, up, k
    u, first, inv, n = np.unique(q[:, 0] * 100000 + q[:, 1], return_index=True, return_inverse=True, return_counts=True); lo, hi = np.full(len(u), 99.), np.full(len(u), -99.); np.minimum.at(lo, inv, up); np.maximum.at(hi, inv, up)
    return q[first], np.minimum(n, 8) / 8 * (.25 + np.clip((hi - lo) / 3, 0, 1)), k[first]


def outline_score(a):
    """For every piece of a drive and every move: how well its walls lie on ours."""
    C, q, w, k, L = a; K = plan.ground(C[:, :2]); out = []
    for l in L:
        on = (k >= l[0]) & (k < l[1]); W = w[on].sum(); p = np.zeros(len(MOVE))
        if W > 8:
            for i, (dz, dx) in enumerate((MOVE / CELL).astype(int)): p[i] = (K[(q[on, 1] + dz).clip(0, K.shape[0] - 1), (q[on, 0] + dx).clip(0, K.shape[1] - 1)] * w[on]).sum() / W
        out.append(p * min(W, 120) / 120)
    return out


def cloud_score(a):
    """The same against the points of drives that are placed already: x, z and height above the camera."""
    pts, ref = a
    if len(pts) < 300: return np.zeros(len(MOVE))
    lo, hi = pts.min(0) - REACH - 3, pts.max(0) + REACH + 3; ref = ref[((ref > lo) & (ref < hi)).all(1)]
    if len(ref) < 300: return np.zeros(len(MOVE))
    s = np.array([CELL, CELL, 1]); G = np.zeros(np.ceil((hi - lo) / s).astype(int) + 1, np.float32); np.add.at(G, tuple(((ref - lo) / s).astype(int).T), 1)
    G = np.minimum(nd.gaussian_filter(np.minimum(G, 3) / 3, (.9, .9, .6)) / .12, 1); p = np.unique(((pts - lo) / s).astype(int), axis=0); best = np.zeros(len(MOVE))
    for h in (-1, 0, 1):
        for i, (dz, dx) in enumerate((MOVE / CELL).astype(int)): best[i] = max(best[i], G[p[:, 0] + dx, p[:, 1] + dz, p[:, 2] + h].mean())
    return best * min(1, len(p) / 800)


def beside(D, ref):
    """Piece after piece with only the points near it (ref is sorted by x): all points for every piece took more than 14 GB in Gachibowli."""
    for n, d in enumerate(D):
        for a, b in d['L']:
            pts = d['P'][(d['k'] >= a) & (d['k'] < b)]; r = ref[:0]
            if len(pts): x0, x1 = np.searchsorted(ref[:, 0], (pts[:, 0].min() - REACH - 3, pts[:, 0].max() + REACH + 3)); r = ref[x0:x1]; r = r[(r[:, 3] != n) & (np.abs(r[:, 1] - (pts[:, 1].min() + pts[:, 1].max()) / 2) < (pts[:, 1].max() - pts[:, 1].min()) / 2 + REACH + 4)]
            yield pts, r[:, :3]


def chain(score):
    """The best move for each piece when neighbours differ little, and how far it leads over the best that is more than 3 m away."""
    apart = ((MOVE[:, None] - MOVE[None])**2).sum(-1); near = .004 * apart; S = [p - .0003 * (MOVE**2).sum(1) for p in score]; A = [S[0]]
    for p in S[1:]: A.append(p + (A[-1][None] - near).max(1))
    B = [np.zeros(len(MOVE))]
    for p in S[:0:-1]: B.append(((B[-1] + p)[None] - near).max(1))
    T = [a + b for a, b in zip(A, B[::-1])]; i = [int(t.argmax()) for t in T]; return i, [float(t[a] - t[apart[a] > 9].max()) for t, a in zip(T, i)]


def fit():
    """Every drive is moved piece by piece (28 photos, every 8) by whole metres so that its walls lie on our outlines and on those of drives already placed. The surest first, the others then also fit to those."""
    global plan
    plan = Plan(); t = time.time(); lim = plan.o + 40, plan.o + np.array(plan.size) * CELL - 40; D = []
    for name, C, S, P in clouds():
        here = ((C[:, :2] > lim[0]) & (C[:, :2] < lim[1])).all(1)
        if here.sum() < 4: continue
        a, b = np.flatnonzero(here)[[0, -1]]; C, S = C[a:b + 1], S[a:b + 1]; q, w, k = walls(plan, C, P)
        if not len(q) or w.sum() < 8: continue
        d, near = cKDTree(C[:, :2]).query(P[:, :2]); up = P[:, 2] - C[near, 2]; ok = (d < 34) & (d > 3) & (up > 1) & (up < 13)
        D.append(dict(name=name, C=C, S=S, wall=(q, w, k), P=np.c_[P[ok, :2], up[ok]], k=near[ok], L=[(max(0, a - 10), min(len(C), a + 18)) for a in range(0, max(1, len(C) - 4), 8)]))
    with multiprocessing.get_context('fork').Pool(4) as pool:
        for d, s in zip(D, pool.imap(outline_score, [(d['C'], *d['wall'], d['L']) for d in D])): d['score'] = s
        print('outlines', round(time.time() - t), 's', flush=True)
        for turn in range(5):
            ref = []
            for n, d in enumerate(D):
                if turn: m = d['lead'][d['k']] > SURE; ref.append(np.c_[d['P'][m] + d['move'][d['k'][m]] @ np.array([[0, 1, 0], [1, 0, 0]]), np.full(m.sum(), n)])
            ref = np.concatenate(ref) if turn else np.zeros((0, 4)); ref = ref[np.argsort(ref[:, 0])]
            more = iter(pool.imap(cloud_score, beside(D, ref) if turn else [], 1))
            for d in D:
                extra = [2 * next(more) for _ in d['L']] if turn else [0] * len(d['L']); i, lead = chain([a + b for a, b in zip(d['score'], extra)]); mid = [(a + b - 1) / 2 for a, b in d['L']]; n = np.arange(len(d['C']))
                d['move'] = np.stack([np.interp(n, mid, MOVE[i, c]) for c in (0, 1)], 1); d['lead'] = np.interp(n, mid, lead); d['lead'][np.abs(d['move']).max(1) > REACH - 1] = 0      # at the edge of what is tried: no answer
            print(turn, sum((d['lead'] > SURE).sum() for d in D), 'of', sum(len(d['C']) for d in D), 'photos surely placed', round(time.time() - t), 's', flush=True)
    place = {(s, round(c[3] * 1000)): [round(float(x), 1), round(float(z), 1), round(float(v), 2)] for d in D for c, s, (z, x), v in zip(d['C'], d['S'], d['move'], d['lead'])}; out = {}
    for p in json.loads((RAW/'list.json').read_text()):
        for k in range(-3, 4):
            if (v := place.get((p['seq'], p['t'] + k))): out[p['id']] = v; break
    (RAW/'fit.json').write_text(json.dumps(out)); v = np.array(list(out.values())); s = v[v[:, 2] > SURE]; print(len(out), 'photos placed,', len(s), 'of them surely; moved by', np.round(np.percentile(np.hypot(s[:, 0], s[:, 1]), [25, 50, 75, 90]), 1), 'm (quarter, half, three quarters, nine tenths)')


def match():
    L = json.loads((RAW/'list.json').read_text()); F = json.loads((RAW/'fit.json').read_text()); B = houses(); G = [shapely.Polygon(b['p']).buffer(0) for b in B]; T = shapely.STRtree(G); g = ground()
    for p in L: p['R'] = R = matrix(p['rot']); p['pitch'], p['roll'] = math.degrees(math.asin(max(-1., min(1., R[2, 2])))), math.degrees(math.atan2(R[0, 2], -R[1, 2]))
    for p in L: p['shift'] = F.get(p['id'], [0, 0, 0]); p['x'] += p['shift'][0]; p['z'] += p['shift'][1]
    n = len(L); L = [p for p in L if (p['q'] or 0) >= .4 and abs(p['roll']) < 25 and abs(p['pitch']) < 30]; print(len(L), 'of', n, 'photos are good enough')      # Mapillary's own mark for the picture; phones that lay on their side were solved wrongly
    pts = shapely.points([(p['x'], p['z']) for p in L]); inside = set(T.query(pts, predicate='within')[0].tolist()); rows = collections.defaultdict(list)
    y = g([p['x'] for p in L], [p['z'] for p in L]) + EYE
    for i, j in zip(*T.query(pts, predicate='dwithin', distance=NEAR)):
        if i in inside: continue                            # the place is wrong: nobody takes photos inside a house
        p, b = L[i], B[j]; ring = b['p']; ccw = shapely.LinearRing(ring).is_ccw
        for s in range(len(ring)):
            (ax, az), (bx, bz) = ring[s], ring[(s + 1) % len(ring)]; n = math.hypot(bx - ax, bz - az)
            if n < 3.5: continue
            nx, nz = ((bz - az) / n, -(bx - ax) / n) if ccw else (-(bz - az) / n, (bx - ax) / n); mx, mz = (ax + bx) / 2, (az + bz) / 2; dx, dz = p['x'] - mx, p['z'] - mz; d = math.hypot(dx, dz)
            face = (dx * nx + dz * nz)
            if d > NEAR or face < 1.5: continue
            angle = math.degrees(math.acos(min(1, face / d)))
            if angle > SLANT: continue
            t = np.linspace(.04, .96, 9); W = np.stack([ax + (bx - ax) * t + nx * .3, az + (bz - az) * t + nz * .3], -1); top = b['y'] + min(b['h'], 12.)
            X = np.stack([np.repeat(W[:, 0] - p['x'], 3), np.tile([b['y'] + .5, (b['y'] + top) / 2, top], 9) - y[i], np.repeat(W[:, 1] - p['z'], 3)], -1); u, v = project(p, X); m = max(p['w'], p['h'])
            ok = (np.abs(u) < p['w'] / m / 2) & (np.abs(v) < p['h'] / m / 2); shown = ok.mean()
            if shown < .5: continue
            rays = shapely.linestrings([[(p['x'], p['z']), (q[0], q[1])] for q in W]); free = np.ones(9, bool); free[np.unique(T.query(rays, predicate='intersects')[0])] = False
            if free.mean() < .6: continue
            sharp = p['lens'][0] * 2048 * math.cos(math.radians(angle)) / d      # pixels to a metre along the wall
            day = 1. if 7 <= p['hour'] <= 17.5 else .55 if 6 <= p['hour'] <= 18.4 else .15
            trust = min(1., max(.3, p['shift'][2] / SURE)); level = .5 if abs(p['pitch']) < .05 and abs(p['roll']) < .05 else 1.       # exactly level: not solved, only the compass
            rows[b['id']].append(dict(side=s, photo=p['id'], dist=round(d, 1), angle=round(angle), free=round(float(free.mean()), 2), shown=round(float(shown), 2), len=round(n, 1), px=round(sharp, 1),
                                      score=round(trust * level * min(sharp, 70) ** .7 * shown * free.mean() * day * min(n, 14) ** .4 * (1 + .04 * (int(p['date'][:4]) - 2018)), 3)))
    for v in rows.values(): v.sort(key=lambda r: -r['score'])
    (RAW/'match.json').write_text(json.dumps(rows)); print(len(rows), 'of', len(B), 'houses stand free before a camera,', sum(map(len, rows.values())), 'pairs of wall and photo')


def _piece(i): return _pieces(i)


def cut(out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); L = {p['id']: p for p in json.loads((RAW/'list.json').read_text())}; F = json.loads((RAW/'fit.json').read_text()); M = json.loads((RAW/'match.json').read_text()); B = {b['id']: b for b in houses()}; g = ground(); (RAW/'full').mkdir(exist_ok=True)
    for p in L.values(): p['shift'] = F.get(p['id'], [0, 0, 0]); p['x'] += p['shift'][0]; p['z'] += p['shift'][1]
    want = {}                                               # photo: [(house, row)]: the best few of each house, not two of the same second
    for k, v in M.items():
        n = 0; taken = []
        for r in v:
            p = L[r['photo']]
            if any(abs(p['x'] - q['x']) + abs(p['z'] - q['z']) < 4 and p['seq'] == q['seq'] for q in taken): continue
            taken.append(p); want.setdefault(r['photo'], []).append((k, r)); n += 1
            if n >= KEEP + 3: break
    def full(i):
        f = RAW/'full'/f'{i}.jpg'
        if not f.exists():
            try: a = json.loads(get(f'https://graph.mapillary.com/{i}?fields=thumb_2048_url'))['thumb_2048_url']; f.write_bytes(get(a))
            except Exception as e: return i, repr(e)[:60]
        return i, None
    t = time.time(); bad = collections.Counter()
    with cf.ThreadPoolExecutor(12) as pool:
        for i, e in pool.map(full, want):
            if e: bad[e] += 1
    print(len(want), 'photos', round(time.time() - t), 's', dict(bad), flush=True)
    def pieces(i):
        l, rows = want[i], []
        f = RAW/'full'/f'{i}.jpg'
        if not f.exists(): return rows
        try: im = np.asarray(Image.open(f).convert('RGB'), dtype=np.float32)
        except Exception: return rows
        p = L[i]; P = dict(p, R=matrix(p['rot'])); h, w = im.shape[:2]; m = max(w, h); y0 = float(g(p['x'], p['z'])[0]) + EYE
        for k, r in l:
            b = B[k]; ring = b['p']; s = r['side']; A, E = np.array(ring[s]), np.array(ring[(s + 1) % len(ring)])
            if not shapely.LinearRing(ring).is_ccw: A, E = E, A
            c = np.array([p['x'], p['z']]); d = (E - A) / np.linalg.norm(E - A)
            if (A - c)[0] * (E - c)[1] - (A - c)[1] * (E - c)[0] < 0: A, E, d = E, A, -d                      # A is on the left hand (x east, z south: turning right is positive)
            n = np.linalg.norm(E - A); high = min(b['h'], 26.); wide = n + 2 * SIDE; tall = high + OVER + UNDER; q = max(24., min(64., r['px'] * 1.15)); q = min(q, 1800 / wide, 1500 / tall)
            U, V = np.meshgrid((np.arange(int(wide * q)) + .5) / q - SIDE, high + OVER - (np.arange(int(tall * q)) + .5) / q)
            X = np.stack([A[0] + d[0] * U - p['x'], b['y'] + V - y0, A[1] + d[1] * U - p['z']], -1); u, v = project(P, X); px, py = u * m + w / 2 - .5, v * m + h / 2 - .5
            miss = ~((px >= 0) & (px <= w - 1) & (py >= 0) & (py <= h - 1)); wall = (U >= 0) & (U <= n) & (V >= 0) & (V <= high); hidden = float(miss[wall].mean())
            if hidden > .45: continue
            z = [np.where(miss, 0, nd.map_coordinates(im[..., a], [np.nan_to_num(py), np.nan_to_num(px)], order=1, mode='nearest')) for a in range(3)]; a = np.stack(z, -1); grey = a.mean(-1); lit = float(grey[wall & ~miss].mean()); leaf = float((2 * a[..., 1] - a[..., 0] - a[..., 2] > 18)[wall & ~miss].mean()); edge = float(np.abs(nd.laplace(nd.gaussian_filter(grey, 1.)))[wall & ~miss].mean())
            name = f"{k}_{s}_{i}.jpg"
            rows.append((k, dict(photo=i, source='mapillary', drive=p['seq'], date=p['date'], hour=p['hour'], metres=r['dist'], angle=r['angle'], edge=[round(float(t), 2) for t in (*A, *E)], px_per_m=round(q, 2), native=r['px'], y_ground=round((high + OVER) * q), y_roof=round((high + OVER - b['h']) * q),
                                 x_left=round(SIDE * q), x_right=round((SIDE + n) * q), lit=round(lit), sharp=round(edge, 2), hidden=round(hidden, 2), shift=p['shift'][:2], fit=p['shift'][2], green=round(leaf, 2), free=r['free'], file=name), r['score'], a.clip(0, 255).astype(np.uint8)))
        return rows
    global _pieces; _pieces = pieces                        # the other processes are copies of this one
    with multiprocessing.get_context('fork').Pool(4) as pool: rows = [r for l in pool.imap_unordered(_piece, want, 8) for r in l]
    by = collections.defaultdict(list)
    for k, *r in rows:
        if r[0]['lit'] >= 45 and r[0]['sharp'] >= 1.: by[k].append(r)
    keep = {}
    for k, l in by.items():
        l.sort(key=lambda r: -r[1] * min(1.5, .5 + r[0]['sharp'] / 5) * (1 - r[0]['hidden']) ** 2 * (1 - .8 * r[0]['green'])); best = []
        while l and len(best) < KEEP:                       # another drive before a second picture of the same one: a tree or a bus moves
            r = next((r for r in l if r[0]['drive'] not in {q[0]['drive'] for q in best}), l[0]); l.remove(r); best.append(r)
        for r in best: Image.fromarray(r[2]).save(out/r[0]['file'], quality=88)
        keep[k] = [r[0] for r in best]
    (out/'fronts.json').write_text(json.dumps(keep, indent=0)); print(len(rows), 'cuts,', sum(map(len, keep.values())), 'kept for', len(keep), 'houses,', round(time.time() - t), 's')


if __name__ == '__main__':
    STEPS = dict(list=photos, fit=fit, match=match); a = sys.argv[1:]; steps = [s for s in a if s in (*STEPS, 'cut')]; rest = [s for s in a if s not in (*STEPS, 'cut')]
    for name, step in STEPS.items():
        if not steps or name in steps: step()
    if not steps or 'cut' in steps: cut(rest[0] if rest else RAW/'cuts')
