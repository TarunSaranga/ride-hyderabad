"""The ground of Nizampet and Pragathi Nagar where pictures show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/nizampet.md."""
from section.local import *

def land(land):
    """Green: water hyacinth on the lakes (facts.py, MATS)."""
    land['grass'] += [(p, {}) for m in own('facts').MATS.values() for p in shapely.get_parts(m)]

#: Petrol stations inside the loop of their own lane (src/landmarks/petrol-stations/stations.ts): the ground in the loop is concrete, level with the lane. Without this it counts as a divider with a kerb and grass.
PUMPS = [(-340.6, -8820.3), (-227.7, -8798.4)]

def surfaces(E, ln, R):
    """guess: that the forecourts are paved up to the lane, as at every station that a photo shows."""
    road = shapely.union_all([ln[i].buffer(E[i]['w'] / 2) for i in R if ln[i].distance(shapely.MultiPoint(PUMPS)) < 60]); yard = [shapely.Polygon(r) for p in shapely.get_parts(road) for r in p.interiors]
    return [('concrete', y.buffer(.3)) for y in yard if any(y.contains(Point(q)) for q in PUMPS)] + [('asphalt_old', causeway(E)[0])], []

def causeway(E):
    """One roadway for both directions over the lake (own facts, `lake`), where the map draws two: (the strip between its halves, the line in its middle)."""
    F = own('facts'); z0, z1 = -8046, -7886; half = [e for e in E if e['name'] == F.PRAGATHI and e['oneway'] and e['p'][:, 1].min() < z1 and e['p'][:, 1].max() > z0]; up = [e['p'] for e in half if e['p'][-1, 1] < e['p'][0, 1]]; down = [e['p'] for e in half if e['p'][-1, 1] > e['p'][0, 1]]
    p, q = (shapely.line_merge(shapely.MultiLineString([shapely.LineString(l) for l in g])) for g in (up, down)); mid = []
    for z in np.arange(z0, z1 + .1, 4.):
        a, b = (g.intersection(shapely.LineString([(1300, z), (1600, z)])) for g in (p, q))
        if not a.is_empty and not b.is_empty: mid.append(((a.centroid.x + b.centroid.x) / 2, z))
    return shapely.LineString(mid).buffer(1.6, cap_style='flat'), np.array(mid)

def paint(out, E, lines, hole, c):
    """A worn double yellow line down the middle of the causeway and no dashes between the lanes from the cross street to its end (photos of 12 April 2026)."""
    import section.local as common
    F = own('facts'); near = shapely.union_all([shapely.LineString(e['p']) for e in E if e['name'] == F.PRAGATHI]).buffer(2).intersection(shapely.box(1300, -8500, 1600, -7886)); bare = (out['col'] == 1) & shapely.intersects(out['geom'], near)
    out = {**out, **{k: out[k][~bare] for k in ('org', 'dir', 'col', 'wear', 'geom')}}
    _, m = causeway(E); s = cum(m); n = -normals(m); quad, way = [], []
    for a in np.arange(0, s[-1] - 1, 5.):
        t = np.array([a, min(a + 5, s[-1])]); p = np.stack([np.interp(t, s, m[:, k]) for k in (0, 1)], 1); r = np.stack([np.interp(t, s, n[:, k]) for k in (0, 1)], 1)
        for u in (-.15, .15): quad.append([p[0] + r[0] * (u - .06), p[1] + r[1] * (u - .06), p[1] + r[1] * (u + .06), p[0] + r[0] * (u + .06)]); way.append((p[1] - p[0]) / np.hypot(*(p[1] - p[0])))
    k = len(quad); new = dict(org=np.array([q[0] for q in quad]), dir=np.array(way), col=np.full(k, 2, np.uint8), wear=np.linspace(120, 150, k)); G = np.empty(k, object); G[:] = [shapely.Polygon(q) for q in quad]
    out = {**out, **{a: np.concatenate([out[a], b]) for a, b in new.items()}, 'geom': np.concatenate([out['geom'], G])}; out['tree'] = STRtree(out['geom']); c('double line on the causeway', k); return common.paint(out, E, lines, hole, c)
