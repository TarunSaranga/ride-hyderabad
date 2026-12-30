"""What is known of the roads, the railway, the metro and the flyovers of Sanathnagar, Erragadda and SR Nagar beyond OpenStreetMap's tags; read by pipeline/section/. Ways are OpenStreetMap's numbers.
Sources and how sure each is: docs/research/areas/sanathnagar.md; `guess:` marks what nobody measured.

Widths, dividers and lamps were read on open street photographs (CC BY-SA 4.0, looked at only) with cars, lanes and people as the scale: Mapillary drives of December 2018 (Balanagar Main Road), March 2019 and
February 2021 (Fatehnagar, Balkampet, Sanathnagar), April and July 2025 (Balkampet, NH 65) and November 2026 (Balanagar Road), KartaView drive 5333721 of 11 June 2022 (Balanagar crossing)."""
from section.dual import spread

RED = 'Miyapur Red Line'
NH65, BALANAGAR, MAIN, EAST, FATEH, SANATH, BALKAM = 'Mumbai Highway', 'Balanagar Road', 'Jeedimetla Main Road', 'Balanagar Main Road', 'Fatehnagar–Balanagar Road', 'Sanath Nagar Main Road', 'Balkampet Road'
BJR, FLY = 'Babu Jagjivan Ram Flyover', 'Fatehnagar Flyover'

# ESI Hospital station: ends of the box from OpenStreetMap's outline (way 635386183, 141 m). The crown of its roof lies at 8.65 to 8.76 m (NASA's laser, 3 December 2023), 8.8 m over the slab as at S.R. Nagar.
# `at`: slab of the viaduct. Laser on the parapet, .6 m over the slab, on 4 February 2021 (-2.64 and -2.93 at x 5656) and 2 March 2023 (.10 at x 5825); between them the height of the girder over the street in clouds of
# points made from photos (+-.6 m) and the laser on the street
METRO = {'grade': .045, 'stations': [((5848.5, -1098.1), (5913.1, -972.6), -.15, RED)],
         'at': {RED: [((5617, -1573), -2.3), ((5657, -1487), -3.4), ((5704, -1393), -3.4), ((5740, -1321), -3.2), ((5787, -1211), -1.5), ((5825, -1134), -.5)]}}
OVERHEAD = (635386183,)      # the station's outline over the road is no house


def survey():
    """NASA ICESat-2 on the flyovers (pipeline/section/laser.py), less the parapet or railing that sends the light back: .85 m on Babu Jagjivan Ram Flyover (4 November 2021), 1 m on Fatehnagar Flyover (2020, 2024)."""
    return [(BJR, 7143.2, -2984.9, -17.3, 2500.), (BJR, 7145., -2971., -17.35, 2500.), (FLY, 7153.9, -1559.3, -26.2, 2500.), (FLY, 7158.2, -1602.6, -25.4, 2500.), (FLY, 7190.2, -2024.4, -18.1, 2500.)]


def ground():
    """Streets where the radar map rides on viaduct, bank or roofs. NH 65: laser on the street and between its points an even slope. Below the railway's bridges: height of the rails less girder and the free height that the
    photos show (5.5 m over the main roads, 3.5 m over Shivalayam Road). guess: +-1 m there."""
    return [(5549., -1722., -6.9), (5589., -1626., -9.8), (5617., -1573., -11.8), (5654., -1519., -13.1), (5658., -1481., -13.8), (5668., -1430., -14.), (5700., -1400., -14.3), (5740., -1321., -15.5), (5796., -1193., -18.), (5822., -1159., -17.2),
            (5828., -1121., -16.), (5862., -1070., -15.), (5890., -1016., -14.8), (5920., -955., -14.5), (5944., -915., -14.3), (5975., -857., -15.5),
            (7045., -2803., -26.9), (7042., -2770., -26.7), (7040., -2835., -26.7), (6804., -2664., -24.2), (7320., -2744., -26.6), (7391., -2724., -26.6), (7449., -2707., -26.9), (8127., -2837., -24.4)]


