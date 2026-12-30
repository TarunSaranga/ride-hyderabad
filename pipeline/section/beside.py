"""Carriageways beside a metro viaduct laid where the photos have them: OpenStreetMap's lines drift by up to 4 m along the stations, and stairs and columns would stand on the asphalt. Called from shape() in a section's facts.py."""
import numpy as np
import shapely
from shapely import LineString


def beside(E, pos, line, spans, pick, c, fade=60., most=6.):
    """`line`: middle of the viaduct. `spans`: (from, to along it in metres, side: 1 = right of it, -1 = left, metres from it to the middle of the carriageway). `pick(e)`: which roads. The shift fades in over `fade` metres
    at both ends; crossings and side roads follow. A road that lies more than `most` metres from its place is another one and stays."""
    moved, mine = {}, []
    for s0, s1, side, off in spans:
        for e in E:
            if e.get('given') or not pick(e): continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(6.)); s = shapely.line_locate_point(line, shapely.points(q)); t = np.clip(np.minimum(s - s0, s1 - s) / fade + 1, 0, 1); t = t * t * (3 - 2 * t)
            if t.max() == 0: continue
            a, b = (shapely.get_coordinates(shapely.line_interpolate_point(line, np.clip(s + k, 0, line.length))) for k in (-1., 1.)); u = b - a; n = np.stack([-u[:, 1], u[:, 0]], 1) / np.hypot(*u.T)[:, None]; m = (a + b) / 2; v = ((q - m) * n).sum(1) * side
            if np.abs(v - off)[t > .3].max(initial=0) > most or v.min() < 1: continue
            g = q + n * side * ((off - v) * t)[:, None]; mine.append(e)
            for k, i in ((e['a'], 0), (e['b'], -1)): g[i] = moved.setdefault(k, (np.array(pos[k], float), g[i].copy()))[1]
            e['p'] = g
    n = 0
    for e in E:
        if e.get('given') or any(e is f for f in mine): continue
        for k, i in ((e['a'], 0), (e['b'], -1)):
            if k not in moved or np.hypot(*(moved[k][1] - moved[k][0])) < .05: continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = s if i == 0 else s[-1] - s; t = np.clip(1 - s / min(30., s.max()), 0, 1); e['p'] = q + (t * t * (3 - 2 * t))[:, None] * (moved[k][1] - moved[k][0]); n += 1
    for k, (_, q) in moved.items(): pos[k] = q
    c('carriageways laid beside the stations:', len(mine), 'pieces,', n, 'ends of side roads, farthest', round(max((float(np.hypot(*(b - a))) for a, b in moved.values()), default=0), 1), 'm')
