"""Heights of a finished metro viaduct worked out again over several sections at once, from the laser readings in their facts.py. For lines that were built before pipeline/section/metro.py read them.

    HYD_AREA=<id> data/.venv/bin/python pipeline/section/metro_heights.py "Miyapur Red Line" x0 z0 x1 z1 [try]

The line is taken from the published tables (public/world/areas/*/decks.json), piece after piece, and only between the places nearest to the two points; there it keeps its height and slope. Stations keep the
height they have. Nothing but the heights of the decks changes: stations, masts, wires, piers and trains follow in the game. `try` only prints."""
import glob, importlib.util, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from geo import *
import shapely
from scipy.interpolate import PchipInterpolator
from shapely import LineString, Point
from roads_profile import CLEAR, THICK, lp, pin

PUB, STEP_M, FOLLOW = Path(ROOT)/'public/world', 5., .06      # metres between two heights that are solved; weight of the shape it has, where no reading says otherwise


def facts():
    for f in sorted(glob.glob(f'{ROOT}/pipeline/*/facts.py')):
        if 'METRO' not in open(f).read(): continue
        s = importlib.util.spec_from_file_location('facts_' + Path(f).parent.name.replace('-', '_'), f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); yield m


def main():
    name = sys.argv[1]; A, B = (Point(*map(float, sys.argv[k:k + 2])) for k in (2, 4)); T = {}; P = []
    for f in [PUB/'decks.json', *sorted(PUB.glob('areas/*/decks.json'))]:
        D = json.loads(f.read_text())
        for d in D:
            if d['kind'] == 'metro' and d['name'] == name: T[f] = D; P.append((f, d, np.array(d['pts'], float)))
    row = [P.pop(min(range(len(P)), key=lambda i: LineString(P[i][2][:, ::2]).distance(A)))]      # the piece that holds the first point, then those that join it at either end
    while True:
        i = next((i for i, q in enumerate(P) if min(np.hypot(*(q[2][0, ::2] - row[-1][2][-1, ::2])), np.hypot(*(q[2][-1, ::2] - row[0][2][0, ::2]))) < .3), None)
        if i is None: break
        q = P.pop(i); row = [*row, q] if np.hypot(*(q[2][0, ::2] - row[-1][2][-1, ::2])) < .3 else [q, *row]
    all_ = np.vstack([q for *_, q in row]); line = LineString(all_[:, ::2]); s = cum(all_[:, ::2]); s0, s1 = sorted(line.project(p) for p in (A, B)); n = int((s1 - s0) / STEP_M); at = np.linspace(s0, s1, n + 1); p = shapely.get_coordinates(line.interpolate(at)); old = np.interp(at, s, all_[:, 1])
    M = list(facts()); R = [r for m in M if hasattr(m, 'survey') for r in m.survey() if r[0] == 'Hyderabad Metro']; grade = np.full(n, .03); tw = np.full(n + 1, FOLLOW); mid = (p[1:] + p[:-1]) / 2; stop = 0
    for m in M:
        for a, b, *_ in m.METRO.get('stations', []):
            a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b - a)); u = (b - a) / L; box = lambda v: ((v - a) @ u > -6) & ((v - a) @ u < L + 6) & (np.abs((v - a) @ np.array([-u[1], u[0]])) < 15); k = box(p)
            if k.any(): tw[k] = 60.; grade[box(mid)] = .0002; stop += 1
    # what crosses below: roads and decks keep CLEAR metres of free height
    lo = []; near = LineString(p).buffer(4.2, cap_style='flat')
    for f in [PUB/'roads.json', *PUB.glob('areas/*/roads.json')]:
        for e in json.loads(f.read_text())['edges']:
            q = np.array(e['pts'], float); l = LineString(q[:, ::2])
            if e['tunnel'] or not l.intersects(near) or not l.intersects(LineString(p)): continue
            for x in shapely.get_parts(l.intersection(LineString(p))): c = shapely.get_coordinates(x)[0]; k = np.hypot(*(p - c).T) < e['w'] / 2 + 5; lo += [(int(i), float(np.interp(l.project(Point(c)), cum(q[:, ::2]), q[:, 1])) + (3. if e['cls'] == 'foot' else CLEAR) + THICK['metro']) for i in np.flatnonzero(k)]
    slope = lambda i, j: (old[j] - old[i]) / (at[j] - at[i])
    pins = pin(R, name.replace('Miyapur Red Line', 'Hyderabad Metro'), p, 9.); used = len(pins); pins += [(i, 1., old[0] + slope(0, 1) * STEP_M * (i + 1), 8000.) for i in range(2)] + [(n - 1 - i, 0., old[-1] - slope(n - 1, n) * STEP_M * (i + 1), 8000.) for i in range(2)]
    known = sorted([(at[k] - s0 + u * STEP_M, yy - np.interp(at[k] + u * STEP_M, at, old)) for k, u, yy, w in pins[:used]] + [(at[i] - s0, 0.) for i in np.flatnonzero(tw > 1)] + [(0., 0.), (s1 - s0, 0.)]); goal = old + np.interp(at - s0, *np.array(known).T)      # between two readings the line keeps its shape and is moved as a whole
    y = lp([dict(p=p, a='a', b='b', w=9., target=goal, tw=tw, grade=grade, R=2000., lo=lo, hi=[], pins=pins)], 'metro', Clock(), name, {'a': old[0], 'b': old[-1]})[0]
    print(f'{name}: {s1 - s0:.0f} m in {len(row)} pieces, {stop} stations, {used} readings; moved by {np.min(y - old):.1f} to {np.max(y - old):.1f} m')
    for st, x, z, yy, w in R:
        d = LineString(p).project(Point(x, z))
        if LineString(p).distance(Point(x, z)) < 13: print(f'    ({x:.0f}, {z:.0f}) laser {yy:6.2f}  before {np.interp(d, at - s0, old):6.2f}  now {np.interp(d, at - s0, y):6.2f}')
    if 'try' in sys.argv: return
    new = PchipInterpolator(at, y); k = 0
    for f, d, q in row:
        t = s[k:k + len(q)]; k += len(q); h = np.where((t >= s0) & (t <= s1), new(np.clip(t, s0, s1)), q[:, 1])
        for v, w in zip(d['pts'], h): v[1] = round(float(w), 3)
    for f, D in T.items():
        if D != json.loads(f.read_text()): f.write_text(json.dumps(D, separators=(',', ':'))); print('    written:', f.parent.name)


if __name__ == '__main__': main()