# Height of the rails. Main line: Moosapet's end, then the laser on the stones on five days (2020 to 2023) with .3 m for the rails, then Ameerpet's beginning. The branch to Ferozguda stays high on a bank and crosses the low land
# on bridges: laser on its long bridge (2021) and on its stones (2019, 2022, 2025). guess: its last 400 m, as high over Balanagar Main Road as the height gauges there allow
_MAIN = [((5376.5, -2635.8), -15.3), ((5549, -2623), -16.45), ((5660, -2614), -17.1), ((6020, -2592), -18.05), ((6108, -2580), -18.4), ((6509, -2556), -19.1), ((7172, -1747), -24.8), ((7177, -1790), -24.75), ((7394, -768.5), -31.1)]
_MAIN.sort(key=lambda q: (q[0][0] > 7100, q[0][0] if q[0][0] <= 7100 else q[0][1]))
_ZONE = [[(5376.5, -2800), (6665, -2800), (6665, -2604), (6560, -2604), (6560, -2558.6), (6600, -2559), (6640, -2561), (6700, -2572), (6760, -2580), (6850, -2560), (7050, -2400), (7180, -2200), (7250, -1800), (7450, -768.5), (7000, -768.5), (7000, -2200), (6800, -2450), (6560, -2500), (6560, -2000), (5376.5, -2000)]]
RAILS = [
    dict(name='sanathnagar-rail', RAIL=_MAIN, RAIL_ZONE=_ZONE, RAIL_YARD=45., RAIL_RISE=True, RAIL_ISLANDS=True,      # the sidings to the sheds of Erragadda climb with the land (laser on their stones, 4 February 2021)
         RAIL_BRIDGES=[((7298, -1058), (7292, -1083), 12.)]),
    dict(name='sanathnagar-branch', RAIL=[((6560, -2570), -19.15), ((6804, -2669), -19.4), ((7162, -2791), -19.95), ((7386, -2725), -19.75), ((7652, -2655), -19.25), ((7807, -2659), -19.3), ((8127, -2834), -17.6), ((8191, -2940), -17.3)],
         RAIL_ZONE=[[(6560.5, -2604), (6560.5, -2559), (6600, -2559.5), (6640, -2561.5), (6700, -2573), (6760, -2581), (6900, -2600), (8191.5, -2500), (8191.5, -3000), (6700, -3000), (6700, -2604)]],
         RAIL_BRIDGES=[((7026, -2801), (7181, -2783), 19.)])]

SPELL = {'Balanagar - Moosapet Y Junction Road': BALANAGAR, 'Moosapet Y Junction - Balanagar Road': BALANAGAR, 'PALM Road - Balanagar Road': BALANAGAR, 'FatehNagar-BalaNagar Road': FATEH, 'Sanath Nagar Road': NH65, 'Mumbai Highway · NH 65': NH65,
         'Bharata Nagar Slum': 'Bharat Nagar Colony Road', 'Esae Digitronics Rd': '', 'SRT, Ward 100 Sanath Nagar': 'SRT Colony Road', 'Prasant Nagar Colony Road': 'Prashant Nagar Colony Road', 'Vikaspuri Colony': 'Vikaspuri Colony Road', 'KLNY Rythu Market Road': 'Rythu Bazaar Road',
         'B K Guda Internal Road': 'BK Guda Internal Road', 'S R Nagar Internal Road': 'SR Nagar Internal Road', 'To NatureCure MMTS Station': 'Nature Cure Hospital Station Road', 'Street Numbaer 1A': 'Street No. 1A', 'Gurumurthy Lane Street Number 3': 'Gurumurthy Lane Street No. 3',
         'Vinayak Nagar Balanagar Road': 'Vinayak Nagar Road', 'Masjid-E-Jafariya Road': 'Masjid-e-Jafariya Road', 'Old Vision Model School Road': '', 'Agromech Road': 'Agromech Road', **{f'Crossroad {k}': f'Cross Road {k}' for k in range(1, 10)}}

