"""Three places of HITEC City where a lane or a compound wall of the map runs where something solid stands. Its bake is not written down (docs/OPEN-WORK.md), so the published tables are corrected here.

    data/.venv/bin/python pipeline/hitec_lanes.py      -> public/world/roads.json, towers.json (then src/build/pack.mjs and `join.py finish`)

May run again at any time; what is corrected stays as it is. Whoever bakes HITEC City anew runs it afterwards. Found by tests/ride-scan.ts; places in world metres (x east, z south)."""
import json, os, sys
import numpy as np
W = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public/world'); DEAD_END = 4


def table(name, f):
    s = open(f'{W}/{name}').read(); d = json.loads(s); f(d); n = json.dumps(d, separators=(',', ':'), ensure_ascii=False); print(name, 'as it was' if n == s else 'corrected')
    if n != s: open(f'{W}/{name}', 'w').write(n)


def lane(R, a, b):
    """The edge between two places, or None: numbers of edges change with every bake, places do not."""
    at = lambda n, p: np.hypot(R['nodes'][n][0] - p[0], R['nodes'][n][2] - p[1]) < 1
    return next((e for e in R['edges'] if at(e['a'], a) and at(e['b'], b)), None)


def roads(R):
    # The service lane before International Tech Park ran on through the northern pier of gate 1 (u 174 to 180, 9.5 to 14.5 m before the front; docs/research/landmarks/tech-park.md). On the street photos of
    # 30 April 2023 (Mapillary 1171256990208540) that pier stands across it from the plants to the footpath: the lane ends 3 m before it.
    e = lane(R, (41.14, 321.26), (-74.57, 230.28))
    if e:
        P = np.array(e['pts']); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, [0, 2]], axis=0).T))]; to = s[-1] - 20.5; end = [round(float(np.interp(to, s, P[:, k])), 2) for k in range(3)]
        e['pts'] = [p for p, q in zip(e['pts'], s) if q < to - 2] + [end]; e['b'] = len(R['nodes']); R['nodes'].append([*end, DEAD_END])
    # The drive beside Gowra Palladium: the house stands 15 m further east than on the map (docs/research/landmarks/nexity.md), so its corner stood in the drive. It leads to the forecourt before the entrance now.
    e = lane(R, (-89.95, 652.45), (-96.51, 660.5))
    if e:
        y = [p[1] for p in e['pts']]; e['pts'] = [[-89.95, y[0], 652.45], [-93.9, y[1], 653.1], [-97.5, y[1], 654.6], [-100.7, y[-1], 657.8]]; R['nodes'][e['b']][:3] = e['pts'][-1]


def towers(T):
    # The compound wall of Aparna Technopolis crossed the lane of the houses beside it twice: at its south corner the lane is on OpenStreetMap since 2024 only. The wall stays 3 m west of it.
    t = next(t for t in T['towers'] if t['id'] == 'w1413617252'); r = t['site']['ring']
    if [-1275.7, -2436.1] in r: i = r.index([-1279.7, -2438.7]); r[i:i + 3] = [[-1273.0, -2458.2], [-1267.0, -2463.6]]


table('roads.json', roads); table('towers.json', towers)
