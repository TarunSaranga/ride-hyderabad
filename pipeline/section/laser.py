"""Roof heights in a section from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of survey_icesat2.py on the section's own box. Optional, see docs/NEW-AREA.md.

    HYD_AREA=<id> python pipeline/section/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/<id>/survey/icesat2/
    HYD_AREA=<id> python pipeline/section/laser.py make    roofs of the buildings a track crosses -> pipeline/<id>/laser.json; after `bake` has made the ground, before `bake from buildings`

Heights count from the ground beside the building, as seen by the same beam, so the geoid cancels out."""
import json, os, sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import geo
import survey_icesat2 as ice

S, W, N, E = geo.PLAY
ice.BOX = f'minx={W:.4f}&miny={S:.4f}&maxx={E:.4f}&maxy={N:.4f}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W:.4f},{S:.4f},{E:.4f},{N:.4f}'
OUT = Path(geo.ROOT)/'pipeline'/geo.AREA/'laser.json'      # guess: the geoid is the main area's plane carried on; it only moves levels above the sea, which are not used here


def roofs():
    """{id: reading} of buildings a track crosses, and (laser, height map, height map corrected) where both saw the same roof."""
    import shapely
    import survey_make as sm
    F, _ = ice.footprints(); A = {f[0]: f[2].area for f in F}; P = {f[0]: f[2] for f in F}
    H, by = ice.Heights(), defaultdict(list)
    for r in geo.load('survey_icesat2')['roofs']: by[r['id']].append(r)
    def raster(p):
        q = p.buffer(-1); q = q if not q.is_empty and q.area > .35*p.area else p
        a, b, c, d = (int(np.floor(v)) for v in q.bounds)
        X, Z = np.meshgrid(np.arange(a, c+1)+.5, np.arange(b, d+1)+.5)
        m = shapely.contains_xy(q, X, Z); v = H.at(X[m], Z[m]); v = v[v >= 0]
        return [*np.percentile(v, [50, 75, 90]), (v > 2).mean()] if len(v) else [np.nan]*4
    old = json.loads((Path(geo.ROOT)/'data/survey/building_heights.json').read_text())['_']['raster_fix']['coef']
    out, cal = {}, []
    for k, rs in sorted(by.items()):
        ob = raster(P[k]); r = sm.pick_laser(rs, np.nan_to_num(ob[1]))
        if not r or r['gsrc'] != 'laser': continue          # the terrain sheet is too coarse to be the foot of a house
        h, seen = r['roof']-r['ground'], ob[3] > .5 and ob[1] > 2.2
        fix = float((sm.basis(np.array(ob[2:3])) @ old)[0]) if seen else None
        if r['date'] < '2023-06' and seen and fix > 1.35*h+9 or r['date'] < '2022' and not seen: continue   # rebuilt or pulled down since
        out[k] = dict(h=round(float(h), 1), sd=round(sm.laser_sd(r, A[k], r['ground']), 1), date=r['date'], photons=r['n'], passes=len({q['date'] for q in rs}))
        if r['n'] >= 12 and r['share'] >= .2 and A[k] >= 90 and r['date'] >= '2020' and ob[1] >= 2 and not (r['date'] > '2023-06' and h > 1.5*ob[1]+8): cal.append((h, ob[1], fix if fix else np.nan))
    return out, np.array(cal, float).reshape(-1, 3), old


if __name__ == '__main__':
    if 'fetch' in sys.argv: ice.fetch()
    if 'make' in sys.argv:
        load = geo.load      # the ground of the bake stands in where a beam saw none; those readings are left out above
        geo.load = lambda name: dict(bare=load('level')['h']/100) if name == 'dem' else load(name)
        ice.make(); out, cal, coef = roofs()
        for n, e in (('height map as it is', cal[:, 1]-cal[:, 0]), ('height map corrected', cal[:, 2]-cal[:, 0])):
            e = e[~np.isnan(e)]
            if len(e): print(f'  {n:24s} {len(e):4d} roofs  median {np.median(e):+.1f} m, rms {np.sqrt(np.mean(e**2)):.1f} m')
        OUT.parent.mkdir(exist_ok=True)
        head = dict(about='Roof heights above the ground beside them, from NASA ICESat-2 ATL03 v7 (public domain). Made by pipeline/section/laser.py. raster_fix: the correction of the Open Buildings height map found in the main area.', raster_fix=coef)
        OUT.write_text('{'+',\n'.join([f'"_": {json.dumps(head)}'] + [f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()])+'}\n'); print(len(out), 'roofs ->', OUT)
