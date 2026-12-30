"""The railway through Khanamet: two tracks from the border of Hafeezpet past HITEC City station to the east, and how high they lie.

    HYD_AREA=khanamet data/.venv/bin/python pipeline/khanamet/rail.py      -> src/landmarks/hitec-rail/tracks.json (after a bake)

Tracks are OpenStreetMap's (ODbL). Heights: NASA's laser (ICESat-2, public domain) met the ballast at four places; between them the line follows the ground of the
radar map as far as a railway can: no steeper than 1 in 100, no bend of the slope tighter than 3 km (guess: usual limits of an Indian main line)."""
import json, os, sys
from functools import lru_cache
from pathlib import Path
os.environ.setdefault('HYD_AREA', 'khanamet'); sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import shapely
from scipy.optimize import linprog
from shapely import LineString, Point, box
from geo import PX0, PX1, PZ0, PZ1, Grid, cum, load, load_osm, resample, way_xz

OUT = Path(__file__).resolve().parents[2] / 'src/landmarks/hitec-rail/tracks.json'
# ways of each track from west to east: `n` lies north and east (towards Hafeezpet), `s` south and west
WAYS = {'n': [245665821, 312377028, 914331199, 1422240945, 1422240946, 914331198, 914331195, 914331194, 914331193, 914331192, 914331189],
        's': [817638537, 312377027, 1422240948, 1422240947, 914331200, 914331201, 914331196, 914331197, 914331190, 914331191, 914331186]}
# Laser: x, z, height of the ballast (m over the map's zero), date of the pass. The median of the photons within 6 m of the tracks
LASER = [(-1074, -4785, 21.8, '2021-02-04'), (-807, -4555, 19.6, '2021-12-06'), (867, -2844, 3.3, '2020-03-10'), (2132, -2434, -1.7, '2020-02-07, 2021-12-06')]
STEP, GRADE, BEND = 10., .0100, 3000.


def smooth(p, r=9., n=3):
    """Corners of the mapped line become bends: rails have no corners."""
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        l, m = np.hypot(*(b - a)), np.hypot(*(c - b)); t = min(r, l * .45, m * .45); u, v = b + (a - b) / l * t, b + (c - b) / m * t
        out += [(1 - s) ** 2 * u + 2 * s * (1 - s) * b + s * s * v for s in np.linspace(0, 1, n + 1)]
    return np.array([*out, p[-1]])


@lru_cache(None)
def tracks():
    """{id: points from west to east}, past the borders on both sides."""
    osm = {w['id']: way_xz(w) for w in load_osm('roads') if w['tags'].get('railway') == 'rail'}; out = {}
    for k, ids in WAYS.items():
        p = None
        for i in ids:
            q = osm[i]
            if p is None: p = q if q[0][0] < q[-1][0] else q[::-1]; continue
            q = q if np.hypot(*(q[0] - p[-1])) < np.hypot(*(q[-1] - p[-1])) else q[::-1]; assert np.hypot(*(q[0] - p[-1])) < 1, f'track {k} falls apart before way {i}'; p = np.vstack([p, q[1:]])
        out[k] = smooth(p)
    return out


@lru_cache(None)
def middle():
    """The line between the two tracks, a point every 10 m."""
    a, b = (LineString(p) for p in tracks().values()); p = resample(np.array(a.coords), STEP); m = np.array([(np.array(b.interpolate(b.project(Point(q))).coords[0]) + q) / 2 for q in p]); return resample(m, STEP)


@lru_cache(None)
def profile():
    """Height of the formation (top of the ballast) at every point of middle(): the smallest sum of distances from laser and ground within the limits of a railway."""
    p = middle(); s = cum(p); n = len(p); d = np.diff(s); L = LineString(p); bare = Grid(load('dem')['bare']); g = np.array([np.median([bare.at(*q) for q in (p[i], p[max(i - 1, 0)], p[min(i + 1, n - 1)])]) for i in range(n)])
    want = [(i, g[i], .02) for i in range(n)] + [(int(np.argmin(np.abs(s - L.project(Point(x, z))))), y, 60.) for x, z, y, _ in LASER]
    w = [i for i in range(n) if p[i][0] < PX0 + 3]; want += [(i, g[i], 3.) for i in w]          # Hafeezpet's part of the line lies as it is
    A, b, m = [], [], len(want)
    def le(row, v): r = np.zeros(n + m); r[[k for k, _ in row]] = [q for _, q in row]; A.append(r); b.append(v)
    for i in range(n - 1):
        lim = max(GRADE, .02 if p[i][0] < PX0 + 3 else 0) * d[i]; le([(i + 1, 1), (i, -1)], lim); le([(i + 1, -1), (i, 1)], lim)
    for i in range(1, n - 1):
        if p[i][0] < PX0 + 3: continue
        v = [(i - 1, 1 / d[i - 1]), (i, -1 / d[i - 1] - 1 / d[i]), (i + 1, 1 / d[i])]; k = (d[i - 1] + d[i]) / 2 / BEND; le(v, k); le([(a, -c) for a, c in v], k)
    for k, (i, y, _) in enumerate(want): le([(i, 1), (n + k, -1)], y); le([(i, -1), (n + k, -1)], -y)
    r = linprog([0.] * n + [w for *_, w in want], A_ub=np.array(A), b_ub=b, bounds=[(None, None)] * n + [(0, None)] * m, method='highs'); assert r.x is not None, r.message; return r.x[:n]


