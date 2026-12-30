"""Metro viaducts of a section, from OpenStreetMap's tracks; called by section/level.py, before the ground is fitted to the decks.

A line comes in pieces, one for each time it crosses the section. A piece begins exactly where a neighbour's viaduct ends, at the same height and slope, and goes on 100 m past the section's border, as
HITEC City's does: the next section begins at that end. The game makes one line of pieces of the same name whose ends meet (src/core/join.ts), so give every piece of a line the same name.

pipeline/<area>/facts.py may hold
    METRO = {'name': 'Hyderabad Metro Blue Line', 'stations': [((x, z), (x, z), level or None)]}
`stations`: the two ends of a station's box along the middle of the road. The line runs straight and level there. `level`: the deck's height (y) if it was measured, else it lies 15 m over the street."""
from geo import *
import shapely
from shapely import LineString, Point
from shapely.ops import linemerge, substring
from . import seam

FACTS = own('facts')
PAST, OVER, STEP_M = 100., 15., 5.      # metres past the border, height over the street (14.7 to 16.3 m at HITEC City's stations; guess: elsewhere too), spacing of the points
NAMES = {'blue': 'Hyderabad Metro Blue Line', 'red': 'Miyapur Red Line', 'green': 'Hyderabad Metro Green Line'}

def _tracks():
    """[(line, the middle between its two tracks)]"""
    ways = [(e, LineString(way_xz(e))) for e in load_osm('roads') if e['tags'].get('railway') in ('subway', 'light_rail') and e['tags'].get('service') is None and e['tags'].get('tunnel') is None and len(e.get('geometry', [])) > 1]
    win = shapely.box(PX0 - 400, PZ0 - 400, PX1 + 400, PZ1 + 400); ways = [w for w in ways if w[1].intersects(win)]; out = []
    left = sorted(ways, key=lambda w: -w[1].length)
    while left:
        m = linemerge([w[1] for w in left]); m = max(getattr(m, 'geoms', [m]), key=lambda l: l.length); near = m.buffer(9.)
        mine = [w for w in left if w[1].intersection(near).length > .6 * w[1].length]; left = [w for w in left if not any(w is q for q in mine)]
        if not mine: break
        name = ' '.join(w[0]['tags'].get('name', '') for w in mine).lower(); second = [w[1] for w in mine if not m.buffer(.5).contains(w[1])]
        for part in getattr(m.intersection(win), 'geoms', [m.intersection(win)]):
            if part.length < 60: continue
            s = np.arange(0, part.length, STEP_M); p = shapely.get_coordinates(shapely.line_interpolate_point(part, np.append(s, part.length)))
            if second:      # the middle between the two tracks; where only one is mapped, the shift goes on from the last place that has both
                P = shapely.points(p); q = shapely.get_coordinates(shapely.shortest_line(P, shapely.union_all(second)))[1::2]; d = np.hypot(*(q - p).T); off = np.where((d < 7)[:, None], (q - p) / 2, np.nan)
                for k in range(2):
                    v = off[:, k]; ok = ~np.isnan(v); off[:, k] = np.interp(np.arange(len(v)), np.flatnonzero(ok), v[ok]) if ok.any() else 0
                p = p + np.stack([np.convolve(np.pad(off[:, k], 4, 'edge'), np.ones(9) / 9, 'valid') for k in range(2)], 1)
            for _ in range(3): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
            out.append((next((n for c, n in NAMES.items() if c in name), 'Metro'), p))
    return out

def _straight(p, a, b):
    """Straight through a station, bent only over the 40 m outside it."""
    a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b - a)); u = (b - a) / L; s = (p - a) @ u; d = np.abs((p - a) @ np.array([-u[1], u[0]])); t = np.clip(1 - np.maximum(np.maximum(-s, s - L), 0) / 40, 0, 1) * (d < 20); t = (t * t * (3 - 2 * t))[:, None]
    return p * (1 - t) + (a + u * s[:, None]) * t

