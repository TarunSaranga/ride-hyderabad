"""Fetches what lies round the areas (6 km past their borders, ring_box.py): OSM roads, water, green land; Overture buildings; heights of buildings.
Usage: data/.venv/bin/python src/ground/bake/ring_fetch.py osm|overture|heights      Output: data/raw/ring/. What is there for the present frame is kept; a new area asks for all again."""
import json, os, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ring_box import ROOT, LAT0, LON0, MX, MZ, X0, Z0, X1, Z1
OUT = f'{ROOT}/data/raw/ring'; os.makedirs(OUT, exist_ok=True)
M = 200                                                       # metres more all round
S, W, N, E = LAT0 - (Z1 + M) / MZ, LON0 + (X0 - M) / MX, LAT0 - (Z0 - M) / MZ, LON0 + (X1 + M) / MX
BB = f'{S:.5f},{W:.5f},{N:.5f},{E:.5f}'
def have(name):
    """Is this file there, and was it fetched for this frame?"""
    try: return json.load(open(f'{OUT}/frame.json')).get(name) == BB
    except (OSError, ValueError): return False
def done(name):
    try: d = json.load(open(f'{OUT}/frame.json'))
    except (OSError, ValueError): d = {}
    d[name] = BB; json.dump(d, open(f'{OUT}/frame.json', 'w'))
