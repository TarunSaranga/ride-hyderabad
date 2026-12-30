"""Measured heights of a new section from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of survey_icesat2.py on the section's own box.

    HYD_AREA=<id> python pipeline/section/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/<id>/survey/icesat2/
    HYD_AREA=<id> python pipeline/section/laser.py make    -> pipeline/<id>/ground_points.csv   open ground above sea level; terrain_dem.py bends the radar ground towards it
                                                              pipeline/<id>/laser.json          roofs of the buildings a track crosses; section/buildings.py takes them before the height map

Run both after `make.py <id> fetch` and before `bake`. A laser spot is 11 m wide and known to about 4 m, so a track says something of the houses right under it and nothing of the others."""
import json, os, sys
from collections import defaultdict
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import geo
import survey_icesat2 as ice

S, W, N, E = next(a for a in geo.AREAS['areas'] if a['id'] == geo.AREA)['fetch']
ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W},{S},{E},{N}'
HERE = Path(geo.ROOT, 'pipeline', geo.AREA)


def fetch():
    """Only the photons (atl03) are used. The server takes about half a minute a pass and often breaks off, so several are asked for at a time, a file is written when it is whole, and a pass
    that did not come is named: run `fetch` again for it."""
    import ssl, time, certifi
    from concurrent.futures import ThreadPoolExecutor
    from urllib.request import urlopen
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or certifi.where()); os.makedirs(ice.D, exist_ok=True)
    def get(u):
        for t in range(3):
            try: return urlopen(u, context=ctx, timeout=100).read()
            except Exception as e: err = e; time.sleep(2**t)
        raise err
    def one(j):
        d, r = j; f = f'{ice.D}/atl03_{d}_{r}.csv'
        try:
            if not os.path.exists(f) or not os.path.getsize(f):
                b = get(f'{ice.API}atl03?date={d}&{ice.BOX}&trackId={r}&client=portal&outputFormat=csv'); Path(f+'.part').write_bytes(b); os.replace(f+'.part', f)
            return os.path.basename(f), os.path.getsize(f)
        except Exception as e: return d, r, 'not answered, run fetch again:', e
    J = [(e['time_start'][:10], int(e['producer_granule_id'][21:25])) for e in json.loads(get(ice.CMR))['feed']['entry']]; print(len(J), 'passes', flush=True)
    with ThreadPoolExecutor(6) as ex:
        for x in ex.map(one, J): print(*x, flush=True)


def geoid():
    """EGM2008 undulation at the four corners of the box, from the grid that PROJ publishes (us_nga_egm08_25, read piece by piece over the network)."""
    import pyproj
    pyproj.network.set_network_enabled(True)
    if os.environ.get('SSL_CERT_FILE'): pyproj.network.set_ca_bundle_path(os.environ['SSL_CERT_FILE'])
    t = pyproj.transformer.Transformer.from_pipeline('+proj=pipeline +step +proj=unitconvert +xy_in=deg +xy_out=rad +step +inv +proj=vgridshift +grids=us_nga_egm08_25.tif +step +proj=unitconvert +xy_in=rad +xy_out=deg')
    at = lambda la, lo: float(t.transform(lo, la, 0., errcheck=True)[2])      # the inverse step adds the undulation to a height of 0
    n = ((at(S, W), at(S, E)), (at(N, W), at(N, E)))
    if not all(-80 < v < -73 for q in n for v in q): sys.exit(f'the geoid grid gave {n}, about -76 m is right here')
    print('undulation at the corners', np.round(n, 3).tolist()); return dict(lat=(S, N), lon=(W, E), n=n)


