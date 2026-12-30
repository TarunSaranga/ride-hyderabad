"""Water plants on Mir Alam Tank and Singos Tank on 13 December 2026, without the slivers of open water that are left between beds, bank and shore.
    HYD_AREA=attapur-zoo data/.venv/bin/python pipeline/attapur-zoo/tank.py      -> mats.json      (after the bake's step `dem`; then bake from level)
pipeline/moosapet/mats.py finds the beds in the satellite scene; the bank of the bridge works (BANK in facts.py) counts as such a bed, because no water stands there."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
F = own('facts'); OUT = f'{ROOT}/pipeline/{AREA}/mats.json'
subprocess.run([sys.executable, f'{ROOT}/pipeline/moosapet/mats.py', F.TANK, F.SINGOS], env={**os.environ, 'DAY': '2026-12-13'}, check=True)
D = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.load(open(OUT)).items()}; out = {}
for w in load('dem')['water']:
    if w['name'] not in D: continue
    beds = D[w['name']].union(F.DAM_BANK) if w['name'] == F.TANK else D[w['name']]; free = w['poly'].difference(beds).buffer(-3).buffer(3); free = shapely.union_all([g for g in getattr(free, 'geoms', [free]) if g.area > 500]); beds = w['poly'].buffer(3).difference(free).simplify(.4)
    out[w['name']] = [[np.round(np.array(r.coords)[:-1], 1).tolist() for r in (g.exterior, *g.interiors)] for g in getattr(beds, 'geoms', [beds]) if g.area > 60]; print(w['name'], 'open water', round(free.area), 'm2 in', len(getattr(free, 'geoms', [free])), 'pieces')
with open(OUT, 'w') as f: json.dump(out, f, separators=(',', ':'))
