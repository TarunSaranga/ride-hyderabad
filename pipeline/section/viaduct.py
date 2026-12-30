"""Roads with a viaduct over their divider, laid round its piers. Called from shape() in pipeline/<area>/facts.py:

    from section.viaduct import around, twin
    def shape(E, pos, split, c):
        line = LineString(...)                                              # the middle of the viaduct, section/metro.py _tracks()
        twin(E, pos, split, c, line, ways=(...), on=(2800, 3180))           # OpenStreetMap has only one of two carriageways: the other one, seen on photos, is added
        return around(E, pos, c, line, [dict(names=(...), on=(1000, 1960), aside=6.5, w=9.9, lanes=3), ...])

OpenStreetMap draws roads and railway lines from different pictures, so that the piers often stand in a carriageway. `on`: from where to where along the viaduct, metres; `aside`: metres from its middle to the
middle of each carriageway, or, where the piers do not stand in the middle, a list [(metres along the line, middle of the left carriageway, of the right one, width, lanes)] with the left one below 0, looking along the line. The shift fades out over `fade` metres at both ends and at the section's border. Side roads come along. Traffic keeps to the left: who goes the way of the line lies on its left."""
import numpy as np
import shapely
from shapely import LineString, Point
from shapely.ops import substring
from geo import PX0, PX1, PZ0, PZ1, cum

CLASSES, NEAR = ('trunk', 'primary', 'secondary', 'tertiary'), 26.
soft = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))


def _frame(line, s):
    p = shapely.get_coordinates(shapely.line_interpolate_point(line, s)); d = shapely.get_coordinates(shapely.line_interpolate_point(line, np.minimum(s + 3, line.length))) - shapely.get_coordinates(shapely.line_interpolate_point(line, np.maximum(s - 3, 0)))
    u = d / np.hypot(*d.T)[:, None]; return p, u, np.c_[-u[:, 1], u[:, 0]]      # point, direction, to the right of it


def _path(e, step=5.): return shapely.get_coordinates(LineString(e['p']).segmentize(step))


def twin(E, pos, split, c, line, ways, on):
    """Adds the carriageway that the map lacks, for the same direction, on the other side of the piers."""
    mine = lambda: [e for e in E if not e.get('given') and any(w in ways for w in e['ways'])]
    for k, s in enumerate(on):
        at = line.interpolate(s)
        for e in mine():
            l = LineString(e['p']); d = l.project(at)
            if l.distance(at) < NEAR and 3 < d < l.length - 3: split(E, pos, e, [d], ('twin', ways[0], k))
    S = [e for e in mine() if on[0] < line.project(LineString(e['p']).interpolate(.5, normalized=True)) < on[1] and line.distance(LineString(e['p']).interpolate(.5, normalized=True)) < NEAR]
    ends = {e['b'] for e in S}; first = [e for e in S if e['a'] not in ends]
    if len(first) != 1: raise SystemExit(f'twin: the pieces of {ways} do not make one road')
    row = first
    while len(row) < len(S): row.append(next(e for e in S if e['a'] == row[-1]['b']))
    p = np.vstack([row[0]['p'], *[e['p'][1:] for e in row[1:]]]); _, u, n = _frame(line, np.array([line.project(Point(p[len(p) // 2]))])); side = 1 if (p[-1] - p[0]) @ u[0] < 0 else -1
    for e in S: e['side'] = side
    E.append({**row[0], 'a': row[0]['a'], 'b': row[-1]['b'], 'p': p.copy(), 'side': -side}); c(f"{row[0]['name']}: second carriageway beside the viaduct, {LineString(p).length:.0f} m")


def around(E, pos, c, line, roads):
    for r in roads:
        s0, s1 = r['on']; fade = r.get('fade', 40.); moved, most, S = {}, 0., []; T = np.array(r['aside'], float).T if isinstance(r['aside'], list) else None
        for e in E:
            if e.get('given') or not e['oneway'] or e['cls'] not in CLASSES or e['bridge'] or e['tunnel'] or e['name'] not in r['names']: continue
            m = LineString(e['p']).interpolate(.5, normalized=True)
            if s0 < line.project(m) < s1 and line.distance(m) < NEAR: S.append(e)
        for e in S:
            p = _path(e); s = shapely.line_locate_point(line, shapely.points(p)); q, u, n = _frame(line, s); side = e.get('side') or (-1 if ((p[-1] - p[0]) * u[len(u) // 2]).sum() > 0 else 1)
            far = np.min([p[:, 0] - PX0, PX1 - p[:, 0], p[:, 1] - PZ0, PZ1 - p[:, 1]], 0); t = soft((s - s0) / fade) * soft((s1 - s) / fade) * (1. if r.get('border') else soft((far - 2) / 60))
            away = side * r['aside'] if T is None else np.interp(s, T[0], T[1 if side < 0 else 2])[:, None]; w, lanes = (r['w'], r['lanes']) if T is None else (round(float(np.interp(np.median(s), T[0], T[3])), 1), int(np.interp(np.median(s), T[0], T[4]) + .5))
            to = p * (1 - t[:, None]) + (q + n * away) * t[:, None]; most = max(most, np.hypot(*(to - p).T).max()); e['p'] = to; e.update(w=w, w0=w, lanes=lanes, **({'fix': True} if r.get('fix') else {}))
            for k, i in (('a', 0), ('b', -1)): moved.setdefault(e[k], []).append(to[i])
        ids = {id(e) for e in S}
        for k, v in moved.items(): pos[k] = np.mean(v, 0)
        for e in E:      # every end follows its crossing, bent back over the next metres
            if e.get('given'): continue
            for k, i in (('a', 0), ('b', -1)):
                if e[k] not in moved: continue
                p = np.array(e['p'], float); to = pos[e[k]] - p[i]
                if np.hypot(*to) < .01: continue
                if id(e) not in ids and LineString(p).length > 4: p = shapely.get_coordinates(LineString(p).segmentize(4.))
                s = cum(p); s = s if i == 0 else s[-1] - s; e['p'] = p + soft(1 - s / min(35., max(s.max(), .1)))[:, None] * to; e['p'][i] = pos[e[k]]
        c(f"{r['names'][0]}: {len(S)} pieces laid round the viaduct, {r['aside'] if T is None else 'as far as the photos show'} m from its middle, moved by up to {most:.1f} m")
    return E
