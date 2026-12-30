"""Planted dividers behind low walls: National Highway 65 under the Red Line, in dark and light grey, and Gajularamaram Road, in yellow and black.   HYD_AREA=kukatpally python pipeline/kukatpally/divider.py   -> src/landmarks/kukatpally-dividers/plan.json, hedges and cleared ground into streets.json
Run after `polys` (it reads the medians from data/build/kukatpally/polys.pkl). Seen on Mapillary, looked at only: 569664006181150, 1380231169955177, 722897676856293, 1338961727202696 and 1918930611844530 of June 2025 between x 2180 and 2790: wall about .85 m high and .3 m from the kerb,
stripes of about 1 m, hedge about .6 m above it, no trees; 1307025853844397, 1466263168002239, 1040211488132018, 1140017684898254, 1940705829888980 and 663311403185490 of October 2025 along Gajularamaram Road: the same wall, faded, hedges of golden duranta and of red copperleaf (ixora is the nearest plant of the game).
guess: height and stripes to +-.15 m; that the wall of the highway runs on to Kukatpally station, and that of Gajularamaram Road through every piece of divider north of the petrol station and south-west of z -6760."""
import json, os, pickle, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
from section.metro import _tracks
ROOT = Path(__file__).resolve().parents[2]
IN, FROM = .42, 2150.      # wall's middle from the median's edge; east of the stairs of KPHB Colony station
ROAD = 'Gajularamaram Road'

def medians():
    v = LineString(max((p for _, p in _tracks()), key=len)); P = pickle.loads((ROOT / 'data/build/kukatpally/polys.pkl').read_bytes())['polys']; E = json.loads((ROOT / 'data/build/world/areas/kukatpally/roads.json').read_text())['edges']
    g = shapely.union_all([LineString([(p[0], p[2]) for p in e['pts']]).buffer(e['w'] / 2 + 2) for e in E if e['name'] == ROAD and len(e['pts']) > 1])
    def of(near, box): m = shapely.union_all([p for k, p in P if k in ('median', 'median_hard', 'kerb_bw', 'kerb_yb') and p.distance(near) < 4]).buffer(.05, join_style='mitre').buffer(-.05, join_style='mitre'); return shapely.get_parts(m.intersection(box))
    a = [p for p in of(v, shapely.box(FROM, -7680, 4608, -5300)) if p.intersection(v.buffer(1.2)).area > .15 * p.area and p.area > 30]
    b = [p for p in of(g, shapely.union_all([shapely.box(2560, -7672, 2700, -7180), shapely.box(2500, -6760, 2680, -6480)])) if p.intersection(g).area > .5 * p.area and p.area > 30 and p.area / p.length > .4]
    return a, b

def rings(p, off):
    return [LineString(shapely.geometry.polygon.orient(g).exterior.simplify(.06).coords) for g in shapely.get_parts(p.buffer(-off, join_style='mitre')) if g.area > 2 and g.length > 12]      # one way round, as the model needs it

def middle(p, step):
    """A line down the middle of a narrow piece."""
    b = p.minimum_rotated_rectangle.exterior.coords; k = max(range(4), key=lambda i: np.hypot(b[i + 1][0] - b[i][0], b[i + 1][1] - b[i][1])); a, c = np.array(b[k]), np.array(b[k + 1]); u = (c - a) / np.hypot(*(c - a)); n = np.array([-u[1], u[0]]); o = []
    L = np.hypot(*(c - a))
    for t in np.linspace(.9, L - .9, max(2, round(L / step) + 1)):
        q = LineString([a + u * t - n * 60, a + u * t + n * 60]).intersection(p); q = max(shapely.get_parts(q), key=lambda g: g.length) if not q.is_empty else None
        if q is not None and q.length > .45: o.append((round(q.centroid.x, 2), round(q.centroid.y, 2)))
    return o

if __name__ == '__main__':
    A, B = medians(); P = lambda g: [[round(float(x), 2), round(float(z), 2)] for x, z in g.coords]
    f = ROOT / 'src/landmarks/kukatpally-dividers/plan.json'; f.parent.mkdir(exist_ok=True); out = {'grey': [P(r) for p in A for r in rings(p, IN)], 'yellow': [P(r) for p in B for r in rings(p, .16)]}; f.write_text(json.dumps({'_': 'Written by pipeline/kukatpally/divider.py.', **out}) + '\n')
    f = Path(__file__).with_name('streets.json'); S = json.loads(f.read_text()); S['bare'] = [r for r in S.get('bare', []) if not any(Polygon(r).representative_point().within(p.buffer(1)) for p in A + B)] + [P(p.simplify(.1).exterior) for p in A + B]
    hedge = [['hedge', *P(LineString([a, b])), 1.5, 1.] for p in A for r in rings(p, IN + .62) for a, b in zip(r.coords, r.coords[1:]) if np.hypot(b[0] - a[0], b[1] - a[1]) > 1.6]
    for p in B: m = middle(p, 12.); k, d, s = ('duranta', 1.0, 1.9) if p.centroid.y < -7460 else ('ixora', 1.1, 1.55); hedge += [[k, a, b, d, s] for a, b in zip(m, m[1:])]
    S['rows'] = [r for r in S.get('rows', []) if r[0] not in ('hedge', 'duranta', 'ixora')] + hedge; S['along'] = [[*r[:5], [2680, -7200, 4608, -5300]] if r[1] == ROAD and r[2] < 0 else r for r in S['along']]; f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    for p in A + B: print([round(c) for c in p.bounds], round(p.area), 'm2, mean width', round(2 * p.area / p.length, 1))
    print('walls', {k: (len(v), round(sum(LineString(r).length for r in v))) for k, v in out.items()}, 'm;', len(S['rows']), 'rows,', round(sum(LineString(r[1:3]).length for r in S['rows'])), 'm of hedge')