DUAL = [
    # Babu Jagjivan Ram Flyover: one deck of 24 m with three lanes a side (opened in 2021; newspapers give 24 m and six lanes)
    dict(names=(BJR,), w=11.7, lanes=3, median=.5, bridge=True),
    # Fatehnagar Flyover: a lane and a half a side between a concrete barrier and a footpath, 5 to 5.5 m of asphalt. guess: footpath 1.1 m
    dict(names=(FLY, FATEH), w=6.8, lanes=2, median=.5, bridge=True, meet=2.),
    dict(names=(BALANAGAR,), w=10.8, lanes=3, median=2.6),
    dict(names=(MAIN,), w=10.6, lanes=3, median=2.7),
    dict(names=(EAST, 'Balanagar Cross Road'), w=9., lanes=3, median=.9, meet=3.),
    # Balkampet Road: two lanes and a strip for parked scooters a side, between them a bed 1.8 m wide behind walls of stone
    dict(names=(BALKAM,), w=7.4, lanes=2, median=1.8, meet=3.),
    # Sanath Nagar Main Road is one wide surface without a divider; the map draws its two directions as two lines
    dict(names=(SANATH,), w=8.2, lanes=2, median=0., meet=2.),
]
PLANTERS = {
    BALANAGAR: dict(kind='planter_black', hedge=1.05, step=1.05, lamp=31, where=lambda x, z: x < 6240),      # as next door in Balanagar (21 November 2026); beside the flyover its ramp stands there
    MAIN: dict(kind='planter_yb', bushes=[('oleander', .5, .85), ('oleander', .45, .8), ('tecoma', .4, .7), ('bougpink', .7, 1.1), ('bougwhite', .6, .9), ('lantana', .8, 1.2)], step=1.5, lamp=29),
    NH65: dict(kind='planter_grey', hedge=1., step=1.05, wide=7.),      # low panelled wall with a clipped hedge behind it, round the piers of the metro (drives of July and August 2025)
    # Walls of squared stone with a coping in yellow and black, 1.1 m high; young trees of one kind close together, green plants between them (525765501803339 of February 2021, 583397791409826 of April 2025)
    BALKAM: dict(kind='planter_stone_yb', bushes=[('conocarpus', .6, 1.), ('conocarpus', .7, 1.05), ('oleander', .4, .7), ('duranta', .9, 1.4), ('potcroton', .8, 1.2)], step=1.9, lamp=30),
}
POTS = {BJR: (30., 1)}      # lamps with two arms on the median


def road_more(o):
    if o['name'] == FLY and o['bridge'] and o['oneway']: o['w'] = 5.4      # what footpath and barrier leave of the deck


def deck_more(o):
    """Fatehnagar Flyover has a footpath behind a black and white kerb and a railing of red posts and three white rails (Mapillary 1870144353192499, 1213601329059811, 7 February 2021). Babu Jagjivan Ram Flyover is
    pale grey concrete throughout (KartaView 5333721, 11 June 2022)."""
    if o['name'] == FLY and 6.2 < o['w'] < 8: o.update(walk=[1.1, 0], median=1, paint=1, rail='beams')
    if o['name'] == BJR: o.update(median=1)
    if o['name'] == FLY:      # the crossing at its head, up on columns, where the arms to Sanath Nagar leave it: no footpath and no divider inside it or on the arms
        near = lambda i, x, z: abs(o['pts'][i][0] - x) + abs(o['pts'][i][2] - z) < 1; fork, up, down = (7070.1, -1914.2), (7128.4, -1909.1), (7118., -1894.1)
        if near(0, *fork) and not near(-1, *up): o['full'] = True
        if near(0, *up): o.update(corner=[4.5, 0., 0., 0.], full=True)
        if near(-1, *down): o.update(corner=[0., 0., 4.5, 0.], full=True)
        if near(0, *down) and near(-1, *up): o.update(walk=[0, 0], full=True)
        if near(0, *fork) and near(-1, *up) or near(-1, *fork): o['walk'] = [0, 0]; [o.pop(k, None) for k in ('median', 'paint')]


# Foot bridges and stairs that belong to stations: src/landmarks/metro-stations (ESI Hospital, Erragadda) and sanathnagar-rail draw them
STATION = {*range(1480581770, 1480581785), *range(1480572423, 1480572439), *range(233499589, 233499592), 351899742, 351899793, 351899794}
WAYS = {1485359679: dict(name=""), 1484719866: dict(name="")}      # the two arms at the head of Fatehnagar Flyover: narrower than the flyover, without its footpath


# Roads and lanes along the two flyovers, mapped so near to them that they would run into the walls of the ramps: (way, flyover, metres from the middle of its nearer half, width, box in which they are moved).
# guess: 4 to 5 m wide beside Fatehnagar Flyover, right beside the wall, as the photos taken from it show them; 9 m beside Babu Jagjivan Ram Flyover
LANES = [(694279517, FLY, 5.9, 4.5, (7000, -1802, 7300, -1504)), (824181699, FLY, 5.9, 4.5, (7000, -1885, 7300, -1590)), (827601634, FLY, 5.6, 4., (7000, -2226, 7300, -2066)), (827601638, FLY, 5.8, 4.4, (7000, -2222, 7300, -2100)),
         (1304789903, FLY, 7.2, 6., (6915, -2100, 6990, -1800)), *[(w, BJR, 10.8, 9., b) for w, b in ((28669539, (6296, -3500, 6470, -3200)), (801609551, (6300, -3500, 6470, -3200)), (310014828, (7240, -3100, 7398, -2700)), (309513298, (7240, -3100, 7398, -2700)))]]


