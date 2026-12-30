"""Roads with a divider, set to the width that was seen. Called from shape() in pipeline/<area>/facts.py:

    from section.dual import spread
    def shape(E, pos, split, c): return spread(E, pos, c, [dict(names=(...), w=7.6, lanes=2, median=3.), ...])

OpenStreetMap draws the two carriageways of a road often too close together. Then the common step makes them narrower, because they must not lie in each other. Here both are moved
apart evenly, until each has its width `w` and the divider its width `median`; an entry may say `where=lambda x, z: ...` for a part of the road. At a border, where the neighbour's road
stays as it is, and where the two carriageways come together, the shift fades out. Side roads come along.
`fix=True` keeps the width also where another road comes near; the common step would make this one narrower there.
Two carriageways drawn less than MEET (4.5 m) apart count as an opening and stay; `meet=1.5` in an entry says that they are a road drawn too narrow (the causeway at Pragathi Nagar, Fatehnagar Flyover).
Bridges stay where they are unless the entry says `bridge=True`: then both halves of the flyover are set apart as well (Lingampally)."""
import numpy as np
import shapely
from scipy.ndimage import gaussian_filter1d
from shapely import LineString
from geo import PX0, PX1, PZ0, PZ1, cum

STEP, FADE, MEET, MOST = 6., 70., 4.5, 3.2      # metres: between two points; behind a border; carriageways closer than this belong to one opening; the most that one is moved
CLASSES = ('trunk', 'primary', 'secondary', 'tertiary')


def _tangent(p):
    d = np.gradient(p, axis=0) if len(p) > 2 else np.repeat(np.diff(p, axis=0), 2, 0)
    return d/np.maximum(np.hypot(*d.T), 1e-9)[:, None]


def spread(E, pos, c, roads):
    for r in roads:
        far = lambda q: np.min([q[:, 0]-PX0, PX1-q[:, 0], q[:, 1]-PZ0, PZ1-q[:, 1]], 0); where = r.get('where', lambda x, z: True)
        S = [e for e in E if e['name'] in r['names'] and e['cls'] in CLASSES and e['oneway'] and not e.get('given') and (r.get('bridge') or not e['bridge']) and not e['tunnel'] and where(*LineString(e['p']).interpolate(.5, normalized=True).coords[0])]
        S = [e for e in S if LineString(e['p']).length > 1]; moved, most = {}, 0.
        whole = [e for e in E if e['name'] in r['names'] and e['cls'] in CLASSES and e['oneway']]      # also what lies past the border, for the distance at the ends
        P = [shapely.get_coordinates(LineString(e['p']).segmentize(STEP)) for e in whole]; at = np.vstack(P); way = np.vstack([_tangent(p) for p in P])
        for e in S:
            p = shapely.get_coordinates(LineString(e['p']).segmentize(STEP)); d = _tangent(p); gap = np.full(len(p), np.nan); u = np.zeros_like(p)
            for i, q in enumerate(p):      # the nearest point of the carriageway that comes the other way
                m = (way@d[i] < -.6) & (np.abs(at-q).max(1) < 26)
                if not m.any(): continue
                v = at[m]-q; along = v@d[i]; across = v@np.array([-d[i][1], d[i][0]]); k = np.abs(along) < STEP
                if k.any(): j = np.abs(across[k]).argmin(); gap[i] = abs(across[k][j]); u[i] = np.array([-d[i][1], d[i][0]])*np.sign(across[k][j])
            ok = ~np.isnan(gap); g = np.where(ok, gap, 0); s = np.clip((g-r['w']-r['median'])/2, -MOST, MOST)*ok*np.clip((g-r.get('meet', MEET))/2, 0, 1)*np.clip((far(p)-2)/FADE, 0, 1)
            if len(s) > 4: s = gaussian_filter1d(s, 2., mode='nearest')*np.clip((far(p)-2)/FADE, 0, 1)
            e['p'] = p+u*s[:, None]; most = max(most, np.abs(s).max()); e.update(w=r['w'], w0=r['w'], lanes=r['lanes'], **({'fix': True} if r.get('fix') else {}))
            for k, i in (('a', 0), ('b', -1)): moved.setdefault(e[k], []).append(e['p'][i])
        ids = {id(e) for e in S}
        for k, v in moved.items(): pos[k] = np.mean(v, 0)
        for e in E:      # every end follows its crossing, bent back over the next metres
            if e.get('given'): continue
            for k, i in (('a', 0), ('b', -1)):
                if e[k] not in moved: continue
                p = np.array(e['p'], float); to = pos[e[k]]-p[i]
                if np.hypot(*to) < .01: continue
                if len(p) == 2 or id(e) not in ids: p = shapely.get_coordinates(LineString(p).segmentize(4.)) if LineString(p).length > 4 else p
                s = cum(p); s = s if i == 0 else s[-1]-s; t = np.clip(1-s/min(30., max(s.max(), .1)), 0, 1); e['p'] = p+(t*t*(3-2*t))[:, None]*to; e['p'][i] = pos[e[k]]
        c(f"{r['names'][0]}: {len(S)} pieces, {r['w']} m a side and a divider of {r['median']} m, moved by up to {most:.2f} m")
    return E