def ground(r, raw):
    """Points of open ground; notes as terrain_laser.py reads them: 'water' and 'one pass' are left out there."""
    from scipy.spatial import cKDTree
    import shapely, terrain_dem
    G, day, beam = r['ground'], np.array([t[:10] for t in r['gtag']]), np.array([t[11:] for t in r['gtag']])
    x, z, y, n, spread, slope = G[:, :6].T; wet = np.zeros(len(x), bool); pts = shapely.points(x, z)
    for _, g in terrain_dem.water_bodies(): wet |= shapely.distance(pts, g) < 6
    T = cKDTree(np.stack([x, z], 1)); twice = np.array([any(day[j] != day[i] and abs(y[j]-y[i]) < 1.5 for j in q) for i, q in enumerate(T.query_ball_point(np.stack([x, z], 1), 25))])
    odd = np.abs(y-geo.Y0_ASL-raw.at(x, z)) > 6; sd = np.hypot(.3, .5*spread)+np.where(n < 8, .4, 0)+.5*np.abs(slope)*4; la, lo = geo.xz2ll(x, z)
    R = [shapely.LineString(geo.way_xz(w)) for w in geo.load_osm('roads') if w['tags'].get('railway') in ('rail', 'light_rail') and w['tags'].get('tunnel') != 'yes' and len(w['geometry']) > 1]
    bank = shapely.distance(pts, shapely.union_all(R)) < 9 if R else wet & False      # the stones of a railway stand up to 4 m above the land beside it: section/rail.py takes them
    note = np.where(wet, 'water', np.where(bank, 'railway', np.where(odd & ~twice, 'differs over 6 m from Copernicus, one pass only: site works, or not ground', np.where(odd, 'differs over 6 m from Copernicus, seen twice', ''))))
    with open(HERE/'ground_points.csv', 'w') as f:
        f.write('# metres above sea level, EGM2008 geoid (game y = asl_m - 560). Made by pipeline/section/laser.py from NASA ICESat-2 ATL03 v7 (public domain)\nlat,lon,asl_m,source,sd_m,date,note\n')
        for i in np.lexsort((-z, beam, day)): f.write(f'{la[i]:.6f},{lo[i]:.6f},{y[i]:.2f},icesat2 atl03 {beam[i]},{sd[i]:.2f},{day[i]},{note[i]}\n')
    d = (y-geo.Y0_ASL-raw.at(x, z))[~wet & ~odd]; print(len(x), 'points of open ground from', len(set(day)), f'days, {int(wet.sum())} on water, {int(odd.sum())} over 6 m from the radar; laser minus radar: median {np.median(d):+.2f} m, middle half {np.percentile(d, 25):+.2f} .. {np.percentile(d, 75):+.2f}')
    for w, g in terrain_dem.water_bodies():      # a lake whose level differs from the radar map's belongs into LAKES in facts.py
        k = shapely.distance(pts, g) < 4; L = [f"{t} {np.median(y[k & (day == t)])-geo.Y0_ASL:.2f} ({int((k & (day == t)).sum())} points)" for t in sorted(set(day[k])) if (k & (day == t)).sum() > 3]
        if L: print(f"  water level of {w}, game metres:", ', '.join(L))
    # the same place measured on different days: how good the points are
    q = [abs(y[j]-y[i]) for i, k in enumerate(T.query_ball_point(np.stack([x, z], 1), 5)) for j in k if j > i and day[j] != day[i] and not odd[i] and not odd[j]]
    if q: print(f'the same spot on two days: {len(q)} pairs, median difference {np.median(q):.2f} m')


def roofs(r):
    """As in miyapur/laser.py: {id: reading}, and the open height map checked on them."""
    import shapely, survey_make as sm
    F, _ = ice.footprints(); A = {f[0]: f[2].area for f in F}; P = {f[0]: f[2] for f in F}; H, by = ice.Heights(), defaultdict(list)
    for q in r['roofs']: by[q['id']].append(q)
    def raster(p):
        q = p.buffer(-1); q = q if not q.is_empty and q.area > .35*p.area else p; a, b, c, d = (int(np.floor(v)) for v in q.bounds)
        X, Z = np.meshgrid(np.arange(a, c+1)+.5, np.arange(b, d+1)+.5); m = shapely.contains_xy(q, X, Z); v = H.at(X[m], Z[m]); v = v[v >= 0]
        return [*np.percentile(v, [50, 75, 90]), (v > 2).mean()] if len(v) else [np.nan]*4
    old = json.loads(Path(geo.ROOT, 'data/survey/building_heights.json').read_text())['_']['raster_fix']['coef']; out, cal = {}, []
    for k, rs in sorted(by.items()):
        ob = raster(P[k]); q = sm.pick_laser(rs, np.nan_to_num(ob[1]))
        if not q or q['gsrc'] != 'laser': continue          # the terrain sheet is too coarse to be the foot of a house
        h, seen = q['roof']-q['ground'], ob[3] > .5 and ob[1] > 2.2; fix = float((sm.basis(np.array(ob[2:3])) @ old)[0]) if seen else None
        if q['date'] < '2023-06' and seen and fix > 1.35*h+9 or q['date'] < '2022' and not seen: continue   # rebuilt or pulled down since
        out[k] = dict(h=round(float(h), 1), sd=round(sm.laser_sd(q, A[k], q['ground']), 1), date=q['date'], photons=q['n'], passes=len({t['date'] for t in rs}))
        if q['n'] >= 12 and q['share'] >= .2 and A[k] >= 90 and q['date'] >= '2020' and ob[1] >= 2 and not (q['date'] > '2023-06' and h > 1.5*ob[1]+8): cal.append((h, ob[1], fix if fix else np.nan))
    cal = np.array(cal, float).reshape(-1, 3); print(len(out), 'buildings with a laser height;', len(cal), 'of them good enough to judge the height map:')
    for lo, hi in ((0, 8), (8, 15), (15, 30), (30, 200)):
        q = cal[(cal[:, 0] >= lo) & (cal[:, 0] < hi)]; q = q[~np.isnan(q[:, 2])]
        if len(q) > 3: print(f'  roofs of {lo} to {hi} m, {len(q)}:', *(f'{w} median {np.median(e):+.1f}, rms {np.sqrt(np.mean(e**2)):.1f} m;' for w, e in (('height map as it is', q[:, 1]-q[:, 0]), ('corrected as in the main area', q[:, 2]-q[:, 0]))))
    head = dict(about='Roof heights above the ground beside them, from NASA ICESat-2 ATL03 v7 (public domain). Made by pipeline/section/laser.py. raster_fix: the correction of the Open Buildings height map found in the main area, checked here.', raster_fix=old)
    (HERE/'laser.json').write_text(json.dumps({'_': head}, ensure_ascii=False)[:-1]+''.join(f',\n"{k}": {json.dumps(v)}' for k, v in out.items())+'\n}\n')


