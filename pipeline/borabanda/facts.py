"""What is known of the roads, the railway and the metro of Borabanda beyond OpenStreetMap's tags; read by pipeline/section/. Sources and how sure each is: docs/research/areas/borabanda.md."""

# Erragadda station: the two ends of its box, from OpenStreetMap's outline (way 635386181). Level unknown: 15 m over the street as at the stations of HITEC City (guess).
METRO = {'name': 'Miyapur Red Line', 'stations': [((5336.25, -2193.05), (5391.75, -2062.4), None)]}
OVERHEAD = (635386181,)

# Stairs, escalators and foot bridges of the metro station: src/landmarks/metro-stations/erragadda.ts draws them, and the paths under them would end on the traffic lane
STATION = set(range(1480572423, 1480572439))
FOOT = {130510749, 130510746, 130510754}      # foot bridge and stairs of the railway station: src/landmarks/borabanda-rail draws them

# The railway: height of the rails along the main line, ((x, z), y), from west to east; an even curve between them.
# measured: NASA ICESat-2 on the stones (2021-12-06 at x 2193, 2023-03-02 at 2505, 2022-12-04 at 2544, 2021-03-09 at 3789) with .3 m for the rails; west end where Khanamet's tracks stop.
# guess: level with the path that crosses at the end of the platforms (x 2789), and at x 3183 as high as a slope of 1 in 120 to the measured place in the east allows, because a lane passes below.
RAIL = [((2060, -2449), -2.1), ((2193, -2406), -1.6), ((2525, -2362), -2.3), ((2789, -2324), -2.4), ((3183, -2288), -1.6), ((3789, -2396), -6.7), ((3890, -2424), -7.5)]
RAIL_WEST = 2060.      # Khanamet's tracks end here, 170 m west of our border: ours begin there, so that the line has no gap
CROSSING = (2789.5, -2325.5)
LANE = 363346202      # the lane below the rails at x 3183. guess: 3 m free height, the usual size of the railway's small subways; .8 m of slab and stones over it
LANE_Y = -1.6 - .8 - 3.

WAYS = {LANE: dict(tunnel=False, layer=0, name='Goods Shed Road')}

NAMES = {'borabanda allahapur road': 'Borabanda–Allapur Road', 'allapur road': 'Allapur Road', 'Borabanda Mothinagar road': 'Borabanda–Moti Nagar Road', 'Moti Nagar Main road': 'Moti Nagar Main Road', 'PR Nagar road': 'PR Nagar Road',
         'Borabanda Railway station road': 'Borabanda Railway Station Road', 'Don Bosco road': 'Don Bosco Road', 'Leela Hospital road': 'Leela Hospital Road', 'Ghareeb Nawaz road': 'Ghareeb Nawaz Road', 'RK Society road': 'RK Society Road',
         'Rajeev Nagar road Numbaer 2': 'Rajeev Nagar Road No. 2', 'Road Numbaer 10 C': 'Road No. 10C', 'Swaraj Nagar Main road': 'Swaraj Nagar Main Road', 'Goods Shed Road, Moosapet': 'Goods Shed Road', 'AG Colony Road No.1': 'AG Colony Road No. 1',
         'Siddartha Nagar Road number 2': 'Siddhartha Nagar Road No. 2', 'Siddartha Nagar Road number 3': 'Siddhartha Nagar Road No. 3', 'Resident Parking Access Rd': '', 'Resident Parking Access Road': '', 'Vikaspuri Colony': 'Vikaspuri Colony Road'}


def shape(E, pos, split, c):
    n = len(E); E[:] = [e for e in E if e.get('given') or not (STATION | FOOT) & set(e['ways'])]
    for e in E:
        if not e.get('given'): e['name'] = NAMES.get(e['name'], e['name'])
    c('paths of the two stations left to their models:', n - len(E)); return E


def known(E):
    """The lane under the railway lies LANE_Y high below the tracks; the path beside the platforms crosses at the height of the rails."""
    import numpy as np
    from geo import cum
    from section.rail import given
    out = []
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel']: continue
        s = cum(e['p'])
        if LANE in e['ways']: out += [(i, float(t), LANE_Y, 60.) for t in s]
        for k in np.flatnonzero(np.hypot(*(e['p'] - CROSSING).T) < 5): out.append((i, float(s[k]), float(given().height(*e['p'][k])) - .05, 60.))
    return out
