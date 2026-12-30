"""What is known of Jubilee Hills' roads and its metro beyond OpenStreetMap's tags; read by pipeline/section/. Sources and how sure each is: docs/research/areas/jubilee-hills.md."""

# The three stations between HITEC City's part of the Blue Line and Yousufguda's: the two ends of each box along the middle of the viaduct, from west to east, and the height of the deck. Lengths from the numbers on the
# piers, 15 m apart as at the measured stations: ten at Peddamma Gudi (C1649 to C1640) and Road No. 5 (C1568 to C1559), thirteen at the Checkpost (C1620 to C1608). Places: Road No. 5 as in OpenStreetMap
# (way 635428046), the Checkpost's west end likewise (635428043; its east end was solved from three photos of 2018), Peddamma Gudi from seven photos of 11 July 2020 whose cameras were solved on the numbered piers,
# +-5 m. Heights: Peddamma Gudi's tracks and roof ridge by laser (4 February 2021: 41.3 and 49.7), Road No. 5's roof ridge by laser (4 November 2021: 25.2, the tracks 8.6 m lower);
# the Checkpost +-1.5 m: the line comes from 49.3 (laser, 3424, 1211) with the 3.5 in 100 it has further on, and the box hangs 14 m over the street as at the others.
METRO = {'name': 'Hyderabad Metro Blue Line', 'stations': [((2648.75, 783.54), (2765.72, 858.46), 41.2), ((3198.74, 1017.0), (3325.18, 1150.53), 52.7), ((4195.6, 855.85), (4327.05, 900.25), 16.6)]}

def survey():
    """The viaduct between the stations, NASA ICESat-2 ATL03 (pipeline/section/laser.py): (structure, x, z, height, weight)."""
    return [('Metro', 2585., 730., 40.07, 2500.), ('Metro', 2862., 906., 42.87, 2500.), ('Metro', 3424., 1211., 49.3, 2500.), ('Metro', 3703., 990., 36.55, 2500.)]

# Roads No. 36 and 10 under the viaduct. The radar map of 2011 to 2015 and the one of 2000 agree with the laser on open ground beside them, but here they saw trees, houses, the viaduct and the stations: up to 7 m too high.
# Metres along the viaduct from its first point in OpenStreetMap, height of the street. 718 and 2003: laser on the road. 1290, 1540, 2240, 2363: deck by laser less the clearance on two photos in a row (5.9 to 8.8 m under the
# girder, which is 2.1 m deep), +-1 m. Stations: deck less 14 m. Between them: the radar map of 2000 less 5.5 m, its error at the laser points round here (3.5 to 6 m), +-2 m.
STREET = [(718, 29.), (860, 28.), (955, 27.), (1104, 27.1), (1180, 28.7), (1290, 32.), (1360, 33.8), (1420, 36.2), (1480, 38.9), (1540, 41.), (1600, 41.), (1660, 40.4), (1713, 39.8), (1800, 39.2), (1897, 38.5), (1950, 37.4), (2003, 36.3), (2080, 35.4),
          (2140, 34.), (2240, 31.2), (2363, 26.8), (2440, 23.2), (2500, 20.3), (2560, 17.), (2620, 14.3), (2700, 10.6), (2980, 2.6), (3100, 2.5)]

def ground():
    import numpy as np, shapely
    from section.metro import _tracks
    p = next(p for n, p in _tracks() if 'Blue' in n or 'blue' in n); l = shapely.LineString(p); s = np.arange(STREET[0][0], STREET[-1][0] + 1, 18.); y = np.interp(s, *zip(*STREET)); a, b = (shapely.get_coordinates(shapely.line_interpolate_point(l, s + k)) for k in (-1, 1)); u = (b - a) / 2
    keep = (s < 2700) | (s > 2980); return np.vstack([np.c_[(a + b) / 2 + v * np.c_[-u[:, 1], u[:, 0]], y][keep] for v in (-8, 8)])

# Outlines of stations over the road: no houses, so the road keeps its width under them.
OVERHEAD = (635428043, 635428046)

# Slips of the pen in the mapped names
NAMES = {'Roasd No 5': 'Road No. 5', 'Kamalapui Colony Main Road': 'Kamalapuri Colony Main Road', 'Banjara Hills Road Number 10': 'Banjara Hills Road No. 10', 'Banjara Hills Road Number 14': 'Banjara Hills Road No. 14'}

def shape(E, pos, split, c):
    """The roads under the metro. On every street photo of 2018 to 2026 the piers stand in the divider; OpenStreetMap's carriageways lie up to 6 m beside that. Widths from the lanes on the photos and the free space
    between piers and stair columns (12.6 m from the middle), +-0.5 m. Road No. 5 has two carriageways, both one way to the west (KartaView 3273805 drives the northern one, 22 November 2020); the map has one."""
    import numpy as np
    from shapely import LineString, Point
    from shapely.ops import substring
    from section.metro import _straight, _tracks
    from section.viaduct import around, twin
    for e in E:
        if not e.get('given'): e['name'] = NAMES.get(e['name'], e['name'])
    for e in E:                  # a lane that ran down a 1.9 m bank into Shaikpet's road, where no map has a junction: it ends above the bank, 12 m before the road
        l = LineString(e['p']); near = [k for k, q in (('a', 0), ('b', -1)) if np.hypot(e['p'][q][0] - 2819.2, e['p'][q][1] - 2433.3) < 1]
        if e.get('given') or not near or not 35 < l.length < 60: continue
        e['p'] = np.array(substring(l, 12, l.length).coords if near[0] == 'a' else substring(l, 0, l.length - 12).coords); pos[e[near[0]]] = e['p'][0 if near[0] == 'a' else -1].copy(); c('lane at the border to Shaikpet cut back')
    p = next(p for n, p in _tracks() if 'Blue' in n or 'blue' in n)
    for a, b, _ in METRO['stations']: p = _straight(p, a, b)
    line = LineString(p); at = lambda x, z: line.project(Point(x, z))
    twin(E, pos, split, c, line, (195865065,), (at(4046, 806), at(4400, 912)))
    return around(E, pos, c, line, [
        dict(names=('Road No. 36, Jubilee Hills',), on=(at(2610, 758), at(3372, 1195)), aside=6.5, w=9.9, lanes=3),
        dict(names=('Road No. 10',), on=(at(3510, 1192), at(3880, 802)), aside=7., w=10.2, lanes=3),
        dict(names=('Road No. 5',), on=(at(4046, 806), at(4400, 912)), aside=5.2, w=7.2, lanes=2, fade=25.),
        dict(names=('Yousufguda Main Road',), on=(at(4497, 846), at(4660, 440)), aside=5.2, w=7.2, lanes=2, fade=30., border=True)])