Q = {
    'roads': f'(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|unclassified|residential)$"]({BB});way["railway"~"^(rail|subway|light_rail)$"]({BB}););out tags geom;',
    'water': f'(way["natural"="water"]({BB});relation["natural"="water"]({BB}););out tags geom;',
    'green': f'(way["landuse"~"^(forest|grass|recreation_ground|cemetery|military)$"]({BB});way["leisure"~"^(park|golf_course|pitch|garden)$"]({BB});way["natural"~"^(wood|scrub|bare_rock|grassland)$"]({BB});relation["natural"~"^(wood|scrub|bare_rock)$"]({BB});relation["leisure"~"^(park|golf_course)$"]({BB}););out tags geom;',
}
MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
def shapes(k):
    """The same things of OpenStreetMap out of Overture's store, in the form that Overpass gives: for hours when its public servers are too busy. True if there are any."""
    c = duck(); c.execute('INSTALL spatial; LOAD spatial'); L = {'roads': [('transportation', 'segment')], 'water': [('base', 'water')], 'green': [('base', 'land_use'), ('base', 'land')]}[k]; out = []
    LEISURE, LAND, NATURAL, ROAD = {'park', 'golf_course', 'pitch', 'garden'}, {'forest', 'grass', 'recreation_ground', 'cemetery', 'military'}, {'wood', 'scrub', 'bare_rock', 'grassland'}, {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential'}
    for theme, kind in L:
        link = 'subclass' if k == 'roads' else 'NULL'
        for sub, cl, more, g in c.execute(f"""SELECT subtype, class, {link}, ST_AsGeoJSON(geometry) FROM read_parquet('{STORE}/theme={theme}/type={kind}/*', hive_partitioning=1)
          WHERE bbox.xmin < {E} AND bbox.xmax > {W} AND bbox.ymin < {N} AND bbox.ymax > {S}""").fetchall():
            if k == 'roads': tags = {'railway': 'subway' if cl == 'subway' else 'light_rail' if cl in ('light_rail', 'monorail') else 'rail'} if sub == 'rail' else {'highway': cl + ('_link' if more == 'link' and cl in ('motorway', 'trunk', 'primary') else '')} if cl in ROAD else None
            elif k == 'water': tags = {'natural': 'water'} if cl not in ('swimming_pool', 'wastewater', 'fountain') else None
            else: tags = {'leisure': cl} if cl in LEISURE else {'landuse': cl} if cl in LAND else {'natural': cl} if cl in NATURAL else None
            if not tags: continue
            g = json.loads(g); p = g['coordinates']; lines = {'LineString': lambda: [p] if k == 'roads' else [], 'Polygon': lambda: [p[0]], 'MultiPolygon': lambda: [q[0] for q in p]}.get(g['type'], list)()
            out += [{'type': 'way', 'tags': tags, 'geometry': [{'lon': u[0], 'lat': u[1]} for u in l]} for l in lines]
    if out:
        with open(f'{OUT}/osm_{k}.json', 'w') as h: json.dump({'elements': out}, h, separators=(',', ':'))
        done(k); print(k, len(out), 'elements from Overture', flush=True)
    return bool(out)
STORE = 's3://overturemaps-us-west-2/release/2026-12-16.0'
def duck():
    import duckdb
    for v in ('AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN'): os.environ.pop(v, None)      # the bucket is public and refuses keys it does not know
    c = duckdb.connect(); c.execute("SET memory_limit='1200MB'; SET threads=4; INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2'"); return c
def osm():
    for k, q in Q.items():
        f = f'{OUT}/osm_{k}.json'
        if have(k) and os.path.exists(f): print(k, 'have'); continue
        for t in range(4):      # each server once and one of them again; many sections may ask at the same time
            u = MIRRORS[t % len(MIRRORS)]; t0 = time.time()
            try:
                r = urllib.request.Request(u, data=('data=' + urllib.parse.quote(f'[out:json][timeout:110];{q}')).encode(), headers={'User-Agent': 'city-ride-build/0.1', 'Content-Type': 'application/x-www-form-urlencoded'})
                s = urllib.request.urlopen(r, timeout=120).read(); n = len(json.loads(s)['elements'])
                if n: open(f, 'wb').write(s); done(k); print(k, n, 'elements', round(len(s) / 1e6, 1), 'MB', round(time.time() - t0), 's', flush=True); break
            except Exception as e: print(k, 'retry', type(e).__name__, u, flush=True); time.sleep(2 * (t + 1))
        else:
            if not shapes(k): print(k, 'FAILED'); sys.exit(1)
def overture():
    """Boxes only (position, size, height): enough for blocks seen from kilometres away."""
    if have('overture') and os.path.exists(f'{OUT}/ov_boxes_0.parquet'): print('overture have'); return
    t0 = time.time(); c = duck()
    c.execute(f"""COPY (SELECT (bbox.xmin+bbox.xmax)/2 AS lon, (bbox.ymin+bbox.ymax)/2 AS lat,
      (bbox.xmax-bbox.xmin)*{MX} AS w, (bbox.ymax-bbox.ymin)*{MZ} AS d, height AS h, num_floors AS f
      FROM read_parquet('{STORE}/theme=buildings/type=building/*', hive_partitioning=1)
      WHERE bbox.xmin < {E} AND bbox.xmax > {W} AND bbox.ymin < {N} AND bbox.ymax > {S})
      TO '{OUT}/ov_boxes_0.parquet' (FORMAT PARQUET)""")
    done('overture'); print(c.execute(f"SELECT count(*), count(h), count(f), max(h), max(f), sum((h>=30)::int), sum((f>=9)::int) FROM read_parquet('{OUT}/ov_boxes_0.parquet')").fetchall(), round(time.time() - t0), 's')
def heights():
    """Google Open Buildings 2.5D Temporal (2023, CC BY 4.0): building height above ground, here the 4 m overview, on our metres. Needs the reader of the building pipeline."""
    if have('heights') and os.path.exists(f'{OUT}/heights_4m.npz'): print('heights have'); return
    import struct, zlib, numpy as np; from pyproj import Transformer; from concurrent.futures import ThreadPoolExecutor
    sys.path.insert(0, f'{ROOT}/pipeline'); import buildings_fetch_heights as F
    man = json.load(open(F.OUT + '/manifest_2023.json')); to = Transformer.from_crs(4326, 32644, always_xy=True); t0 = time.time(); STEP = 4
    gx, gz = np.arange(X0 + STEP / 2, X1, STEP), np.arange(Z0 + STEP / 2, Z1, STEP); cx, cz = np.arange(X0, X1 + 1, 256.), np.arange(Z0, Z1 + 1, 256.); X, Z = np.meshgrid(cx, cz); lat, lon = LAT0 - Z / MZ, LON0 + X / MX; ce, cn = to.transform(lon, lat)
    from scipy.ndimage import map_coordinates; I, J = np.meshgrid((gz - Z0) / 256, (gx - X0) / 256, indexing='ij'); E2, N2 = map_coordinates(ce, [I, J], order=1), map_coordinates(cn, [I, J], order=1)
    out = np.zeros(E2.shape, np.float32); size = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 12: 8}
    for s in man['tilesets'][0]['sources']:
        A, W0, H0 = s['affineTransform'], s['dimensions']['width'], s['dimensions']['height']
        if A['translateX'] > E2.max() or A['translateX'] + W0 * .5 < E2.min() or A['translateY'] < N2.min() or A['translateY'] - H0 * .5 > N2.max(): continue
        url = (man['uriPrefix'] + s['uris'][0]).replace('gs://', 'https://storage.googleapis.com/'); o = struct.unpack('<I', F.get(url, 4, 8))[0]; tags = None
        while o:
            b = F.get(url, o, o + 8192); n = struct.unpack('<H', b[:2])[0]; t = {}
            for i in range(n): tag, ty, c = struct.unpack('<HHI', b[2 + i * 12:10 + i * 12]); t[tag] = (ty, c, b[10 + i * 12:14 + i * 12])
            o = struct.unpack('<I', b[2 + n * 12:6 + n * 12])[0]; w = struct.unpack('<I' if t[256][0] == 4 else '<HH', t[256][2])[0]
            if 3000 < w < 3300: tags = t; break
        if tags is None: print('no 4 m level in', url); continue
        def val(k):
            ty, c, raw = tags[k]; m = size[ty] * c
            if m > 4: q = struct.unpack('<I', raw)[0]; raw = F.get(url, q, q + m)
            return np.frombuffer(raw[:m], {3: '<u2', 4: '<u4'}[ty])
        W, H, bw, bh, bits, pred = (int(val(k)[0]) for k in (256, 257, 322, 323, 258, 317)); off, cnt = val(324), val(325); across = -(-W // bw); per = across * -(-H // bh); planar = int(val(284)[0]); assert planar == 2
        px = W0 * .5 / W; col, row = (E2 - A['translateX']) / px, (A['translateY'] - N2) / px; ok = (col >= 0) & (col < W) & (row >= 0) & (row < H); c, r = col[ok].astype(int), row[ok].astype(int); blk = (r // bh) * across + c // bw; need = np.unique(blk)
        with ThreadPoolExecutor(10) as ex: data = dict(zip(need, ex.map(lambda k: F.decode(F.get(url, int(off[per + k]), int(off[per + k]) + int(cnt[per + k])), bw, bits, pred) if cnt[per + k] else np.zeros((bh, bw), np.float32), need)))
        v = np.zeros(c.shape, np.float32)
        for k in need: q = blk == k; v[q] = data[k][r[q] % bh, c[q] % bw]
        out[ok] = v; print(url.split('/')[-1], W, 'blocks', len(need), round(sum(int(cnt[per + k]) for k in need) / 1e6, 1), 'MB', round(time.time() - t0), 's', flush=True)
    out = np.nan_to_num(out, nan=0); out[out < 0] = 0; np.savez_compressed(f'{OUT}/heights_4m.npz', h=out.astype(np.float16), step=STEP, x0=X0, z0=Z0); done('heights'); print('percentiles', np.percentile(out, [50, 90, 99, 99.9, 100]).round(1))
if __name__ == '__main__': {'osm': osm, 'overture': overture, 'heights': heights}[sys.argv[1]]()
