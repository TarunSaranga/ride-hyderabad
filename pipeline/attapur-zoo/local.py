"""The ground between Attapur and Bahadurpura where photos and the satellite show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/attapur-zoo.md."""
from section.local import *
from shapely import LineString, Point, Polygon

ROUND = (7298.7, 9663.5)      # the roundabout before the zoo, in the middle between the lanes that OpenStreetMap has round it: src/landmarks/zoo-gate
FORECOURT = [(7274, 9640), (7284, 9632), (7318, 9630), (7332, 9642), (7326, 9668), (7324, 9690), (7300, 9698), (7280, 9690), (7268, 9664)]

def cells(g, step=400.):
    """In pieces below 0.25 km2: ground_polys.py leaves larger areas of the map out, because they are quarters and no lawns."""
    x0, z0, x1, z1 = g.bounds; return [(q, {}) for x in np.arange(x0, x1, step) for z in np.arange(z0, z1, step) for q in shapely.get_parts(g.intersection(shapely.box(x, z, x + step, z + step))) if q.area > 1]

def land(land):
    """Green: water plants on both lakes, and the zoo, a wood with lawns. Bare: the bank of the bridge works. Paved: the ground before the zoo's gate."""
    F = own('facts'); z = next(e for e in load_osm('land') if e['id'] == 27937605); lake = shapely.union_all(list(F.MATS.values()) + [w['bed'] for w in load('dem')['water']])
    land['grass'] += [c for m in F.REEDS.values() for c in cells(m)]; land['soil'].append((F.DAM_BANK.buffer(1.5), {})); land['grass'] += cells(Polygon(way_xz(z)).buffer(0).difference(lake.buffer(3)).difference(Polygon(FORECOURT)))
    land['grass'].append((LineString(F.DAM).buffer(18, cap_style='flat').difference(lake), {}))      # up to the dam's foot
    land['plaza'].append((Polygon(FORECOURT).difference(Point(ROUND).buffer(19.2)), {})); land['grass'].append((Point(ROUND).buffer(19.2), {}))