def _lanes(E, pos, c):
    import numpy as np, shapely
    from scipy.ndimage import gaussian_filter1d
    from shapely import LineString
    from geo import cum
    moved, most = {}, 0.
    for way, ref, off, w, (x0, z0, x1, z1) in LANES:
        H = [LineString(e['p']) for e in E if e['name'] == ref and e['bridge']]
        for e in E:
            if e.get('given') or way not in e['ways']: continue
            p = shapely.get_coordinates(LineString(e['p']).segmentize(3.)); by = np.zeros_like(p)
            for i, q in enumerate(p):
                h = min(H, key=lambda h: h.distance(shapely.Point(q))); u = h.project(shapely.Point(q)); a, b, m = (np.array(h.interpolate(t).coords[0]) for t in (max(u - 1, 0), min(u + 1, h.length), u)); d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); v = (q - m) @ n
                far = min((np.array(g.interpolate(g.project(shapely.Point(m))).coords[0]) - m) @ n * -1 for g in H if g is not h and g.distance(shapely.Point(m)) < 16) if any(g is not h and g.distance(shapely.Point(m)) < 16 for g in H) else v
                side = np.sign(far); t = np.clip(min(q[0] - x0, x1 - q[0], q[1] - z0, z1 - q[1]) / (14 if ref == FLY else 31), 0, 1)      # away from the other half
                if v * side < off: by[i] = n * side * (off - v * side) * t * t * (3 - 2 * t)
            if not np.abs(by).max() > .05: continue
            by = gaussian_filter1d(by, 1.5, axis=0, mode='nearest'); e['p'] = p + by; most = max(most, np.hypot(*by.T).max()); e.update(w=w, w0=w, fix=True, **({'lanes': 1} if ref == FLY else {}))
            for k, i in (('a', 0), ('b', -1)): moved.setdefault(e[k], []).append(e['p'][i])
    _follow(E, pos, moved)
    c(f'lanes beside the two flyovers moved by up to {most:.1f} m')


def _follow(E, pos, moved):
    """Crossings go where the moved lanes put them, and the other roads there follow over their last 18 m."""
    import numpy as np, shapely
    from shapely import LineString
    from geo import cum
    for k, v in moved.items(): pos[k] = np.mean(v, 0)
    for e in E:
        if e.get('given'): continue
        for k, i in (('a', 0), ('b', -1)):
            if e[k] not in moved: continue
            p = np.array(e['p'], float); to = pos[e[k]] - p[i]
            if np.hypot(*to) < .01: continue
            p = shapely.get_coordinates(LineString(p).segmentize(3.)); s = cum(p); s = s if i == 0 else s[-1] - s; t = np.clip(1 - s / min(18., max(s.max(), .1)), 0, 1); e['p'] = p + (t * t * (3 - 2 * t))[:, None] * to; e['p'][i] = pos[e[k]]


def _bank(E, pos, c, box=(7225, -1450, 7290, -1286), off=7.2):
    """The lane at the foot of the railway's bank by Nature Cure Hospital is mapped up to 2.7 m from the middle of a track, which is on the stones. It goes to the nearest place beside the bank."""
    import geo, numpy as np, shapely
    from scipy.ndimage import gaussian_filter1d
    from shapely import LineString, Point
    from section import rail
    T = shapely.union_all(rail.tracks(rail.region(geo.own('facts')))); moved, most = {}, 0.; B = shapely.box(*box)
    for e in E:
        l = LineString(e['p'])
        if e.get('given') or e['bridge'] or not l.intersects(B) or l.crosses(T) or l.intersection(T.buffer(off)).length < 12: continue
        p = shapely.get_coordinates(l.segmentize(3.)); by = np.zeros_like(p)
        for i, q in enumerate(p):
            d = T.distance(Point(q))
            if d < off and B.contains(Point(q)): n = q - np.array(shapely.shortest_line(T, Point(q)).coords[0]); by[i] = n / max(np.hypot(*n), .1) * (off - d)
        by = gaussian_filter1d(by, 1., axis=0, mode='nearest'); e['p'] = p + by; most = max(most, np.hypot(*by.T).max())
        for k, i in (('a', 0), ('b', -1)): moved.setdefault(e[k], []).append(e['p'][i])
    _follow(E, pos, moved); c(f'lane beside the railway moved by up to {most:.1f} m')