def _join(p, given):
    """The piece without what a neighbour has built, bent into the ends of its viaduct. Returns the points and {0 or -1: (height, slope)}."""
    held = {}
    for d in given:
        for k, m in ((0, 1), (-1, -2)):
            to = d['p'][k]; l = LineString(p)
            if l.distance(Point(to)) > 15 or l.length < 30: continue
            s = l.project(Point(to)); u = to - d['p'][m]; un = np.hypot(*u); u = u / un; ahead = shapely.get_coordinates(l.interpolate(min(s + 5, l.length)))[0] - shapely.get_coordinates(l.interpolate(max(s - 5, 0)))[0]
            first = ahead @ u > 0; q = shapely.get_coordinates(substring(l, s, l.length) if first else substring(l, 0, s))
            if len(q) < 3 or LineString(q).length < 30: return None, {}
            q = resample(q, STEP_M); e = 0 if first else -1; t = np.clip(1 - np.abs(cum(q) - (0 if first else cum(q)[-1])) / 60, 0, 1); q = q + (t * t * (3 - 2 * t))[:, None] * (to - q[e]); q[e] = to; p = q; held[e] = (float(d['y'][k]), float((d['y'][k] - d['y'][m]) / un))
    return p, held

def build(g, under, given, c):
    """The section's viaducts as decks for roads_profile.py."""
    from roads_profile import CLEAR, THICK, lp, pin, survey
    M = getattr(FACTS, 'METRO', {}); out = []; win = shapely.box(PX0 - PAST, PZ0 - PAST, PX1 + PAST, PZ1 + PAST); given = [d for d in given if d['kind'] == 'metro']
    for name, p in _tracks():
        name = M.get('name', name)
        for a, b, *_ in M.get('stations', []): p = _straight(p, a, b)
        cut = LineString(p).intersection(win)
        for part in getattr(cut, 'geoms', [cut]):
            if part.geom_type != 'LineString' or part.length < 30: continue
            q, held = _join(resample(shapely.get_coordinates(part), STEP_M), [d for d in given if d['name'] == name])
            if q is None: continue
            gy = g.at(q[:, 0], q[:, 1]); X = under.crossing(q, 9.0, set()); tgt, tw, grade, mid = gy + OVER, np.full(len(q), 1.), np.full(len(q) - 1, .03), (q[1:] + q[:-1]) / 2
            for a, b, y in M.get('stations', []):
                a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b - a)); u = (b - a) / L; at = lambda v: ((v - a) @ u > -6) & ((v - a) @ u < L + 6) & (np.abs((v - a) @ np.array([-u[1], u[0]])) < 15); k = at(q)
                if not k.any(): continue
                tgt[k], tw[k] = np.median(gy[k]) + OVER if y is None else y, 12.; grade[at(mid)] = .0002
            pins = pin(survey(), 'Hyderabad Metro', q, 9.); fixed = {}
            for e, (y, slope) in held.items():
                fixed['m0' if e == 0 else 'm1'] = y; pins += [(i if e == 0 else len(q) - 2 - i, 1. if e == 0 else 0., y + slope * STEP_M * (i + 1), 8000.) for i in range(2)]
            y = lp([dict(p=q, a='m0', b='m1', w=9., target=tgt, tw=tw, grade=grade, R=2200., lo=[(k, v + (3. if f['cls'] == 'foot' else CLEAR) + THICK['metro']) for k, v, f in X] + [(k, gy[k] + 7.2) for k in range(len(q))], hi=[], pins=pins)], 'metro', c, name, fixed)[0]
            out.append(dict(kind='metro', name=name, e=None, i=-1, p=q, y=y, gy=gy, w=9., cover=[], level=2)); print(f'    {name}: {LineString(q).length:.0f} m from {q[0].round(1).tolist()} to {q[-1].round(1).tolist()}, {np.min(y - gy):.1f} to {np.max(y - gy):.1f} m over the street, {len(held)} ends at a neighbour\'s')
    return out