# At HITEC City station the southern track and its platform lie higher than the northern ones, with a bank between them: 2.1 m at the old footbridge (measured in a picture of February 2025 by
# the gauge of both tracks), about 0.8 m under the KPHB Road flyover and 0.4 m at the platforms' eastern end. guess: how the difference comes and goes, and that each track takes half of it.
# Metres along the station, southern over northern track
APART = ([-260, -120, 0, 30, 90, 230, 320, 400, 480], [0, .7, 1.7, 2.1, 2.1, 1.5, .8, .4, 0])


def height(x, z):
    """Top of the ballast beside or on the line; between the two tracks of the station it is a slope."""
    x, z = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)); p = middle(); L = LineString(p); q = shapely.points(x, z); y = np.interp(shapely.line_locate_point(L, q), cum(p), profile())
    a, b = (shapely.distance(LineString(t), q) for t in tracks().values()); return y + np.clip((a - b) / 5, -1, 1) * np.interp(station(x, z)[0], *APART) / 2


AT, ANGLE = (200., -3560.), np.radians(67.38)       # the frame of HITEC City station, as in src/landmarks/hitec-rail/site.ts
def station(x, z): dx, dz = np.asarray(x) - AT[0], np.asarray(z) - AT[1]; return dx * np.cos(ANGLE) + dz * np.sin(ANGLE), dz * np.cos(ANGLE) - dx * np.sin(ANGLE)
def world(u, v): return AT[0] + u * np.cos(ANGLE) - v * np.sin(ANGLE), AT[1] + u * np.sin(ANGLE) + v * np.cos(ANGLE)
# The platforms: from and to along the station (the eastern ends by two pictures' positions, +-5 m), and their backs. guess: how far platform 2 widens towards the east
ENDS, BACK = (-131., 400.), -26.1
def back(u): return 3.4 + np.maximum(0, np.asarray(u) - 160) * .012
def pad(u0, u1, v0, v1): return shapely.Polygon([world(u, v) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])


@lru_cache(None)
def lines(): return shapely.union_all([LineString(p) for p in tracks().values()])


def bed(r=2.9):
    """Where the ballast lies."""
    return shapely.union_all([LineString(p).buffer(r, cap_style='flat') for p in tracks().values()]).buffer(1.2).buffer(-1.2)


def crossings():
    """Where a road or a footbridge passes over the tracks ([x, z, height of its underside]) and where one passes under them ([x, z, half its width along the track])."""
    from geo import WORLD; over, under = [], []; L = {k: LineString(p) for k, p in tracks().items()}
    for d in json.loads(Path(WORLD, 'decks.json').read_text()):
        q = LineString([(p[0], p[2]) for p in d['pts']]); s = cum(np.array(q.coords)); y = [p[1] for p in d['pts']]
        for l in L.values():
            if not l.intersects(q): continue
            x = l.intersection(q).centroid; a = np.array(l.interpolate(l.project(x) + 2).coords[0]) - np.array(l.interpolate(l.project(x) - 2).coords[0]); b = np.array(q.interpolate(q.project(x) + 1).coords[0]) - np.array(q.interpolate(max(q.project(x) - 1, 0)).coords[0])
            sine = abs(a[0] * b[1] - a[1] * b[0]) / np.hypot(*a) / np.hypot(*b); h = float(np.interp(q.project(x), s, y)); v = [round(x.x, 1), round(x.y, 1)]
            if h > height(x.x, x.y)[0]: over.append([*v, round(h - d['thick'], 2)])
            else: under.append([*v, round((d['w'] / 2 + .5) / max(sine, .3), 1)])
    return over, under


def slab():
    """The lowest point of KPHB Road's flyover over the station: the slab that carries it lies half a metre lower."""
    from geo import WORLD; y = []
    for d in json.loads(Path(WORLD, 'decks.json').read_text()):
        if d['name'] == 'KPHB Road': p = np.array(d['pts']); u, v = station(p[:, 0], p[:, 2]); y += list(p[(u > 296) & (u < 370) & (v > -26) & (v < 5), 1])
    return round(float(min(y)) - .5, 2)


if __name__ == '__main__':
    OUT.parent.mkdir(exist_ok=True); T = []
    for k, p in tracks().items():
        g = LineString(p).intersection(box(-1282.6, -9e9, PX1 + 12, 9e9)); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.length); q = resample(np.array(g.simplify(.02).coords), 6.); y = height(q[:, 0], q[:, 1])
        T.append(dict(id=k, p=[[round(float(v), 2) for v in (a, h, c)] for (a, c), h in zip(q, y)])); print(k, len(q), 'points', T[-1]['p'][0], T[-1]['p'][-1])
    over, under = crossings(); print('over', over, 'under', under); OUT.write_text(json.dumps(dict(tracks=T, over=over, under=under, slab=slab()), separators=(',', ':')) + '\n')