def shape(E, pos, split, c):
    import numpy as np, shapely
    from shapely import LineString, Point
    from section.metro import _straight, _tracks
    from section.viaduct import around
    n = len(E); E[:] = [e for e in E if e.get('given') or not STATION & set(e['ways'])]; c('foot bridges and stairs of the stations left to their models:', n - len(E))
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if not e['name'] and e['cls'] == 'primary' and e['oneway']: e['name'] = EAST      # beside and below the flyover
        if 28670255 in e['ways']: e.update(w=10., w0=10., lanes=2)
        if e['name'] == 'Old Airport Road': e.update(w=10.4, w0=10.4, lanes=2)      # two lanes between parked lorries (Mapillary, 7 February 2021)
    spread(E, pos, c, [dict(r, fix=True) for r in DUAL])
    _lanes(E, pos, c)
    _bank(E, pos, c)
    end = next(k for k, v in pos.items() if np.hypot(v[0] - 7136.5, v[1] + 2001.4) < .8); pos[end] = np.array([7141.4, -2002.4])      # the lane to Fateh Nagar station ends before the stairs, not in them
    for e in E:
        q = np.array(e['p'], float)
        for k, i in (('a', 0), ('b', -1)):
            if e[k] == end: q[i] = pos[end]; e['p'] = q if len(q) < 3 or np.hypot(*(q[i] - q[1 if i == 0 else -2])) > .4 else np.delete(q, 1 if i == 0 else -2, 0)
    for e in E:      # the two arms at the head of Fatehnagar Flyover part sooner than on the map, or the barrier between them would stand in both lanes
        for way, side in ((1484719866, -1), (1485359679, 1)):
            if way in e['ways'] and e['bridge']: q = shapely.get_coordinates(LineString(e['p']).segmentize(2.)); u = np.hypot(q[:, 0] - 7070.1, q[:, 1] + 1914.2); q[:, 1] += side * 2.4 * np.clip(u / 6, 0, 1) * np.clip((34 - u) / 18, 0, 1); e['p'] = q; e.update(w=6., w0=6., fix=True)
    p = max((p for _, p in _tracks()), key=len); a, b, *_ = METRO['stations'][0]; line = LineString(_straight(p, a, b)); at = lambda x, z: line.project(Point(x, z))
    esi = (line.project(Point(a)) + line.project(Point(b))) / 2
    # Beside ESI Hospital station the stairs leave 11.6 m a side. Elsewhere four marked lanes a side and a strip for parked vehicles, up to the low wall round the piers (street photos of 2018 to 2025); the south-western side is a little nearer to the piers. +-1 m
    around(E, pos, c, line, [dict(names=(NH65,), on=(at(5400, -2045), line.length), fade=60., fix=True, aside=[(at(5400, -2045), -11., 11.4, 11.4, 3), (at(5500, -1810), -10., 10.8, 12.6, 4), (at(5589, -1626), -10.2, 9.4, 13.2, 4), *[(esi + d, *r) for d, r in ((-112, (-9.9, 9.3, 13., 4)), (-72, (-9., 9.2, 11.6, 3)), (72, (-9., 9.2, 11.6, 3)), (112, (-9.8, 9.2, 13., 4)))], (at(5996, -820), -9.8, 9.2, 13., 4)])])
    return E


def hold(E, goal, wr, near):
    """The yard of Sanat Nagar station is level across: the laser met the stones of ten tracks within .6 m of each other (3 December 2023, 4 February 2021). The radar map lies 1 to 2 m higher there."""
    import geo, numpy as np, shapely
    from section import rail
    main = rail.lines(geo.own('facts'))[0]; R = rail.Rails(main); T = [t for t in rail.tracks(rail.region(main)) if t.bounds[2] < 6700 or t is R.line]
    yard = shapely.union_all([t.intersection(R.line.buffer(78)) for t in T] + [R.line.intersection(shapely.box(5376, -2700, 6560, -2500))]).buffer(12).buffer(-6).intersection(shapely.box(5376, -2700, 6640, -2556))
    X, Z = np.meshgrid(geo.TX0 + np.arange(geo.NX) * geo.STEP, geo.TZ0 + np.arange(geo.NZ) * geo.STEP); k = shapely.contains_xy(yard, X, Z) & (near > 1.5) & (wr < 1e6); goal[k] = R.height(X[k], Z[k]) - .8; wr[k] = 2e4
