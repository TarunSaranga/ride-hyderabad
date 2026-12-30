"""The fronts of a section's houses on open street photos: which photo shows which wall, cut out, straightened and to scale.

    HYD_AREA=<id> python pipeline/section/photos.py [list] [match] [cut] [out folder]        (all three steps without a word)

list   every Mapillary photo in the section with the camera as Mapillary solved it (place, direction, lens)   -> data/raw/<id>/photos/list.json
match  for each house the walls that a photo shows from near by, with no other house in between                -> data/raw/<id>/photos/match.json
cut    the best three of each house, from different drives if possible, straightened and to scale                 -> <out>/fronts.json and <out>/*.jpg

fronts.json is {house: [cut, best first]}, the house by its number in the buildings of public/world/areas/<id>. A cut: photo, source, drive, date, hour; metres from the camera to the middle of the wall; angle
in degrees off square (0 is head-on); edge [x0, z0, x1, z1], the wall's ends, left and right as seen from the street; px_per_m; native, what the photo itself holds there; y_ground and y_roof, x_left and x_right:
where the wall ends in the cut by the place and height it has in the game, with SIDE metres beside it and OVER above, for a storey we do not know of; lit and sharp, measured on the wall; hidden, the
share of the wall outside the picture; green, the share that looks like leaves; free, the share that no other house hides; file.

Needs a Mapillary key that the network adds by itself (Authorization: OAuth ..., for graph.mapillary.com). The pictures are CC BY-SA 4.0: looked at, never shipped, and not in the repository.
guess: the camera is 1.7 m above our ground (Mapillary gives no height over the street). Places are good to a few metres, so a cut can sit beside its wall; trees are not known to the tool."""
import collections, concurrent.futures as cf, json, math, multiprocessing, os, sys, time, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from PIL import Image
from scipy import ndimage as nd
import geo

ROOT = Path(geo.ROOT); AREA = geo.AREA; WORLD = Path(os.environ.get('HYD_WORLD') or ROOT/'public/world')/'areas'/AREA
RAW = ROOT/'data/raw'/AREA/'photos'; NEAR, SLANT, EYE, SIDE, OVER, UNDER, KEEP = 38., 68., 1.7, 2., 4., 1., 3
FIELDS = 'id,captured_at,sequence,camera_type,camera_parameters,computed_geometry,computed_rotation,width,height,quality_score,make'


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
        out.append(dict(id=r['id'], seq=r.get('sequence', ''), date=time.strftime('%Y-%m-%d', time.gmtime(r['captured_at'] / 1000)), hour=round((r['captured_at'] / 3.6e6 + 5.5) % 24, 1), x=round(x, 2), z=round(z, 2), rot=r['computed_rotation'], lens=r['camera_parameters'], kind=r['camera_type'], w=r['width'], h=r['height'], q=r.get('quality_score')))
    RAW.mkdir(parents=True, exist_ok=True); (RAW/'list.json').write_text(json.dumps(out))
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


def match():
    L = json.loads((RAW/'list.json').read_text()); B = houses(); G = [shapely.Polygon(b['p']).buffer(0) for b in B]; T = shapely.STRtree(G); g = ground()
    for p in L: p['R'] = R = matrix(p['rot']); p['pitch'], p['roll'] = math.degrees(math.asin(max(-1., min(1., R[2, 2])))), math.degrees(math.atan2(R[0, 2], -R[1, 2]))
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
            level = .5 if abs(p['pitch']) < .05 and abs(p['roll']) < .05 else 1.       # exactly level: not solved, only the compass
            rows[b['id']].append(dict(side=s, photo=p['id'], dist=round(d, 1), angle=round(angle), free=round(float(free.mean()), 2), shown=round(float(shown), 2), len=round(n, 1), px=round(sharp, 1),
                                      score=round(level * min(sharp, 70) ** .7 * shown * free.mean() * day * min(n, 14) ** .4 * (1 + .04 * (int(p['date'][:4]) - 2018)), 3)))
    for v in rows.values(): v.sort(key=lambda r: -r['score'])
    (RAW/'match.json').write_text(json.dumps(rows)); print(len(rows), 'of', len(B), 'houses stand free before a camera,', sum(map(len, rows.values())), 'pairs of wall and photo')


def _piece(i): return _pieces(i)


def cut(out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); L = {p['id']: p for p in json.loads((RAW/'list.json').read_text())}; M = json.loads((RAW/'match.json').read_text()); B = {b['id']: b for b in houses()}; g = ground(); (RAW/'full').mkdir(exist_ok=True)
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
                                 x_left=round(SIDE * q), x_right=round((SIDE + n) * q), lit=round(lit), sharp=round(edge, 2), hidden=round(hidden, 2), green=round(leaf, 2), free=r['free'], file=name), r['score'], a.clip(0, 255).astype(np.uint8)))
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
    a = sys.argv[1:]; steps = [s for s in a if s in ('list', 'match', 'cut')] or ['list', 'match', 'cut']; rest = [s for s in a if s not in ('list', 'match', 'cut')]
    if 'list' in steps: photos()
    if 'match' in steps: match()
    if 'cut' in steps: cut(rest[0] if rest else RAW/'cuts')
