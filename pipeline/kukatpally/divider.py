"""The planted divider of National Highway 65 under the Red Line: a low wall in dark and light grey along both kerbs, a clipped hedge behind it.   HYD_AREA=kukatpally python pipeline/kukatpally/divider.py   -> src/landmarks/nh65-divider/plan.json, hedge rows and cleared ground into streets.json
Run after `polys` (it reads the medians from data/build/kukatpally/polys.pkl). Seen on Mapillary 569664006181150, 1380231169955177, 722897676856293, 1338961727202696 and 1918930611844530 of June 2025 between x 2180 and 2790: wall about .85 m high and .3 m from the kerb, stripes of about 1 m, hedge about .6 m above it, no trees.
guess: height and stripes to +-.15 m; that it runs on to Kukatpally station. It ends 1.5 m before every gap for turning."""
import json, os, pickle, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Polygon
from section.metro import _tracks
ROOT = Path(__file__).resolve().parents[2]
IN, FROM, HEDGE = .42, 2150., 1.5      # wall's middle from the median's edge; east of the stairs of KPHB Colony station; metres from one plant of the hedge to the next

def median():
    v = LineString(max((p for _, p in _tracks()), key=len)); P = pickle.loads((ROOT / 'data/build/kukatpally/polys.pkl').read_bytes())['polys']
    m = shapely.union_all([p for k, p in P if k in ('median', 'median_hard', 'kerb_bw', 'kerb_yb') and p.distance(v) < 4]).buffer(.05, join_style='mitre').buffer(-.05, join_style='mitre')
    return [p for p in shapely.get_parts(m.intersection(shapely.box(FROM, -7680, 4608, -5300))) if p.intersection(v.buffer(1.2)).area > .15 * p.area and p.area > 30]

def rows(p, off):
    """Lines along the two long sides, without the round ends."""
    q = p.buffer(-off, join_style='mitre'); out = []
    for g in shapely.get_parts(q):
        if g.area < 8: continue
        out.append(LineString(shapely.geometry.polygon.orient(g).exterior.simplify(.06).coords))      # one way round, as the model needs it
    return out

if __name__ == '__main__':
    M = median(); P = lambda g: [[round(float(x), 2), round(float(z), 2)] for x, z in g.coords]; walls = [r for p in M for r in rows(p, IN)]
    f = ROOT / 'src/landmarks/nh65-divider/plan.json'; f.parent.mkdir(exist_ok=True); f.write_text(json.dumps({'_': 'Written by pipeline/kukatpally/divider.py.', 'walls': [P(w) for w in walls]}) + '\n')
    f = Path(__file__).with_name('streets.json'); S = json.loads(f.read_text()); S['bare'] = [r for r in S.get('bare', []) if r[0] != 'nh65' and not (isinstance(r[0], list) and any(shapely.Polygon(r).representative_point().within(p.buffer(1)) for p in M))] + [P(p.simplify(.1).exterior) for p in M]
    hedge = [[P(LineString([a, b])) for a, b in zip(r.coords, r.coords[1:]) if np.hypot(b[0] - a[0], b[1] - a[1]) > 1.6] for p in M for r in rows(p, IN + .62)]
    S['rows'] = [r for r in S.get('rows', []) if r[0] != 'hedge'] + [['hedge', *s, HEDGE, 1.] for h in hedge for s in h]; f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    for p in M: print([round(c) for c in p.bounds], round(p.area), 'm2, mean width', round(2 * p.area / p.length, 1))
    print('wall', round(sum(w.length for w in walls)), 'm in', len(walls), 'rings;', len(S['rows']), 'rows', round(sum(LineString(r[1:3]).length for r in S['rows'] if r[0] == 'hedge')), 'm of hedge')