def low():
    """The lowest level that the photons agree on in every 40 m of a beam -> pipeline/<id>/low_points.csv. Between houses that stand wall to wall there is hardly ever open ground 10 m wide for ground(), but a few photons
    of nearly every stretch come from a lane or a yard. A single point may be a roof or noise; many together show how far the radar's sheet rides on the roofs (terrain_laser.py sunk())."""
    import csv, glob, terrain_dem
    X, Z, z, _ = terrain_dem.raw_dem(); raw = geo.Grid(z, X[0, 0], Z[0, 0], terrain_dem.S); out = []
    for f in sorted(glob.glob(f'{ice.D}/atl03_*.csv')):
        B = defaultdict(list)
        for r in csv.DictReader(open(f)): B[r['beam']].append((float(r['latitude']), float(r['longitude']), float(r['photon height'])))
        for b, rs in sorted(B.items()):
            la, lo, h = np.array(rs).T; x, z = geo.ll2xz(la, lo); y = h - ice.geoid(la, lo) - geo.Y0_ASL; d = y - raw.at(x, z); s = np.round(z / 40).astype(int)
            for q in np.unique(s):
                m = (s == q) & (np.abs(d) < 40)
                if m.sum() < 15: continue
                v = np.sort(y[m]); n = np.searchsorted(v, v + .8) - np.arange(len(v)); noise = ((s == q) & (d > -40) & (d < -15)).sum() / 25 * .8      # photons of the sky, in a band .8 m high
                i = np.flatnonzero(n >= max(4, 3 * noise + 3, .05 * m.sum()))
                if len(i): out.append((np.median(x[m]), np.median(z[m]), np.median(v[i[0]:i[0] + n[i[0]]]), n[i[0]], os.path.basename(f)[6:16], b))
    with open(HERE/'low_points.csv', 'w') as f:
        f.write('# game metres (x east, z south, y = metres above sea level - 560): lowest level of the laser photons in 40 m of a beam; a hint, not ground for sure. Made by pipeline/section/laser.py from NASA ICESat-2 ATL03 v7 (public domain)\nx,z,y,photons,date,beam\n')
        for x, z, y, n, day, b in out: f.write(f'{x:.0f},{z:.0f},{y:.2f},{n},{day},{b}\n')
    print(len(out), 'lowest levels, for the sheet of the radar map')


def main():
    if 'fetch' in sys.argv: fetch()
    if 'make' not in sys.argv: return
    import terrain_dem
    HERE.mkdir(exist_ok=True); X, Z, z, _ = terrain_dem.raw_dem(); raw = geo.Grid(z, X[0, 0], Z[0, 0], terrain_dem.S); ice.GEOID = geoid()
    gx, gz = np.meshgrid(geo.TX0+np.arange(geo.NX)*geo.STEP, geo.TZ0+np.arange(geo.NZ)*geo.STEP); load = geo.load; geo.load = lambda n: dict(bare=raw.at(gx, gz)) if n == 'dem' else load(n)      # stands in where a beam saw no ground; such roofs are left out
    low(); ice.make(); r = load('survey_icesat2'); ground(r, raw); roofs(r)
    for d in sorted(r['decks'], key=lambda d: (d['id'], d['date'])): print('  deck', d['id'], d['name'], d['kind'], d['date'], 'level', round(d['level']-geo.Y0_ASL, 2), 'ground', d['ground'] and round(d['ground']-geo.Y0_ASL, 2), 'at', d['x'], d['z'])


if __name__ == '__main__':
    if geo.HITEC or not set(sys.argv[1:]) & {'fetch', 'make'}: sys.exit(__doc__)
    main()
