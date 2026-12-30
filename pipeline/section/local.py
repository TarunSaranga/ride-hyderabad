"""The neighbours' part of the tiles that a new section shares with them; called by ground_polys.py, ground_paint.py, ground_kerbs.py.
A section that knows more of its ground writes pipeline/<area>/local.py, beginning with `from section.local import *`, and replaces kerb_zones, surfaces or footpaths."""
from geo import *
import shapely
from shapely import Point, STRtree
from . import edges, seam

def kerb_zones():
    """Paint of the kerbs by place: {'white': black and white, 'green': green and white, 'plain': no paint}; everywhere else yellow and black."""
    k = seam.kerbs(); return {'white': shapely.union_all([k[1], *stations()]), 'green': k[2]}

def stations():
    """The road under and 30 m round a metro station (METRO in facts.py): its kerbs are black and white, as at the stations of HITEC City and on street photos of Yusufguda (2020)."""
    out = []
    for a, b, *_ in getattr(own('facts'), 'METRO', {}).get('stations', []):
        a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a)); out.append(shapely.LineString([a - u * 30, b + u * 30]).buffer(17, cap_style='flat'))
    return out

def surfaces(E, ln, R):
    """(paved with the roads), (solids beside them): lists of (surface, polygon), seen on pictures."""
    return [], []

def footpaths():
    """[(polygon, width)] where a footpath was seen without a break; width 0: seen that there is none. From edges.json, see edges.py."""
    return edges.footpaths()

def theirs():
    """Polygons of the neighbours inside their borders, and the area they fill."""
    return seam.ground(), seam.far()

def paint(out, E, lines, hole, c):
    """Strokes and speed breakers inside the borders are the neighbours'; ours end at the line."""
    R = seam.far()
    if R.is_empty: return out
    G = shapely.difference(out['geom'], R); keep = shapely.area(G) > .002; K = ('org', 'dir', 'col', 'wear'); q = seam.paint(); new = {k: np.concatenate([out[k][keep], q[k]]) for k in K}; geom = np.empty(int(keep.sum()) + len(q['geom']), object); geom[:] = [*G[keep], *q['geom']]
    new['geom'] = geom; new['bumps'] = [b for b in out['bumps'] if not R.contains(Point(b[:2]))] + q['bumps']; new['tree'] = STRtree(geom); c('paint: ours without', int((~keep).sum()), 'strokes beyond the borders, with', len(q['geom']), 'pieces of the neighbours\''); return new
